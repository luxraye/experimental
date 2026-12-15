import { describe, test } from "node:test";
import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import Papa from "papaparse";
import { runPipeline } from "./index";
import { canonicalGeography, parseLooseDate, parseLooseNumber, parsePeriod } from "./clean";

const load = (file: string) =>
  Papa.parse<string[]>(readFileSync(new URL(`./fixtures/${file}`, import.meta.url), "utf8"), {
    skipEmptyLines: false,
  }).data;

describe("cleaning primitives", () => {
  test("numbers", () => {
    assert.equal(parseLooseNumber("1,234,567")?.value, 1234567);
    assert.equal(parseLooseNumber("14 020")?.value, 14020);
    assert.equal(parseLooseNumber("(12)")?.value, -12);
    assert.equal(parseLooseNumber("12,5")?.ambiguous, true);
    assert.equal(parseLooseNumber("abc"), null);
  });
  test("dates are day-first and explicit about swaps", () => {
    assert.equal(parseLooseDate("14/12/2026")?.iso, "2026-12-14");
    assert.equal(parseLooseDate("12/20/2026")?.iso, "2026-12-20");
    assert.equal(parseLooseDate("20 Dec 2026")?.iso, "2026-12-20");
    assert.equal(parseLooseDate("46000")?.iso, "2025-12-09");
    assert.equal(parseLooseDate("2026-12-14"), null);
    assert.equal(parseLooseDate("31/02/2026"), null);
  });
  test("periods and geography", () => {
    assert.equal(parsePeriod("Jan 2024"), "2024-01");
    assert.equal(parsePeriod("2024/3"), "2024-03");
    assert.equal(parsePeriod("2024"), null);
    assert.equal(canonicalGeography("south-east")?.value, "South East");
    assert.equal(canonicalGeography("Kwenneng")?.rule, "geography_fuzzy");
    assert.equal(canonicalGeography("Atlantis"), null);
  });
});

describe("statistics pipeline on a messy partner table", () => {
  const result = runPipeline({
    datasetKey: "statistics_observations",
    matrix: load("statistics-botswana-messy.csv"),
  });
  test("finds the header, drops footers and unpivots years", () => {
    assert.ok(result.prepNotes.some((n) => n.kind === "title_rows_skipped"));
    assert.ok(result.prepNotes.some((n) => n.kind === "footer_rows_dropped"));
    assert.ok(result.prepNotes.some((n) => n.kind === "unpivoted"));
    assert.ok(result.prepNotes.some((n) => n.kind === "filled_down"));
  });
  test("missing markers are skipped, not invented", () => {
    const kweneng2023 = result.rows.find(
      (r) =>
        r.record &&
        "geography" in r.record &&
        r.record.geography === "Kweneng" &&
        "period" in r.record &&
        r.record.period === "2023" &&
        "indicator" in r.record &&
        r.record.indicator.startsWith("Vegetable"),
    );
    assert.equal(kweneng2023, undefined);
  });
  test("cleans districts, units and numbers into valid records", () => {
    const rec = result.rows.map((r) => r.record).filter(Boolean);
    assert.ok(rec.length >= 25);
    assert.ok(rec.every((r) => r && "unit" in r && ["tonnes", "count"].includes(r.unit)));
    const k = rec.find(
      (r) =>
        r &&
        "geography" in r &&
        r.geography === "Kweneng" &&
        "period" in r &&
        r.period === "2024" &&
        r.indicator.startsWith("Vegetable"),
    );
    assert.ok(k && "value" in k && k.value === 14020);
    assert.ok(rec.some((r) => r && "geography" in r && r.geography === "South East"));
  });
  test("suspicious values are flagged", () => {
    assert.ok(
      result.flags.some((f) => f.field === "value" && /far from the typical/.test(f.message)),
    );
  });
  test("an implausible value is held back, not published", () => {
    const ne = result.rows.find(
      (r) =>
        !r.issues.length &&
        r.record &&
        "geography" in r.record &&
        r.record.geography === "North East" &&
        "period" in r.record &&
        r.record.period === "2024",
    );
    assert.equal(ne, undefined, "North East 2024 (5.5 t vs ~5,000 t) must be held");
    assert.ok(result.rows.some((r) => r.issues.some((m) => m.startsWith("Held for review"))));
  });
  test("every change is traceable to a source row", () => {
    assert.ok(result.changes.length > 10);
    assert.ok(result.changes.every((c) => c.row >= 5 && c.rule));
  });
});

describe("production pipeline", () => {
  const result = runPipeline({
    datasetKey: "localgrow_production",
    matrix: load("production-messy.csv"),
    knownFarmerIds: new Set(["f01", "f02", "f03"]),
  });
  test("converts dates, volumes, crops and status", () => {
    const first = result.rows[0]!;
    assert.deepEqual(
      first.record && {
        c: (first.record as { crop: string }).crop,
        s: (first.record as { harvestStart: string }).harvestStart,
        v: (first.record as { volumeKg: number }).volumeKg,
        st: (first.record as { supplyStatus: string }).supplyStatus,
      },
      { c: "Tomatoes", s: "2026-12-14", v: 500, st: "Available" },
    );
    assert.equal((result.rows[1]!.record as { volumeKg: number }).volumeKg, 1200);
    assert.equal((result.rows[2]!.record as { crop: string }).crop, "Butternut");
  });
  test("holds what it cannot repair and says why", () => {
    assert.ok(result.rows[6]!.issues.length > 0, "bags are not kg");
    assert.ok(result.flags.some((f) => /not in the LocalGrow farmer register/.test(f.message)));
    assert.ok(result.rows[7]!.issues.some((m) => m.startsWith("Duplicate of row")));
  });
  test("fuzzy crop spelling is applied but flagged for confirmation", () => {
    assert.equal((result.rows[4]!.record as { crop: string }).crop, "Spinach");
    assert.ok(result.flags.some((f) => f.field === "crop" && /Confirm/.test(f.message)));
  });
  test("report adds up", () => {
    assert.equal(result.report.valid + result.report.held, result.rows.length);
  });
});
