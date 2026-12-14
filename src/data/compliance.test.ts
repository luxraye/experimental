import { describe, test } from "node:test";
import { strict as assert } from "node:assert";
import { canMatchFormalBuyer, labStatusFor } from "./compliance";
import { MATCHES } from "./segments";
import { REQUIREMENTS } from "./mock";

describe("Proposed BAITS demo gate", () => {
  test("Pending testing with fitting volume and timing produces a Pending Match", () => {
    assert.equal(labStatusFor("f03", "Potatoes"), "Pending");
    assert.equal(canMatchFormalBuyer("f03", "Potatoes"), false);
    assert.equal(
      MATCHES.find((m) => m.farmerId === "f03" && m.requirementId === "r4")?.status,
      "Pending Match",
    );
  });
  test("Passed testing and all segment dimensions produce a Verified Match", () => {
    assert.equal(canMatchFormalBuyer("f02", "Leafy greens"), true);
    assert.equal(
      MATCHES.find((m) => m.farmerId === "f02" && m.requirementId === "r1")?.status,
      "Verified Match",
    );
  });
  test("Amogelang has a Verified Match for catering but is blocked for supermarkets by cold chain", () => {
    assert.equal(
      MATCHES.find((m) => m.farmerId === "f01" && m.requirementId === "r2")?.status,
      "Verified Match",
    );
    const supermarket = MATCHES.find((m) => m.farmerId === "f01" && m.requirementId === "r4");
    assert.equal(supermarket?.status, "Blocked Match");
    assert.deepEqual(supermarket?.flaggedDims, ["logistics"]);
  });
  test("Amogelang has the requested Gaborone Hotel potato match", () => {
    assert.equal(labStatusFor("f01", "Potatoes"), "Passed");
    assert.equal(
      MATCHES.find((m) => m.farmerId === "f01" && m.requirementId === "r7")?.status,
      "Verified Match",
    );
  });
  test("Failed testing blocks matching", () => {
    assert.equal(labStatusFor("f04", "Tomatoes"), "Failed");
    assert.equal(canMatchFormalBuyer("f04", "Tomatoes"), false);
  });
  test("Passing onions does not clear the same farmer's pending potatoes", () => {
    assert.equal(canMatchFormalBuyer("f03", "Onions"), true);
    assert.equal(canMatchFormalBuyer("f03", "Potatoes"), false);
  });
  test("Every Verified Match has a Passed crop-specific test and no segment gaps", () => {
    const verified = MATCHES.filter((m) => m.status === "Verified Match");
    assert.ok(verified.length > 0);
    for (const match of verified) {
      const requirement = REQUIREMENTS.find((r) => r.id === match.requirementId);
      assert.ok(requirement);
      assert.equal(canMatchFormalBuyer(match.farmerId, requirement.crop), true);
      assert.deepEqual(match.flaggedDims, []);
    }
  });
});
