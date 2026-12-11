export type ParsedStudentRow = {
  full_name: string;
  nis: string;
  class_name: string;
};

export type SkippedCsvRow = {
  line: number;
  reason: string;
};

export type CsvParseResult = {
  validRows: ParsedStudentRow[];
  skippedRows: SkippedCsvRow[];
};

function parseCsvLine(line: string, delimiter: string): string[] {
  const cells: string[] = [];
  let current = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delimiter && !inQuotes) {
      cells.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  cells.push(current.trim());
  return cells;
}

function detectColumns(cells: string[]) {
  const lower = cells.map((c) => c.toLowerCase());
  const nameIdx = lower.findIndex((c) =>
    ["nama", "nama siswa", "nama_siswa", "full_name", "name"].includes(c),
  );
  const nisIdx = lower.findIndex((c) => c === "nis");
  const classIdx = lower.findIndex((c) =>
    ["kelas", "class", "class_name"].includes(c),
  );
  const hasHeader = nameIdx !== -1 && nisIdx !== -1;
  return {
    hasHeader,
    nameIdx: hasHeader ? nameIdx : 0,
    nisIdx: hasHeader ? nisIdx : 1,
    classIdx: hasHeader ? classIdx : 2,
  };
}

export function parseStudentsCsv(rawText: string): CsvParseResult {
  const cleanText = rawText.replace(/^\uFEFF/, "");
  const lines = cleanText.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length === 0) return { validRows: [], skippedRows: [] };

  const delimiter = lines[0].includes(";") && !lines[0].includes(",") ? ";" : ",";
  const firstCells = parseCsvLine(lines[0], delimiter);
  const cols = detectColumns(firstCells);
  const startIndex = cols.hasHeader ? 1 : 0;

  const validRows: ParsedStudentRow[] = [];
  const skippedRows: SkippedCsvRow[] = [];
  const seenNis = new Set<string>();

  for (let i = startIndex; i < lines.length; i += 1) {
    const cells = parseCsvLine(lines[i], delimiter);
    const fullName = (cells[cols.nameIdx] ?? "").trim();
    const nis = (cells[cols.nisIdx] ?? "").trim();
    const rawClass = cols.classIdx >= 0 ? (cells[cols.classIdx] ?? "").trim() : "";

    if (!fullName || !nis) {
      skippedRows.push({ line: i + 1, reason: "Nama atau NIS kosong." });
      continue;
    }
    if (seenNis.has(nis)) {
      skippedRows.push({ line: i + 1, reason: `NIS ${nis} duplikat di file CSV.` });
      continue;
    }
    seenNis.add(nis);
    validRows.push({ full_name: fullName, nis, class_name: rawClass || "-" });
  }
  return { validRows, skippedRows };
}
