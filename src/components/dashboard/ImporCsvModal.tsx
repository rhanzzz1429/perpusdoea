"use client";

import { useState, type ChangeEvent } from "react";
import { FileSpreadsheet, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/dashboard/dialog";
import { parseStudentsCsv, type ParsedStudentRow, type SkippedCsvRow } from "@/lib/dashboard/importCsv";

type ImportResult = {
  inserted: number;
  skippedCsv: SkippedCsvRow[];
  skippedDb: string[];
};

type ImporCsvModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onImport: (rows: ParsedStudentRow[]) => Promise<
    | { ok: true; inserted: number; skippedDb: string[] }
    | { ok: false; error: string }
  >;
};

export function ImporCsvModal({ open, onOpenChange, onImport }: ImporCsvModalProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ImportResult | null>(null);

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setLoading(true);
    setError(null);
    setResult(null);
    const text = await file.text();
    const parsed = parseStudentsCsv(text);

    if (parsed.validRows.length === 0 && parsed.skippedRows.length === 0) {
      setError("File CSV kosong atau format tidak terbaca.");
      setLoading(false);
      return;
    }

    const res = await onImport(parsed.validRows);
    setLoading(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setResult({ inserted: res.inserted, skippedCsv: parsed.skippedRows, skippedDb: res.skippedDb });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Impor Data Siswa (CSV)</DialogTitle>
          <DialogDescription>
            Format kolom: <code className="text-indigo-700">nama, nis, kelas</code> (kelas opsional). NIS duplikat akan dilewati otomatis.
          </DialogDescription>
        </DialogHeader>
        <label className="flex cursor-pointer flex-col items-center gap-2 rounded-xl border border-dashed border-indigo-200 bg-indigo-50/40 p-6 text-center transition hover:bg-indigo-50">
          {loading ? <LoaderCircle className="size-7 animate-spin text-indigo-700" /> : <FileSpreadsheet className="size-7 text-indigo-700" />}
          <span className="text-sm font-medium text-indigo-950">
            {loading ? "Memproses file CSV..." : "Pilih file .csv dari komputer"}
          </span>
          <input accept=".csv,text/csv" className="hidden" disabled={loading} onChange={handleFileChange} type="file" />
        </label>
        {error && <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">{error}</p>}
        {result && (
          <div className="mt-3 space-y-1 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700">
            <p className="font-semibold text-indigo-900">Ringkasan Impor:</p>
            <p>• Berhasil ditambahkan: <strong>{result.inserted}</strong> siswa</p>
            <p>• Dilewati (NIS sudah ada di database): <strong>{result.skippedDb.length}</strong></p>
            <p>• Dilewati (duplikat/tidak valid di CSV): <strong>{result.skippedCsv.length}</strong></p>
          </div>
        )}
        <DialogFooter>
          <DialogClose render={<Button type="button" variant="outline" />}>Tutup</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
