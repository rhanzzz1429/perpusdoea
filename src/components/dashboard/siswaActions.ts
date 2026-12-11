import { createClient } from "@/lib/supabase/client";
import type { Tables } from "@/lib/supabase/types";
import type { ParsedStudentRow } from "@/lib/dashboard/importCsv";

export type SiswaRow = Tables<"students">;

export type SaveSiswaInput = {
  id?: string;
  nis: string;
  full_name: string;
  class_name: string;
  is_active: boolean;
};

export async function fetchStudentsList() {
  const supabase = createClient();
  return supabase.from("students").select("*").order("full_name", { ascending: true });
}

export async function saveStudentRecord(
  input: SaveSiswaInput,
): Promise<{ ok: boolean; error?: string }> {
  const nis = input.nis.trim();
  const full_name = input.full_name.trim();
  const class_name = input.class_name.trim() || "-";
  if (!nis || !full_name) return { ok: false, error: "Nama dan NIS wajib diisi." };

  const supabase = createClient();
  const { data: existing, error: checkErr } = await supabase
    .from("students")
    .select("id")
    .eq("nis", nis)
    .maybeSingle();

  if (checkErr) return { ok: false, error: "Gagal memeriksa keunikan NIS." };
  if (existing && existing.id !== input.id) {
    return { ok: false, error: `NIS ${nis} sudah terdaftar oleh siswa lain.` };
  }

  const query = input.id
    ? supabase
        .from("students")
        .update({ nis, full_name, class_name, is_active: input.is_active })
        .eq("id", input.id)
    : supabase.from("students").insert({ nis, full_name, class_name, is_active: true });

  const { error } = await query;
  if (error) {
    if (error.code === "23505") return { ok: false, error: `NIS ${nis} sudah terdaftar.` };
    return { ok: false, error: "Gagal menyimpan data siswa. Silakan coba lagi." };
  }
  return { ok: true };
}

export async function deleteOrDeactivateStudent(
  student: SiswaRow,
): Promise<{ ok: boolean; mode?: "deleted" | "deactivated"; error?: string }> {
  const supabase = createClient();
  const { error } = await supabase.from("students").delete().eq("id", student.id);
  if (!error) return { ok: true, mode: "deleted" };
  if (error.code === "23503") {
    const { error: updateErr } = await supabase
      .from("students")
      .update({ is_active: false })
      .eq("id", student.id);
    if (!updateErr) return { ok: true, mode: "deactivated" };
  }
  return { ok: false, error: "Gagal menghapus data siswa." };
}

export async function importStudentsBatch(rows: ParsedStudentRow[]) {
  const supabase = createClient();
  const { data: existing, error: fetchErr } = await supabase.from("students").select("nis");
  if (fetchErr) return { ok: false as const, error: "Gagal membaca daftar NIS existing." };

  const existingSet = new Set((existing ?? []).map((item) => item.nis.trim()));
  const skippedDb: string[] = [];
  const toInsert = rows.filter((row) => {
    if (existingSet.has(row.nis)) {
      skippedDb.push(row.nis);
      return false;
    }
    return true;
  });

  if (toInsert.length > 0) {
    const { error: insertErr } = await supabase.from("students").insert(toInsert);
    if (insertErr) {
      return { ok: false as const, error: "Gagal mengimpor data siswa ke database." };
    }
  }
  return { ok: true as const, inserted: toInsert.length, skippedDb };
}
