"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  formatWibDateLabel,
  formatWibTime,
} from "@/components/dashboard/formatWib";

export type KehadiranItem = {
  id: string;
  namaSiswa: string;
  nis: string;
  jamKehadiran: string;
};

type StudentJoin = { full_name: string; nis: string } | null;

function pickStudent(students: StudentJoin | StudentJoin[]): StudentJoin {
  return Array.isArray(students) ? (students[0] ?? null) : students;
}

export function useKehadiran() {
  const [items, setItems] = useState<KehadiranItem[]>([]);
  const [tanggalLabel, setTanggalLabel] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    let active = true;
    const now = new Date();
    const todayWIB = now.toLocaleDateString("en-CA", {
      timeZone: "Asia/Jakarta",
    });
    async function load() {
      try {
        const supabase = createClient();
        const { data, error } = await supabase
          .from("attendance")
          .select("id, created_at, students(full_name, nis)")
          .eq("attended_on", todayWIB)
          .order("created_at", { ascending: false });
        if (!active) return;
        setTanggalLabel(formatWibDateLabel(now));
        if (error) {
          console.error("Gagal memuat data kehadiran:", error);
          setErrorMessage("Gagal memuat data kehadiran. Pastikan Anda sudah login.");
          setItems([]);
        } else {
          setItems(
            (data ?? []).map((row) => {
              const student = pickStudent(row.students);
              return {
                id: row.id,
                namaSiswa: student?.full_name ?? "Siswa tidak diketahui",
                nis: student?.nis ?? "-",
                jamKehadiran: formatWibTime(row.created_at),
              };
            }),
          );
        }
      } catch (error) {
        if (!active) return;
        console.error("Tidak dapat terhubung ke server saat memuat kehadiran:", error);
        setTanggalLabel(formatWibDateLabel(now));
        setErrorMessage("Tidak dapat terhubung ke server. Periksa koneksi lalu coba lagi.");
        setItems([]);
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

  return { items, tanggalLabel, isLoading, errorMessage, refresh };
}
