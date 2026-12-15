// Shared profile and assessment schemas. User-facing records are supplied by connected sources.

export type ReadinessStatus = "not_assessed" | "gaps" | "in_progress" | "buyer_ready" | "verified";

export type DimStatus = "met" | "partial" | "not_met" | "unassessed";

export interface Dimension {
  id: string;
  name: string;
  short: string;
  description: string;
  evidenceExamples: string;
}

export const DIMENSIONS: Dimension[] = [
  {
    id: "production",
    name: "Production Consistency",
    short: "Production",
    description: "Ability to produce the same crop at a stable standard across cycles.",
    evidenceExamples: "Planting calendar, yield records from last 2 cycles",
  },
  {
    id: "quality",
    name: "Quality Control & Grading",
    short: "Grading",
    description: "Sorting and grading against a buyer's written specification.",
    evidenceExamples: "Grading sheet, photos of Grade 1 vs reject produce",
  },
  {
    id: "food_safety",
    name: "Food Safety Practices",
    short: "Food safety",
    description: "Hygiene, safe chemical use, water quality and withholding periods.",
    evidenceExamples: "Spray record, water test result, hygiene checklist",
  },
  {
    id: "traceability",
    name: "Traceability & Record Keeping",
    short: "Records",
    description: "Batch identification from plot to delivery.",
    evidenceExamples: "Plot register, batch labels, harvest log",
  },
  {
    id: "packaging",
    name: "Packaging & Presentation",
    short: "Packaging",
    description: "Clean, correctly sized, labelled packaging matching buyer needs.",
    evidenceExamples: "Photo of packed crates, packaging supplier invoice",
  },
  {
    id: "volume",
    name: "Volume Reliability & Timing",
    short: "Volume",
    description: "Meeting agreed volumes on agreed days, week after week.",
    evidenceExamples: "Harvest forecast, past delivery notes",
  },
  {
    id: "logistics",
    name: "Delivery & Logistics Readiness",
    short: "Delivery",
    description: "A workable plan to get produce to the delivery point in good condition.",
    evidenceExamples: "Transport arrangement, cold-chain or shade plan",
  },
  {
    id: "compliance",
    name: "Documentation & Compliance",
    short: "Documents",
    description: "Business registration, tax, invoicing and any buyer-required paperwork.",
    evidenceExamples: "CIPA certificate, tax clearance, sample invoice",
  },
];

export interface DimensionRecord {
  status: DimStatus;
  evidence: string;
  date: string;
}

export interface Farmer {
  id: string;
  name: string;
  location: string;
  district: string;
  phone: string;
  channel: "Web" | "WhatsApp" | "USSD";
  farmSizeHa: number;
  totalLandHeldHa: number;
  activelyCultivatedHa: number;
  plots: number;
  waterSource: string;
  crops: string[];
  readiness: ReadinessStatus;
  readinessFor?: string;
  verifiedBy?: string;
  dims: Record<string, DimensionRecord>;
  programme: string;
  joined: string;
}

export const FARMERS: Farmer[] = [];

export type SupplyStatus = "Available" | "Committed" | "Matched";

export interface ProductionCycle {
  id: string;
  farmerId: string;
  crop: string;
  variety: string;
  plantingDate: string;
  harvestWindow: string;
  volumeKg: number;
  supply: SupplyStatus;
}

export const PRODUCTION: ProductionCycle[] = [];

export type ActionStatus = "Open" | "In Progress" | "Evidenced" | "Verified";

export interface ImprovementAction {
  id: string;
  farmerId: string;
  dimensionId: string;
  gap: string;
  action: string;
  evidenceRequired: string;
  targetDate: string;
  status: ActionStatus;
  blocking: boolean;
  evidence?: string;
}

export const ACTIONS: ImprovementAction[] = [];

export interface Buyer {
  id: string;
  name: string;
  type:
    "Lodge / Tourism" | "Hotel group" | "Supermarket" | "Aggregator" | "Fine dining" | "Catering";
  location: string;
  contact: string;
}

export const BUYERS: Buyer[] = [];

export interface Requirement {
  id: string;
  buyerId: string;
  crop: string;
  spec: string;
  volume: string;
  window: string;
  packaging: string;
  deliveryPoint: string;
  conditions: string;
  createdAt: string;
  segment: SegmentId;
}

export type SegmentId = "supermarkets" | "tourism" | "hospitality" | "catering";

export const REQUIREMENTS: Requirement[] = [];

export type MatchStatus = "Verified Match" | "Pending Match" | "Blocked Match";

export interface Match {
  id: string;
  requirementId: string;
  farmerId: string;
  status: MatchStatus;
  reason: string;
  flaggedDims: string[];
}

export interface EvidenceItem {
  id: string;
  farmerId: string;
  dimensionId: string;
  type: "Photo" | "Document" | "Officer note" | "Lab result";
  file: string;
  note: string;
  date: string;
}

export const EVIDENCE: EvidenceItem[] = [];

export interface AssessmentHistory {
  farmerId: string;
  date: string;
  assessor: string;
  outcome: ReadinessStatus;
  metCount: number;
  note: string;
}

export const ASSESSMENT_HISTORY: AssessmentHistory[] = [];

export interface AuditEntry {
  id: string;
  at: string;
  actor: string;
  role: string;
  entity: string;
  change: string;
}

export const AUDIT: AuditEntry[] = [];

export interface User {
  id: string;
  name: string;
  role: "Farmer" | "Buyer" | "Institution" | "Admin" | "Extension Officer";
  org: string;
  channel: string;
  lastActive: string;
}

export const USERS: User[] = [];

export const PROGRAMMES: { name: string; lead: string; districts: string }[] = [];

// ---- helpers ----

export const READINESS_LABEL: Record<ReadinessStatus, string> = {
  not_assessed: "Not Assessed",
  gaps: "Gaps Identified",
  in_progress: "Improvement in Progress",
  buyer_ready: "Buyer-Ready for Defined Requirement",
  verified: "Verified",
};

export const READINESS_SHORT: Record<ReadinessStatus, string> = {
  not_assessed: "Not Assessed",
  gaps: "Gaps Identified",
  in_progress: "In Progress",
  buyer_ready: "Buyer-Ready",
  verified: "Verified",
};

export const DIM_LABEL: Record<DimStatus, string> = {
  met: "Met",
  partial: "Partially Met",
  not_met: "Not Met",
  unassessed: "Not assessed",
};

export const farmerById = (id: string) => FARMERS.find((f) => f.id === id);
export const buyerById = (id: string) => BUYERS.find((b) => b.id === id);
export const dimById = (id: string) => DIMENSIONS.find((d) => d.id === id)!;

export const dimStatus = (f: Farmer, dimId: string): DimStatus =>
  f.dims[dimId]?.status ?? "unassessed";

export function topGaps(f: Farmer, n = 3) {
  const order: DimStatus[] = ["not_met", "partial"];
  return DIMENSIONS.filter((d) => order.includes(dimStatus(f, d.id)))
    .sort((a, b) => order.indexOf(dimStatus(f, a.id)) - order.indexOf(dimStatus(f, b.id)))
    .slice(0, n);
}

export function metCount(f: Farmer) {
  return DIMENSIONS.filter((d) => dimStatus(f, d.id) === "met").length;
}
