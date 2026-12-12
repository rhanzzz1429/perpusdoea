import { ArrowDown, BookOpen } from "lucide-react";

export function HeroSection() {
  return (
    <section className="relative flex min-h-screen items-center overflow-hidden bg-indigo-950 px-6 text-white">
      <video
        aria-hidden="true"
        autoPlay
        className="absolute inset-0 size-full object-cover"
        loop
        muted
        playsInline
        preload="metadata"
        src="https://upload.wikimedia.org/wikipedia/commons/4/4e/Library_of_Birmingham_-_Level_3_-_video_clip.webm"
      />
      <div className="absolute inset-0 bg-indigo-950/75" />
      <div className="relative mx-auto w-full max-w-6xl py-24">
        <div className="mb-8 flex size-14 items-center justify-center rounded-2xl border border-violet-200/50 bg-white/10 text-violet-100 backdrop-blur-md">
          <BookOpen aria-hidden="true" className="size-7" />
        </div>
        <p className="mb-4 inline-flex rounded-full border border-white/25 bg-white/10 px-4 py-2 text-sm text-violet-100 backdrop-blur-md">
          Perpustakaan Digital
        </p>
        <h1 className="max-w-4xl text-5xl font-bold tracking-tight sm:text-7xl">
          SMAN 2 <span className="text-violet-300">Pasuruan</span>
        </h1>
        <p className="mt-5 max-w-xl text-xl text-indigo-100 sm:text-2xl">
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
      <a
        className="absolute bottom-3 right-4 text-xs text-white/70 underline"
        href="https://commons.wikimedia.org/wiki/File:Library_of_Birmingham_-_Level_3_-_video_clip.webm"
        rel="noreferrer"
        target="_blank"
      >
        Video: Elliott Brown / Wikimedia Commons (CC BY-SA 2.0)
      </a>
    </section>
  );
}
