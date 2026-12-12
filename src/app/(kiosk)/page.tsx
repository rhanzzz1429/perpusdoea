import { BookOpen } from "lucide-react";
import { KioskForm } from "@/components/kiosk/KioskForm";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/kiosk/card";

export default function KioskPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-indigo-950 px-5 py-10 text-white">
      <section className="w-full max-w-xl">
        <header className="mb-8 flex items-center justify-center gap-3">
          <div className="flex size-11 items-center justify-center rounded-2xl bg-linear-to-br from-violet-500 to-fuchsia-700 text-white shadow-lg shadow-violet-950/50">
            <BookOpen aria-hidden="true" className="size-5" />
          </div>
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
