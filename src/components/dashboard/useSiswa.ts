"use client";

import { useCallback, useEffect, useState } from "react";
import {
  deleteOrDeactivateStudent,
  fetchStudentsList,
  importStudentsBatch,
  saveStudentRecord,
  type SaveSiswaInput,
  type SiswaRow,
} from "@/components/dashboard/siswaActions";
import type { ParsedStudentRow } from "@/lib/dashboard/importCsv";

export function useSiswa() {
  const [students, setStudents] = useState<SiswaRow[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const { data, error } = await fetchStudentsList();
        if (!active) return;
        if (error) {
          setErrorMessage("Gagal memuat data siswa. Pastikan Anda sudah login.");
          setStudents([]);
        } else {
          setStudents(data ?? []);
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

  async function save(input: SaveSiswaInput) {
    const res = await saveStudentRecord(input);
    if (res.ok) {
      setNotice(input.id ? "Data siswa diperbarui." : "Siswa baru ditambahkan.");
      refresh();
    }
    return res;
  }

  async function remove(student: SiswaRow) {
    const res = await deleteOrDeactivateStudent(student);
    if (!res.ok) {
      setNotice(res.error ?? "Gagal menghapus siswa.");
      return;
    }
    setNotice(
      res.mode === "deactivated"
        ? `${student.full_name} dinonaktifkan karena sudah memiliki riwayat.`
        : `${student.full_name} berhasil dihapus.`,
    );
    refresh();
  }

  async function importCsv(rows: ParsedStudentRow[]) {
    const res = await importStudentsBatch(rows);
    if (res.ok && res.inserted > 0) refresh();
    return res;
  }

  return {
    students, isLoading, errorMessage, notice,
    clearNotice: () => setNotice(null), refresh, save, remove, importCsv,
  };
}
