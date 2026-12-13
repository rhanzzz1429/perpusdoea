"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Kehadiran Hari Ini" },
  { href: "/dashboard/peminjaman", label: "Peminjaman" },
  { href: "/dashboard/siswa", label: "Kelola Siswa" },
];

export function DashboardNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Menu Dashboard" className="flex items-center gap-2">
      {NAV_ITEMS.map((item) => {
        const isActive = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "rounded-lg px-3 py-1.5 text-xs font-medium transition sm:text-sm",
              isActive
                ? "bg-indigo-50 text-indigo-800"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
            )}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
