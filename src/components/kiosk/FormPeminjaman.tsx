"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { BookOpen, LoaderCircle, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/kiosk/card";
import { Input } from "@/components/kiosk/input";
import { useSubmitPeminjaman } from "@/components/kiosk/useSubmitPeminjaman";
import type { Siswa } from "@/components/kiosk/useCekSiswa";

export function FormPeminjaman({ student }: { student: Siswa }) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const { state, submit } = useSubmitPeminjaman();

  useEffect(() => {
    if (state.status !== "success") return;
    
    const timer = setTimeout(() => {
      sessionStorage.removeItem("kiosk_student");
      // Gunakan window.location.href, bukan router.push
      window.location.href = "/"; 
    }, 3000); // Beri waktu 3 detik agar siswa bisa baca pesan sukses

    return () => clearTimeout(timer);
  }, [state.status]); // Hapus "router" dari dependency array

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void submit(student, title, author);
  }

  return (
    <section id="form-peminjaman" className="flex min-h-screen items-center bg-indigo-950 px-5 py-20 text-white">
      <Card className="mx-auto w-full max-w-2xl border-white/25 bg-white/10 text-white shadow-2xl shadow-black/30 backdrop-blur-md">
        <CardHeader className="mb-7 text-center">
          <div className="mx-auto mb-2 flex size-14 items-center justify-center rounded-full bg-linear-to-br from-violet-500 to-fuchsia-700 shadow-lg">
            <BookOpen aria-hidden="true" className="size-7" />
          </div>
          <CardTitle className="text-2xl font-bold sm:text-3xl">Form Peminjaman Buku</CardTitle>
          <p className="text-sm text-indigo-100">Isi data buku yang ingin dipinjam.</p>
        </CardHeader>
        <CardContent>
          {state.status === "success" ? (
            <p aria-live="polite" className="py-10 text-center text-xl font-semibold text-violet-100">
              {state.message} Anda akan kembali ke halaman awal.
            </p>
          ) : (
            <form className="space-y-5" onSubmit={handleSubmit}>
              <label className="block space-y-2 text-sm font-medium" htmlFor="nis">
                NIS
                <Input className="h-12 bg-white/15 text-white read-only:cursor-not-allowed read-only:opacity-80" id="nis" readOnly value={student.nis} />
              </label>
              <label className="block space-y-2 text-sm font-medium" htmlFor="nama">
                Nama Siswa
                <Input className="h-12 bg-white/15 text-white read-only:cursor-not-allowed read-only:opacity-80" id="nama" readOnly value={student.full_name} />
              </label>
              <label className="block space-y-2 text-sm font-medium" htmlFor="judul">
                Judul Buku
                <Input className="h-12 bg-white text-indigo-950" id="judul" onValueChange={setTitle} placeholder="Masukkan judul buku (opsional)" value={title} />
              </label>
              <label className="block space-y-2 text-sm font-medium" htmlFor="penulis">
                Penulis <span className="text-indigo-200">(opsional)</span>
                <Input className="h-12 bg-white text-indigo-950" id="penulis" onValueChange={setAuthor} placeholder="Masukkan nama penulis" value={author} />
              </label>
              {state.status === "error" && (
                <p aria-live="polite" className="text-sm text-rose-200" role="alert">{state.message}</p>
              )}
              <Button className="h-12 w-full rounded-xl bg-linear-to-r from-violet-700 to-fuchsia-600 text-base text-white shadow-lg hover:from-violet-800 hover:to-fuchsia-700" disabled={state.status === "submitting"} type="submit">
                {state.status === "submitting" ? <LoaderCircle className="animate-spin" /> : <Send />}
                {state.status === "submitting" ? "Mengirim..." : "Submit Peminjaman"}
              </Button>
            </form>
          )}
        </CardContent>
      </Card>
    </section>
  );
}
