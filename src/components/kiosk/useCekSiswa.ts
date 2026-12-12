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

type LookupRpc = (
  functionName: "get_siswa_by_nis",
  args: { nis_input: string },
) => PromiseLike<{ data: unknown; error: { message: string } | null }>;

function isSiswa(value: unknown): value is Siswa {
  if (!value || typeof value !== "object") return false;
  const student = value as Record<string, unknown>;
  return (
    typeof student.id === "string" &&
    typeof student.nis === "string" &&
    typeof student.full_name === "string"
  );
}

function parseSiswa(value: unknown): unknown {
  if (typeof value !== "string") return value;
  try {
    return JSON.parse(value);
  } catch {
    return value;
  }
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

  async function lookup(nis: string) {
    setState({ status: "loading" });
    try {
      const supabase = createClient();
      const rpc = supabase.rpc as unknown as LookupRpc;
      const { data, error } = await rpc.call(supabase, "get_siswa_by_nis", {
        nis_input: nis.trim(),
      });

      if (error) {
        console.error("RPC Error:", error);
        setState({ status: "error", message: mapRpcError(error.message) });
      } else if (data === null) {
        setState({ status: "error", message: "Siswa tidak terdaftar." });
      } else {
        const student = parseSiswa(data);
        if (isSiswa(student)) setState({ status: "found", student });
        else {
          setState({
            status: "error",
            message: "Data siswa tidak valid. Silakan coba lagi.",
          });
        }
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