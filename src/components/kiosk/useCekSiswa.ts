"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export type Siswa = {
  id: string;
  nis: string;
  full_name: string;
};

type LookupState =
  | { status: "idle" | "loading" }
  | { status: "found"; student: Siswa }
  | { status: "error"; message: string };

function isSiswa(value: unknown): value is Siswa {
  if (!value || typeof value !== "object") return false;
  const student = value as Record<string, unknown>;
  return (
    typeof student.id === "string" &&
    typeof student.nis === "string" &&
    typeof student.full_name === "string"
  );
}

function mapRpcError(message: string) {
  if (message.includes("STUDENT_NOT_FOUND")) return "Siswa tidak terdaftar.";
  if (message.includes("STUDENT_INACTIVE")) {
    return "Akun siswa diblokir/non-aktif.";
  }
  return "Terjadi kesalahan saat memeriksa NIS. Silakan coba lagi.";
}

export function useCekSiswa() {
  const [state, setState] = useState<LookupState>({ status: "idle" });
  const supabase = createClient(); // Buat client di luar fungsi lookup

  async function lookup(nis: string) {
    setState({ status: "loading" });
    try {
      // PERBAIKAN 1 & 2: Panggil menggunakan supabase.rpc, dan parameter nis_input
      // @ts-ignore
      const { data, error } = await supabase.rpc('get_siswa_by_nis', {
        nis_input: nis,
      });

      if (error) {
        console.error("RPC Error:", error);
        setState({ status: "error", message: mapRpcError(error.message) });
      } else if (data === null) {
        setState({ status: "error", message: "Siswa tidak terdaftar." });
      } else if (isSiswa(data)) {
        setState({ status: "found", student: data });
      } else {
        setState({
          status: "error",
          message: "Data siswa tidak valid. Silakan coba lagi.",
        });
      }
    } catch (error) {
      console.error("Gagal memeriksa NIS:", error);
      setState({
        status: "error",
        message: "Tidak dapat menghubungi server. Periksa koneksi lalu coba lagi.",
      });
    }
  }

  function reset() {
    setState({ status: "idle" });
  }

  return { state, lookup, reset };
}