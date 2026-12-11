# Perpustakaan — Fondasi Proyek

## Setup
1. `cp .env.example .env.local` lalu isi kredensial Supabase.
2. Jalankan migrasi SQL (lihat `docs/migration.sql`) via Dashboard → SQL Editor.
3. `npx supabase login && npx supabase gen types typescript --project-id <REF> --schema public > src/lib/supabase/types.ts`
4. `npm run dev`

## Pembagian Folder
- **Dev 1 — Kiosk**: `src/app/(kiosk)/`, `src/components/kiosk/`, `src/features/attendance/`
- **Dev 2 — Petugas**: `src/app/(petugas)/`, `src/components/petugas/`, `src/features/loans/`, `src/features/books/`, `src/features/students/`
- **Dev 3 — Shared/Infra**: `src/lib/`, `src/components/ui/`, `src/app/api/`, `src/types/`, file root

## Aturan Shared
File shared (`src/lib/`, `src/components/ui/`, `src/app/api/`, `src/types/`, `package.json`, config root) **hanya diubah Dev 3**.
Dev 1 & 2 mengajukan perubahan via issue/PR ke Dev 3.

## Kontrak RPC
Lihat `docs/rpc-contract.md`. Jangan menambah/mengubah RPC tanpa persetujuan Dev 3.