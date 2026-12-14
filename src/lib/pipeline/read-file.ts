import Papa from "papaparse";

export interface ReadTable {
  matrix: string[][];
  sheetName?: string;
  sheetCount?: number;
}

const MAX_BYTES = 5 * 1024 * 1024;
export const MAX_PIPELINE_ROWS = 5000;

function cellToString(cell: unknown): string {
  if (cell === null || cell === undefined) return "";
  if (cell instanceof Date)
    return Number.isNaN(cell.getTime()) ? "" : cell.toISOString().slice(0, 10);
  if (typeof cell === "number") return Number.isFinite(cell) ? String(cell) : "";
  return String(cell);
}

/** Read a CSV or XLSX file into a raw grid of strings. No cleaning happens here. */
export async function readTableFile(file: File): Promise<ReadTable> {
  if (file.size > MAX_BYTES)
    throw new Error("That file is larger than 5 MB. Split it into smaller imports.");
  const name = file.name.toLowerCase();
  let table: ReadTable;
  if (name.endsWith(".xlsx")) {
    const { default: readExcelFile } = await import("read-excel-file/browser");
    const sheets = (await readExcelFile(file)) as unknown as { sheet: string; data: unknown[][] }[];
    if (!sheets.length) throw new Error("The workbook has no sheets.");
    // Use the sheet with the most filled cells: workbooks often start with a cover or notes sheet.
    const filled = (rows: unknown[][]) =>
      rows.reduce((n, r) => n + r.filter((c) => c !== null && c !== "").length, 0);
    const best = [...sheets].sort((a, b) => filled(b.data) - filled(a.data))[0]!;
    table = {
      matrix: best.data.map((row) => row.map(cellToString)),
      sheetName: best.sheet,
      sheetCount: sheets.length,
    };
  } else if (name.endsWith(".xls")) {
    throw new Error(
      "Old .xls files aren't supported. Save the sheet as .xlsx or .csv and try again.",
    );
  } else {
    const text = (await file.text()).replace(new RegExp("^\\ufeff"), "");
    const parsed = Papa.parse<string[]>(text, { skipEmptyLines: false });
    const fatal = parsed.errors.find((e) => e.type === "Quotes");
    if (fatal) throw new Error(`The CSV has an unclosed quote near row ${(fatal.row ?? 0) + 1}.`);
    table = { matrix: parsed.data };
  }
  if (table.matrix.length < 2)
    throw new Error("The file needs a header row and at least one data row.");
  if (table.matrix.length > MAX_PIPELINE_ROWS + 30) {
    throw new Error(`The file has ${table.matrix.length} rows; the limit is ${MAX_PIPELINE_ROWS}.`);
  }
  return table;
}
