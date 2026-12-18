import { Clock } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import type { KehadiranItem } from "@/components/dashboard/useKehadiran";

export function MobileKehadiranCards({ items }: { items: KehadiranItem[] }) {
  return items.map((item) => (
    <Card key={item.id}>
      <CardContent className="space-y-2 p-4">
        <h3 className="font-semibold text-slate-900">{item.namaSiswa}</h3>
        <p className="text-sm text-slate-500">NIS: {item.nis}</p>
        <p className="flex items-center gap-2 text-sm text-indigo-800">
          <Clock className="size-4" /> Check-in: {item.jamKehadiran}
        </p>
      </CardContent>
    </Card>
  ));
}
