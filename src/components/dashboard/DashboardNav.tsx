"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, History, Home, Users } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Kehadiran Hari Ini", mobileLabel: "Kehadiran", icon: Home },
  { href: "/dashboard/siswa", label: "Kelola Siswa", mobileLabel: "Siswa", icon: Users },
  { href: "/dashboard/peminjaman", label: "Peminjaman", mobileLabel: "Pinjam", icon: BookOpen },
  { href: "/dashboard/riwayat", label: "Riwayat", mobileLabel: "Riwayat", icon: History },
];

export function DashboardNav() {
  const pathname = usePathname();

  return (
    <>
      <nav aria-label="Menu Dashboard" className="hidden items-center gap-2 md:flex">
        {NAV_ITEMS.map((item) => (
          <Link key={item.href} href={item.href} aria-current={pathname === item.href ? "page" : undefined}
            className={cn("rounded-lg px-3 py-1.5 text-xs font-medium transition md:text-sm",
              pathname === item.href ? "bg-indigo-50 text-indigo-800" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900")}>
            {item.label}
          </Link>
        ))}
      </nav>
      <nav aria-label="Navigasi Dashboard Mobile" className="fixed inset-x-0 bottom-0 z-50 border-t border-slate-200 bg-white/95 pb-[env(safe-area-inset-bottom)] shadow-lg backdrop-blur md:hidden">
        <div className="mx-auto grid max-w-5xl grid-cols-4">
          {NAV_ITEMS.map(({ href, mobileLabel, icon: Icon }) => {
            const active = pathname === href;
            return <Link key={href} href={href} aria-current={active ? "page" : undefined}
              className={cn("flex min-h-14 flex-col items-center justify-center gap-1 px-1 text-[10px] font-medium",
                active ? "text-indigo-700" : "text-slate-500 hover:text-slate-800")}>
              <Icon aria-hidden="true" className={cn("size-5", active && "stroke-[2.5]")} />
              <span>{mobileLabel}</span>
            </Link>;
          })}
        </div>
      </nav>
    </>
  );
}
