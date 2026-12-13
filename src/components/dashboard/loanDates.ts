import { getTodayWibIso } from "@/components/dashboard/formatWib";

const BULAN_ID = [
  "Jan", "Feb", "Mar", "Apr", "Mei", "Jun",
  "Jul", "Agu", "Sep", "Okt", "Nov", "Des",
];

export type PeminjamanItem = {
  id: string;
  namaSiswa: string;
  nis: string;
  judulBuku: string;
  waktuPinjam: string;
  tenggatWaktu: string;
  hariTerlambat: number;
};

type StudentJoin = { full_name: string; nis: string } | null;

function parseIsoDateOnly(dateStr: string): number | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(dateStr.trim());
  if (!match) return null;
  return Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
}

export function hitungHariTerlambat(dueDate: string, now: Date = new Date()): number {
  const dueMs = parseIsoDateOnly(dueDate);
  const todayMs = parseIsoDateOnly(getTodayWibIso(now));
  if (dueMs === null || todayMs === null) return 0;
  const diffDays = Math.floor((todayMs - dueMs) / 86_400_000);
  return diffDays > 0 ? diffDays : 0;
}

export function formatTanggalJamWib(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "-";
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Jakarta", year: "numeric", month: "numeric", day: "numeric",
    hour: "2-digit", minute: "2-digit", hour12: false,
  }).formatToParts(date);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  const monthName = BULAN_ID[Number(get("month")) - 1] ?? get("month");
  const hour = get("hour") === "24" ? "00" : get("hour");
  return `${get("day")} ${monthName} ${get("year")}, ${hour}:${get("minute")}`;
}

export function formatTanggalWib(dateString: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateString.trim());
  if (match) {
    const monthName = BULAN_ID[Number(match[2]) - 1] ?? match[2];
    return `${Number(match[3])} ${monthName} ${match[1]}`;
  }
  return formatTanggalJamWib(dateString);
}

export function mapLoanRow(
  row: { id: string; borrowed_at: string; due_date: string; students: StudentJoin | StudentJoin[] },
  now: Date,
): PeminjamanItem {
  const student = Array.isArray(row.students) ? (row.students[0] ?? null) : row.students;
  const raw = row as unknown as Record<string, unknown>;
  const judulBuku = typeof raw.book_title === "string" && raw.book_title.trim()
    ? raw.book_title
    : typeof raw.title === "string" && raw.title.trim()
      ? raw.title
      : "-";
  return {
    id: row.id,
    namaSiswa: student?.full_name ?? "Siswa tidak diketahui",
    nis: student?.nis ?? "-",
    judulBuku,
    waktuPinjam: formatTanggalJamWib(row.borrowed_at),
    tenggatWaktu: formatTanggalWib(row.due_date),
    hariTerlambat: hitungHariTerlambat(row.due_date, now),
  };
}
