"use client";

import { useEffect, useSyncExternalStore } from "react";
import Image from "next/image";
import { KioskForm } from "@/components/kiosk/KioskForm";
import { KioskLockButton } from "@/components/kiosk/KioskLockButton";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/kiosk/card";
import { useRouter } from "next/navigation";

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  return () => window.removeEventListener("storage", onChange);
}

function getKioskAuth() {
  return sessionStorage.getItem("kiosk_auth") === "true";
}

export default function KioskPage() {
  const router = useRouter();
  const authorized = useSyncExternalStore(subscribe, getKioskAuth, () => false);

  useEffect(() => {
    if (!getKioskAuth()) router.replace("/kiosk-login");
  }, [router]);

  if (!authorized) return null;

  return (
    <main className="relative isolate flex min-h-screen items-center justify-center overflow-hidden bg-indigo-950 px-5 py-10 text-white">
      <KioskLockButton />
      <Image
        alt=""
        className="object-cover"
        fill
        preload
        sizes="100vw"
        src="/suasana%20perpus.png"
      />
      <div aria-hidden="true" className="absolute inset-0 bg-indigo-950/55" />
      <section className="relative z-10 w-full max-w-xl">
        <header className="mb-8 flex items-center justify-center gap-3">
          <Image src="/Logo smada.png" alt="Logo smada" width={90} height={100} />
          <div>
            <p className="text-sm font-semibold tracking-wide text-violet-200">
              PERPUSTAKAAN
            </p>
            <p className="text-xs text-indigo-200">SMAN 2 Pasuruan</p>
          </div>
        </header>

        <Card className="border-white/20 bg-white/10 text-white shadow-2xl shadow-black/20 backdrop-blur-md">
          <CardHeader className="text-center">
            <p className="text-sm font-medium text-violet-200">
              Selamat datang
            </p>
            <CardTitle className="text-white">Masukkan NIS</CardTitle>
            <CardDescription className="text-indigo-100">
              Masukkan Nomor Induk Siswa untuk membuka formulir peminjaman.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <KioskForm />
          </CardContent>
        </Card>

        <p className="mt-6 text-center text-xs text-indigo-200">
          Silakan minta bantuan petugas jika mengalami kendala.
        </p>
      </section>
    </main>
  );
}
