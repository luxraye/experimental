import assert from "node:assert/strict";
import test from "node:test";
import {
  guessColumnMapping,
  hasOperatorAccess,
  normalizeImportRows,
  toStatisticsCsv,
} from "./switchboard.ts";

test("operator access is limited to operator and admin roles", () => {
  assert.equal(hasOperatorAccess("operator"), true);
  assert.equal(hasOperatorAccess("admin"), true);
  assert.equal(hasOperatorAccess("partner_viewer"), false);
  assert.equal(hasOperatorAccess(null), false);
});

test("maps common Statistics Botswana headers and normalizes valid observations", () => {
  const headers = ["District", "Reporting Period", "Measure", "Observation", "Units"];
  const mapping = guessColumnMapping(headers, "statistics_observations");
  const rows = normalizeImportRows(
    "statistics_observations",
    [
      {
        District: "Kweneng",
        "Reporting Period": "2026-06",
        Measure: "Tomatoes",
        Observation: "12.5",
        Units: "tonnes",
      },
    ],
    mapping,
  );

  assert.equal(rows[0]?.issues.length, 0);
  assert.deepEqual(rows[0]?.record, {
    datasetKey: "statistics_observations",
    geography: "Kweneng",
    period: "2026-06",
    indicator: "Tomatoes",
    value: 12.5,
    unit: "tonnes",
  });
});

test("rejects malformed periods and numeric values and flags duplicate observations", () => {
  const mapping = {
    geography: "district",
    period: "period",
    indicator: "indicator",
    value: "value",
    unit: "unit",
  };
  const rows = normalizeImportRows(
    "statistics_observations",
    [
      { district: "Central", period: "2026-13", indicator: "Crop yield", value: "1,5", unit: "kg" },
      { district: "Central", period: "2026", indicator: "Crop yield", value: "15", unit: "kg" },
      { district: "central", period: "2026", indicator: "crop yield", value: "15", unit: "KG" },
      { district: "Central", period: "0000-01", indicator: "Crop yield", value: "15", unit: "kg" },
    ],
    mapping,
  );

  assert.match(rows[0]?.issues.join(" ") ?? "", /Period must be/);
  assert.match(rows[0]?.issues.join(" ") ?? "", /plain number/);
  assert.equal(rows[1]?.issues.length, 0);
  assert.match(rows[2]?.issues.join(" ") ?? "", /Duplicate of row 3/);
  assert.match(rows[3]?.issues.join(" ") ?? "", /Period must be/);
});

test("rejects invalid production dates and reversed harvest windows", () => {
  const mapping = {
    farmerId: "farmer_id",
    crop: "crop",
    harvestStart: "harvest_start",
    harvestEnd: "harvest_end",
    volumeKg: "volume_kg",
    supplyStatus: "supply_status",
  };
  const rows = normalizeImportRows(
    "localgrow_production",
    [
      {
        farmer_id: "F-1",
        crop: "Cabbage",
        harvest_start: "2026-02-30",
        harvest_end: "2026-03-01",
        volume_kg: "40",
        supply_status: "Available",
      },
      {
        farmer_id: "F-2",
        crop: "Tomato",
        harvest_start: "2026-05-01",
        harvest_end: "2026-04-30",
        volume_kg: "40",
        supply_status: "Committed",
      },
      {
        farmer_id: "F-3",
        crop: "Spinach",
        harvest_start: "2028-02-29",
        harvest_end: "2028-03-05",
        volume_kg: "0",
        supply_status: "Matched",
      },
    ],
    mapping,
  );

  assert.match(rows[0]?.issues.join(" ") ?? "", /valid YYYY-MM-DD/);
  assert.match(rows[1]?.issues.join(" ") ?? "", /cannot be earlier/);
  assert.equal(rows[2]?.issues.length, 0);
  assert.equal(rows[2]?.record?.datasetKey, "localgrow_production");
});

test("exports Statistics observations with escaped fields and traceability metadata", () => {
  const csv = toStatisticsCsv([
    {
      geography: 'North "District"',
      period: "2026",
      indicator: "Tomatoes",
      value: 8,
      unit: "tonnes",
      source: "Statistics Botswana",
      asOf: "2026-12-01T10:00:00Z",
      schemaVersion: "1",
      batchId: "f22f98e9-4c0d-4bc8-94ea-0a410e5e5e17",
      sourceRow: 4,
    },
  ]);

  assert.match(csv, /"batch_id","source_row"/);
  assert.match(csv, /"North ""District"""/);
  assert.match(csv, /"f22f98e9-4c0d-4bc8-94ea-0a410e5e5e17","4"/);
});
