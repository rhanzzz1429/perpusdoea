import { ArrowDown } from "lucide-react";
import Image from "next/image";
import { KioskLogoutButton } from "@/components/kiosk/KioskLogoutButton";

export function HeroSection() {
  return (
    <section className="relative flex min-h-screen items-center overflow-hidden bg-indigo-950 px-6 text-white">
      <KioskLogoutButton />
      <Image
        alt=""
        className="object-cover"
        fill
        preload
        sizes="100vw"
        src="/suasana perpus.png"
      />
      <div className="absolute inset-0 bg-indigo-950/60" />
      <div className="relative mx-auto w-full max-w-6xl py-24">
        <p className="mb-4 inline-flex rounded-full border border-white/25 bg-white/10 px-4 py-2 text-sm text-violet-100 backdrop-blur-md">
          Perpustakaan Digital
        </p>
        <h1 className="max-w-4xl text-5xl font-bold tracking-tight sm:text-6xl">
          SMAN 2 <span className="text-violet-300">Pasuruan</span>
        </h1>
        <p className="mt-5 max-w-xl text-lg text-indigo-100 sm:text-2xl">
          Membaca Hari Ini, Menuju Masa Depan yang Lebih Baik
        </p>
        <a
          className="mt-12 inline-flex items-center gap-3 rounded-full border border-white/30 bg-white/10 px-5 py-3 text-sm text-white backdrop-blur-md transition hover:bg-white/20"
          href="#form-peminjaman"
          onClick={(event) => {
            event.preventDefault();
            document.getElementById("form-peminjaman")?.scrollIntoView({ behavior: "smooth" });
          }}
        >
          Lanjut ke formulir
          <ArrowDown aria-hidden="true" className="size-4" />
        </a>
      </div>
    </section>
  );
}
