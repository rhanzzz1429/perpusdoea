"use client";

import { useState } from "react";
import { FilterRiwayat } from "@/components/dashboard/FilterRiwayat";
import { RiwayatKunjungan } from "@/components/dashboard/RiwayatKunjungan";
import { RiwayatPeminjaman } from "@/components/dashboard/RiwayatPeminjaman";
import { useRiwayat } from "@/components/dashboard/useRiwayat";

export default function RiwayatPage() {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const history = useRiwayat(from, to);

  return (
    <section className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Riwayat</h1>
        <p className="text-sm text-slate-500">Kunjungan dan peminjaman siswa.</p>
      </header>
      <FilterRiwayat from={from} to={to} setFrom={setFrom} setTo={setTo} />
      <RiwayatKunjungan
        items={history.visits}
        loading={history.loading}
        error={history.error}
        onRetry={history.refresh}
      />
      <RiwayatPeminjaman
        items={history.loans}
        loading={history.loading}
        error={history.error}
        onRetry={history.refresh}
      />
    </section>
  );
}
