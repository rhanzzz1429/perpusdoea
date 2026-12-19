"use client";

import { Button } from "@/components/ui/button";
import type { Siswa } from "@/components/kiosk/useCekSiswa";

type StudentConfirmationProps = {
  student: Siswa;
  confirming: boolean;
  errorMessage: string;
  onConfirm: () => void;
  onReject: () => void;
};

export function StudentConfirmation({
  student,
  confirming,
  errorMessage,
  onConfirm,
  onReject,
}: StudentConfirmationProps) {
  return (
    <section aria-live="polite" className="space-y-6 text-center">
      <div>
        <p className="text-sm text-stone-500">Apakah ini kamu?</p>
        <h2 className="mt-2 text-2xl font-semibold text-stone-900">
          {student.full_name}
        </h2>
        <p className="mt-1 text-sm text-stone-500">NIS {student.nis}</p>
      </div>
      {errorMessage && <p role="alert" className="text-sm text-red-700">{errorMessage}</p>}
      <div className="grid gap-3 sm:grid-cols-2">
        <Button
          disabled={confirming}
          className="h-12 rounded-xl bg-blue-800 text-base text-white hover:bg-blue-900"
          onClick={onConfirm}
          type="button"
        >
          {confirming ? "Mencatat kehadiran..." : "Ini saya"}
        </Button>
        <Button
          disabled={confirming}
          className="h-12 rounded-xl bg-gray-800 text-base text-white hover:bg-gray-900"
          onClick={onReject}
          type="button"
          variant="outline"
        >
          Bukan saya
        </Button>
      </div>
    </section>
  );
}
