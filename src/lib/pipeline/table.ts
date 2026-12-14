import { DATASET_SPECS, guessColumnMapping, type DatasetKey } from "@/data/switchboard";
import { MISSING_MARKERS } from "./reference";
import { lookupKey, squish, stripFootnotes } from "./text";

export interface PrepNote {
  kind:
    | "title_rows_skipped"
    | "footer_rows_dropped"
    | "blank_rows_dropped"
    | "filled_down"
    | "unpivoted"
    | "header_deduplicated";
  message: string;
}

export interface PreparedTable {
  headers: string[];
  rows: Record<string, string>[];
  /** 1-based row number in the original sheet for each prepared row, for traceability. */
  sourceRows: number[];
  notes: PrepNote[];
}

const YEAR_HEADER = /^(19|20)\d{2}(?:[-/](0[1-9]|1[0-2]))?$/;

function nonEmpty(cells: string[]) {
  return cells.filter((c) => squish(c) !== "").length;
}

/** Find the header row: the first row (within the top 25) that matches the most dataset fields. */
function findHeaderRow(matrix: string[][], datasetKey: DatasetKey): number {
  let best = 0;
  let bestScore = -1;
  const limit = Math.min(matrix.length, 25);
  for (let i = 0; i < limit; i++) {
    const cells = (matrix[i] ?? []).map(squish);
    if (nonEmpty(cells) < 2) continue;
    const headers = cells.filter(Boolean);
    const mapped = Object.keys(guessColumnMapping(headers, datasetKey)).length;
    const yearCols = cells.filter((c) => YEAR_HEADER.test(c)).length;
    const score = mapped * 2 + Math.min(yearCols, 4) + nonEmpty(cells) / 100;
    if (score > bestScore) {
      best = i;
      bestScore = score;
    }
  }
  return best;
}

function dedupeHeaders(raw: string[], notes: PrepNote[]): string[] {
  const seen = new Map<string, number>();
  return raw.map((header, index) => {
    const base = squish(header) || `Column ${index + 1}`;
    const count = (seen.get(lookupKey(base)) ?? 0) + 1;
    seen.set(lookupKey(base), count);
    if (count === 1) return base;
    notes.push({
      kind: "header_deduplicated",
      message: `Duplicate column "${base}" renamed to "${base} (${count})".`,
    });
    return `${base} (${count})`;
  });
}

const FOOTER =
  /^(source|sources|note|notes|footnote|\*|\(?p\)?\s*[:=]|p\s*=|r\s*=|e\s*=|\.\.\s*=|-\s*=)/i;

/**
 * Turn a raw sheet (array of cells) into a tidy table: skip title rows above the header, drop
 * footers and blank rows, fill blanks in grouping columns, and unpivot year-per-column layouts.
 */
export function prepareTable(matrix: string[][], datasetKey: DatasetKey): PreparedTable {
  const notes: PrepNote[] = [];
  if (!matrix.length) return { headers: [], rows: [], sourceRows: [], notes };

  const headerIndex = findHeaderRow(matrix, datasetKey);
  if (headerIndex > 0) {
    notes.push({
      kind: "title_rows_skipped",
      message: `Skipped ${headerIndex} title row${headerIndex === 1 ? "" : "s"} above the header (row ${headerIndex + 1}).`,
    });
  }
  const width = Math.max(...matrix.slice(headerIndex).map((r) => r.length));
  const headers = dedupeHeaders(
    Array.from({ length: width }, (_, i) => matrix[headerIndex]?.[i] ?? ""),
    notes,
  );

  const body: { cells: string[]; sourceRow: number }[] = [];
  let blanks = 0;
  let footers = 0;
  for (let i = headerIndex + 1; i < matrix.length; i++) {
    const cells = Array.from({ length: width }, (_, c) => squish(matrix[i]?.[c] ?? ""));
    const filled = nonEmpty(cells);
    if (filled === 0) {
      blanks += 1;
      continue;
    }
    if (filled === 1 && FOOTER.test(cells.find(Boolean) ?? "")) {
      footers += 1;
      continue;
    }
    if (filled === 1 && cells[0] && /^(source|note)/i.test(cells[0])) {
      footers += 1;
      continue;
    }
    body.push({ cells, sourceRow: i + 1 });
  }
  if (blanks)
    notes.push({
      kind: "blank_rows_dropped",
      message: `Dropped ${blanks} blank row${blanks === 1 ? "" : "s"}.`,
    });
  if (footers)
    notes.push({
      kind: "footer_rows_dropped",
      message: `Dropped ${footers} footnote/source row${footers === 1 ? "" : "s"}.`,
    });

  let rows = body.map((r) => Object.fromEntries(headers.map((h, i) => [h, r.cells[i] ?? ""])));
  let sourceRows = body.map((r) => r.sourceRow);

  // Fill down blank grouping cells (merged cells exported as blanks), only in label columns.
  const mapping = guessColumnMapping(headers, datasetKey);
  const groupCols = (
    datasetKey === "statistics_observations" ? ["geography", "indicator", "unit"] : ["farmerId"]
  )
    .map((k) => mapping[k])
    .filter((h): h is string => Boolean(h));
  let filledCells = 0;
  for (const col of groupCols) {
    let last = "";
    for (const row of rows) {
      if (row[col]) last = row[col]!;
      else if (last && nonEmpty(Object.values(row)) > 1) {
        row[col] = last;
        filledCells += 1;
      }
    }
  }
  if (filledCells)
    notes.push({
      kind: "filled_down",
      message: `Filled ${filledCells} blank label cell${filledCells === 1 ? "" : "s"} from the row above (merged cells).`,
    });

  // Wide → long: year columns become (period, value) rows.
  const periodCols = headers.filter((h) => YEAR_HEADER.test(stripFootnotes(h)));
  if (
    datasetKey === "statistics_observations" &&
    periodCols.length >= 2 &&
    !mapping["period"] &&
    !mapping["value"]
  ) {
    const idCols = headers.filter((h) => !periodCols.includes(h));
    const long: Record<string, string>[] = [];
    const longSources: number[] = [];
    rows.forEach((row, index) => {
      for (const col of periodCols) {
        const cell = row[col] ?? "";
        if (MISSING_MARKERS.has(lookupKey(cell))) continue;
        long.push({
          ...Object.fromEntries(idCols.map((c) => [c, row[c] ?? ""])),
          period: stripFootnotes(col),
          value: cell,
        });
        longSources.push(sourceRows[index]!);
      }
    });
    notes.push({
      kind: "unpivoted",
      message: `Reshaped ${periodCols.length} period columns (${stripFootnotes(periodCols[0]!)}–${stripFootnotes(periodCols[periodCols.length - 1]!)}) into one row per observation: ${rows.length} rows → ${long.length}.`,
    });
    rows = long;
    sourceRows = longSources;
    return { headers: [...idCols, "period", "value"], rows, sourceRows, notes };
  }
  void DATASET_SPECS;
  return { headers, rows, sourceRows, notes };
}
