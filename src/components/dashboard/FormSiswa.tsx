"use client";

import { useState, type FormEvent } from "react";
import { LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/dashboard/dialog";
import type { SaveSiswaInput, SiswaRow } from "@/components/dashboard/siswaActions";

type FormSiswaProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  student: SiswaRow | null;
  onSave: (input: SaveSiswaInput) => Promise<{ ok: boolean; error?: string }>;
};

export function FormSiswa({ open, onOpenChange, student, onSave }: FormSiswaProps) {
  const [fullName, setFullName] = useState(student?.full_name ?? "");
  const [nis, setNis] = useState(student?.nis ?? "");
  const [className, setClassName] = useState(student?.class_name ?? "");
  const [isActive, setIsActive] = useState(student?.is_active ?? true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    const res = await onSave({
      id: student?.id, nis, full_name: fullName, class_name: className, is_active: isActive,
    });
    setSubmitting(false);
    if (res.ok) onOpenChange(false);
    else setError(res.error ?? "Terjadi kesalahan saat menyimpan.");
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{student ? "Edit Data Siswa" : "Tambah Siswa Baru"}</DialogTitle>
          <DialogDescription>
            {student ? "Perbarui informasi siswa di bawah ini." : "Masukkan nama, NIS unik, dan kelas siswa."}
          </DialogDescription>
        </DialogHeader>
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-slate-700" htmlFor="full_name">Nama Lengkap</label>
            <input
              id="full_name"
              className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Contoh: Ahmad Fauzi"
              required
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-slate-700" htmlFor="nis">NIS</label>
            <input
              id="nis"
              className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20"
              value={nis}
              onChange={(e) => setNis(e.target.value)}
              placeholder="Contoh: 2026001"
              required
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-slate-700" htmlFor="class_name">Kelas</label>
            <input
              id="class_name"
              className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20"
              value={className}
              onChange={(e) => setClassName(e.target.value)}
              placeholder="Contoh: XI IPA 2"
              required
            />
          </div>
          {student && (
            <label className="flex items-center gap-2 text-sm text-slate-700">
              <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} className="size-4 accent-indigo-700" />
              <span>Siswa aktif (boleh absen & meminjam)</span>
            </label>
          )}
          {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">{error}</p>}
          <DialogFooter>
            <DialogClose render={<Button type="button" variant="outline" />}>Batal</DialogClose>
            <Button className="bg-indigo-700 text-white hover:bg-indigo-800" disabled={submitting} type="submit">
              {submitting && <LoaderCircle className="size-4 animate-spin" />}
              <span>{submitting ? "Menyimpan..." : "Simpan"}</span>
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
