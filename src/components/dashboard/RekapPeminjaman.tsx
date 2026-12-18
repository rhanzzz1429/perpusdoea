"use client";

import { useMemo, useState } from "react";
import { AlertTriangle, BookOpen, RefreshCw, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TabelPeminjaman } from "@/components/dashboard/TabelPeminjaman";
import { usePeminjaman } from "@/components/dashboard/usePeminjaman";

export function RekapPeminjaman() {
  const {
    items, isLoading, errorMessage, notice, returningId,
    clearNotice, refresh, konfirmasiKembali,
  } = usePeminjaman();
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (i) => i.namaSiswa.toLowerCase().includes(q) || i.nis.toLowerCase().includes(q),
    );
  }, [items, search]);

  const overdueCount = useMemo(
    () => items.filter((i) => i.hariTerlambat > 0).length,
    [items],
  );

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Rekap Peminjaman</h1>
          <p className="text-sm text-slate-500">Daftar buku yang sedang dipinjam (diurutkan dari tenggat terlama).</p>
        </div>
        <div className="flex flex-col items-stretch gap-2 md:flex-row md:flex-wrap md:items-center">
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-medium text-indigo-900">
            <BookOpen className="size-4 text-indigo-700" />
            {items.length} Aktif
          </span>
          {overdueCount > 0 && (
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700">
              <AlertTriangle className="size-4" />
              {overdueCount} Terlambat
            </span>
          )}
          <Button
            variant="outline"
            className="h-9 w-full border-slate-200 bg-white text-slate-700 hover:border-indigo-200 hover:bg-indigo-50 md:w-auto"
            disabled={isLoading}
            onClick={refresh}
            type="button"
          >
            <RefreshCw className={isLoading ? "size-4 animate-spin" : "size-4"} />
            <span>Muat Ulang</span>
          </Button>
        </div>
      </div>

      {notice && (
        <div className={notice.ok
          ? "flex items-center justify-between rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-900"
          : "flex items-center justify-between rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-800"}>
          <span>{notice.text}</span>
          <button aria-label="Tutup notifikasi" onClick={clearNotice} type="button">
            <X className="size-4" />
          </button>
        </div>
      )}

      <div className="relative w-full max-w-sm">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
        <input
          className="h-10 w-full rounded-lg border border-slate-200 bg-white pr-3 pl-9 text-sm outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20"
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari nama siswa atau NIS..."
          value={search}
        />
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <TabelPeminjaman
          errorMessage={errorMessage}
          isLoading={isLoading}
          items={filtered}
          onConfirmReturn={(loan) => void konfirmasiKembali(loan)}
          onRetry={refresh}
          returningId={returningId}
        />
      </div>
    </section>
  );
}
