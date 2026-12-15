import assert from "node:assert/strict";
import test from "node:test";
import { runPipeline } from "./index";

test("holds production rows whose LocalGrow farmer ID is not active", () => {
  const result = runPipeline({
    datasetKey: "localgrow_production",
    matrix: [
      ["farmerId", "crop", "harvestStart", "harvestEnd", "volumeKg", "supplyStatus"],
      ["LGF-000001", "Tomatoes", "2026-01-01", "2026-01-31", "500", "Available"],
      ["DEMO-LG-0002", "Tomatoes", "2026-02-01", "2026-02-28", "450", "Available"],
    ],
    knownFarmerIds: new Set(["LGF-000001"]),
  });

  assert.equal(result.report.valid, 1);
  assert.equal(result.report.held, 1);
  assert.ok(
    result.rows[1]?.issues.some((issue) =>
      issue.includes('Farmer ID "DEMO-LG-0002" is not in the LocalGrow farmer register.'),
    ),
  );
});
