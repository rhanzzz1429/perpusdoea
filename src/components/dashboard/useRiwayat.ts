"use client";

import { useCallback, useEffect, useState } from "react";
import { hitungHariTerlambat } from "@/components/dashboard/loanDates";
import { createClient } from "@/lib/supabase/client";

export type VisitHistory = { id: string; student: string; nis: string; checkedInAt: string };
export type LoanHistory = {
  id: string; student: string; nis: string; title: string; author: string;
  borrowedAt: string; dueDate: string; returnedAt: string | null; status: string;
};
const PAGE_SIZE = 1000;
function field(row: object, key: string): string {
  const value = Object.entries(row).find(([name]) => name === key)?.[1];
  return typeof value === "string" ? value : "";
}
function studentName(join: object | object[] | null) {
  const student = Array.isArray(join) ? join[0] : join;
  return student ? { student: field(student, "full_name") || "Siswa tidak diketahui", nis: field(student, "nis") || "-" } : { student: "Siswa tidak diketahui", nis: "-" };
}
function dateEnd(date: string) {
  const [year, month, day] = date.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day + 1)).toISOString().slice(0, 10) + "T00:00:00+07:00";
}

export function useRiwayat(from: string, to: string) {
  const [visits, setVisits] = useState<VisitHistory[]>([]);
  const [loans, setLoans] = useState<LoanHistory[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [reload, setReload] = useState(0);
  const [loadedKey, setLoadedKey] = useState("");
  const requestKey = `${from}|${to}|${reload}`;
  const loading = loadedKey !== requestKey;

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const supabase = createClient();
        const [visitResult, loanResult] = await Promise.all([
          fetchVisits(supabase, from, to), fetchLoans(supabase, from, to),
        ]);
        if (!active) return;
        const mappedVisits = visitResult.map((row) => {
          const student = studentName(row.students);
          return { id: row.id, ...student, checkedInAt: row.created_at };
        });
        setVisits(mappedVisits.sort((a, b) => Date.parse(b.checkedInAt) - Date.parse(a.checkedInAt)));
        const now = new Date();
        setLoans(loanResult.map((row) => {
          const student = studentName(row.students);
          const returnedAt = row.returned_at;
          const overdue = hitungHariTerlambat(row.due_date, now);
          return {
            id: row.id, ...student, title: field(row, "book_title") || "-", author: field(row, "book_author") || "-",
            borrowedAt: row.borrowed_at, dueDate: row.due_date, returnedAt,
            status: returnedAt ? "Sudah Kembali" : overdue ? `Terlambat ${overdue} Hari` : "Aktif",
          };
        }).sort((a, b) => Date.parse(b.borrowedAt) - Date.parse(a.borrowedAt)));
        setError(null);
      } catch {
        if (active) setError("Gagal memuat riwayat. Periksa koneksi dan coba muat ulang.");
      } finally {
        if (active) setLoadedKey(requestKey);
      }
    }
    void load();
    return () => { active = false; };
  }, [from, to, reload, requestKey]);

  const refresh = useCallback(() => setReload((value) => value + 1), []);
  return { visits, loans, loading, error, refresh };
}

async function fetchVisits(supabase: ReturnType<typeof createClient>, from: string, to: string) {
  const rows = [];
  for (let offset = 0; ; offset += PAGE_SIZE) {
    let query = supabase.from("attendance").select("*, students(full_name, nis)")
      .order("created_at", { ascending: false }).range(offset, offset + PAGE_SIZE - 1);
    if (from) query = query.gte("attended_on", from);
    if (to) query = query.lte("attended_on", to);
    const { data, error } = await query;
    if (error) throw error;
    rows.push(...(data ?? []));
    if (!data || data.length < PAGE_SIZE) return rows;
  }
}

async function fetchLoans(supabase: ReturnType<typeof createClient>, from: string, to: string) {
  const rows = [];
  for (let offset = 0; ; offset += PAGE_SIZE) {
    let query = supabase.from("loans").select("*, students(full_name, nis)").order("borrowed_at", { ascending: false }).range(offset, offset + PAGE_SIZE - 1);
    if (from) query = query.gte("borrowed_at", `${from}T00:00:00+07:00`);
    if (to) query = query.lt("borrowed_at", dateEnd(to));
    const { data, error } = await query;
    if (error) throw error;
    rows.push(...(data ?? []));
    if (!data || data.length < PAGE_SIZE) return rows;
  }
}
