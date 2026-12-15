import assert from "node:assert/strict";
import test from "node:test";
import type { Farmer } from "@/data/mock";
import { landOverview, type LandUtilizationRecord } from "@/data/land";

function farmer(id: string, totalLandHeldHa: number, activelyCultivatedHa: number): Farmer {
  return {
    id,
    name: id,
    location: "",
    district: "",
    phone: "",
    channel: "Web",
    farmSizeHa: totalLandHeldHa,
    totalLandHeldHa,
    activelyCultivatedHa,
    plots: 0,
    waterSource: "",
    crops: [],
    readiness: "not_assessed",
    dims: {},
    programme: "",
    joined: "",
  };
}

function landRecord(
  farmerId: string,
  date: string,
  activelyCultivatedHa: number,
): LandUtilizationRecord {
  return {
    farmerId,
    date,
    totalLandHeldHa: 1,
    activelyCultivatedHa,
    utilizationRate: activelyCultivatedHa * 100,
    notes: "",
  };
}

test("land overview reports unavailable metrics without source records", () => {
  const empty = landOverview([], 50);
  assert.equal(empty.totalHeld, null);
  assert.equal(empty.totalActive, null);
  assert.equal(empty.averageUtilization, null);
  assert.equal(empty.belowThreshold, null);
  assert.equal(empty.baselineAverage, null);
  assert.equal(empty.currentAverage, null);
  assert.equal(empty.activatedHa, null);
  assert.equal(empty.activationRate, null);

  const incomplete = landOverview([farmer("a", 1, 0.5), farmer("b", 1, 0.25)], 50, [
    landRecord("a", "2026-01-01", 0.25),
  ]);
  assert.equal(incomplete.baselineAverage, null);
  assert.equal(incomplete.activatedHa, null);
  assert.equal(incomplete.activationRate, null);
});

test("land overview derives activation only from supplied dated records", () => {
  const result = landOverview([farmer("a", 1, 0.5), farmer("b", 2, 1)], 40, [
    landRecord("a", "2026-02-01", 0.5),
    landRecord("b", "2026-01-01", 0.25),
    landRecord("b", "2025-12-01", 0.1),
  ]);

  assert.equal(result.baselineAverage, 0.3);
  assert.equal(result.currentAverage, 0.75);
  assert.equal(result.activatedHa, 0.9);
  assert.equal(result.activationRate, (0.9 / 2.4) * 100);
});
