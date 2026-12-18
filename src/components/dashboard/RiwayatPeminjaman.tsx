"use client";

import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/dashboard/table";
import { formatWibTime } from "@/components/dashboard/formatWib";
import { downloadRiwayatCsv } from "@/components/dashboard/riwayatCsv";
import { StatusBadge } from "@/components/dashboard/StatusBadge";
import { formatTanggalWib } from "@/components/dashboard/loanDates";
import { MobileRiwayatPeminjamanCards } from "@/components/dashboard/MobileRiwayatPeminjamanCards";
import type { LoanHistory } from "@/components/dashboard/useRiwayat";

const whenWib = (value: string) => `${formatTanggalWib(value)} ${formatWibTime(value)}`;
export function RiwayatPeminjaman({ items, loading, error, onRetry }: {
  items: LoanHistory[]; loading: boolean; error: string | null; onRetry: () => void;
}) {
  const exportCsv = () => downloadRiwayatCsv("riwayat-peminjaman.csv", [
    ["Nama", "NIS", "Judul", "Penulis", "Dipinjam (WIB)", "Jatuh tempo", "Dikembalikan (WIB)", "Status"],
    ...items.map((item) => [item.student, item.nis, item.title, item.author, whenWib(item.borrowedAt),
      formatTanggalWib(item.dueDate), item.returnedAt ? whenWib(item.returnedAt) : "-", item.status]),
  ]);
  return (
    <Card>
      <CardHeader className="flex flex-col items-stretch gap-3 md:flex-row md:items-center md:justify-between">
        <CardTitle>Riwayat Peminjaman</CardTitle>
        <Button className="w-full md:w-auto" variant="outline" onClick={exportCsv} disabled={loading || !items.length}>
          <Download /> Ekspor CSV
        </Button>
      </CardHeader>
      <CardContent className="min-w-0 px-3 md:px-6">
        {loading ? <p className="py-8 text-center text-sm text-slate-500">Memuat riwayat...</p>
          : error ? <div className="py-8 text-center text-sm text-red-700">{error} <button onClick={onRetry}>Coba lagi</button></div>
            : <>
              <div className="space-y-3 md:hidden"><MobileRiwayatPeminjamanCards items={items} /></div>
              <div className="hidden md:block"><Table><TableHeader><TableRow><TableHead>Siswa</TableHead><TableHead>Buku</TableHead><TableHead>Dipinjam</TableHead><TableHead>Jatuh tempo</TableHead><TableHead>Dikembalikan</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
                <TableBody>{items.map((item) => <TableRow key={item.id}>
                  <TableCell>{item.student}<br /><span className="text-xs text-slate-500">{item.nis}</span></TableCell>
                  <TableCell>{item.title}<br /><span className="text-xs text-slate-500">{item.author}</span></TableCell>
                  <TableCell>{whenWib(item.borrowedAt)}</TableCell><TableCell>{formatTanggalWib(item.dueDate)}</TableCell>
                  <TableCell>{item.returnedAt ? whenWib(item.returnedAt) : "-"}</TableCell>
                  <TableCell><StatusBadge status={item.status} /></TableCell>
                </TableRow>)}</TableBody></Table></div>
            </>}
        {!loading && !error && !items.length && <p className="py-6 text-center text-sm text-slate-500">Tidak ada riwayat peminjaman pada rentang ini.</p>}
      </CardContent>
    </Card>
  );
}
