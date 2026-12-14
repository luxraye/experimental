// Farmers and buyers set payment terms; LocalGrow does not process funds.
import type { Farmer } from "@/data/mock";

export type PathwayId = "aggregator" | "commission" | "digital" | "club";

export interface PaymentPathway {
  id: PathwayId;
  name: string;
  how: string;
  onDropOff: string;
  balance: string;
  short: string;
}

export const PAYMENT_PATHWAYS: PaymentPathway[] = [
  {
    id: "aggregator",
    name: "Private Aggregator / Packhouse",
    how: "Aggregator buys at farm gate or packhouse door, takes title immediately",
    onDropOff: "Paid in full on delivery — instant mobile money or real-time EFT",
    balance: "None",
    short: "Full payment on delivery",
  },
  {
    id: "commission",
    name: "Commission Agent / Market Floor",
    how: "Produce consigned to agent at the market; sold on the floor",
    onDropOff: "70–80% advance on drop-off",
    balance: "Remaining 20–30% after final sale (typically 5 business days)",
    short: "Advance on drop-off, balance after sale",
  },
  {
    id: "digital",
    name: "Digital Farm-to-Kitchen Platform",
    how: "Buyer orders in advance; the platform partner holds funds in escrow",
    onDropOff: "Full payment released on QR scan at delivery",
    balance: "None",
    short: "Released on QR scan at delivery",
  },
  {
    id: "club",
    name: "Buying Club / Farm Box Scheme",
    how: "Subscription collected upfront from buyers",
    onDropOff: "Paid before harvest — predictable cash flow",
    balance: "None",
    short: "Paid upfront before harvest",
  },
];

export const pathwayById = (id: PathwayId) => PAYMENT_PATHWAYS.find((p) => p.id === id)!;

export interface DropOffPoint {
  id: string;
  name: string;
  partner: string;
  pathway: PathwayId;
  timing: string;
  farmerReceives: string;
}

export const DROP_OFF_POINTS: DropOffPoint[] = [
  {
    id: "d1",
    name: "Gaborone horticulture market",
    partner: "Local produce aggregator",
    pathway: "aggregator",
    timing: "On drop-off",
    farmerReceives: "Full payment on delivery via mobile money",
  },
  {
    id: "d2",
    name: "Broadhurst packhouse",
    partner: "Farm-to-kitchen platform",
    pathway: "digital",
    timing: "On QR scan at delivery",
    farmerReceives: "Full payment released on QR scan at delivery",
  },
  {
    id: "d3",
    name: "Gaborone market floor",
    partner: "Commission agent — Gaborone fresh produce floor",
    pathway: "commission",
    timing: "75% on drop-off, 25% after final sale (~5 business days)",
    farmerReceives: "75% on drop-off, 25% after final sale",
  },
  {
    id: "d4",
    name: "Francistown collection depot",
    partner: "Francistown produce aggregator",
    pathway: "aggregator",
    timing: "On drop-off",
    farmerReceives: "Full payment on delivery via mobile money",
  },
  {
    id: "d5",
    name: "Maun lodge supply hub",
    partner: "Lodge supply buying club",
    pathway: "club",
    timing: "Before harvest",
    farmerReceives: "Paid upfront via buying club subscription",
  },
];

const FARMER_DROP: Record<string, string> = { f01: "d1", f02: "d2", f03: "d3" };
const DISTRICT_DROP: Record<string, string> = {
  Kweneng: "d1",
  Kgatleng: "d2",
  "Southern District": "d3",
  Central: "d4",
  "North East": "d4",
  Ngamiland: "d5",
  Chobe: "d5",
};

export function dropOffFor(f: Farmer): DropOffPoint {
  const id = FARMER_DROP[f.id] ?? DISTRICT_DROP[f.district] ?? "d1";
  return DROP_OFF_POINTS.find((d) => d.id === id)!;
}

/** Routes a farmer can currently use, primary route first. */
export function farmerRoutes(f: Farmer): string[] {
  const primary = dropOffFor(f);
  const lines = [
    `You can be paid on delivery via Aggregator Partner — ${primary.pathway === "aggregator" ? primary.name.split(",")[0] : "Letsema Horticulture Market"}`,
    "You can be paid 70% on drop-off, 30% after sale via Commission Agent",
    "You can be paid upfront via Buying Club subscription",
  ];
  return lines;
}

export const PAYMENT_NOTE =
  "Farmers and buyers set terms directly; LocalGrow does not process payments.";
