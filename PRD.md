# PRD: Absensi & Peminjaman Perpustakaan SMAN 2 Pasuruan

**Status:** Final v1.0 · **Tanggal:** 10 Desember 2026 · Disusun dari wawancara dengan pemilik produk

**Cara membaca dokumen ini.** Semua yang tidak diberi tanda adalah hal yang sudah dikonfirmasi. Hal yang belum dikonfirmasi ditandai **[ASUMSI]**. Hal yang belum diputuskan ditandai **[TERBUKA]** dan dikumpulkan di bagian 10.

---

## 1. Latar Belakang

Perpustakaan sekolah membutuhkan cara cepat dan akurat untuk mencatat kehadiran pengunjung dan peminjaman buku. Produk ini adalah aplikasi web dengan dua sisi:

- **Sisi siswa (kiosk):** PC di perpustakaan yang selalu terbuka di halaman absensi. Siswa memasukkan NIS, sistem menampilkan namanya, siswa memilih "Berkunjung" atau "Meminjam buku", lalu layar kembali ke awal untuk siswa berikutnya.
- **Sisi petugas (dashboard):** petugas perpustakaan memantau kehadiran dan peminjaman, menandai pengembalian, mengelola data, dan mengekspor laporan.

**Masalah yang diselesaikan:** pencatatan manual (buku catatan) yang lambat dan sulit direkap, serta tidak ada cara cepat untuk mengetahui buku mana yang terlambat.

**[ASUMSI]** Kondisi saat ini adalah pencatatan di buku catatan manual; disimpulkan dari metrik keberhasilan, bukan dari uraian langsung.

**Skala:** sekitar 300–500 siswa, 1–2 PC kiosk, 1–2 petugas.

---

## 2. Tujuan & Non-Goals

### Tujuan

1. Siswa dapat check-in atau meminjam buku sendiri di PC kiosk tanpa bantuan petugas.
2. Petugas dapat melihat siapa yang hadir hari ini dan buku mana yang sedang dipinjam atau terlambat.
3. Aturan peminjaman (**batas 3 hari, maksimal 2 buku, blokir saat ada buku terlambat**) ditegakkan oleh server, bukan hanya oleh tampilan.
4. Petugas berhenti memakai buku catatan manual.

### Metrik Keberhasilan

| # | Metrik | Cara ukur |
|---|---|---|
| 1 | Check-in per siswa selesai < 30 detik (dari sentuh PC sampai layar reset) | Manual, stopwatch, minggu pertama pemakaian |
| 2 | **Metrik utama:** petugas berhenti memakai buku catatan manual untuk absensi dan peminjaman | Dinilai setelah 2 minggu. Jika masih ada pencatatan paralel, MVP dianggap belum berhasil |
| 3 | ≥ 80% siswa yang datang tercatat di sistem | Dibanding hitungan manual petugas selama seminggu uji coba |
| 4 | Petugas bisa menjawab "buku ini terlambat atau tidak?" dalam < 10 detik | Uji langsung di dashboard |

Tidak ada fitur analitik di aplikasi; semua metrik diukur manual. **[ASUMSI]**

### Non-Goals (di luar MVP)

- Katalog buku untuk siswa, pencarian buku, kategori buku.
- Pengurangan atau penambahan stok otomatis. Butuh katalog dan pemilihan buku, jadi perubahan besar, bukan tweak kecil.
- Validasi judul terhadap katalog. Judul diketik bebas.
- Mode offline penuh (PWA + sinkronisasi).
- Role selain petugas (kepala sekolah, guru, viewer), registrasi akun, dan halaman manajemen akun.
- Denda dan perpanjangan peminjaman.
- Ekspor PDF.
- Login siswa (password).
- Dark mode dan bahasa selain Indonesia.
- Audit log aktivitas petugas. **[ASUMSI]**

---

## 3. Profil Pengguna

### Siswa (pengguna kiosk)

- Seluruh siswa SMAN 2 Pasuruan (sekitar 300–500). **[ASUMSI]** Nama sekolah diambil dari mockup.
- Memakai PC perpustakaan dengan keyboard dan mouse; NIS diketik lewat keyboard.
- Tidak punya akun atau password. Identitas diverifikasi lewat NIS dan konfirmasi "Ini saya", dengan pengawasan fisik petugas sebagai lapisan utama.
- Kebutuhan: selesai dalam hitungan detik, antarmuka jelas, pesan error yang mudah dimengerti.

### Petugas perpustakaan

- 1–2 orang, satu jenis user dengan akses penuh (CRUD).
- Login email dan password lewat Supabase Auth. Akun dibuat manual di Supabase, bukan lewat UI.
- Kebutuhan: melihat kehadiran hari ini, mengetahui buku terlambat dengan cepat, menandai pengembalian dengan satu klik, mengelola data siswa dan buku, merekap laporan.

---

## 4. Alur Utama Kiosk

1. Halaman absensi sudah terbuka (fullscreen) dengan kolom NIS aktif.
2. Siswa mengetik NIS dan menekan Enter atau tombol lanjut.
3. Sistem menampilkan nama siswa dari database. Nama tidak diketik manual.
4. Siswa menekan "Ini saya" (atau "Bukan saya" untuk kembali ke awal).
5. Siswa memilih **Berkunjung** atau **Meminjam buku**.
6. **Berkunjung:** sistem mencatat kehadiran dengan timestamp server.
7. **Meminjam buku:** siswa mengisi judul buku (wajib) dan penulis (opsional), lalu submit. Server mencatat peminjaman, mengisi tanggal pinjam, dan menghitung batas kembali (**+3 hari**).
8. Layar menampilkan hasil (berhasil atau error yang jelas), lalu reset otomatis ke state awal setelah beberapa detik.

---

## 5. Requirement Fungsional

Prioritas: **P0** = wajib agar bisa dipakai di perpustakaan, **P1** = masuk MVP tetapi tidak menahan peluncuran. Pembagian P0/P1 adalah usulan. **[ASUMSI]**

### 5.1 Kiosk Siswa

| ID | Requirement | Prioritas |
|---|---|---|
| K-01 | Halaman kiosk publik dengan input NIS. Fokus otomatis, bisa disubmit dengan Enter. | P0 |
| K-02 | Sistem mencari siswa berdasarkan NIS di server dan menampilkan nama. Siswa mengonfirmasi "Ini saya". | P0 |
| K-03 | NIS tidak ditemukan atau siswa dinonaktifkan: tampilkan pesan jelas dan kembali ke awal. | P0 |
| K-04 | Pilihan "Berkunjung" atau "Meminjam buku" setelah konfirmasi. | P0 |
| K-05 | Berkunjung mencatat kehadiran dengan timestamp server. Satu NIS hanya bisa check-in sekali per hari. Upaya kedua menampilkan pesan bahwa siswa sudah tercatat hari ini. | P0 |
| K-06 | Form peminjaman: judul buku (wajib), penulis (opsional). Tanggal pinjam dan `due_date` diisi server, tidak bisa diubah siswa. | P0 |
| K-07 | Server menolak peminjaman jika siswa sudah punya **2** pinjaman aktif, atau punya minimal 1 buku terlambat. Pesan penolakan menyebut alasannya. | P0 |
| K-08 | Tahan gagal submit: input tidak hilang saat koneksi gagal, error ditampilkan jelas, siswa dapat mencoba lagi. | P0 |
| K-09 | Setelah selesai, layar reset otomatis ke state awal setelah beberapa detik. Durasi **[TERBUKA]**. | P0 |
| K-10 | Reset otomatis juga saat layar dibiarkan tanpa aktivitas di tengah alur, agar data siswa sebelumnya tidak tertinggal di layar. **[ASUMSI]** | P1 |
| K-11 | Peminjaman dianggap juga sebagai kehadiran hari itu: jika siswa belum tercatat hadir, sistem membuatnya otomatis. | P0 |
| K-12 | Siswa yang sudah berkunjung hari ini tetap boleh meminjam di hari yang sama, dan sebaliknya. | P0 |

### 5.2 Dashboard Petugas

| ID | Requirement | Prioritas |
|---|---|---|
| D-01 | Login email/password lewat Supabase Auth. Semua halaman dashboard dilindungi. Tanpa registrasi dan tanpa manajemen akun di UI. | P0 |
| D-02 | Kehadiran hari ini: daftar siswa yang sudah check-in beserta jamnya. Halaman default setelah login. | P0 |
| D-03 | Peminjaman aktif: daftar buku yang sedang dipinjam, badge merah untuk yang terlambat, diurutkan dari yang paling lama terlambat. | P0 |
| D-04 | Tandai dikembalikan: aksi satu klik dari daftar peminjaman, mencatat `returned_at`. Aksi tersering, harus paling cepat diakses. | P0 |
| D-05 | Kelola siswa: tambah, edit, hapus manual, dan impor CSV (nama + NIS) untuk input awal massal. | P0 |
| D-06 | Pencarian atau filter peminjaman aktif berdasarkan nama atau NIS, untuk memenuhi metrik 4 (< 10 detik). **[ASUMSI]** | P1 |
| D-07 | Kelola buku: tambah, edit, hapus judul dan penulis. Ini inventaris terpisah untuk petugas, **tidak ada field stok** dan tidak terhubung ke peminjaman. | P1 |
| D-08 | Rekap dan ekspor CSV: rekap kehadiran dan peminjaman per rentang tanggal. | P1 |
| D-09 | Petugas dapat mengoreksi atau menghapus catatan kehadiran dan peminjaman yang salah. **[ASUMSI]** | P1 |

### 5.3 Aturan Bisnis

- `due_date = tanggal pinjam + 3 hari kalender`, dihitung di server saat transaksi dibuat.
- Status terlambat dihitung saat query, bukan kolom statis: terlambat jika `due_date < hari ini` dan `returned_at` kosong. Tidak memakai cron job.
- Maksimal **2** pinjaman aktif per siswa (dihitung dari baris peminjaman yang belum dikembalikan).
- Peminjaman baru diblokir selama siswa punya minimal 1 buku terlambat.
- Kedua aturan di atas divalidasi di server (fungsi/trigger Postgres), bukan hanya di UI.
- Menghapus siswa yang punya riwayat dilakukan dengan menonaktifkan (soft delete) agar riwayat tidak rusak. **[ASUMSI]**
- NIS harus unik. Impor CSV menolak atau melewati NIS duplikat dan menampilkan ringkasan hasil. **[ASUMSI]**
- "Hari ini" dan "3 hari" dihitung dalam zona waktu WIB (Asia/Jakarta). Hari libur tetap dihitung hari kalender. Buku yang jatuh tempo hari ini **belum** terlambat; terlambat mulai besok. **[ASUMSI]**
- Kunjungan (`attendance`) dan peminjaman (`loans`) disimpan di dua tabel terpisah. **[ASUMSI]** Keputusan desain yang perlu disetujui bertiga.

---

## 6. Desain & Antarmuka

### 6.1 Referensi dari mockup

Mockup yang diunggah adalah satu-satunya referensi visual dan hanya mencakup layar form peminjaman di kiosk:

- Tema ungu/indigo dengan latar ilustrasi ruang perpustakaan.
- Kartu form terang bergaya kaca (glassmorphism) di bagian bawah, dengan ikon buku di tengah atas kartu.
- Logo sekolah di kiri atas, badge "Perpustakaan Digital", judul "SMAN 2 Pasuruan" dengan kata "Pasuruan" berwarna ungu muda, dan tagline.
- Setiap field punya ikon dan label di atasnya. Tombol utama berwarna ungu gradien dengan ikon kirim.
- Footer hak cipta.

Token warna dan font final diturunkan dari mockup oleh tim; nilai hex belum ditetapkan. **[ASUMSI]** Komponen dibangun dengan shadcn/ui yang di-tema ulang agar sesuai gaya ini. Dashboard petugas tidak punya referensi visual; diasumsikan memakai palet ungu yang sama dengan tampilan shadcn/ui yang bersih dan sederhana. **[ASUMSI]**

### 6.2 Ketidaksesuaian mockup dengan keputusan

Perlu diputuskan sebelum desain final:

1. **NISN vs NIS.** Mockup memakai label "NISN" dan placeholder "Masukkan NISN Anda". Wawancara memakai "NIS". Keduanya identitas berbeda. **[TERBUKA]**
2. **Tanggal dan waktu bisa dipilih siswa.** Mockup punya field "Waktu & Tanggal Peminjaman" dengan date picker. Keputusan: tanggal pinjam diisi server dan tidak bisa diubah. Usulan: field dihapus, atau ditampilkan read-only. **[TERBUKA]**
3. **Alur satu layar vs bertahap.** Mockup menaruh NIS dan judul buku dalam satu form. Alur terkonfirmasi: NIS → nama muncul → "Ini saya" → pilih Berkunjung atau Meminjam → form. Perlu layar tambahan.
4. **Belum ada di mockup:** field penulis (opsional), pilihan "Berkunjung", layar konfirmasi nama, layar sukses, layar error (NIS tidak ditemukan, sudah check-in, batas 2 buku, ada buku terlambat, gagal koneksi), dan seluruh dashboard petugas.
5. **Teks perlu dicek.** Tanda kutip pada tagline tampak tidak seimbang. Footer bertuliskan "© 2025" sementara sekarang 2026. Teks final perlu dikonfirmasi.
6. **Keterbacaan.** Placeholder dan teks di atas kartu berlatar kaca tampak kontras rendah. Perlu diuji di layar PC perpustakaan.
7. **Aset.** Logo dan ilustrasi di mockup perlu file sumber terpisah. Latar yang besar harus dioptimasi agar tidak memperlambat kiosk. Ketersediaan file sumber **[TERBUKA]**.

### 6.3 Prinsip UI

- Bahasa Indonesia saja. Tanpa dark mode.
- Dioptimalkan untuk keyboard dan mouse: fokus otomatis, Enter untuk melanjutkan, tombol besar dan jelas.
- Pesan error spesifik dan bisa dipahami siswa, bukan kode teknis.
- Layout PC desktop menjadi target utama. Responsif HP tidak diperlukan untuk kiosk. **[ASUMSI]**

---

## 7. Requirement Non-Fungsional

| Area | Requirement |
|---|---|
| Kecepatan | Alur check-in < 30 detik. Pencarian NIS dan submit terasa instan; target respons server ≤ 2 detik pada kondisi normal. **[ASUMSI]** angka target |
| Keandalan | Wi-Fi sekolah tidak selalu stabil. Form tidak boleh kehilangan input saat gagal, dan retry tidak boleh membuat peminjaman ganda. |
| Keamanan | Aturan bisnis ditegakkan di server. `anon` tidak boleh membaca atau menulis tabel langsung. Hanya `authenticated` (petugas) punya akses penuh lewat RLS. Kunci rahasia tidak pernah dikirim ke browser. |
| Privasi | Data siswa (nama + NIS) hanya terlihat petugas. Kiosk hanya mengembalikan nama untuk satu NIS yang diketik, tidak pernah daftar siswa. |
| Pencegahan abuse | Satu NIS satu check-in per hari. Pembatasan laju pencarian NIS untuk mencegah penelusuran massal. **[ASUMSI]** |
| Kapasitas | 300–500 siswa, 1–2 kiosk, 1–2 petugas. Muat di batas paket gratis (Supabase Free 500 MB DB). |
| Ketersediaan | Hosting hanya Supabase Free dan Vercel Hobby (batasan keras). Risiko proyek Supabase di-pause saat idle, lihat bagian 8. |
| Kompatibilitas | Browser modern di PC perpustakaan. Jenis browser dan OS **[TERBUKA]**. |
| Lokalisasi | Bahasa Indonesia. Zona waktu WIB. |

---

## 8. Catatan Teknis

Stack wajib: Next.js (App Router), TypeScript, TailwindCSS, Supabase (Auth + DB), shadcn/ui. Catatan di bawah adalah usulan awal untuk disepakati tim.

### Arsitektur akses

- **Rute:** `/` (kiosk, publik), `/login`, dan `/dashboard/*` (dilindungi). Proteksi dashboard lewat middleware dan sesi Supabase Auth (paket `@supabase/ssr`).
- **Kiosk tanpa login** tetap butuh akses data. Jangan membuka tabel `students` ke `anon`. Usulan: kiosk memanggil Server Action atau Route Handler yang memanggil fungsi Postgres (RPC). Fungsi itu hanya mengembalikan nama untuk satu NIS, mencatat kehadiran, dan membuat peminjaman. Jika memakai service role key, key itu hanya ada di environment server.
- **RLS:** `authenticated` boleh semua operasi, `anon` tidak boleh apa-apa. RLS membatasi akses; aturan bisnis ada di fungsi/trigger.

### Draf skema (disepakati bertiga di minggu 1)

- `students`: id, nis (unik), name, is_active, created_at. Kolom kelas tidak ada di MVP. **[ASUMSI]**
- `attendance`: id, student_id, attended_on (date, WIB), checked_in_at (timestamptz), dengan constraint unik (student_id, attended_on).
- `loans`: id, student_id, title, author (nullable), borrowed_at (default `now()`), `due_date` (dihitung server, **+3 hari** dalam WIB), returned_at (nullable), `idempotency_key` (unik).
- `books`: id, title, author. Inventaris terpisah, tanpa relasi ke `loans`, **tanpa field stok**.
- View atau query status: terlambat = `due_date < (now() at time zone 'Asia/Jakarta')::date AND returned_at IS NULL`.

### Hal yang perlu diperhatikan

- **Aturan 2 buku dan blokir terlambat** diimplementasikan di satu fungsi Postgres yang mengunci baris siswa saat memeriksa dan menyisipkan, agar dua kiosk tidak bisa meloloskan pinjaman ketiga secara bersamaan.
- **Retry aman:** form kiosk membuat kunci idempotensi (client-generated) per percobaan submit, sehingga pengiriman ulang setelah respons hilang tidak membuat peminjaman ganda. **Keputusan yang perlu disepakati bertiga di minggu 1**; memengaruhi skema `loans` (kolom `idempotency_key` unik).
- **Check-in ganda:** constraint unik di `attendance` dan penanganan konflik di fungsi, bukan hanya pengecekan di UI.
- **Impor CSV:** diproses di server, memvalidasi format dan duplikat, melaporkan baris yang ditolak.
- **Ekspor CSV:** dibuat di server dari rentang tanggal yang dipilih.
- **Supabase Free:** proyek dapat di-pause otomatis saat tidak aktif, dan libur sekolah bisa memicu ini. Perilaku dan batas waktunya perlu diverifikasi ke dokumentasi terbaru; mitigasinya (pengecekan berkala atau prosedur membangunkan proyek) belum diputuskan. **[TERBUKA]**
- **Vercel Hobby** diperuntukkan non-komersial. Diasumsikan proyek sekolah memenuhi syarat; syaratnya perlu dicek. **[ASUMSI]**
- **Mode kiosk** (fullscreen, pembatasan keyboard) diatur di level browser dan OS PC, bukan oleh aplikasi.
- **Tipe:** hasilkan tipe TypeScript dari skema Supabase agar ketiga developer memakai kontrak data yang sama.

---

## 9. Pembagian Kerja & Jadwal

Tim: **3 developer** dibantu Claude, tanpa desainer atau QA terpisah. Waktu **4–5 minggu** paruh waktu (sekitar 15–20 jam per minggu per orang), siap dipakai di akhir minggu ke-5.

| Orang | Tanggung jawab |
|---|---|
| 1 | Kiosk siswa: absensi dan form peminjaman |
| 2 | Dashboard petugas: CRUD siswa, CRUD buku, penandaan pengembalian |
| 3 | Laporan dan ekspor, auth dan RLS, setup Supabase |

### Usulan tahapan **[ASUMSI]**

- **Minggu 1:** sepakati skema `students`, `books`, `loans`, `attendance`; setup Supabase, Vercel, dan kerangka proyek; putuskan pertanyaan terbuka yang memengaruhi skema (termasuk idempotency key).
- **Minggu 2–3:** pengembangan paralel kiosk, dashboard, dan laporan.
- **Minggu 4:** integrasi, pengujian aturan bisnis dan koneksi tidak stabil di PC perpustakaan.
- **Minggu 5:** impor data siswa, uji coba terbatas, perbaikan, peluncuran.
- **Setelah peluncuran:** 1 minggu pengukuran waktu check-in dan cakupan siswa tercatat, 2 minggu penilaian metrik utama.

---

## 10. Pertanyaan Terbuka

### Keamanan dan penyalahgunaan

1. Pencegahan tambahan terhadap pemakaian NIS teman: PIN singkat per siswa atau konfirmasi petugas? Saat ini hanya pengawasan fisik.
2. Apakah nama ditampilkan penuh di layar konfirmasi, atau disamarkan sebagian? Nama penuh memudahkan orang menebak NIS orang lain.

### Aturan peminjaman

3. Apakah ada kebijakan berbeda per kelas, perpanjangan, atau denda? **Batas 3 hari dan maks 2 buku sudah final untuk MVP.**
4. Apakah petugas boleh membuat peminjaman manual dari dashboard, termasuk dengan tanggal pinjam mundur? Tanggal pinjam untuk peminjaman dari kiosk sudah final: selalu dari server (`now()`), tidak bisa diubah siswa.
5. Bagaimana petugas mengoreksi kesalahan input siswa (kehadiran atau peminjaman keliru)?

### Data dan katalog

6. NIS atau NISN yang dipakai siswa? (mockup memakai NISN.)
7. Dari mana data siswa awal diambil, dan apa format CSV-nya? Apakah perlu kolom kelas untuk rekap?
8. Bagaimana siswa lulus atau pindah ditangani setiap tahun ajaran?
9. Stok otomatis (butuh katalog dan pemilihan buku): di luar MVP, apakah dijadwalkan nanti?
10. Rekap "buku paling sering dipinjam" butuh normalisasi judul atau pencocokan manual oleh petugas. Dibutuhkan atau tidak?

### Teknis dan operasional

11. Mitigasi proyek Supabase Free yang di-pause saat libur.
12. Mode offline penuh (PWA + sinkronisasi): apakah perlu setelah MVP?
13. Ekspor PDF: apakah dibutuhkan?
14. Browser, OS, dan resolusi layar PC kiosk.
15. Durasi reset otomatis dan batas idle di kiosk.
16. Jam operasional perpustakaan: apakah check-in di luar jam operasional ditolak?
17. Kebijakan retensi dan izin sekolah untuk menyimpan data siswa di layanan pihak ketiga.

### Desain

18. Keputusan atas field tanggal di mockup, teks tagline dan footer, serta ketersediaan file logo dan ilustrasi.

---

## Lampiran: Ringkasan Perubahan dari Draft v0.1

| # | Bagian | Perubahan |
|---|---|---|
| 1 | Judul Section 2 | Typo "TuJuan" → "Tujuan" |
| 2 | Section 2 Tujuan #3, 5.3, K-07, skema `loans` | Angka **3 hari / maks 2 buku** dipastikan konsisten di seluruh dokumen |
| 3 | D-07 & skema `books` | Field stok **dihapus**; dinyatakan inventaris terpisah tanpa relasi ke peminjaman |
| 4 | K-11, K-12 | Tanda **[ASUMSI]** dihapus — kini keputusan final |
| 5 | Section 8 idempotency | Status dinaikkan dari "usulan" menjadi **keputusan minggu 1**; kolom `idempotency_key` masuk draf skema |
| 6 | Section 10 no. 4 | Tanggal pinjam dinyatakan final dari server; pertanyaan disempitkan ke peminjaman manual |
| 7 | Section 10 no. 3 | Ditegaskan batas 3 hari & maks 2 buku final untuk MVP |
| 8 | Status dokumen | Draft v0.1 → **Final v1.0** |