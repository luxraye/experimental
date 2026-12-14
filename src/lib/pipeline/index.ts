import {
  DATASET_SPECS,
  guessColumnMapping,
  normalizeImportRows,
  type ColumnMapping,
  type DatasetKey,
  type NormalizedImportRow,
} from "@/data/switchboard";
import { cleanRows, type CleanChange, type CleanFlag, type RuleId } from "./clean";
import { prepareTable, type PrepNote } from "./table";

export type { CleanChange, CleanFlag, RuleId, PrepNote };

export interface PipelineReport {
  rowsIn: number;
  rowsPrepared: number;
  cellsChanged: number;
  rowsTouched: number;
  changesByRule: Partial<Record<RuleId, number>>;
  valid: number;
  held: number;
  duplicates: number;
  warnings: number;
  readyToApprove: boolean;
}

export interface PipelineResult {
  datasetKey: DatasetKey;
  headers: string[];
  mapping: ColumnMapping;
  missingFields: string[];
  prepNotes: PrepNote[];
  changes: CleanChange[];
  flags: CleanFlag[];
  rows: NormalizedImportRow[];
  cleanedRows: Record<string, string>[];
  sourceRows: number[];
  report: PipelineReport;
}

/**
 * ingest → prepare → map → clean → validate. Raw input is never modified: every change is
 * returned as a row-level log so a reviewer can accept, or reject the whole batch.
 */
export function runPipeline(input: {
  datasetKey: DatasetKey;
  matrix: string[][];
  mapping?: ColumnMapping;
  knownFarmerIds?: ReadonlySet<string> | undefined;
}): PipelineResult {
  const { datasetKey } = input;
  const table = prepareTable(input.matrix, datasetKey);
  const mapping = input.mapping ?? guessColumnMapping(table.headers, datasetKey);
  const cleaned = cleanRows(table.rows, {
    datasetKey,
    mapping,
    sourceRows: table.sourceRows,
    knownFarmerIds: input.knownFarmerIds,
  });
  const normalized = normalizeImportRows(datasetKey, cleaned.rows, mapping).map((row, i) => ({
    ...row,
    rowNumber: table.sourceRows[i] ?? row.rowNumber,
  }));
  for (const f of cleaned.flags) {
    const row = f.hold && f.index >= 0 ? normalized[f.index] : undefined;
    if (row) row.issues.push(`Held for review: ${f.message}`);
  }
  // Duplicate messages refer to normalized row numbers; remap them to source rows.
  const byIndex = new Map(normalized.map((r, i) => [i + 2, r.rowNumber]));
  for (const row of normalized)
    row.issues = row.issues.map((m) =>
      m.replace(/row (\d+)/, (_, n) => `row ${byIndex.get(Number(n)) ?? n}`),
    );

  const changesByRule: PipelineReport["changesByRule"] = {};
  for (const c of cleaned.changes) changesByRule[c.rule] = (changesByRule[c.rule] ?? 0) + 1;
  const valid = normalized.filter((r) => !r.issues.length).length;
  const duplicates = normalized.filter((r) =>
    r.issues.some((m) => m.startsWith("Duplicate")),
  ).length;
  const report: PipelineReport = {
    rowsIn: input.matrix.length,
    rowsPrepared: table.rows.length,
    cellsChanged: cleaned.changes.length,
    rowsTouched: new Set(cleaned.changes.map((c) => c.row)).size,
    changesByRule,
    valid,
    held: normalized.length - valid,
    duplicates,
    warnings: cleaned.flags.filter((f) => f.severity === "warn").length,
    readyToApprove: normalized.length > 0 && valid > 0,
  };
  return {
    datasetKey,
    headers: table.headers,
    mapping,
    missingFields: DATASET_SPECS[datasetKey].fields
      .filter((f) => f.required && !mapping[f.key])
      .map((f) => f.key),
    prepNotes: table.notes,
    changes: cleaned.changes,
    flags: cleaned.flags,
    rows: normalized,
    cleanedRows: cleaned.rows,
    sourceRows: table.sourceRows,
    report,
  };
}

export const RULE_LABELS: Record<RuleId, string> = {
  whitespace: "Whitespace tidied",
  footnote_marker: "Footnote markers removed",
  missing_marker: "Missing-data markers blanked",
  geography_canonical: "District names standardised",
  geography_fuzzy: "District spelling corrected",
  period_format: "Periods reformatted",
  number_format: "Numbers reformatted",
  unit_canonical: "Units standardised",
  unit_inferred: "Units inferred from value",
  crop_canonical: "Crop names standardised",
  crop_fuzzy: "Crop spelling corrected",
  date_format: "Dates converted to YYYY-MM-DD",
  date_excel_serial: "Excel dates converted",
  volume_unit_conversion: "Volumes converted to kg",
  status_canonical: "Supply status standardised",
  case_harmonized: "Spelling made consistent",
};
