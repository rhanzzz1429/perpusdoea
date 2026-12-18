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
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-4 md:gap-4 md:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-xl bg-indigo-700 text-white shadow-sm">
              <BookOpen aria-hidden="true" className="size-5" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-900">
                Perpustakaan SMAN 2 Pasuruan
              </p>
              <p className="text-xs text-slate-500">Dashboard Petugas</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-end gap-2 md:gap-3">
            <DashboardNav />
            <LogoutButton />
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-6 pb-24 md:px-6 md:py-8 md:pb-8">{children}</main>
    </div>
  );
}
