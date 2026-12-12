"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowRight, Keyboard, LoaderCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/kiosk/input";
import { useCekSiswa } from "@/components/kiosk/useCekSiswa";

export function KioskForm() {
  const router = useRouter();
  const inputRef = useRef<HTMLElement>(null);
  const [nis, setNis] = useState("");
  const { state, lookup, reset } = useCekSiswa();

  useEffect(() => {
    if (state.status === "idle") inputRef.current?.focus();
  }, [state.status]);

  useEffect(() => {
    if (state.status !== "found") return;
    sessionStorage.setItem("kiosk_student", JSON.stringify(state.student));
    router.replace("/peminjaman");
  }, [router, state]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void lookup(nis);
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <label className="text-sm font-medium text-indigo-100" htmlFor="nis">
              Nomor Induk Siswa (NIS)
            </label>
            <Input
              className="text-sm font-medium text-indigo-900"
              ref={inputRef}
              autoComplete="off"
              disabled={state.status === "loading" || state.status === "found"}
              id="nis"
              inputMode="numeric"
              name="nis"
              onValueChange={(value) => {
                setNis(value);
                if (state.status === "error") reset();
              }}
              placeholder="Masukkan NIS Anda"
              required
              value={nis}
            />
          </div>
          <Button
            className="h-12 w-full rounded-xl bg-linear-to-r from-violet-700 to-fuchsia-600 text-base text-white hover:from-violet-800 hover:to-fuchsia-700"
            disabled={state.status === "loading" || state.status === "found"}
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
                {state.status === "found" ? "Membuka formulir..." : "Lanjutkan"}
                <ArrowRight aria-hidden="true" className="ml-1 size-4" />
              </>
            )}
          </Button>
          <p aria-live="polite" className="min-h-5 text-center text-sm text-rose-300" role="alert">
            {state.status === "error" ? state.message : ""}
          </p>
          <div className="flex items-center justify-center gap-2 text-sm text-indigo-200">
            <Keyboard aria-hidden="true" className="size-4" />
            <span>Tekan Enter untuk melanjutkan</span>
          </div>
    </form>
  );
}
