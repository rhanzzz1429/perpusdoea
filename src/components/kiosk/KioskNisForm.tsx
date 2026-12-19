"use client";

import { useEffect, useRef, type FormEventHandler } from "react";
import { ArrowRight, Keyboard, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/kiosk/input";

type Props = {
  nis: string;
  loading: boolean;
  errorMessage: string;
  onNisChange: (value: string) => void;
  onSubmit: FormEventHandler<HTMLFormElement>;
};

export function KioskNisForm({ nis, loading, errorMessage, onNisChange, onSubmit }: Props) {
  const inputRef = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!loading) inputRef.current?.focus();
  }, [loading]);

  return (
    <form className="space-y-4" onSubmit={onSubmit}>
      <div className="space-y-2">
        <label className="text-sm font-medium text-indigo-100" htmlFor="nis">Nomor Induk Siswa (NIS)</label>
        <Input ref={inputRef} autoComplete="off" className="text-sm font-medium text-indigo-900"
          disabled={loading} id="nis" inputMode="numeric" name="nis"
          onValueChange={onNisChange} placeholder="Masukkan NIS Anda" required value={nis} />
      </div>
      <Button className="h-12 w-full rounded-xl bg-linear-to-r from-violet-700 to-fuchsia-600 text-base text-white hover:from-violet-800 hover:to-fuchsia-700"
        disabled={loading} size="lg" type="submit">
        {loading ? <><LoaderCircle aria-hidden="true" className="mr-2 size-4 animate-spin" />Memeriksa NIS...</>
          : <>Lanjutkan<ArrowRight aria-hidden="true" className="ml-1 size-4" /></>}
      </Button>
      <p aria-live="polite" className="min-h-5 text-center text-sm text-rose-300" role="alert">{errorMessage}</p>
      <div className="flex items-center justify-center gap-2 text-sm text-indigo-200">
        <Keyboard aria-hidden="true" className="size-4" /><span>Tekan Enter untuk melanjutkan</span>
      </div>
    </form>
  );
}
