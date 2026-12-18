import { cn } from "@/lib/utils";

export function StatusBadge({ status }: { status: string }) {
  const color = status === "Sudah Kembali"
    ? "bg-slate-100 text-slate-700"
    : status.startsWith("Terlambat")
      ? "bg-red-100 text-red-800"
      : "bg-emerald-100 text-emerald-800";
  return (
    <span className={cn("inline-flex rounded-full px-2.5 py-1 text-xs font-medium", color)}>
      {status}
    </span>
  );
}
