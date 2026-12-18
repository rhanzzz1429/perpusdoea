import { Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { SiswaRow } from "@/components/dashboard/siswaActions";

type Props = {
  students: SiswaRow[]; deletingId: string | null;
  onEdit: (student: SiswaRow) => void; onDelete: (student: SiswaRow) => void;
};
export function MobileSiswaCards({ students, deletingId, onEdit, onDelete }: Props) {
  return students.map((student) => (
    <Card key={student.id}>
      <CardContent className="space-y-3 p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold text-slate-900">{student.full_name}</h3>
          <span className={student.is_active ? "rounded-full bg-emerald-50 px-2 py-1 text-xs text-emerald-700" : "rounded-full bg-slate-100 px-2 py-1 text-xs text-slate-600"}>
            {student.is_active ? "Aktif" : "Nonaktif"}
          </span>
        </div>
        <p className="text-sm text-slate-600">NIS: {student.nis}</p>
        <p className="text-sm text-slate-600">Kelas: {student.class_name}</p>
        <div className="flex gap-2">
          <Button className="flex-1" variant="outline" onClick={() => onEdit(student)} type="button"><Pencil /> Edit</Button>
          <Button className="flex-1" variant="destructive" disabled={deletingId === student.id} onClick={() => onDelete(student)} type="button"><Trash2 /> Hapus</Button>
        </div>
      </CardContent>
    </Card>
  ));
}
