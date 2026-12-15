import { describe, test } from "node:test";
import { strict as assert } from "node:assert";
import { canMatchFormalBuyer, labStatusFor } from "./compliance";

describe("external lab evidence", () => {
  test("status is unavailable when no verified source record exists", () => {
    assert.equal(labStatusFor("unlinked-user", "unlinked-crop"), "Unavailable");
  });

  test("formal matching is not eligible without a passed external result", () => {
    assert.equal(canMatchFormalBuyer("unlinked-user", "unlinked-crop"), false);
  });
});
