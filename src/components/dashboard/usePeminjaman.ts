"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { mapLoanRow, type PeminjamanItem } from "@/components/dashboard/loanDates";

export type { PeminjamanItem };

export function usePeminjaman() {
  const [items, setItems] = useState<PeminjamanItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);
  const [returningId, setReturningId] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    let active = true;
    const now = new Date();
    async function load() {
      try {
        const supabase = createClient();
        const { data, error } = await supabase
          .from("loans")
          .select("*, students(full_name, nis)")
          .is("returned_at", null)
          .order("due_date", { ascending: true });
        if (!active) return;
        if (error) {
          setErrorMessage("Gagal memuat daftar peminjaman. Pastikan Anda sudah login.");
          setItems([]);
        } else {
          setItems((data ?? []).map((row) => mapLoanRow(row, now)));
        }
      } catch {
        if (active) setErrorMessage("Tidak dapat terhubung ke server.");
      } finally {
        if (active) setIsLoading(false);
      }
    }
    void load();
    return () => { active = false; };
  }, [reloadTick]);

  const refresh = useCallback(() => {
    setIsLoading(true);
    setErrorMessage(null);
    setReloadTick((prev) => prev + 1);
  }, []);

  async function konfirmasiKembali(loan: PeminjamanItem) {
    setReturningId(loan.id);
    setNotice(null);
    const supabase = createClient();
    const { error } = await supabase
      .from("loans")
      .update({ returned_at: new Date().toISOString() })
      .eq("id", loan.id);
    setReturningId(null);
    if (error) {
      setNotice({ ok: false, text: "Gagal mengonfirmasi pengembalian. Silakan coba lagi." });
      return;
    }
    setItems((prev) => prev.filter((item) => item.id !== loan.id));
    setNotice({ ok: true, text: `Buku "${loan.judulBuku}" (${loan.namaSiswa}) berhasil dikembalikan.` });
  }

  return {
    items, isLoading, errorMessage, notice, returningId,
    clearNotice: () => setNotice(null), refresh, konfirmasiKembali,
  };
}
