import assert from "node:assert/strict";
import test from "node:test";
import { DEMO_PIPELINES } from "./demo.ts";

test("the public Statistics workflow validates sample rows and holds a malformed period", () => {
  const run = DEMO_PIPELINES.statistics_observations;

  assert.equal(run.normalizedRows.length, 4);
  assert.equal(run.validRecords.length, 3);
  assert.match(run.normalizedRows[3]?.issues.join(" ") ?? "", /Period must be/);
  assert.equal(run.summary.statisticsCount, 3);
  assert.equal(run.sourceLabel.includes("sample"), true);
});

test("the public production demo excludes an impossible harvest date from its preview", () => {
  const run = DEMO_PIPELINES.localgrow_production;

  assert.equal(run.validRecords.length, 3);
  assert.match(run.normalizedRows[3]?.issues.join(" ") ?? "", /valid YYYY-MM-DD date/);
  assert.equal(run.summary.forecastKg, 485);
  assert.equal(run.summary.productionCycles, 3);
});
