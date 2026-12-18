"use client";

import { AlertCircle, LoaderCircle, Pencil, Trash2, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MobileSiswaCards } from "@/components/dashboard/MobileSiswaCards";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/dashboard/table";
import type { SiswaRow } from "@/components/dashboard/siswaActions";

type TabelSiswaProps = {
  students: SiswaRow[];
  isLoading: boolean;
  errorMessage: string | null;
  deletingId: string | null;
  onRetry: () => void;
  onEdit: (student: SiswaRow) => void;
  onDelete: (student: SiswaRow) => void;
};

export function TabelSiswa({
  students, isLoading, errorMessage, deletingId, onRetry, onEdit, onDelete,
}: TabelSiswaProps) {
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-16 text-slate-500">
        <LoaderCircle className="size-6 animate-spin text-indigo-700" />
        <p className="text-sm">Memuat daftar siswa...</p>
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
  if (students.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 px-6 py-16 text-center">
        <Users className="size-7 text-indigo-700" />
        <p className="text-sm font-medium text-slate-800">Belum ada data siswa.</p>
        <p className="text-xs text-slate-500">Tambahkan siswa secara manual atau impor file CSV.</p>
      </div>
    );
  }
  return (
    <>
      <div className="space-y-3 p-3 md:hidden">
        <MobileSiswaCards students={students} deletingId={deletingId} onEdit={onEdit} onDelete={onDelete} />
      </div>
      <div className="hidden md:block">
        <Table>
          <TableHeader className="bg-slate-50/80">
            <TableRow className="hover:bg-slate-50/80">
              <TableHead>Nama Siswa</TableHead><TableHead>NIS</TableHead><TableHead>Kelas</TableHead>
              <TableHead>Status</TableHead><TableHead className="text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>{students.map((student) => (
            <TableRow key={student.id}>
              <TableCell className="font-medium text-slate-900">{student.full_name}</TableCell>
              <TableCell className="font-mono text-xs text-slate-600">{student.nis}</TableCell>
              <TableCell className="text-slate-600">{student.class_name}</TableCell>
              <TableCell><span className={student.is_active
                ? "rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700"
                : "rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600"}>
                {student.is_active ? "Aktif" : "Nonaktif"}
              </span></TableCell>
              <TableCell className="text-right"><div className="inline-flex items-center gap-1.5">
                <Button size="icon-sm" variant="outline" onClick={() => onEdit(student)} title="Edit siswa" type="button"><Pencil className="size-3.5 text-indigo-700" /></Button>
                <Button size="icon-sm" variant="destructive" disabled={deletingId === student.id} onClick={() => onDelete(student)} title="Hapus siswa" type="button"><Trash2 className="size-3.5" /></Button>
              </div></TableCell>
            </TableRow>
          ))}</TableBody>
        </Table>
      </div>
    </>
  );
}
