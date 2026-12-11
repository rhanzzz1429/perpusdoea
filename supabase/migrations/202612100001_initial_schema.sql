-- =========================================================
-- SMAN 2 PASURUAN
-- ABSENSI & PEMINJAMAN PERPUSTAKAAN
-- Initial Database Migration
-- =========================================================

-- =========================================================
-- 1. STUDENTS
-- =========================================================

CREATE TABLE public.students (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nis TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT students_nis_not_empty
        CHECK (LENGTH(TRIM(nis)) > 0),

    CONSTRAINT students_name_not_empty
        CHECK (LENGTH(TRIM(name)) > 0)
);


-- =========================================================
-- 2. ATTENDANCE
-- =========================================================

CREATE TABLE public.attendance (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    student_id UUID NOT NULL
        REFERENCES public.students(id)
        ON DELETE RESTRICT,

    attended_on DATE NOT NULL,
    checked_in_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT attendance_student_date_unique
        UNIQUE (student_id, attended_on)
);


-- =========================================================
-- 3. LOANS
-- =========================================================

CREATE TABLE public.loans (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    student_id UUID NOT NULL
        REFERENCES public.students(id)
        ON DELETE RESTRICT,

    title TEXT NOT NULL,
    author TEXT,

    borrowed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    due_date DATE NOT NULL,

    returned_at TIMESTAMPTZ,

    idempotency_key UUID NOT NULL,

    CONSTRAINT loans_idempotency_key_unique
        UNIQUE (idempotency_key),

    CONSTRAINT loans_title_not_empty
        CHECK (LENGTH(TRIM(title)) > 0),

    CONSTRAINT loans_returned_after_borrowed
        CHECK (
            returned_at IS NULL
            OR returned_at >= borrowed_at
        )
);


-- =========================================================
-- 4. BOOKS
-- Inventaris terpisah, tidak berelasi dengan loans.
-- =========================================================

CREATE TABLE public.books (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    title TEXT NOT NULL,
    author TEXT,
    stock INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT books_stock_non_negative
        CHECK (stock >= 0),

    CONSTRAINT books_title_not_empty
        CHECK (LENGTH(TRIM(title)) > 0)
);


-- =========================================================
-- 5. INDEXES
-- =========================================================

CREATE INDEX idx_attendance_attended_on
    ON public.attendance(attended_on);

CREATE INDEX idx_attendance_student_id
    ON public.attendance(student_id);

CREATE INDEX idx_loans_student_id
    ON public.loans(student_id);

CREATE INDEX idx_loans_active
    ON public.loans(student_id, due_date)
    WHERE returned_at IS NULL;

CREATE INDEX idx_loans_borrowed_at
    ON public.loans(borrowed_at);

CREATE INDEX idx_students_active
    ON public.students(is_active);


-- =========================================================
-- 6. LOAN DATE TRIGGER
-- due_date = borrowed_at + 3 hari kalender WIB
-- =========================================================

CREATE OR REPLACE FUNCTION public.set_loan_dates()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        NEW.borrowed_at := COALESCE(NEW.borrowed_at, NOW());
    END IF;

    NEW.due_date :=
        (NEW.borrowed_at AT TIME ZONE 'Asia/Jakarta')::DATE + 3;

    RETURN NEW;
END;
$$;

CREATE TRIGGER trg_loans_10_set_dates
BEFORE INSERT OR UPDATE
ON public.loans
FOR EACH ROW
EXECUTE FUNCTION public.set_loan_dates();


-- =========================================================
-- 7. VALIDATE MAXIMUM 2 ACTIVE LOANS
--    AND BLOCK OVERDUE LOANS
--
-- Row lock prevents concurrent third borrowing.
-- =========================================================

CREATE OR REPLACE FUNCTION public.validate_loan_limits()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = ''
AS $$
DECLARE
    v_student_active BOOLEAN;
    v_active_count INTEGER;
    v_overdue_count INTEGER;
BEGIN

    IF NEW.returned_at IS NOT NULL THEN
        RETURN NEW;
    END IF;

    -- Lock the student row.
    -- Other transactions borrowing for this student
    -- must wait until the current transaction finishes.

    SELECT s.is_active
    INTO v_student_active
    FROM public.students AS s
    WHERE s.id = NEW.student_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Siswa tidak ditemukan.';
    END IF;

    IF NOT v_student_active THEN
        RAISE EXCEPTION 'Siswa sudah tidak aktif.';
    END IF;

    -- Check overdue loans.
    SELECT COUNT(*)
    INTO v_overdue_count
    FROM public.loans AS l
    WHERE l.student_id = NEW.student_id
      AND l.returned_at IS NULL
      AND l.due_date <
          (NOW() AT TIME ZONE 'Asia/Jakarta')::DATE
      AND (NEW.id IS NULL OR l.id <> NEW.id);

    IF v_overdue_count > 0 THEN
        RAISE EXCEPTION
            'Peminjaman ditolak: siswa memiliki buku terlambat.';
    END IF;

    -- Check active loan count.
    SELECT COUNT(*)
    INTO v_active_count
    FROM public.loans AS l
    WHERE l.student_id = NEW.student_id
      AND l.returned_at IS NULL
      AND (NEW.id IS NULL OR l.id <> NEW.id);

    IF v_active_count >= 2 THEN
        RAISE EXCEPTION
            'Peminjaman ditolak: maksimal 2 buku aktif.';
    END IF;

    RETURN NEW;
END;
$$;

CREATE TRIGGER trg_loans_20_validate_limits
BEFORE INSERT OR UPDATE OF student_id, returned_at
ON public.loans
FOR EACH ROW
EXECUTE FUNCTION public.validate_loan_limits();


-- =========================================================
-- 8. RPC: LOOKUP STUDENT BY NIS
-- Kiosk hanya menerima ID dan nama siswa.
-- Tidak mengembalikan daftar siswa.
-- =========================================================

CREATE OR REPLACE FUNCTION public.lookup_student_by_nis(
    p_nis TEXT
)
RETURNS TABLE (
    student_id UUID,
    name TEXT
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
    SELECT s.id, s.name
    FROM public.students AS s
    WHERE s.nis = TRIM(p_nis)
      AND s.is_active = TRUE
    LIMIT 1;
$$;


-- =========================================================
-- 9. RPC: RECORD ATTENDANCE
-- One student, one attendance per WIB calendar day.
-- =========================================================

CREATE OR REPLACE FUNCTION public.record_attendance(
    p_nis TEXT
)
RETURNS TABLE (
    status TEXT,
    attendance_id UUID,
    checked_in_at TIMESTAMPTZ
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_student_id UUID;
    v_attendance_id UUID;
    v_checked_in_at TIMESTAMPTZ;
    v_status TEXT;
    v_today DATE;
BEGIN

    v_today :=
        (NOW() AT TIME ZONE 'Asia/Jakarta')::DATE;

    SELECT s.id
    INTO v_student_id
    FROM public.students AS s
    WHERE s.nis = TRIM(p_nis)
      AND s.is_active = TRUE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Siswa tidak ditemukan atau tidak aktif.';
    END IF;

    INSERT INTO public.attendance (
        student_id,
        attended_on
    )
    VALUES (
        v_student_id,
        v_today
    )
    ON CONFLICT (student_id, attended_on)
    DO NOTHING
    RETURNING id, public.attendance.checked_in_at
    INTO v_attendance_id, v_checked_in_at;

    IF v_attendance_id IS NOT NULL THEN
        v_status := 'success';
    ELSE
        SELECT a.id, a.checked_in_at
        INTO v_attendance_id, v_checked_in_at
        FROM public.attendance AS a
        WHERE a.student_id = v_student_id
          AND a.attended_on = v_today;

        v_status := 'already_checked_in';
    END IF;

    RETURN QUERY
    SELECT v_status, v_attendance_id, v_checked_in_at;

END;
$$;


-- =========================================================
-- 10. RPC: CREATE LOAN
--
-- Idempotency protects against repeated submissions.
-- Advisory lock serializes requests with the same key.
-- Student row lock serializes borrowing per student.
-- =========================================================

CREATE OR REPLACE FUNCTION public.create_loan(
    p_nis TEXT,
    p_title TEXT,
    p_author TEXT,
    p_idempotency_key UUID
)
RETURNS public.loans
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_student_id UUID;
    v_existing public.loans%ROWTYPE;
    v_new_loan public.loans%ROWTYPE;
BEGIN

    IF p_idempotency_key IS NULL THEN
        RAISE EXCEPTION 'Idempotency key wajib diisi.';
    END IF;

    IF p_title IS NULL OR LENGTH(TRIM(p_title)) = 0 THEN
        RAISE EXCEPTION 'Judul buku wajib diisi.';
    END IF;

    -- Serialize requests using the same idempotency key.
    PERFORM pg_advisory_xact_lock(
        hashtextextended(p_idempotency_key::TEXT, 0)
    );

    -- Lock student row before checking and inserting.
    SELECT s.id
    INTO v_student_id
    FROM public.students AS s
    WHERE s.nis = TRIM(p_nis)
      AND s.is_active = TRUE
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Siswa tidak ditemukan atau tidak aktif.';
    END IF;

    -- Retry protection.
    SELECT l.*
    INTO v_existing
    FROM public.loans AS l
    WHERE l.idempotency_key = p_idempotency_key;

    IF FOUND THEN

        IF v_existing.student_id <> v_student_id THEN
            RAISE EXCEPTION
                'Idempotency key sudah digunakan oleh siswa lain.';
        END IF;

        RETURN v_existing;
    END IF;

    -- The BEFORE INSERT trigger validates:
    -- 1. Student active status.
    -- 2. Maximum two active loans.
    -- 3. No overdue loans.
    -- 4. Due date calculation.

    INSERT INTO public.loans (
        student_id,
        title,
        author,
        idempotency_key
    )
    VALUES (
        v_student_id,
        TRIM(p_title),
        NULLIF(TRIM(COALESCE(p_author, '')), ''),
        p_idempotency_key
    )
    RETURNING *
    INTO v_new_loan;

    -- K-11 assumption:
    -- Successful borrowing also records attendance
    -- if attendance does not already exist today.

    INSERT INTO public.attendance (
        student_id,
        attended_on
    )
    VALUES (
        v_student_id,
        (NOW() AT TIME ZONE 'Asia/Jakarta')::DATE
    )
    ON CONFLICT (student_id, attended_on)
    DO NOTHING;

    RETURN v_new_loan;

END;
$$;


-- =========================================================
-- 11. ROW LEVEL SECURITY
-- authenticated = full access
-- anon = no direct table access
-- =========================================================

ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.loans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.books ENABLE ROW LEVEL SECURITY;


-- Revoke direct privileges from anon.

REVOKE ALL ON TABLE
    public.students,
    public.attendance,
    public.loans,
    public.books
FROM anon;


-- Authenticated users receive full table privileges.

GRANT SELECT, INSERT, UPDATE, DELETE
ON TABLE
    public.students,
    public.attendance,
    public.loans,
    public.books
TO authenticated;


-- Authenticated policies.

CREATE POLICY "authenticated_full_students"
ON public.students
FOR ALL
TO authenticated
USING (TRUE)
WITH CHECK (TRUE);

CREATE POLICY "authenticated_full_attendance"
ON public.attendance
FOR ALL
TO authenticated
USING (TRUE)
WITH CHECK (TRUE);

CREATE POLICY "authenticated_full_loans"
ON public.loans
FOR ALL
TO authenticated
USING (TRUE)
WITH CHECK (TRUE);

CREATE POLICY "authenticated_full_books"
ON public.books
FOR ALL
TO authenticated
USING (TRUE)
WITH CHECK (TRUE);


-- =========================================================
-- 12. RPC PERMISSIONS
-- =========================================================

REVOKE ALL ON FUNCTION
    public.lookup_student_by_nis(TEXT)
FROM PUBLIC, anon, authenticated;

REVOKE ALL ON FUNCTION
    public.record_attendance(TEXT)
FROM PUBLIC, anon, authenticated;

REVOKE ALL ON FUNCTION
    public.create_loan(TEXT, TEXT, TEXT, UUID)
FROM PUBLIC, anon, authenticated;


-- Public kiosk RPC access.
-- These are SECURITY DEFINER functions.
-- They do not grant anon direct table access.

GRANT EXECUTE ON FUNCTION
    public.lookup_student_by_nis(TEXT)
TO anon, authenticated;

GRANT EXECUTE ON FUNCTION
    public.record_attendance(TEXT)
TO anon, authenticated;

GRANT EXECUTE ON FUNCTION
    public.create_loan(TEXT, TEXT, TEXT, UUID)
TO anon, authenticated;


-- =========================================================
-- END OF INITIAL MIGRATION
-- =========================================================