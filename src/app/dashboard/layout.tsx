import type { Metadata } from "next";
import type { ReactNode } from "react";
import { BookOpen } from "lucide-react";
import { DashboardNav } from "@/components/dashboard/DashboardNav";
import { LogoutButton } from "@/components/dashboard/LogoutButton";

export const metadata: Metadata = {
  title: "Dashboard Petugas | Perpustakaan SMAN 2 Pasuruan",
  description: "Pantau kehadiran dan kelola data siswa perpustakaan.",
};

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-xl bg-indigo-700 text-white shadow-sm">
              <BookOpen aria-hidden="true" className="size-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900">
                Perpustakaan SMAN 2 Pasuruan
              </p>
              <p className="text-xs text-slate-500">Dashboard Petugas</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <DashboardNav />
            <LogoutButton />
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-6 py-8">{children}</main>
    </div>
  );
}
