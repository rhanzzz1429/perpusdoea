import { Card, CardContent } from "@/components/ui/card";
import { formatWibTime } from "@/components/dashboard/formatWib";
import type { VisitHistory } from "@/components/dashboard/useRiwayat";

function dateWib(value: string) {
  return new Intl.DateTimeFormat("id-ID", { timeZone: "Asia/Jakarta", dateStyle: "medium" }).format(new Date(value));
}
export function MobileRiwayatKunjunganCards({ items }: { items: VisitHistory[] }) {
  return items.map((item) => <Card key={item.id}><CardContent className="space-y-2 p-4">
    <h3 className="font-semibold text-slate-900">{item.student}</h3>
    <p className="text-sm text-slate-500">NIS: {item.nis}</p>
    <p className="text-sm text-indigo-800">Check-in: {dateWib(item.checkedInAt)} {formatWibTime(item.checkedInAt)}</p>
  </CardContent></Card>);
}
