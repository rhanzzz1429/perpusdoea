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
    <main className="flex min-h-screen items-center justify-center bg-stone-50 px-5 py-10 text-stone-950">
      <section className="w-full max-w-xl">
        <header className="mb-8 flex items-center justify-center gap-3">
          <div className="flex size-11 items-center justify-center rounded-2xl bg-emerald-800 text-white">
            <BookOpen aria-hidden="true" className="size-5" />
          </div>
          <div>
            <p className="text-sm font-semibold tracking-wide text-emerald-900">
              PERPUSTAKAAN
            </p>
            <p className="text-xs text-stone-500">SMAN 2 Pasuruan</p>
          </div>
        </header>

        <Card>
          <CardHeader className="text-center">
            <p className="text-sm font-medium text-emerald-800">
              Selamat datang
            </p>
            <CardTitle>Mulai dengan NIS</CardTitle>
            <CardDescription>
              Masukkan Nomor Induk Siswa untuk melanjutkan.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <KioskForm />
          </CardContent>
        </Card>

        <p className="mt-6 text-center text-xs text-stone-400">
          Silakan minta bantuan petugas jika mengalami kendala.
        </p>
      </section>
    </main>
  );
}
