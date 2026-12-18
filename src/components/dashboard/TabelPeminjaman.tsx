"use client";

import { AlertCircle, BookCheck, CheckCircle2, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MobilePeminjamanCards } from "@/components/dashboard/MobilePeminjamanCards";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/dashboard/table";
import type { PeminjamanItem } from "@/components/dashboard/usePeminjaman";

type TabelPeminjamanProps = {
  items: PeminjamanItem[];
  isLoading: boolean;
  errorMessage: string | null;
  returningId: string | null;
  onRetry: () => void;
  onConfirmReturn: (loan: PeminjamanItem) => void;
};

export function TabelPeminjaman({
  items, isLoading, errorMessage, returningId, onRetry, onConfirmReturn,
}: TabelPeminjamanProps) {
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-16 text-slate-500">
        <LoaderCircle className="size-6 animate-spin text-indigo-700" />
        <p className="text-sm">Memuat daftar peminjaman aktif...</p>
      </div>
    );
  }
  if (errorMessage) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 px-6 py-14 text-center">
        <AlertCircle className="size-6 text-red-600" />
        <p className="text-sm text-slate-700">{errorMessage}</p>
        <Button variant="outline" onClick={onRetry} type="button">Coba Lagi</Button>
      </div>
    );
  }
  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 px-6 py-16 text-center">
        <BookCheck className="size-7 text-indigo-700" />
        <p className="text-sm font-medium text-slate-800">Tidak ada peminjaman aktif saat ini.</p>
        <p className="text-xs text-slate-500">Semua buku pinjaman sudah dikembalikan.</p>
      </div>
    );
  }
  return (
    <>
      <div className="space-y-3 p-3 md:hidden">
        <MobilePeminjamanCards items={items} returningId={returningId} onConfirmReturn={onConfirmReturn} />
      </div>
      <div className="hidden md:block">
        <Table>
          <TableHeader className="bg-slate-50/80">
            <TableRow className="hover:bg-slate-50/80">
              <TableHead>Nama Siswa</TableHead><TableHead>NIS</TableHead><TableHead>Judul Buku</TableHead>
              <TableHead>Waktu Peminjaman</TableHead><TableHead>Tenggat Waktu</TableHead>
              <TableHead>Status</TableHead><TableHead className="text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>{items.map((item) => {
            const isOverdue = item.hariTerlambat > 0;
            const isBusy = returningId === item.id;
            return <TableRow key={item.id}>
              <TableCell className="font-medium text-slate-900">{item.namaSiswa}</TableCell>
              <TableCell className="font-mono text-xs text-slate-600">{item.nis}</TableCell>
              <TableCell className="max-w-[220px] truncate text-slate-800" title={item.judulBuku}>{item.judulBuku}</TableCell>
              <TableCell className="text-xs text-slate-600">{item.waktuPinjam}</TableCell>
              <TableCell className="text-xs font-medium text-slate-700">{item.tenggatWaktu}</TableCell>
              <TableCell><span className={isOverdue
                ? "inline-flex rounded-full border border-red-200 bg-red-50 px-2.5 py-0.5 text-xs font-semibold text-red-700"
                : "inline-flex rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700"}>
                {isOverdue ? `Terlambat ${item.hariTerlambat} Hari` : "Dipinjam"}
              </span></TableCell>
              <TableCell className="text-right">
                <Button className="bg-indigo-700 text-white hover:bg-indigo-800" disabled={isBusy}
                  onClick={() => onConfirmReturn(item)} size="sm" type="button">
                  {isBusy ? <LoaderCircle className="size-3.5 animate-spin" /> : <CheckCircle2 className="size-3.5" />}
                  <span>{isBusy ? "Memproses..." : "Konfirmasi Kembali"}</span>
                </Button>
              </TableCell>
            </TableRow>;
          })}</TableBody>
        </Table>
      </div>
    </>
  );
}
