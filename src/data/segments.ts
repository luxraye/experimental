// Buyer segments and segment-specific readiness scoring.
// Readiness is ADVISORY and always scored against one segment's standard — never a universal one.
import { canMatchFormalBuyer, labStatusFor } from "./compliance";
import {
  DIMENSIONS,
  FARMERS,
  REQUIREMENTS,
  dimStatus,
  type DimStatus,
  type Farmer,
  type Match,
  type SegmentId,
} from "./mock";

export type { SegmentId };
export type SegmentReadiness = "ready" | "partial" | "not_ready";

export interface Segment {
  id: SegmentId;
  letter: string;
  name: string;
  short: string;
  grade: string;
  foodSafety: string;
  coldChain: string;
  packaging: string;
  visual: string;
  paymentTerms: string;
  paymentRoute: string;
  entryBarrier: string;
  willingness: string;
  willingnessTier: string;
  phase: string;
  priority: number; // 1 = immediate pilot
  /** minimum farmer status per dimension for this segment */
  min: Record<string, "partial" | "met">;
  /** dimensions whose gap makes the farmer Not Ready (cannot close in current cycle) */
  critical: string[];
  /** the standard being assessed for each dimension */
  standard: Record<string, string>;
}

const all = (v: "partial" | "met") =>
  Object.fromEntries(DIMENSIONS.map((d) => [d.id, v])) as Record<string, "partial" | "met">;

export const SEGMENTS: Segment[] = [
  {
    id: "hospitality",
    letter: "C",
    name: "Hospitality / Fine Dining",
    short: "Hospitality",
    grade: "Class 1 / Specialty",
    foodSafety:
      "Food health inspector compliance; chemical-free spray; Pre-Harvest Interval (PHI) adherence",
    coldChain: "Ventilated food-grade plastic totes",
    packaging: "Pre-sorted and clean",
    visual:
      "High organoleptic quality (flavour, texture); pre-washed leaves free of dirt, insects, damage",
    paymentTerms: "Negotiable",
    paymentRoute: "Direct or via micro-factoring advance",
    entryBarrier: "Low",
    willingness: "High",
    willingnessTier: "High / Low barrier",
    phase: "Immediate pilot target",
    priority: 1,
    min: { ...all("partial"), quality: "met", traceability: "met", packaging: "met" },
    critical: ["quality"],
    standard: {
      production: "Steady weekly supply of specialty items",
      quality: "Class 1 / Specialty — flavour and texture first",
      food_safety: "Inspector compliance, chemical-free spray, PHI adhered",
      traceability: "Harvest date and plot recorded per delivery",
      packaging: "Pre-sorted, clean, pre-washed leaves",
      volume: "Small, reliable weekly volumes",
      logistics: "Ventilated food-grade totes, same-day delivery",
      compliance: "Invoice and supplier registration",
    },
  },
  {
    id: "catering",
    letter: "D",
    name: "Catering / Bulk Foodservice",
    short: "Catering",
    grade: "Class 2 / Processing",
    foodSafety: "Basic municipal health certificates; trace batch labelling",
    coldChain: "Ambient or refrigerated",
    packaging: "Bulk 10–25kg crates or food-grade mesh sacks",
    visual:
      "Visual defects up to 15% accepted if flesh is sound; focus on yield per kg and bulk pricing",
    paymentTerms: "Negotiable",
    paymentRoute: "Direct or via aggregator",
    entryBarrier: "Low",
    willingness: "High",
    willingnessTier: "High / Low barrier",
    phase: "Immediate pilot target",
    priority: 1,
    min: all("partial"),
    critical: ["volume"],
    standard: {
      production: "Bulk volumes around event dates",
      quality: "Class 2 accepted — up to 15% visual defects if flesh sound",
      food_safety: "Basic municipal health certificate",
      traceability: "Batch label on each crate",
      packaging: "Bulk 10–25kg crates or mesh sacks",
      volume: "Bulk per-event volumes on time",
      logistics: "Ambient or refrigerated — ambient OK",
      compliance: "Basic invoice",
    },
  },
  {
    id: "tourism",
    letter: "B",
    name: "Tourism / Safari Lodges",
    short: "Tourism",
    grade: "Class 1 / Grade A",
    foodSafety: "HACCP/GHP certification, pesticide-free declaration, wash-sanitisation clearance",
    coldChain: "Temperature-controlled insulated crates, 4–6°C",
    packaging: "Small-batch breathable packaging",
    visual:
      "High culinary aesthetics; specialty crops (microgreens, baby veg, herbs); uniform sizing for portion control",
    paymentTerms: "30 days",
    paymentRoute: "Via aggregator partner or escrow platform",
    entryBarrier: "Moderate",
    willingness: "Conditional",
    willingnessTier: "Conditional / Moderate barrier",
    phase: "Phase 2 — requires aggregation",
    priority: 2,
    min: {
      ...all("partial"),
      quality: "met",
      food_safety: "met",
      traceability: "met",
      packaging: "met",
      logistics: "met",
    },
    critical: ["food_safety", "logistics"],
    standard: {
      production: "Consistent weekly supply to remote lodges",
      quality: "Class 1 / Grade A, uniform sizing for portions",
      food_safety: "HACCP/GHP, pesticide-free declaration, wash clearance",
      traceability: "Batch traceable plot-to-lodge",
      packaging: "Small-batch breathable packaging",
      volume: "Fixed weekly volumes for a full season",
      logistics: "Cold chain 4–6°C in insulated crates",
      compliance: "Registered supplier, 30-day invoicing",
    },
  },
  {
    id: "supermarkets",
    letter: "A",
    name: "Supermarkets / Retail Chains",
    short: "Supermarkets",
    grade: "Class 1 / Choice",
    foodSafety: "Global GAP, MRL compliance, full farm-to-shelf traceability",
    coldChain: "Unbroken 4–8°C",
    packaging: "Standardised barcoded cartons or flow-wrap",
    visual:
      "Extreme uniformity in size, shape, colour; zero blemishes; 7–10 days remaining shelf life",
    paymentTerms: "30 days",
    paymentRoute: "Via aggregator partner (cash-on-delivery)",
    entryBarrier: "High",
    willingness: "Conditional",
    willingnessTier: "High technical / Strict",
    phase: "Phase 2 — later stage",
    priority: 3,
    min: all("met"),
    critical: ["logistics", "packaging", "traceability", "food_safety"],
    standard: {
      production: "Year-round programme supply",
      quality: "Class 1 / Choice, zero blemishes, 7–10 day shelf life",
      food_safety: "Global GAP and MRL compliance",
      traceability: "Full farm-to-shelf traceability",
      packaging: "Barcoded cartons or flow-wrap",
      volume: "Large fixed weekly volumes",
      logistics: "Unbroken cold chain 4–8°C",
      compliance: "Supplier audit, CIPA, tax clearance",
    },
  },
];

export const segmentById = (id: SegmentId) => SEGMENTS.find((s) => s.id === id)!;

/** Segment-specific label for a dimension (Delivery reads as "Cold chain" where it matters). */
export function dimLabel(dimId: string) {
  return dimId === "logistics"
    ? "Cold chain / delivery"
    : DIMENSIONS.find((d) => d.id === dimId)!.short;
}

const RANK: Record<DimStatus, number> = { unassessed: -1, not_met: 0, partial: 1, met: 2 };

/** Score a raw farmer answer against a segment's minimum for that dimension. */
export function scoreDim(raw: DimStatus, seg: Segment, dimId: string): DimStatus {
  if (raw === "unassessed") return "unassessed";
  const need = RANK[seg.min[dimId] ?? "met"];
  if (RANK[raw] >= need) return "met";
  if (RANK[raw] === need - 1) return raw === "not_met" && need === 1 ? "not_met" : "partial";
  return "not_met";
}

export interface SegmentResult {
  segment: Segment;
  status: SegmentReadiness;
  gaps: string[];
  blocking: string[];
}

export function assessSegment(answers: Record<string, DimStatus>, seg: Segment): SegmentResult {
  const gaps = DIMENSIONS.filter(
    (d) => scoreDim(answers[d.id] ?? "unassessed", seg, d.id) !== "met",
  ).map((d) => d.id);
  const blocking = gaps.filter(
    (g) => seg.critical.includes(g) || scoreDim(answers[g] ?? "unassessed", seg, g) === "not_met",
  );
  const status: SegmentReadiness =
    gaps.length === 0 ? "ready" : blocking.length ? "not_ready" : "partial";
  return { segment: seg, status, gaps, blocking };
}

export const answersOf = (f: Farmer) =>
  Object.fromEntries(DIMENSIONS.map((d) => [d.id, dimStatus(f, d.id)])) as Record<
    string,
    DimStatus
  >;

export const farmerSegments = (f: Farmer) => SEGMENTS.map((s) => assessSegment(answersOf(f), s));

export const SEG_READY_LABEL: Record<SegmentReadiness, string> = {
  ready: "Buyer-Ready",
  partial: "Partially Ready",
  not_ready: "Not Ready",
};

// ---- Matching: every requirement scored against its own segment ----
function cropMatches(f: Farmer, crop: string) {
  return f.crops.some(
    (c) =>
      crop.toLowerCase().includes(c.toLowerCase()) || c.toLowerCase().includes(crop.toLowerCase()),
  );
}

const ORDER: Record<Match["status"], number> = {
  "Verified Match": 0,
  "Pending Match": 1,
  "Blocked Match": 2,
};

export const MATCHES: Match[] = REQUIREMENTS.flatMap((r) => {
  const seg = segmentById(r.segment);
  return FARMERS.filter((f) => cropMatches(f, r.crop))
    .map((f, i) => {
      const res = assessSegment(answersOf(f), seg);
      const labStatus = labStatusFor(f.id, r.crop);
      const eligible = canMatchFormalBuyer(f.id, r.crop);
      const volumeAndTimingFit = ["production", "volume"].every(
        (dim) => scoreDim(dimStatus(f, dim), seg, dim) === "met",
      );
      const status: Match["status"] =
        labStatus === "Pending" && volumeAndTimingFit
          ? "Pending Match"
          : !eligible
            ? "Blocked Match"
            : res.status === "ready"
              ? "Verified Match"
              : res.status === "partial"
                ? "Pending Match"
                : "Blocked Match";

      let reason: string;
      if (status === "Verified Match") {
        reason = `Passed NARDI crop-batch testing and meets every ${seg.short} readiness dimension: ${seg.grade.toLowerCase()} grading, ${seg.coldChain.toLowerCase()}, ${seg.packaging.toLowerCase()}.`;
      } else if (status === "Pending Match" && labStatus === "Pending") {
        reason = `Volume and timing fit this requirement, but the NARDI lab test for ${r.crop} is Pending. A formal verified match cannot be shown yet.${res.gaps.length ? ` Readiness gaps also remain: ${res.gaps.map(dimLabel).join(", ")}.` : ""}`;
      } else if (status === "Pending Match") {
        reason = `Crop-batch testing has passed, but readiness evidence is still incomplete for ${seg.short}: ${res.gaps.map(dimLabel).join(", ")}.`;
      } else if (!eligible) {
        reason = `BLOCKED: Unverified Supply (Blind Harvest Risk). NARDI testing is ${labStatus} for ${r.crop}; the proposed compliance gate prevents a formal match.`;
      } else {
        reason = `BLOCKED: Unverified Supply (Blind Harvest Risk). Missing ${seg.short} compliance: ${res.blocking.map((g) => seg.standard[g]!.toLowerCase()).join("; ")}.`;
      }
      return {
        id: `${r.id}-${f.id}-${i}`,
        requirementId: r.id,
        farmerId: f.id,
        status,
        reason,
        flaggedDims: res.gaps,
      } as Match;
    })
    .sort((a, b) => ORDER[a.status] - ORDER[b.status]);
});
