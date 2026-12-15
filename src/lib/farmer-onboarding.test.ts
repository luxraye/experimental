import assert from "node:assert/strict";
import test from "node:test";
import { parseFarmerOnboardingCsv } from "./farmer-onboarding";

const header =
  "farmerId,email,name,location,district,phone,channel,programme,crops,plots,waterSource,totalLandHeldHa,activelyCultivatedHa";

test("parses farmer onboarding rows and preserves the stable ID and email fields", () => {
  const result = parseFarmerOnboardingCsv(
    `\uFEFF${header}\nDEMO-LG-0001,farmer.one@example.invalid,Demo Farmer One,Molepolole,Kweneng,,WhatsApp,Flow check only,Tomatoes; Leafy greens,2,Borehole,1.20,0.65`,
  );

  assert.deepEqual(result.issues, []);
  assert.equal(result.rows.length, 1);
  assert.equal(result.rows[0]?.record?.farmerId, "DEMO-LG-0001");
  assert.equal(result.rows[0]?.record?.email, "farmer.one@example.invalid");
  assert.deepEqual(result.rows[0]?.record?.crops, ["Tomatoes", "Leafy greens"]);
  assert.equal(result.rows[0]?.record?.activelyCultivatedHa, 0.65);
});

test("allows a blank ID for a new farmer and leaves optional values unset", () => {
  const result = parseFarmerOnboardingCsv(`${header}\n,,Demo Farmer Two,Serowe,Central,,,,,1,,,`);

  assert.equal(result.rows[0]?.record?.farmerId, null);
  assert.equal(result.rows[0]?.record?.email, null);
  assert.equal(result.rows[0]?.record?.channel, null);
});

test("holds invalid measurements and duplicate farmer IDs", () => {
  const result = parseFarmerOnboardingCsv(
    `${header}\nDEMO-LG-0001,a@example.invalid,One,Place,District,,Web,,Tomatoes,1,,1,2\nDEMO-LG-0001,b@example.invalid,Two,Place,District,,Web,,Spinach,1,,1,0.5`,
  );

  assert.equal(result.rows[0]?.record, null);
  assert.match(result.rows[0]?.issues[0] ?? "", /Cultivated land cannot exceed total land/u);
  assert.equal(result.rows[1]?.record, null);
  assert.match(result.rows[1]?.issues[0] ?? "", /repeated/u);
});

test("requires the onboarding CSV contract headers", () => {
  const result = parseFarmerOnboardingCsv("name,email\nDemo Farmer,demo@example.invalid");

  assert.deepEqual(result.rows, []);
  assert.match(result.issues[0] ?? "", /Missing required columns/u);
});
