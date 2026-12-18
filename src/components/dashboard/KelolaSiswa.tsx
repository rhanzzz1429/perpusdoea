"use client";

import { useMemo, useState } from "react";
import { Plus, Search, Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FormSiswa } from "@/components/dashboard/FormSiswa";
import { ImporCsvModal } from "@/components/dashboard/ImporCsvModal";
import { TabelSiswa } from "@/components/dashboard/TabelSiswa";
import { useSiswa } from "@/components/dashboard/useSiswa";
import type { SiswaRow } from "@/components/dashboard/siswaActions";

export function KelolaSiswa() {
  const { students, isLoading, errorMessage, notice, clearNotice, refresh, save, remove, importCsv } = useSiswa();
  const [search, setSearch] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [csvOpen, setCsvOpen] = useState(false);
  const [editing, setEditing] = useState<SiswaRow | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return students;
    return students.filter((s) => s.full_name.toLowerCase().includes(q) || s.nis.toLowerCase().includes(q));
  }, [students, search]);

  async function handleDelete(student: SiswaRow) {
    if (!window.confirm(`Hapus / nonaktifkan siswa "${student.full_name}" (NIS ${student.nis})?`)) return;
    setDeletingId(student.id);
    await remove(student);
    setDeletingId(null);
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Kelola Siswa</h1>
          <p className="text-sm text-slate-500">Total {students.length} siswa terdaftar di perpustakaan.</p>
        </div>
        <div className="flex w-full flex-col gap-2 md:w-auto md:flex-row">
          <Button variant="outline" className="h-9 w-full border-indigo-200 bg-white text-indigo-800 hover:bg-indigo-50 md:w-auto" onClick={() => setCsvOpen(true)} type="button">
            <Upload className="size-4" />
            <span>Impor CSV</span>
          </Button>
          <Button className="h-9 w-full bg-indigo-700 text-white hover:bg-indigo-800 md:w-auto" onClick={() => { setEditing(null); setFormOpen(true); }} type="button">
            <Plus className="size-4" />
            <span>Tambah Siswa</span>
          </Button>
        </div>
      </div>

      {notice && (
        <div className="flex items-center justify-between rounded-lg border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-sm text-indigo-900">
          <span>{notice}</span>
          <button aria-label="Tutup pemberitahuan" className="text-indigo-700 hover:text-indigo-950" onClick={clearNotice} type="button">
            <X className="size-4" />
          </button>
        </div>
      )}

      <div className="relative max-w-sm">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
        <input
          className="h-10 w-full rounded-lg border border-slate-200 bg-white pr-3 pl-9 text-sm outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20"
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari nama atau NIS..."
          value={search}
        />
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <TabelSiswa
          deletingId={deletingId}
          errorMessage={errorMessage}
          isLoading={isLoading}
          onDelete={(s) => void handleDelete(s)}
          onEdit={(s) => { setEditing(s); setFormOpen(true); }}
          onRetry={refresh}
          students={filtered}
        />
      </div>

      <FormSiswa key={editing?.id ?? (formOpen ? "new-open" : "new-closed")} open={formOpen} onOpenChange={setFormOpen} onSave={save} student={editing} />
      <ImporCsvModal key={csvOpen ? "csv-open" : "csv-closed"} open={csvOpen} onOpenChange={setCsvOpen} onImport={importCsv} />
    </section>
  );
}
