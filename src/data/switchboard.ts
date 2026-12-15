export type DatasetKey = "statistics_observations" | "localgrow_production";
export type SwitchboardRole = "operator" | "admin" | "partner_viewer";

export function hasOperatorAccess(role: SwitchboardRole | null): boolean {
  return role === "operator" || role === "admin";
}

export type ColumnMapping = Record<string, string>;

export interface StatisticsObservation {
  datasetKey: "statistics_observations";
  geography: string;
  period: string;
  indicator: string;
  value: number;
  unit: string;
}

export interface StatisticsOutput extends Pick<
  StatisticsObservation,
  "geography" | "period" | "indicator" | "value" | "unit"
> {
  source: string;
  asOf: string | null;
  schemaVersion: string;
  batchId: string;
  sourceRow: number;
}

export interface LocalGrowProductionRecord {
  datasetKey: "localgrow_production";
  farmerId: string;
  crop: string;
  harvestStart: string;
  harvestEnd: string;
  volumeKg: number;
  supplyStatus: "Available" | "Committed" | "Matched";
}

export type CanonicalRecord = StatisticsObservation | LocalGrowProductionRecord;

export interface NormalizedImportRow {
  rowNumber: number;
  rawFields: Record<string, string>;
  record: CanonicalRecord | null;
  recordKey: string | null;
  issues: string[];
}

export interface SwitchboardBatchSummary {
  id: string;
  source_id: string;
  dataset_key: DatasetKey;
  file_name: string;
  source_mapping: Record<string, string>;
  status: "staged" | "approved" | "rejected";
  total_rows: number;
  valid_rows: number;
  invalid_rows: number;
  approved_rows: number;
  duplicate_rows: number;
  schema_version: string;
  created_by: string;
  approved_by: string | null;
  rejected_by: string | null;
  created_at: string;
  approved_at: string | null;
  rejected_at: string | null;
}

export interface SwitchboardImportIssue {
  row_number: number;
  issues: string[];
}

export interface SwitchboardDashboard {
  role: SwitchboardRole;
  batchCounts: { total: number; staged: number; approved: number; rejected: number };
  statisticsObservations: {
    geography: string;
    period: string;
    indicator: string;
    value: number;
    unit: string;
    source: string;
    asOf: string | null;
    schemaVersion: string;
    batchId: string;
    sourceRow: number;
  }[];
  productionByCropAndMonth: {
    crop: string;
    harvestMonth: string;
    cycles: number;
    forecastKg: number;
    source: string;
    asOf: string | null;
    calculationVersion: string;
  }[];
}

export type ProductionBoardItem = SwitchboardDashboard["productionByCropAndMonth"][number];

export const DATASET_SPECS: Record<
  DatasetKey,
  { sourceId: string; label: string; fields: { key: string; label: string; required: boolean }[] }
> = {
  statistics_observations: {
    sourceId: "statistics_botswana",
    label: "Statistics Botswana aggregate observations",
    fields: [
      { key: "geography", label: "Geography / district", required: true },
      { key: "period", label: "Reporting period (YYYY or YYYY-MM)", required: true },
      { key: "indicator", label: "Indicator", required: true },
      { key: "value", label: "Value", required: true },
      { key: "unit", label: "Unit", required: true },
    ],
  },
  localgrow_production: {
    sourceId: "localgrow",
    label: "LocalGrow production cycles",
    fields: [
      { key: "farmerId", label: "LocalGrow farmer ID", required: true },
      { key: "crop", label: "Crop", required: true },
      { key: "harvestStart", label: "Harvest start (YYYY-MM-DD)", required: true },
      { key: "harvestEnd", label: "Harvest end (YYYY-MM-DD)", required: true },
      { key: "volumeKg", label: "Expected volume (kg)", required: true },
      {
        key: "supplyStatus",
        label: "Supply status (Available / Committed / Matched)",
        required: true,
      },
    ],
  },
};

const HEADER_ALIASES: Record<DatasetKey, Record<string, string[]>> = {
  statistics_observations: {
    geography: ["geography", "district", "region", "area", "location"],
    period: ["period", "year", "reporting period", "date"],
    indicator: ["indicator", "measure", "metric", "variable"],
    value: ["value", "observation", "amount", "count"],
    unit: ["unit", "units", "measure unit"],
  },
  localgrow_production: {
    farmerId: ["farmer id", "farmerid", "farmer_id", "localgrow farmer id", "farmer", "id"],
    crop: ["crop", "commodity", "produce"],
    harvestStart: [
      "harvest start",
      "harveststart",
      "harvest_start",
      "start date",
      "harvest from",
      "from",
    ],
    harvestEnd: ["harvest end", "harvestend", "harvest_end", "end date", "harvest to", "to"],
    volumeKg: [
      "volume kg",
      "volumekg",
      "volume_kg",
      "expected volume kg",
      "quantity kg",
      "quantity",
      "volume",
      "expected volume",
      "weight",
      "weight kg",
      "qty",
    ],
    supplyStatus: ["supply status", "supplystatus", "supply_status", "status"],
  },
};

function normalizedHeader(value: string) {
  return value.trim().toLocaleLowerCase().replace(/[_-]+/g, " ").replace(/\s+/g, " ");
}

export function guessColumnMapping(headers: string[], datasetKey: DatasetKey): ColumnMapping {
  const aliases = HEADER_ALIASES[datasetKey];
  const mapping: ColumnMapping = {};
  for (const { key } of DATASET_SPECS[datasetKey].fields) {
    const accepted = aliases[key] ?? [normalizedHeader(key)];
    const header = headers.find((candidate) => accepted.includes(normalizedHeader(candidate)));
    if (header) mapping[key] = header;
  }
  return mapping;
}

function getValue(row: Record<string, string>, mapping: ColumnMapping, key: string) {
  const column = mapping[key];
  return column ? (row[column] ?? "").trim() : "";
}

function parseNumber(value: string) {
  if (!/^-?\d+(?:\.\d+)?$/.test(value)) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function isSupplyStatus(value: string): value is LocalGrowProductionRecord["supplyStatus"] {
  return value === "Available" || value === "Committed" || value === "Matched";
}

function isIsoDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function normalizedRecordKey(record: CanonicalRecord) {
  if (record.datasetKey === "statistics_observations") {
    return [
      record.geography.toLocaleLowerCase(),
      record.period,
      record.indicator.toLocaleLowerCase(),
      record.unit.toLocaleLowerCase(),
    ].join("|");
  }
  return [
    record.farmerId.toLocaleLowerCase(),
    record.crop.toLocaleLowerCase(),
    record.harvestStart,
    record.harvestEnd,
  ].join("|");
}

export function normalizeImportRows(
  datasetKey: DatasetKey,
  rawRows: Record<string, string>[],
  mapping: ColumnMapping,
): NormalizedImportRow[] {
  const seen = new Map<string, number>();
  return rawRows.map((raw, index) => {
    const rowNumber = index + 2;
    const rawFields: Record<string, string> = {};
    for (const { key } of DATASET_SPECS[datasetKey].fields) {
      const column = mapping[key];
      if (column) rawFields[key] = (raw[column] ?? "").trim();
    }

    const issues: string[] = [];
    let record: CanonicalRecord | null = null;
    if (datasetKey === "statistics_observations") {
      const geography = getValue(raw, mapping, "geography");
      const period = getValue(raw, mapping, "period");
      const indicator = getValue(raw, mapping, "indicator");
      const valueText = getValue(raw, mapping, "value");
      const unit = getValue(raw, mapping, "unit");
      const value = parseNumber(valueText);
      const year = Number(period.slice(0, 4));
      const periodIsValid =
        year > 0 &&
        (/^\d{4}$/.test(period) ||
          (/^\d{4}-\d{2}$/.test(period) &&
            Number(period.slice(-2)) >= 1 &&
            Number(period.slice(-2)) <= 12));
      if (!geography) issues.push("Geography is required.");
      if (!periodIsValid) issues.push("Period must be a year (YYYY) or month (YYYY-MM).");
      if (!indicator) issues.push("Indicator is required.");
      if (value === null)
        issues.push("Value must be a plain number using a dot decimal separator.");
      if (!unit) issues.push("Unit is required.");
      if (!issues.length && value !== null) {
        record = { datasetKey, geography, period, indicator, value, unit };
      }
    } else {
      const farmerId = getValue(raw, mapping, "farmerId");
      const crop = getValue(raw, mapping, "crop");
      const harvestStart = getValue(raw, mapping, "harvestStart");
      const harvestEnd = getValue(raw, mapping, "harvestEnd");
      const volumeText = getValue(raw, mapping, "volumeKg");
      const supplyStatus = getValue(raw, mapping, "supplyStatus");
      const volumeKg = parseNumber(volumeText);
      if (!farmerId) issues.push("LocalGrow farmer ID is required.");
      if (!crop) issues.push("Crop is required.");
      if (!isIsoDate(harvestStart)) issues.push("Harvest start must be a valid YYYY-MM-DD date.");
      if (!isIsoDate(harvestEnd)) issues.push("Harvest end must be a valid YYYY-MM-DD date.");
      if (isIsoDate(harvestStart) && isIsoDate(harvestEnd) && harvestStart > harvestEnd) {
        issues.push("Harvest end cannot be earlier than harvest start.");
      }
      if (volumeKg === null || volumeKg < 0 || volumeText.startsWith("-"))
        issues.push("Expected volume must be a non-negative number in kg.");
      if (!isSupplyStatus(supplyStatus)) {
        issues.push("Supply status must be Available, Committed, or Matched.");
      }
      if (!issues.length && volumeKg !== null && isSupplyStatus(supplyStatus)) {
        record = {
          datasetKey,
          farmerId,
          crop,
          harvestStart,
          harvestEnd,
          volumeKg,
          supplyStatus,
        };
      }
    }

    const recordKey = record ? normalizedRecordKey(record) : null;
    if (recordKey) {
      const firstRow = seen.get(recordKey);
      if (firstRow !== undefined) issues.push(`Duplicate of row ${firstRow}.`);
      else seen.set(recordKey, rowNumber);
    }

    return { rowNumber, rawFields, record, recordKey, issues };
  });
}

export function summarizeImportedRecords(records: CanonicalRecord[]) {
  const statistics = records.filter(
    (record): record is StatisticsObservation => record.datasetKey === "statistics_observations",
  );
  const production = records.filter(
    (record): record is LocalGrowProductionRecord => record.datasetKey === "localgrow_production",
  );
  const productionByCrop = new Map<string, { crop: string; cycles: number; forecastKg: number }>();
  for (const cycle of production) {
    const crop = productionByCrop.get(cycle.crop) ?? { crop: cycle.crop, cycles: 0, forecastKg: 0 };
    crop.cycles += 1;
    crop.forecastKg += cycle.volumeKg;
    productionByCrop.set(cycle.crop, crop);
  }
  return {
    statisticsCount: statistics.length,
    productionCycles: production.length,
    forecastKg: production.reduce((sum, cycle) => sum + cycle.volumeKg, 0),
    statistics,
    productionByCrop: [...productionByCrop.values()].sort((a, b) => a.crop.localeCompare(b.crop)),
  };
}

export function toStatisticsCsv(records: StatisticsOutput[]) {
  const escape = (value: string | number) => `"${String(value).replace(/"/g, '""')}"`;
  return [
    [
      "geography",
      "period",
      "indicator",
      "value",
      "unit",
      "source",
      "as_of",
      "schema_version",
      "batch_id",
      "source_row",
    ]
      .map(escape)
      .join(","),
    ...records.map((record) =>
      [
        record.geography,
        record.period,
        record.indicator,
        record.value,
        record.unit,
        record.source,
        record.asOf ?? "",
        record.schemaVersion,
        record.batchId,
        record.sourceRow,
      ]
        .map(escape)
        .join(","),
    ),
  ].join("\r\n");
}
