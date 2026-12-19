"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { StudentConfirmation } from "@/components/kiosk/StudentConfirmation";
import { KioskNisForm } from "@/components/kiosk/KioskNisForm";
import { useCekSiswa } from "@/components/kiosk/useCekSiswa";
import { createClient } from "@/lib/supabase/client";

export function KioskForm() {
  const router = useRouter();
  const [nis, setNis] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [attendanceError, setAttendanceError] = useState("");
  const { state, lookup, reset } = useCekSiswa();

  async function confirmStudent() {
    if (state.status !== "found" || confirming) return;
    setConfirming(true);
    setAttendanceError("");
    try {
      const supabase = createClient();
      const { error } = await supabase.rpc("record_attendance", {
        p_student_id: state.student.id,
      });
      if (error) throw new Error(error.message);
      sessionStorage.setItem("kiosk_student", JSON.stringify(state.student));
      router.replace("/peminjaman");
    } catch (error) {
      console.error("Gagal mencatat kehadiran:", error);
      setAttendanceError("Kehadiran gagal dicatat. Periksa koneksi lalu coba lagi.");
    } finally {
      setConfirming(false);
    }
  }

  function rejectStudent() {
    setAttendanceError("");
    setNis("");
    reset();
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void lookup(nis);
  }

  if (state.status === "found") {
    return <StudentConfirmation
      student={state.student}
      confirming={confirming}
      errorMessage={attendanceError}
      onConfirm={() => void confirmStudent()}
      onReject={rejectStudent}
    />;
  }

  return <KioskNisForm
    nis={nis}
    loading={state.status === "loading"}
    errorMessage={state.status === "error" ? state.message : ""}
    onNisChange={(value) => {
      setNis(value);
      if (state.status === "error") reset();
    }}
    onSubmit={handleSubmit}
  />;
}
