"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowRight, Keyboard, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/kiosk/input";
import { StudentConfirmation } from "@/components/kiosk/StudentConfirmation";
import { useCekSiswa } from "@/components/kiosk/useCekSiswa";

export function KioskForm() {
  const inputRef = useRef<HTMLElement>(null);
  const [nis, setNis] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const { state, lookup, reset } = useCekSiswa();

  useEffect(() => {
    if (state.status === "idle") inputRef.current?.focus();
  }, [state.status]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void lookup(nis);
  }

  function handleReject() {
    setNis("");
    setConfirmed(false);
    reset();
  }

  return (
    <>
      {state.status === "found" ? (
        <StudentConfirmation
          confirmed={confirmed}
          onConfirm={() => setConfirmed(true)}
          onReject={handleReject}
          student={state.student}
        />
      ) : (
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <label className="text-sm font-medium text-stone-700" htmlFor="nis">
              Nomor Induk Siswa (NIS)
            </label>
            <Input
              ref={inputRef}
              autoComplete="off"
              disabled={state.status === "loading"}
              id="nis"
              inputMode="numeric"
              name="nis"
              onValueChange={(value) => {
                setNis(value);
                setConfirmed(false);
                if (state.status === "error") reset();
              }}
              placeholder="Ketik NIS di sini"
              required
              value={nis}
            />
          </div>
          <Button
            className="h-12 w-full rounded-xl bg-emerald-800 text-base text-white hover:bg-emerald-900"
            disabled={state.status === "loading"}
            size="lg"
            type="submit"
          >
            {state.status === "loading" ? (
              <>
                <LoaderCircle aria-hidden="true" className="mr-2 size-4 animate-spin" />
                Memeriksa NIS...
              </>
            ) : (
              <>
                Lanjutkan
                <ArrowRight aria-hidden="true" className="ml-1 size-4" />
              </>
            )}
          </Button>
          <p aria-live="polite" className="min-h-5 text-center text-sm text-red-700" role="alert">
            {state.status === "error" ? state.message : ""}
          </p>
          <div className="flex items-center justify-center gap-2 text-sm text-stone-500">
            <Keyboard aria-hidden="true" className="size-4" />
            <span>Tekan Enter untuk melanjutkan</span>
          </div>
        </form>
      )}
    </>
  );
}
