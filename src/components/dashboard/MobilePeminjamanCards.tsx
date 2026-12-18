import { CheckCircle2, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { PeminjamanItem } from "@/components/dashboard/usePeminjaman";

type Props = {
  items: PeminjamanItem[]; returningId: string | null;
  onConfirmReturn: (loan: PeminjamanItem) => void;
};
export function MobilePeminjamanCards({ items, returningId, onConfirmReturn }: Props) {
  return items.map((item) => {
    const overdue = item.hariTerlambat > 0;
    const busy = returningId === item.id;
    return <Card key={item.id}><CardContent className="space-y-3 p-4">
      <div><h3 className="font-semibold text-slate-900">{item.judulBuku}</h3>
        <p className="text-sm text-slate-600">{item.namaSiswa} · NIS {item.nis}</p></div>
      <p className="text-sm text-slate-600">Dipinjam: {item.waktuPinjam}</p>
      <p className="text-sm text-slate-600">Tenggat: {item.tenggatWaktu}</p>
      <span className={overdue ? "inline-flex rounded-full bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-700" : "inline-flex rounded-full bg-emerald-50 px-2.5 py-1 text-xs text-emerald-700"}>
        {overdue ? `Terlambat ${item.hariTerlambat} Hari` : "Dipinjam"}
      </span>
      <Button className="w-full bg-indigo-700 text-white hover:bg-indigo-800" disabled={busy}
        onClick={() => onConfirmReturn(item)} type="button">
        {busy ? <LoaderCircle className="animate-spin" /> : <CheckCircle2 />}
        {busy ? "Memproses..." : "Konfirmasi Kembali"}
      </Button>
    </CardContent></Card>;
  });
}
