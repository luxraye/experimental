// Post-harvest loss (PHL) prevention and extension officer data. Illustrative prototype figures only.
import { FARMERS, PRODUCTION, type Farmer, type ProductionCycle } from "@/data/mock";
import { LAB_TESTS } from "@/data/compliance";

export const PROTOTYPE_TODAY = new Date("2026-10-24T00:00:00Z");

export const EXTENSION_OFFICER = {
  id: "eo1",
  name: "T. Moyo",
  org: "Ministry of Lands and Agriculture — Extension Services",
  districts: ["Kweneng", "Kgatleng", "Southern District", "Central"],
  phone: "+267 71 880 245",
};

/** Profiles checked in the field by T. Moyo. Everything else is self-reported. */
export const OFFICER_VERIFICATIONS: Record<string, { date: string; note: string }> = {
  f02: { date: "2026-09-04", note: "Land use, shade net and grading area confirmed on site." },
  f03: {
    date: "2026-07-20",
    note: "Pivot area and cold store confirmed; records match buyer audit.",
  },
  f05: {
    date: "2026-09-12",
    note: "Plots measured; harvest records checked against buyer delivery notes.",
  },
};

/** Flagged for an urgent visit: unverified and high PHL risk. */
export const URGENT_VISITS = ["f04", "f08"];

export const isOfficerVerified = (f: Farmer) => Boolean(OFFICER_VERIFICATIONS[f.id]);

export type PhlRisk = "High" | "Medium" | "Low";

export function hasCommittedBuyer(f: Farmer) {
  return PRODUCTION.some((p) => p.farmerId === f.id && p.supply !== "Available");
}

/** Gaps (or no assessment) and no committed buyer → High. Buyer-ready with a buyer → Low. Otherwise Medium. */
export function phlRisk(f: Farmer): PhlRisk {
  const ready = f.readiness === "buyer_ready" || f.readiness === "verified";
  const buyer = hasCommittedBuyer(f);
  if (ready && buyer) return "Low";
  if ((f.readiness === "gaps" || f.readiness === "not_assessed") && !buyer) return "High";
  return "Medium";
}

/** Share of the eight dimensions with an assessment recorded. */
export function assessmentCompletion(f: Farmer) {
  const vals = Object.values(f.dims);
  return Math.round((vals.filter((d) => d.status !== "unassessed").length / vals.length) * 100);
}

/** Data quality: completeness of the profile plus a bonus for field verification. */
export function dataQuality(f: Farmer) {
  const completion = assessmentCompletion(f) * 0.6;
  const verified = isOfficerVerified(f) ? 40 : 10;
  return Math.round(completion + verified);
}

export const ASSIGNED_FARMER_IDS = [
  "f01",
  "f02",
  "f03",
  "f04",
  "f06",
  "f11",
  "f12",
  "f13",
  "f14",
  "f18",
];
export const assignedFarmers = () => FARMERS.filter((f) => ASSIGNED_FARMER_IDS.includes(f.id));

// --- Harvest window (immediate market) ---
const MONTHS: Record<string, number> = {
  Jan: 0,
  Feb: 1,
  Mar: 2,
  Apr: 3,
  May: 4,
  Jun: 5,
  Jul: 6,
  Aug: 7,
  Sep: 8,
  Oct: 9,
  Nov: 10,
  Dec: 11,
};

export function harvestStart(p: ProductionCycle): Date | null {
  const m = p.harvestWindow.match(
    /(\d{1,2})\s*(?:–\s*\d{1,2}\s*)?([A-Z][a-z]{2})[a-z]*\s.*?(\d{4})/,
  );
  if (!m) return null;
  return new Date(Date.UTC(Number(m[3]), MONTHS[m[2] ?? "Jan"] ?? 0, Number(m[1])));
}

export function daysToHarvest(p: ProductionCycle) {
  const d = harvestStart(p);
  return d ? Math.round((d.getTime() - PROTOTYPE_TODAY.getTime()) / 86_400_000) : null;
}

/** Cycles starting harvest within the next 14 days. */
export function imminentHarvests(maxDays = 14) {
  return PRODUCTION.map((p) => ({ p, days: daysToHarvest(p) }))
    .filter(
      (x): x is { p: ProductionCycle; days: number } =>
        x.days !== null && x.days >= 0 && x.days <= maxDays,
    )
    .sort((a, b) => a.days - b.days);
}

/** Immediate PHL exposure: harvest starts within 14 days and no buyer has matched or committed the crop. */
export function blindHarvestRisks(farmers: Farmer[] = FARMERS) {
  const ids = new Set(farmers.map((farmer) => farmer.id));
  return imminentHarvests(14).filter(({ p }) => ids.has(p.farmerId) && p.supply === "Available");
}

// --- Policy metrics ---
/** Illustrative farm-gate prices (BWP/kg) and typical loss share without a buyer. */
export const PRICE_BWP: Record<string, number> = {
  Tomatoes: 9,
  Butternut: 5,
  "Leafy greens": 12,
  Potatoes: 6,
  Onions: 7,
};
export const LOSS_RATE_UNMATCHED = 0.3;

// Synthetic CPI scenario, not Statistics Botswana observations or causal evidence.
export const IMPORT_SUBSTITUTION_SCENARIO = [
  { month: "Jun", importedCpiPercent: 12.4, verifiedSupplyTonnes: 0 },
  { month: "Jul", importedCpiPercent: 11.7, verifiedSupplyTonnes: 4 },
  { month: "Aug", importedCpiPercent: 10.8, verifiedSupplyTonnes: 9 },
  { month: "Sep", importedCpiPercent: 9.6, verifiedSupplyTonnes: 15 },
  { month: "Oct", importedCpiPercent: 8.3, verifiedSupplyTonnes: 22 },
  { month: "Nov", importedCpiPercent: 7.2, verifiedSupplyTonnes: 30 },
];

export const LAND_ACTIVATION_TARGET = { baselineHa: 0.25, targetHa: 2.5 };

// Demonstration attribution only; no real onboarding or PHL outcome claims.
export function officerActivity(farmers: Farmer[]) {
  const assignments = [
    { name: EXTENSION_OFFICER.name, districts: EXTENSION_OFFICER.districts },
    { name: "K. Dube (sample officer)", districts: ["North East", "Chobe"] },
    { name: "M. Selelo (sample officer)", districts: ["Ngamiland"] },
  ];
  return assignments
    .map((officer) => {
      const profiles = farmers.filter((f) => officer.districts.includes(f.district));
      return {
        name: officer.name,
        onboarded: profiles.length,
        estimatedPhlBwp: phlPrevented(profiles).bwp,
      };
    })
    .sort((a, b) => b.onboarded - a.onboarded);
}

export function phlPrevented(farmers: Farmer[] = FARMERS) {
  const ids = new Set(farmers.map((f) => f.id));
  const secured = PRODUCTION.filter((p) => ids.has(p.farmerId) && p.supply !== "Available");
  const kg = secured.reduce((s, p) => s + p.volumeKg * LOSS_RATE_UNMATCHED, 0);
  const bwp = secured.reduce(
    (s, p) => s + p.volumeKg * LOSS_RATE_UNMATCHED * (PRICE_BWP[p.crop] ?? 6),
    0,
  );
  const atRisk = PRODUCTION.filter((p) => ids.has(p.farmerId) && p.supply === "Available").reduce(
    (s, p) => s + p.volumeKg * LOSS_RATE_UNMATCHED * (PRICE_BWP[p.crop] ?? 6),
    0,
  );
  return {
    kg: Math.round(kg),
    bwp: Math.round(bwp),
    atRiskBwp: Math.round(atRisk),
    cycles: secured.length,
  };
}

/** Subsidised = enrolled in a support programme; all assumed to start at "Gaps identified" on enrolment. */
export function subsidyProgress(farmers: Farmer[] = FARMERS) {
  const subsidised = farmers.filter((f) => f.programme);
  const ready = subsidised.filter(
    (f) => f.readiness === "buyer_ready" || f.readiness === "verified",
  ).length;
  const progressing = subsidised.filter((f) => f.readiness === "in_progress").length;
  return { subsidised: subsidised.length, ready, progressing };
}

/** Illustrative MoLA transition: programme enrolment to buyer-ready with at least one passed crop-batch test. */
export function subsidyRoiSeries(farmers: Farmer[]) {
  const subsidised = farmers.filter((farmer) => farmer.programme);
  const compliant = subsidised.filter(
    (farmer) =>
      (farmer.readiness === "buyer_ready" || farmer.readiness === "verified") &&
      LAB_TESTS.some((test) => test.farmerId === farmer.id && test.status === "Passed"),
  ).length;
  return [
    { stage: "Enrolment", notReady: subsidised.length, nardiCompliant: 0 },
    { stage: "Current sample", notReady: subsidised.length - compliant, nardiCompliant: compliant },
  ];
}

export function verificationSplit(farmers: Farmer[] = FARMERS) {
  const verified = farmers.filter(isOfficerVerified).length;
  return { verified, selfReported: farmers.length - verified };
}

// --- Ecosystem insights & national baseline (field discovery + BETP / NDP 12 alignment) ---

export const NATIONAL_IMPACT_BASELINE = [
  {
    label: "+1% Sector GDP Target",
    value: "P2.65B",
    note: "≈ US$199M retained domestic value (nominal GDP ≈ P265B)",
  },
  {
    label: "PHL Asset Reclamation Target",
    value: "P180M–P240M",
    note: "lost annually to field rot",
  },
  { label: "Import Leakage Target", value: "≈ P182M", note: "vegetable import leakage" },
  {
    label: "Fallow Land Activation",
    value: "24%",
    note: "of arable smallholder land left dormant",
  },
] as const;

export const ECOSYSTEM_INSIGHTS: {
  title: string;
  subtitle: string;
  points: { head: string; body: string }[];
}[] = [
  {
    title: "Ground Discovery — The Smallholder Reality",
    subtitle: "Field notes from direct smallholder discovery",
    points: [
      {
        head: "Administrative Burden",
        body: "Farmers understand compliance, but tedious paperwork and form-filling prevent them from selling to formal markets. This is why LocalGrow relies on MoLA Extension Officers for field audits rather than placing data-entry burden on farmers.",
      },
      {
        head: "The Packaging Trap",
        body: "Strict retailer packaging requirements (e.g., custom punnets and barcodes for cherry tomatoes) cause smallholders to abandon formal contracts. Central collection and packaging hubs are necessary to handle sorting and packing.",
      },
      {
        head: "Informal Market Liquidity",
        body: "Farmers naturally sell to local street vendors and municipal market traders (e.g., Naledi Market, BBS Mall, roadside braai vendors) because they offer instant cash and zero specification friction, even if prices are lower.",
      },
      {
        head: "Supermarket Barriers",
        body: "Major chains (like Choppies) invest in their own farms or import from South Africa, locking smallholders out. LocalGrow focuses its initial commercial wedge on hospitality, safari lodges and municipal aggregators.",
      },
    ],
  },
  {
    title: "The Consistency Solution — Cohort Production Scheduling",
    subtitle: "Context from farmer validation",
    points: [
      {
        head: "The Root Cause",
        body: "Supermarkets avoid smallholders primarily because individual supply is inconsistent and erratic — natural harvest bell curves.",
      },
      {
        head: "Uncoordinated Gluts",
        body: "Farmers planting at the same time cause massive seasonal gluts, crashing wholesale prices by 50%–70%, followed immediately by acute shortages.",
      },
      {
        head: "Platform Role",
        body: "The platform uses pre-harvest coordination to stagger planting dates across farmer cohorts, virtually aggregating 10–20 smallholders into an unbroken, 52-week supply line for buyers.",
      },
    ],
  },
  {
    title: "Macroeconomic Business Case & Policy Alignment",
    subtitle: "National data alignment (BETP & NDP 12)",
    points: [
      {
        head: "The +1% Agricultural GDP Target",
        body: "Botswana's nominal GDP is ≈ P265B. Expanding agricultural GDP by just 1% unlocks P2.65B (≈ US$199M) in retained domestic value.",
      },
      {
        head: "Plugging Value Chain Leakage",
        body: "Post-Harvest Loss: reclaiming the P180M–P240M lost annually to field rot. Import Substitution: stemming the ≈ P182M vegetable import leakage. Land Activation: de-risking commercial demand to activate the 24% of fallow arable land currently left dormant by smallholders.",
      },
      {
        head: "Subsidy ROI for MoLA",
        body: "Shifting government policy from unmonitored input distribution (Temo Letlotlo) to measurable economic yield and market delivery.",
      },
    ],
  },
];
