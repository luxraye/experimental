import assert from "node:assert/strict";
import test from "node:test";
import { DEMO_PIPELINES, getDemoStagePreview } from "./demo.ts";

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

test("the public stage previews show the held row and omit it from the output preview", () => {
  const checkItems = getDemoStagePreview("statistics_observations", 2);
  const outputItems = getDemoStagePreview("statistics_observations", 3);

  assert.equal(checkItems.length, 3);
  assert.equal(
    checkItems.some((item) => item.status === "held"),
    true,
  );
  assert.equal(outputItems.length, 3);
  assert.equal(
    outputItems.some((item) => item.label === "Ngamiland"),
    false,
  );
});
