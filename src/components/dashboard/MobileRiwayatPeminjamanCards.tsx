import { Card, CardContent } from "@/components/ui/card";
import { StatusBadge } from "@/components/dashboard/StatusBadge";
import { formatWibTime } from "@/components/dashboard/formatWib";
import { formatTanggalWib } from "@/components/dashboard/loanDates";
import type { LoanHistory } from "@/components/dashboard/useRiwayat";

const whenWib = (value: string) => `${formatTanggalWib(value)} ${formatWibTime(value)}`;
export function MobileRiwayatPeminjamanCards({ items }: { items: LoanHistory[] }) {
  return items.map((item) => <Card key={item.id}><CardContent className="space-y-2 p-4">
    <div className="flex items-start justify-between gap-2">
      <div className="min-w-0"><h3 className="break-words font-semibold text-slate-900">{item.title}</h3>
        <p className="break-words text-sm text-slate-500">{item.author || "Penulis tidak diketahui"}</p></div>
      <StatusBadge status={item.status} />
    </div>
    <p className="text-sm text-slate-700">{item.student} · NIS {item.nis}</p>
    <p className="text-sm text-slate-600">Dipinjam: {whenWib(item.borrowedAt)}</p>
    <p className="text-sm text-slate-600">Jatuh tempo: {formatTanggalWib(item.dueDate)}</p>
    {item.returnedAt && <p className="text-sm text-slate-600">Dikembalikan: {whenWib(item.returnedAt)}</p>}
  </CardContent></Card>);
}
