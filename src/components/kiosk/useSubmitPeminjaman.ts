"use client";

import { useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Siswa } from "@/components/kiosk/useCekSiswa";

type SubmitState =
  | { status: "idle" | "submitting" }
  | { status: "success"; message: string }
  | { status: "error"; message: string };
type RpcResult = { data: unknown; error: { message: string } | null };
type AttendanceRpc = (
  name: "record_attendance",
  args: { p_student_id: string },
) => PromiseLike<RpcResult>;
type LoanRpc = (
  name: "create_loan",
  args: { p_student_id: string; p_book_title: string; p_book_author: string | null; p_idempotency_key: string },
) => PromiseLike<RpcResult>;

function explainError(message: string) {
  if (message.includes("HAS_OVERDUE_LOAN") || message.includes("terlambat")) {
    return "Kembalikan buku yang terlambat terlebih dahulu.";
  }
  if (message.includes("MAX_ACTIVE_LOANS_REACHED") || message.includes("maksimal 2")) {
    return "Batas maksimal 2 buku aktif sudah tercapai.";
  }
  if (message.includes("STUDENT_INACTIVE") || message.includes("tidak aktif")) {
    return "Akun siswa tidak aktif. Silakan hubungi petugas.";
  }
  return "Transaksi gagal. Periksa koneksi lalu coba lagi.";
}

export function useSubmitPeminjaman() {
  const [state, setState] = useState<SubmitState>({ status: "idle" });
  const idempotencyKey = useRef<string | null>(null);

  async function submit(student: Siswa, title: string, author: string) {
    setState({ status: "submitting" });
    try {
      const client = createClient();
      const attendanceRpc = client.rpc as unknown as AttendanceRpc;
      const attendance = await attendanceRpc.call(client, "record_attendance", {
        p_student_id: student.id,
      });
      if (attendance.error) throw new Error(attendance.error.message);

      if (title.trim()) {
        idempotencyKey.current ??= crypto.randomUUID();
        const loanRpc = client.rpc as unknown as LoanRpc;
        const loan = await loanRpc.call(client, "create_loan", {
          p_student_id: student.id,
          p_book_title: title.trim(),
          p_book_author: author.trim() || null,
          p_idempotency_key: idempotencyKey.current,
        });
        if (loan.error) throw new Error(loan.error.message);
      }

      idempotencyKey.current = null;
      setState({
        status: "success",
        message: title.trim() ? "Peminjaman berhasil dicatat." : "Kunjungan berhasil dicatat.",
      });
    } catch (error) {
      console.error("Gagal menyimpan transaksi kiosk:", error);
      setState({
        status: "error",
        message: explainError(error instanceof Error ? error.message : ""),
      });
    }
  }

  return { state, submit };
}
