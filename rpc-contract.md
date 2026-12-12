# Kontrak RPC (Remote Procedure Call)

Dokumen ini adalah kesepakatan antara Dev 1 (Kiosk), Dev 2 (Petugas), dan Dev 3 (Shared/Infra) mengenai fungsi database yang boleh dipanggil oleh aplikasi. 

**ATURAN KERAS:** 
1. Dev 1 & Dev 2 **dilarang** melakukan operasi `INSERT`, `UPDATE`, atau `DELETE` langsung ke tabel untuk fitur peminjaman dan kehadiran. Gunakan RPC di bawah ini.
2. Perubahan nama parameter, return type, atau penambahan RPC baru **harus** melalui persetujuan Dev 3.

---

## 1. `get_siswa_by_nis`
Mencari data siswa berdasarkan NIS (untuk ditampilkan di layar konfirmasi kiosk).
- **Pemakai:** Kiosk (Anon)
- **Parameter:** `nis_input: nis` (`text`)
- **Return Type:** `jsonb` (Berisi `id`, `nis`, `full_name`) atau `null` jika tidak ada.
- **Akses:** `anon`

---

## 2. `record_attendance`
Mencatat kehadiran siswa (untuk pilihan "Berkunjung"). Dilengkapi dengan mekanisme *idempotent* (jika dipanggil dua kali di hari yang sama, tidak akan error dan tidak menggandakan data).
- **Pemakai:** Kiosk (Anon) & Petugas (Authenticated)
- **Parameter:** `p_student_id` (`uuid`): ID siswa dari fungsi `get_siswa_by_nis`.
- **Return Type:** `public.attendance` (Row)
- **Akses:** `anon`, `authenticated`

---

## 3. `create_loan`
Membuat transaksi peminjaman baru. Validasi ketat di level database:
- Mengecek apakah siswa aktif.
- **Memblokir** jika siswa memiliki pinjaman yang terlambat (*overdue*).
- **Membatasi maksimal 2 pinjaman aktif** per siswa.
- Menggunakan `idempotency_key` agar aman dari *double-click*.
- Otomatis mengisi `due_date` (+3 hari dari waktu server WIB).

- **Pemakai:** Kiosk (Anon) & Petugas (Authenticated)
- **Parameter:**
  - `p_student_id` (`uuid`): ID siswa.
  - `p_book_title` (`text`): Judul buku yang diketik siswa.
  - `p_book_author` (`text`, nullable): Penulis buku (opsional).
  - `p_idempotency_key` (`text`): String unik dari frontend.
- **Return Type:** `public.loans` (Row)
- **Akses:** `anon`, `authenticated` (WAJIB di-grant ke anon karena kiosk tidak login).

---

## 4. `return_loan`
Memproses pengembalian buku oleh petugas.
- **Pemakai:** Petugas (Authenticated)
- **Parameter:** `p_loan_id` (`uuid`)
- **Return Type:** `public.loans` (Row)
- **Akses:** `authenticated`

---

## Panduan Penanganan Error di Frontend (Dev 1 & 2)

Saat memanggil RPC, jika terjadi penolakan dari database, Supabase akan mengembalikan `error`. Berikut mapping pesan error yang harus ditangani di UI:

| Kode Error (`error.message`) | Arti / Penyebab | Tindakan UI |
| :--- | :--- | :--- |
| `STUDENT_NOT_FOUND` | NIS/ID Siswa tidak ada. | "Siswa tidak terdaftar." |
| `STUDENT_INACTIVE` | Siswa berstatus non-aktif. | "Akun siswa diblokir/non-aktif." |
| `HAS_OVERDUE_LOAN` | Siswa punya pinjaman terlambat. | "Kembalikan buku terlambat terlebih dahulu." |
| `MAX_ACTIVE_LOANS_REACHED` | Siswa sudah pinjam 2 buku. | "Batas maksimal 2 buku tercapai." |
| `LOAN_NOT_FOUND` | ID Pinjaman tidak ada. | "Data peminjaman tidak ditemukan." |
| `ATTENDANCE_ALREADY_RECORDED`| Siswa sudah absen hari ini. | "Anda sudah tercatat hadir hari ini." |