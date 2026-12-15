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

export const SEGMENTS: Segment[] = [];

export const segmentById = (id: SegmentId) => SEGMENTS.find((s) => s.id === id);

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
  if (!seg) return [];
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
