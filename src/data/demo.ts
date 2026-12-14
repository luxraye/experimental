import {
  DATASET_SPECS,
  guessColumnMapping,
  normalizeImportRows,
  summarizeImportedRecords,
  type CanonicalRecord,
  type DatasetKey,
  type NormalizedImportRow,
} from "./switchboard.ts";

interface DemoFixture {
  title: string;
  sourceLabel: string;
  fileName: string;
  rows: Record<string, string>[];
}

export interface DemoPipelineSnapshot extends DemoFixture {
  datasetKey: DatasetKey;
  headers: string[];
  mapping: Record<string, string>;
  normalizedRows: NormalizedImportRow[];
  validRecords: CanonicalRecord[];
  summary: ReturnType<typeof summarizeImportedRecords>;
}

const fixtures: Record<DatasetKey, DemoFixture> = {
  statistics_observations: {
    title: "Statistics observations",
    sourceLabel: "Statistics observations · sample contract",
    fileName: "sample-statistics-observations.csv",
    rows: [
      {
        District: "Kweneng District",
        "Reporting Period": "2025",
        Measure: "Horticulture market arrivals",
        Observation: "82",
        Units: "tonnes",
      },
      {
        District: "Central District",
        "Reporting Period": "2025-03",
        Measure: "Horticulture price index",
        Observation: "104.2",
        Units: "index",
      },
      {
        District: "Southern District",
        "Reporting Period": "2025-03",
        Measure: "Horticulture price index",
        Observation: "98.7",
        Units: "index",
      },
      {
        District: "Ngamiland",
        "Reporting Period": "2025-13",
        Measure: "Horticulture market arrivals",
        Observation: "61",
        Units: "tonnes",
      },
    ],
  },
  localgrow_production: {
    title: "LocalGrow production",
    sourceLabel: "LocalGrow production · sample contract",
    fileName: "sample-localgrow-production.csv",
    rows: [
      {
        farmer_id: "SAMPLE-F01",
        commodity: "Tomatoes",
        start_date: "2026-03-01",
        end_date: "2026-03-12",
        quantity_kg: "240",
        status: "Available",
      },
      {
        farmer_id: "SAMPLE-F02",
        commodity: "Leafy greens",
        start_date: "2026-03-03",
        end_date: "2026-03-18",
        quantity_kg: "65",
        status: "Committed",
      },
      {
        farmer_id: "SAMPLE-F03",
        commodity: "Tomatoes",
        start_date: "2026-03-10",
        end_date: "2026-03-22",
        quantity_kg: "180",
        status: "Available",
      },
      {
        farmer_id: "SAMPLE-F04",
        commodity: "Cabbage",
        start_date: "2026-02-30",
        end_date: "2026-03-20",
        quantity_kg: "90",
        status: "Matched",
      },
    ],
  },
};

function buildSnapshot(datasetKey: DatasetKey): DemoPipelineSnapshot {
  const fixture = fixtures[datasetKey];
  const headers = Object.keys(fixture.rows[0] ?? {});
  const mapping = guessColumnMapping(headers, datasetKey);
  const normalizedRows = normalizeImportRows(datasetKey, fixture.rows, mapping);
  const validRecords = normalizedRows.flatMap((row) =>
    row.record && row.issues.length === 0 ? [row.record] : [],
  );

  return {
    ...fixture,
    datasetKey,
    headers,
    mapping,
    normalizedRows,
    validRecords,
    summary: summarizeImportedRecords(validRecords),
  };
}

export const DEMO_PIPELINES: Record<DatasetKey, DemoPipelineSnapshot> = {
  statistics_observations: buildSnapshot("statistics_observations"),
  localgrow_production: buildSnapshot("localgrow_production"),
};

export function getDemoFieldLabels(datasetKey: DatasetKey) {
  return DATASET_SPECS[datasetKey].fields;
}
