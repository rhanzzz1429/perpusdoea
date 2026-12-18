"use client";

import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/dashboard/table";
import { formatWibTime } from "@/components/dashboard/formatWib";
import { downloadRiwayatCsv } from "@/components/dashboard/riwayatCsv";
import { MobileRiwayatKunjunganCards } from "@/components/dashboard/MobileRiwayatKunjunganCards";
import type { VisitHistory } from "@/components/dashboard/useRiwayat";

function dateWib(value: string) {
  return new Intl.DateTimeFormat("id-ID", { timeZone: "Asia/Jakarta", dateStyle: "medium" }).format(new Date(value));
}
export function RiwayatKunjungan({ items, loading, error, onRetry }: {
  items: VisitHistory[]; loading: boolean; error: string | null; onRetry: () => void;
}) {
  const exportCsv = () => downloadRiwayatCsv("riwayat-kunjungan.csv", [
    ["Nama", "NIS", "Waktu check-in (WIB)"],
    ...items.map((item) => [item.student, item.nis, `${dateWib(item.checkedInAt)} ${formatWibTime(item.checkedInAt)}`]),
  ]);
  return (
    <Card>
      <CardHeader className="flex flex-col items-stretch gap-3 md:flex-row md:items-center md:justify-between">
        <CardTitle>Riwayat Kunjungan</CardTitle>
        <Button className="w-full md:w-auto" variant="outline" onClick={exportCsv} disabled={loading || !items.length}>
          <Download /> Ekspor CSV
        </Button>
      </CardHeader>
      <CardContent className="min-w-0 px-3 md:px-6">
        {loading ? <p className="py-8 text-center text-sm text-slate-500">Memuat riwayat...</p>
          : error ? <div className="py-8 text-center text-sm text-red-700">{error} <button onClick={onRetry}>Coba lagi</button></div>
            : <>
              <div className="space-y-3 md:hidden"><MobileRiwayatKunjunganCards items={items} /></div>
              <div className="hidden md:block"><Table><TableHeader><TableRow><TableHead>Nama</TableHead><TableHead>NIS</TableHead><TableHead>Check-in (WIB)</TableHead></TableRow></TableHeader>
                <TableBody>{items.map((item) => <TableRow key={item.id}>
                  <TableCell>{item.student}</TableCell><TableCell>{item.nis}</TableCell>
                  <TableCell>{dateWib(item.checkedInAt)} {formatWibTime(item.checkedInAt)}</TableCell>
                </TableRow>)}</TableBody></Table></div>
            </>}
        {!loading && !error && !items.length && <p className="py-6 text-center text-sm text-slate-500">Tidak ada riwayat kunjungan pada rentang ini.</p>}
      </CardContent>
    </Card>
  );
}
