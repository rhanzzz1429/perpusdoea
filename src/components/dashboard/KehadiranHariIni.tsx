"use client";

import { CalendarDays, RefreshCw, UserCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TabelKehadiran } from "@/components/dashboard/TabelKehadiran";
import { useKehadiran } from "@/components/dashboard/useKehadiran";

export function KehadiranHariIni() {
  const { items, tanggalLabel, isLoading, errorMessage, refresh } = useKehadiran();

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Kehadiran Hari Ini
          </h1>
          <p className="flex items-center gap-1.5 text-sm text-slate-500">
            <CalendarDays className="size-4 text-indigo-700" />
            <span>{tanggalLabel || "Memuat tanggal WIB..."}</span>
          </p>
        </div>

        <div className="flex flex-col gap-2 md:flex-row md:items-center md:gap-3">
          <div className="inline-flex items-center gap-2 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-sm font-medium text-indigo-900">
            <UserCheck className="size-4 text-indigo-700" />
            <span>{items.length} Siswa Hadir</span>
          </div>
          <Button
            className="h-9 w-full border-slate-200 bg-white text-slate-700 hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-800 md:w-auto"
            disabled={isLoading}
            onClick={() => void refresh()}
            type="button"
            variant="outline"
          >
            <RefreshCw className={isLoading ? "size-4 animate-spin" : "size-4"} />
            <span>Muat Ulang</span>
          </Button>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <TabelKehadiran
          errorMessage={errorMessage}
          isLoading={isLoading}
          items={items}
          onRetry={() => void refresh()}
        />
      </div>
    </section>
  );
}
