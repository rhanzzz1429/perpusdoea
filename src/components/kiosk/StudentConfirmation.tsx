"use client";

import { Button } from "@/components/ui/button";
import type { Siswa } from "@/components/kiosk/useCekSiswa";

type StudentConfirmationProps = {
  student: Siswa;
  confirmed: boolean;
  onConfirm: () => void;
  onReject: () => void;
};

export function StudentConfirmation({
  student,
  confirmed,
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
      {confirmed && (
        <p className="text-sm font-medium text-emerald-800">
          Identitas berhasil dikonfirmasi.
        </p>
      )}
      <div className="grid gap-3 sm:grid-cols-2">
        <Button
          aria-pressed={confirmed}
          className="h-12 rounded-xl bg-emerald-800 text-base text-white hover:bg-emerald-900"
          onClick={onConfirm}
          type="button"
        >
          Ini saya
        </Button>
        <Button
          className="h-12 rounded-xl text-base"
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
