"use client";

import { useEffect, useMemo, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { FormPeminjaman } from "@/components/kiosk/FormPeminjaman";
import { HeroSection } from "@/components/kiosk/HeroSection";
import type { Siswa } from "@/components/kiosk/useCekSiswa";

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  return () => window.removeEventListener("storage", onChange);
}

function getStudentSnapshot() {
  return sessionStorage.getItem("kiosk_student");
}

function getServerSnapshot() {
  return "__loading__";
}

function parseStudent(saved: string | null): Siswa | null {
  if (!saved || saved === "__loading__") return null;
  try {
    const value: unknown = JSON.parse(saved);
    if (value && typeof value === "object" && "id" in value && "nis" in value && "full_name" in value) {
      const student = value as Record<string, unknown>;
      if (typeof student.id === "string" && typeof student.nis === "string" && typeof student.full_name === "string") {
        return { id: student.id, nis: student.nis, full_name: student.full_name };
      }
    }
  } catch (error) {
    console.error("Data siswa sementara tidak valid:", error);
  }
  return null;
}

export function PeminjamanFlow() {
  const router = useRouter();
  const savedStudent = useSyncExternalStore(subscribe, getStudentSnapshot, getServerSnapshot);
  const student = useMemo(() => parseStudent(savedStudent), [savedStudent]);

  useEffect(() => {
    if (savedStudent === "__loading__") return;
    if (!student) router.replace("/");
  }, [router, savedStudent, student]);

  return student ? (
    <main>
      <HeroSection />
      <FormPeminjaman student={student} />
      <footer className="bg-indigo-950 pb-6 text-center text-xs text-indigo-200">
        © 2026 Perpustakaan SMAN 2 Pasuruan.
      </footer>
    </main>
  ) : null;
}
