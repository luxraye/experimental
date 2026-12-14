// Realistic Botswana horticulture dummy data for the LocalGrow prototype.
// All readiness statuses are ADVISORY unless explicitly marked verified by an external body.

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

const code = (c: string): DimStatus =>
  c === "M" ? "met" : c === "P" ? "partial" : c === "N" ? "not_met" : "unassessed";

const evidenceFor: Record<DimStatus, string[]> = {
  met: [
    "Records reviewed by extension officer; two seasons of consistent data.",
    "Photos and documents uploaded and checked against buyer spec.",
    "Officer field visit confirmed practice in place.",
  ],
  partial: [
    "Practice observed but no written records kept.",
    "Started this season; only one cycle of evidence available.",
    "Some items in place; remaining items listed in improvement plan.",
  ],
  not_met: [
    "No evidence available; not yet started.",
    "Farmer aware of requirement but no plan in place yet.",
  ],
  unassessed: [""],
};

function dims(pattern: string, date: string): Record<string, DimensionRecord> {
  const out: Record<string, DimensionRecord> = {};
  DIMENSIONS.forEach((d, i) => {
    const s = code(pattern[i] ?? "-");
    const pool = evidenceFor[s];
    out[d.id] = {
      status: s,
      evidence: pool[i % pool.length] ?? "",
      date: s === "unassessed" ? "" : date,
    };
  });
  return out;
}

export const FARMERS: Farmer[] = [
  {
    id: "f01",
    name: "Amogelang Molefe",
    location: "Molepolole",
    district: "Kweneng",
    phone: "+267 71 234 567",
    channel: "WhatsApp",
    farmSizeHa: 2,
    totalLandHeldHa: 10,
    activelyCultivatedHa: 1,
    plots: 3,
    waterSource: "Borehole + drip",
    crops: ["Potatoes", "Tomatoes", "Butternut"],
    readiness: "buyer_ready",
    readinessFor: "Gaborone Hotel — potatoes; Events Catering Co — butternut",
    dims: dims("MMMMMMPM", "2026-11-10"),
    programme: "BHC Horticulture Accelerator",
    joined: "2025-03-10",
  },
  {
    id: "f02",
    name: "Kefilwe Sekgoma",
    location: "Mochudi",
    district: "Kgatleng",
    phone: "+267 72 345 678",
    channel: "WhatsApp",
    farmSizeHa: 1.5,
    totalLandHeldHa: 5,
    activelyCultivatedHa: 1,
    plots: 2,
    waterSource: "Borehole, shade net",
    crops: ["Leafy greens"],
    readiness: "buyer_ready",
    readinessFor: "Cresta Hotels — mixed vegetables",
    dims: dims("MMMMMMMP", "2026-09-02"),
    programme: "BHC Horticulture Accelerator",
    joined: "2024-11-22",
  },
  {
    id: "f03",
    name: "Mpho Dintwa",
    location: "Kanye",
    district: "Southern District",
    phone: "+267 73 456 789",
    channel: "Web",
    farmSizeHa: 3,
    totalLandHeldHa: 10,
    activelyCultivatedHa: 0.25,
    plots: 4,
    waterSource: "Borehole + centre pivot",
    crops: ["Potatoes", "Onions"],
    readiness: "verified",
    readinessFor: "Choppies — potatoes & onions",
    verifiedBy: "Choppies supplier audit, Jul 2026",
    dims: dims("MMMMMMMM", "2026-07-18"),
    programme: "BHC Horticulture Accelerator",
    joined: "2024-06-05",
  },
  {
    id: "f04",
    name: "Naledi Kgosidintsi",
    location: "Palapye",
    district: "Central",
    phone: "+267 74 567 890",
    channel: "USSD",
    farmSizeHa: 1,
    totalLandHeldHa: 6,
    activelyCultivatedHa: 0.25,
    plots: 2,
    waterSource: "Borehole",
    crops: ["Tomatoes"],
    readiness: "gaps",
    dims: dims("PNNNPPNN", "2026-08-28"),
    programme: "Palapye Youth Farmers",
    joined: "2026-02-14",
  },
  {
    id: "f05",
    name: "Boitumelo Ramotswe",
    location: "Francistown",
    district: "North East",
    phone: "+267 75 678 901",
    channel: "WhatsApp",
    farmSizeHa: 2.5,
    totalLandHeldHa: 7,
    activelyCultivatedHa: 0.75,
    plots: 3,
    waterSource: "Municipal + rain tanks",
    crops: ["Butternut"],
    readiness: "buyer_ready",
    readinessFor: "Northside Fresh Aggregator — butternut",
    dims: dims("MMMPMMMM", "2026-08-30"),
    programme: "BHC Horticulture Accelerator",
    joined: "2025-01-19",
  },
  {
    id: "f06",
    name: "Thabo Mokgware",
    location: "Tonota",
    district: "Central",
    phone: "+267 71 789 012",
    channel: "WhatsApp",
    farmSizeHa: 1.8,
    totalLandHeldHa: 8,
    activelyCultivatedHa: 0.5,
    plots: 2,
    waterSource: "Shashe river pump",
    crops: ["Tomatoes", "Onions"],
    readiness: "in_progress",
    dims: dims("MPMPPMPN", "2026-08-20"),
    programme: "BHC Horticulture Accelerator",
    joined: "2025-05-02",
  },
  {
    id: "f07",
    name: "Lorato Seretse",
    location: "Maun",
    district: "Ngamiland",
    phone: "+267 72 890 123",
    channel: "Web",
    farmSizeHa: 2.2,
    totalLandHeldHa: 6,
    activelyCultivatedHa: 1,
    plots: 3,
    waterSource: "Thamalakane river + drip",
    crops: ["Tomatoes", "Leafy greens"],
    readiness: "buyer_ready",
    readinessFor: "Wilderness Safaris — tomatoes weekly",
    dims: dims("MMMMMMMM", "2026-09-05"),
    programme: "Ngamiland Lodge Supply Programme",
    joined: "2024-09-30",
  },
  {
    id: "f08",
    name: "Ontiretse Phuthego",
    location: "Maun",
    district: "Ngamiland",
    phone: "+267 73 901 234",
    channel: "USSD",
    farmSizeHa: 0.8,
    totalLandHeldHa: 5,
    activelyCultivatedHa: 0.25,
    plots: 1,
    waterSource: "Borehole",
    crops: ["Leafy greens"],
    readiness: "gaps",
    dims: dims("PNPNNPNN", "2026-08-11"),
    programme: "Ngamiland Lodge Supply Programme",
    joined: "2026-04-08",
  },
  {
    id: "f09",
    name: "Gorata Nthebolang",
    location: "Kasane",
    district: "Chobe",
    phone: "+267 74 012 345",
    channel: "WhatsApp",
    farmSizeHa: 1.2,
    totalLandHeldHa: 7,
    activelyCultivatedHa: 0.5,
    plots: 2,
    waterSource: "Chobe river pump + shade net",
    crops: ["Leafy greens", "Tomatoes"],
    readiness: "in_progress",
    dims: dims("MMPMPPPM", "2026-09-01"),
    programme: "Chobe Lodge Supply Pilot",
    joined: "2025-07-15",
  },
  {
    id: "f10",
    name: "Kabelo Tshekiso",
    location: "Kasane",
    district: "Chobe",
    phone: "+267 75 123 456",
    channel: "Web",
    farmSizeHa: 1.5,
    totalLandHeldHa: 5,
    activelyCultivatedHa: 0.25,
    plots: 2,
    waterSource: "Borehole",
    crops: ["Leafy greens"],
    readiness: "not_assessed",
    dims: dims("--------", ""),
    programme: "Chobe Lodge Supply Pilot",
    joined: "2026-08-25",
  },
  {
    id: "f11",
    name: "Tumelo Baipidi",
    location: "Thamaga",
    district: "Kweneng",
    phone: "+267 71 234 890",
    channel: "USSD",
    farmSizeHa: 2,
    totalLandHeldHa: 9,
    activelyCultivatedHa: 0.5,
    plots: 3,
    waterSource: "Borehole + drip",
    crops: ["Butternut", "Onions"],
    readiness: "gaps",
    dims: dims("MPNNPMNN", "2026-08-06"),
    programme: "BHC Horticulture Accelerator",
    joined: "2025-10-01",
  },
  {
    id: "f12",
    name: "Neo Mmusi",
    location: "Oodi",
    district: "Kgatleng",
    phone: "+267 72 345 901",
    channel: "Web",
    farmSizeHa: 1,
    totalLandHeldHa: 6,
    activelyCultivatedHa: 0.75,
    plots: 2,
    waterSource: "Borehole, tunnels",
    crops: ["Tomatoes", "Leafy greens"],
    readiness: "in_progress",
    dims: dims("MMMPMPPP", "2026-08-22"),
    programme: "BHC Horticulture Accelerator",
    joined: "2025-02-11",
  },
  {
    id: "f13",
    name: "Segametsi Pule",
    location: "Lobatse",
    district: "Southern District",
    phone: "+267 73 456 012",
    channel: "WhatsApp",
    farmSizeHa: 4,
    totalLandHeldHa: 10,
    activelyCultivatedHa: 1,
    plots: 5,
    waterSource: "Borehole + centre pivot",
    crops: ["Potatoes", "Onions"],
    readiness: "in_progress",
    dims: dims("MMPMPMMP", "2026-08-29"),
    programme: "BHC Horticulture Accelerator",
    joined: "2024-08-19",
  },
  {
    id: "f14",
    name: "Oarabile Setlhare",
    location: "Palapye",
    district: "Central",
    phone: "+267 74 567 123",
    channel: "WhatsApp",
    farmSizeHa: 1.6,
    totalLandHeldHa: 8,
    activelyCultivatedHa: 0.25,
    plots: 2,
    waterSource: "Borehole",
    crops: ["Butternut", "Tomatoes"],
    readiness: "gaps",
    dims: dims("PPNNNPNP", "2026-07-30"),
    programme: "Palapye Youth Farmers",
    joined: "2026-01-20",
  },
  {
    id: "f15",
    name: "Masego Kelebeng",
    location: "Francistown",
    district: "North East",
    phone: "+267 75 678 234",
    channel: "Web",
    farmSizeHa: 3.2,
    totalLandHeldHa: 9,
    activelyCultivatedHa: 0.75,
    plots: 4,
    waterSource: "Borehole + drip",
    crops: ["Butternut", "Potatoes"],
    readiness: "in_progress",
    dims: dims("MMMPMMPP", "2026-09-03"),
    programme: "BHC Horticulture Accelerator",
    joined: "2025-04-27",
  },
  {
    id: "f16",
    name: "Reabetswe Motsumi",
    location: "Tonota",
    district: "Central",
    phone: "+267 71 789 345",
    channel: "USSD",
    farmSizeHa: 0.9,
    totalLandHeldHa: 5,
    activelyCultivatedHa: 0.25,
    plots: 1,
    waterSource: "Rain tanks + borehole",
    crops: ["Onions"],
    readiness: "not_assessed",
    dims: dims("--------", ""),
    programme: "BHC Horticulture Accelerator",
    joined: "2026-09-01",
  },
  {
    id: "f17",
    name: "Kagiso Moremi",
    location: "Maun",
    district: "Ngamiland",
    phone: "+267 72 890 456",
    channel: "WhatsApp",
    farmSizeHa: 1.4,
    totalLandHeldHa: 7,
    activelyCultivatedHa: 0.5,
    plots: 2,
    waterSource: "River pump, shade net",
    crops: ["Tomatoes"],
    readiness: "gaps",
    dims: dims("MPNPNPNN", "2026-08-18"),
    programme: "Ngamiland Lodge Supply Programme",
    joined: "2025-11-30",
  },
  {
    id: "f18",
    name: "Dineo Rakgole",
    location: "Kanye",
    district: "Southern District",
    phone: "+267 73 901 567",
    channel: "Web",
    farmSizeHa: 2.8,
    totalLandHeldHa: 8,
    activelyCultivatedHa: 1,
    plots: 3,
    waterSource: "Borehole + drip",
    crops: ["Potatoes", "Leafy greens"],
    readiness: "buyer_ready",
    readinessFor: "Choppies — potatoes & onions",
    dims: dims("MMMMMMPM", "2026-09-08"),
    programme: "BHC Horticulture Accelerator",
    joined: "2024-12-03",
  },
];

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

export const PRODUCTION: ProductionCycle[] = [
  {
    id: "p01",
    farmerId: "f01",
    crop: "Tomatoes",
    variety: "Star 9037",
    plantingDate: "2026-07-05",
    harvestWindow: "6 Oct – 20 Nov 2026",
    volumeKg: 1800,
    supply: "Available",
  },
  {
    id: "p02",
    farmerId: "f01",
    crop: "Butternut",
    variety: "Waltham",
    plantingDate: "2026-08-01",
    harvestWindow: "1 – 30 Nov 2026",
    volumeKg: 2400,
    supply: "Available",
  },
  {
    id: "p03",
    farmerId: "f02",
    crop: "Leafy greens",
    variety: "Rape, spinach, lettuce",
    plantingDate: "2026-08-20",
    harvestWindow: "Weekly from 25 Sep 2026",
    volumeKg: 220,
    supply: "Matched",
  },
  {
    id: "p04",
    farmerId: "f03",
    crop: "Potatoes",
    variety: "Mondial",
    plantingDate: "2026-06-10",
    harvestWindow: "15 Sep – 15 Oct 2026",
    volumeKg: 9000,
    supply: "Committed",
  },
  {
    id: "p05",
    farmerId: "f03",
    crop: "Onions",
    variety: "Texas Grano",
    plantingDate: "2026-05-02",
    harvestWindow: "20 Sep – 30 Oct 2026",
    volumeKg: 6500,
    supply: "Committed",
  },
  {
    id: "p06",
    farmerId: "f04",
    crop: "Tomatoes",
    variety: "Rodade",
    plantingDate: "2026-07-22",
    harvestWindow: "20 Oct – 30 Nov 2026",
    volumeKg: 900,
    supply: "Available",
  },
  {
    id: "p07",
    farmerId: "f05",
    crop: "Butternut",
    variety: "Waltham",
    plantingDate: "2026-07-15",
    harvestWindow: "15 Oct – 20 Nov 2026",
    volumeKg: 3200,
    supply: "Matched",
  },
  {
    id: "p08",
    farmerId: "f06",
    crop: "Tomatoes",
    variety: "Star 9037",
    plantingDate: "2026-07-30",
    harvestWindow: "25 Oct – 5 Dec 2026",
    volumeKg: 1500,
    supply: "Available",
  },
  {
    id: "p09",
    farmerId: "f06",
    crop: "Onions",
    variety: "Red Creole",
    plantingDate: "2026-05-18",
    harvestWindow: "1 – 31 Oct 2026",
    volumeKg: 2000,
    supply: "Available",
  },
  {
    id: "p10",
    farmerId: "f07",
    crop: "Tomatoes",
    variety: "Star 9037 (tunnel)",
    plantingDate: "2026-06-28",
    harvestWindow: "Weekly from 22 Sep 2026",
    volumeKg: 140,
    supply: "Matched",
  },
  {
    id: "p11",
    farmerId: "f07",
    crop: "Leafy greens",
    variety: "Spinach, kale",
    plantingDate: "2026-08-25",
    harvestWindow: "Weekly from 1 Oct 2026",
    volumeKg: 90,
    supply: "Available",
  },
  {
    id: "p12",
    farmerId: "f08",
    crop: "Leafy greens",
    variety: "Rape, spinach",
    plantingDate: "2026-08-15",
    harvestWindow: "Weekly from 20 Sep 2026",
    volumeKg: 60,
    supply: "Available",
  },
  {
    id: "p13",
    farmerId: "f09",
    crop: "Leafy greens",
    variety: "Lettuce, spinach",
    plantingDate: "2026-08-28",
    harvestWindow: "Weekly from 5 Oct 2026",
    volumeKg: 80,
    supply: "Available",
  },
  {
    id: "p14",
    farmerId: "f11",
    crop: "Butternut",
    variety: "Waltham",
    plantingDate: "2026-08-05",
    harvestWindow: "5 Nov – 10 Dec 2026",
    volumeKg: 2600,
    supply: "Available",
  },
  {
    id: "p15",
    farmerId: "f12",
    crop: "Tomatoes",
    variety: "Nemo-Netta (tunnel)",
    plantingDate: "2026-07-10",
    harvestWindow: "Weekly from 28 Sep 2026",
    volumeKg: 120,
    supply: "Available",
  },
  {
    id: "p16",
    farmerId: "f13",
    crop: "Potatoes",
    variety: "Mondial",
    plantingDate: "2026-06-20",
    harvestWindow: "25 Sep – 25 Oct 2026",
    volumeKg: 12000,
    supply: "Available",
  },
  {
    id: "p17",
    farmerId: "f13",
    crop: "Onions",
    variety: "Texas Grano",
    plantingDate: "2026-05-10",
    harvestWindow: "1 – 31 Oct 2026",
    volumeKg: 7000,
    supply: "Committed",
  },
  {
    id: "p18",
    farmerId: "f14",
    crop: "Butternut",
    variety: "Waltham",
    plantingDate: "2026-08-10",
    harvestWindow: "10 Nov – 15 Dec 2026",
    volumeKg: 1900,
    supply: "Available",
  },
  {
    id: "p19",
    farmerId: "f15",
    crop: "Butternut",
    variety: "Waltham",
    plantingDate: "2026-07-20",
    harvestWindow: "20 Oct – 25 Nov 2026",
    volumeKg: 4100,
    supply: "Available",
  },
  {
    id: "p20",
    farmerId: "f17",
    crop: "Tomatoes",
    variety: "Rodade",
    plantingDate: "2026-08-02",
    harvestWindow: "1 Nov – 10 Dec 2026",
    volumeKg: 1100,
    supply: "Available",
  },
  {
    id: "p21",
    farmerId: "f18",
    crop: "Potatoes",
    variety: "Mondial",
    plantingDate: "2026-06-15",
    harvestWindow: "20 Sep – 20 Oct 2026",
    volumeKg: 8000,
    supply: "Committed",
  },
  {
    id: "p22",
    farmerId: "f18",
    crop: "Leafy greens",
    variety: "Spinach",
    plantingDate: "2026-08-22",
    harvestWindow: "Weekly from 30 Sep 2026",
    volumeKg: 150,
    supply: "Available",
  },
  {
    id: "p23",
    farmerId: "f01",
    crop: "Potatoes",
    variety: "Mondial",
    plantingDate: "2026-07-18",
    harvestWindow: "7 – 21 Nov 2026",
    volumeKg: 600,
    supply: "Matched",
  },
];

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

export const ACTIONS: ImprovementAction[] = [
  {
    id: "a01",
    farmerId: "f01",
    dimensionId: "packaging",
    gap: "Produce delivered in mixed used boxes",
    action: "Source 20 standard 10kg lugs; pack by grade",
    evidenceRequired: "Photo of packed lugs + supplier receipt",
    targetDate: "2026-10-01",
    status: "Verified",
    blocking: false,
    evidence: "graded-crates-oct26.jpg",
  },
  {
    id: "a02",
    farmerId: "f01",
    dimensionId: "food_safety",
    gap: "No spray record kept",
    action: "Start spray diary; observe withholding periods",
    evidenceRequired: "4 weeks of spray record",
    targetDate: "2026-10-10",
    status: "Verified",
    blocking: false,
    evidence: "spray-diary-oct26.pdf",
  },
  {
    id: "a03",
    farmerId: "f01",
    dimensionId: "traceability",
    gap: "Batches not labelled by plot",
    action: "Introduce plot codes (P1–P3) on harvest crates",
    evidenceRequired: "Harvest log with plot codes",
    targetDate: "2026-10-15",
    status: "Verified",
    blocking: false,
    evidence: "harvest-log-sep.pdf",
  },
  {
    id: "a04",
    farmerId: "f01",
    dimensionId: "logistics",
    gap: "No unbroken cold chain for supermarket delivery",
    action: "Arrange refrigerated transport for supermarket orders",
    evidenceRequired: "Cold-chain transport agreement and temperature log",
    targetDate: "2026-12-15",
    status: "In Progress",
    blocking: true,
  },
  {
    id: "a05",
    farmerId: "f01",
    dimensionId: "compliance",
    gap: "No sample invoice format",
    action: "Prepare invoice template with CIPA number",
    evidenceRequired: "Sample invoice",
    targetDate: "2026-10-05",
    status: "Verified",
    blocking: false,
    evidence: "invoice-template.pdf",
  },
  {
    id: "a06",
    farmerId: "f04",
    dimensionId: "quality",
    gap: "No grading against a spec",
    action: "Adopt tomato grading card (Grade 1/2/reject)",
    evidenceRequired: "Photos of graded batches",
    targetDate: "2026-10-30",
    status: "Open",
    blocking: true,
  },
  {
    id: "a07",
    farmerId: "f04",
    dimensionId: "food_safety",
    gap: "Water not tested",
    action: "Submit borehole water sample to lab",
    evidenceRequired: "Lab result",
    targetDate: "2026-11-05",
    status: "Open",
    blocking: true,
  },
  {
    id: "a08",
    farmerId: "f06",
    dimensionId: "compliance",
    gap: "Not registered with CIPA",
    action: "Register sole trader on CIPA portal",
    evidenceRequired: "CIPA certificate",
    targetDate: "2026-10-12",
    status: "In Progress",
    blocking: true,
  },
  {
    id: "a09",
    farmerId: "f09",
    dimensionId: "food_safety",
    gap: "Hygiene checklist not in use",
    action: "Introduce daily harvest hygiene checklist",
    evidenceRequired: "2 weeks of completed checklists",
    targetDate: "2026-10-08",
    status: "Evidenced",
    blocking: true,
    evidence: "hygiene-checklist.jpg",
  },
  {
    id: "a10",
    farmerId: "f12",
    dimensionId: "volume",
    gap: "Weekly volume varies 60–140kg",
    action: "Stagger plantings fortnightly across tunnels",
    evidenceRequired: "Planting calendar + 4 weekly harvest figures",
    targetDate: "2026-11-15",
    status: "In Progress",
    blocking: true,
  },
  {
    id: "a11",
    farmerId: "f13",
    dimensionId: "food_safety",
    gap: "Chemical store not lockable",
    action: "Install lockable chemical cabinet",
    evidenceRequired: "Photo of cabinet",
    targetDate: "2026-09-30",
    status: "Evidenced",
    blocking: true,
    evidence: "chem-store.jpg",
  },
  {
    id: "a12",
    farmerId: "f15",
    dimensionId: "traceability",
    gap: "Batch records kept only in memory",
    action: "Use harvest logbook per plot",
    evidenceRequired: "Filled logbook pages",
    targetDate: "2026-10-18",
    status: "In Progress",
    blocking: false,
  },
  {
    id: "a13",
    farmerId: "f17",
    dimensionId: "quality",
    gap: "Blemished fruit mixed in",
    action: "Sort at field edge with grading card",
    evidenceRequired: "Photos of graded batches",
    targetDate: "2026-11-01",
    status: "Open",
    blocking: true,
  },
  {
    id: "a14",
    farmerId: "f11",
    dimensionId: "compliance",
    gap: "No tax clearance",
    action: "Apply for BURS tax clearance",
    evidenceRequired: "Clearance certificate",
    targetDate: "2026-11-10",
    status: "Open",
    blocking: true,
  },
];

export interface Buyer {
  id: string;
  name: string;
  type:
    "Lodge / Tourism" | "Hotel group" | "Supermarket" | "Aggregator" | "Fine dining" | "Catering";
  location: string;
  contact: string;
}

export const BUYERS: Buyer[] = [
  {
    id: "b1",
    name: "Wilderness Safaris",
    type: "Lodge / Tourism",
    location: "Maun",
    contact: "procurement@wilderness.example",
  },
  {
    id: "b2",
    name: "Cresta Hotels",
    type: "Hotel group",
    location: "Gaborone",
    contact: "kitchen.supply@cresta.example",
  },
  {
    id: "b3",
    name: "Choppies",
    type: "Supermarket",
    location: "Gaborone (DC)",
    contact: "fresh.buying@choppies.example",
  },
  {
    id: "b4",
    name: "Northside Fresh Aggregator",
    type: "Aggregator",
    location: "Francistown",
    contact: "intake@northsidefresh.example",
  },
  {
    id: "b6",
    name: "The Grand Palm Hotel",
    type: "Fine dining",
    location: "Gaborone",
    contact: "chef@grandpalm.example",
  },
  {
    id: "b7",
    name: "Events Catering Co",
    type: "Catering",
    location: "Gaborone",
    contact: "orders@eventscatering.example",
  },
  {
    id: "b5",
    name: "Chobe Water Villas",
    type: "Lodge / Tourism",
    location: "Kasane",
    contact: "chef@chobevillas.example",
  },
  {
    id: "b8",
    name: "Gaborone Hotel",
    type: "Hotel group",
    location: "Gaborone",
    contact: "procurement@gaboronehotel.example",
  },
];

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

export const REQUIREMENTS: Requirement[] = [
  {
    id: "r1",
    buyerId: "b6",
    segment: "hospitality",
    crop: "Leafy greens",
    spec: "Baby spinach, specialty grade; pre-washed, damage-free, no insects or dirt",
    volume: "15 kg weekly",
    window: "Delivered Mon & Thu mornings",
    packaging: "Pre-sorted, clean food-grade totes",
    deliveryPoint: "Grand Palm kitchen, Gaborone",
    conditions: "Negotiable terms; PHI adhered to on every batch",
    createdAt: "2026-09-01",
  },
  {
    id: "r2",
    buyerId: "b7",
    segment: "catering",
    crop: "Butternut",
    spec: "Grade 2 accepted; visual defects up to 15% if flesh sound; yield focus",
    volume: "200 kg per event",
    window: "Per event, ~2 per month, Oct–Dec 2026",
    packaging: "10kg crates",
    deliveryPoint: "Events Catering Co, Gaborone West",
    conditions: "Negotiable terms; basic municipal health certificate; batch label",
    createdAt: "2026-09-05",
  },
  {
    id: "r3",
    buyerId: "b1",
    segment: "tourism",
    crop: "Tomatoes",
    spec: "Class 1 Grade A, uniform sizing for portion control",
    volume: "100 kg weekly",
    window: "Delivered Tuesdays, from 20 Oct 2026",
    packaging: "Insulated crates, 4–6°C cold chain",
    deliveryPoint: "Maun airport freight depot",
    conditions: "30-day terms; pesticide-free declaration; wash-sanitisation clearance",
    createdAt: "2026-08-15",
  },
  {
    id: "r4",
    buyerId: "b3",
    segment: "supermarkets",
    crop: "Potatoes",
    spec: "Class 1, 50–80mm, zero blemishes, 7–10 days shelf life",
    volume: "500 kg weekly",
    window: "Weekly, Oct – Dec 2026",
    packaging: "Barcoded cartons",
    deliveryPoint: "Choppies DC, Gaborone",
    conditions: "30-day terms; Global GAP, MRL compliance, farm-to-shelf traceability",
    createdAt: "2026-07-10",
  },
  {
    id: "r5",
    buyerId: "b2",
    segment: "hospitality",
    crop: "Tomatoes",
    spec: "Class 1, vine-ripe, flavour-first",
    volume: "60 kg weekly",
    window: "Mon & Thu deliveries",
    packaging: "Pre-sorted, clean ventilated totes",
    deliveryPoint: "Cresta President, Gaborone",
    conditions: "Negotiable terms; food health inspector compliance",
    createdAt: "2026-07-28",
  },
  {
    id: "r6",
    buyerId: "b4",
    segment: "catering",
    crop: "Onions",
    spec: "Class 2 / processing, cured, sound",
    volume: "1 t per fortnight",
    window: "Oct 2026 – Jan 2027",
    packaging: "25kg food-grade mesh sacks",
    deliveryPoint: "Northside depot, Francistown",
    conditions: "Negotiable terms; batch labelling",
    createdAt: "2026-08-02",
  },
  {
    id: "r7",
    buyerId: "b8",
    segment: "hospitality",
    crop: "Potatoes",
    spec: "Grade 1, clean, firm, uniform 50–80mm",
    volume: "100 kg weekly",
    window: "Tuesday delivery, from 10 Nov 2026",
    packaging: "Clean 10kg food-grade crates",
    deliveryPoint: "Gaborone Hotel kitchen, Gaborone",
    conditions: "Passed crop-batch lab test; harvest record and supplier invoice",
    createdAt: "2026-10-20",
  },
];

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

export const EVIDENCE: EvidenceItem[] = [
  {
    id: "e1",
    farmerId: "f01",
    dimensionId: "production",
    type: "Document",
    file: "yield-records-2025-26.xlsx",
    note: "Two cycles of tomato yields, 1.6 t and 1.8 t",
    date: "2026-08-14",
  },
  {
    id: "e2",
    farmerId: "f01",
    dimensionId: "quality",
    type: "Photo",
    file: "graded-tomatoes.jpg",
    note: "Grade 1 and Grade 2 separated in field",
    date: "2026-08-14",
  },
  {
    id: "e3",
    farmerId: "f01",
    dimensionId: "traceability",
    type: "Document",
    file: "harvest-log-sep.pdf",
    note: "Plot codes P1–P3 introduced",
    date: "2026-09-10",
  },
  {
    id: "e4",
    farmerId: "f01",
    dimensionId: "compliance",
    type: "Document",
    file: "invoice-template.pdf",
    note: "Invoice with CIPA number, reviewed by officer",
    date: "2026-09-04",
  },
  {
    id: "e5",
    farmerId: "f01",
    dimensionId: "volume",
    type: "Officer note",
    file: "—",
    note: "Officer confirms forecast against planted area",
    date: "2026-08-14",
  },
  {
    id: "e6",
    farmerId: "f07",
    dimensionId: "food_safety",
    type: "Lab result",
    file: "water-test-thamalakane.pdf",
    note: "Irrigation water within limits",
    date: "2026-07-22",
  },
  {
    id: "e7",
    farmerId: "f03",
    dimensionId: "compliance",
    type: "Document",
    file: "choppies-audit-jul26.pdf",
    note: "External supplier audit passed",
    date: "2026-07-18",
  },
];

export interface AssessmentHistory {
  farmerId: string;
  date: string;
  assessor: string;
  outcome: ReadinessStatus;
  metCount: number;
  note: string;
}

export const ASSESSMENT_HISTORY: AssessmentHistory[] = [
  {
    farmerId: "f01",
    date: "2026-03-18",
    assessor: "Self-assessment (WhatsApp)",
    outcome: "gaps",
    metCount: 1,
    note: "First assessment; 5 gaps identified",
  },
  {
    farmerId: "f01",
    date: "2026-06-02",
    assessor: "K. Moatshe, BHC extension officer",
    outcome: "gaps",
    metCount: 2,
    note: "Grading improved; packaging and spray records still open",
  },
  {
    farmerId: "f01",
    date: "2026-08-14",
    assessor: "K. Moatshe, BHC extension officer",
    outcome: "in_progress",
    metCount: 3,
    note: "Improvement plan active; 2 blocking gaps remain",
  },
  {
    farmerId: "f07",
    date: "2025-10-10",
    assessor: "Self-assessment",
    outcome: "gaps",
    metCount: 3,
    note: "Initial",
  },
  {
    farmerId: "f07",
    date: "2026-03-05",
    assessor: "T. Kgomotso, programme officer",
    outcome: "in_progress",
    metCount: 6,
    note: "Water test pending",
  },
  {
    farmerId: "f07",
    date: "2026-09-05",
    assessor: "T. Kgomotso, programme officer",
    outcome: "buyer_ready",
    metCount: 8,
    note: "Buyer-ready for Wilderness Safaris tomato requirement",
  },
];

export interface AuditEntry {
  id: string;
  at: string;
  actor: string;
  role: string;
  entity: string;
  change: string;
}

export const AUDIT: AuditEntry[] = [
  {
    id: "l1",
    at: "2026-09-10 14:22",
    actor: "Amogelang Molefe",
    role: "Farmer",
    entity: "Action a03",
    change: "Status In Progress → Evidenced (harvest-log-sep.pdf attached via WhatsApp)",
  },
  {
    id: "l2",
    at: "2026-09-08 09:05",
    actor: "T. Kgomotso",
    role: "Institution",
    entity: "Farmer f18",
    change: "Readiness In Progress → Buyer-Ready (Choppies requirement r4)",
  },
  {
    id: "l3",
    at: "2026-09-05 16:40",
    actor: "T. Kgomotso",
    role: "Institution",
    entity: "Match m01",
    change: "Status Readiness Gap → Potential Match",
  },
  {
    id: "l4",
    at: "2026-09-04 11:12",
    actor: "K. Moatshe",
    role: "Institution",
    entity: "Action a05",
    change: "Status Evidenced → Verified",
  },
  {
    id: "l5",
    at: "2026-09-01 08:30",
    actor: "System",
    role: "Admin",
    entity: "Farmer f16",
    change: "Profile created via USSD *123*45#",
  },
  {
    id: "l6",
    at: "2026-08-20 13:55",
    actor: "Chobe Water Villas",
    role: "Buyer",
    entity: "Requirement r6",
    change: "Requirement created",
  },
  {
    id: "l7",
    at: "2026-08-15 10:02",
    actor: "Wilderness Safaris",
    role: "Buyer",
    entity: "Requirement r1",
    change: "Requirement created",
  },
  {
    id: "l8",
    at: "2026-07-18 15:10",
    actor: "L. Ndlovu (LocalGrow)",
    role: "Admin",
    entity: "Farmer f03",
    change: "Status Buyer-Ready → Verified (external: Choppies supplier audit)",
  },
];

export interface User {
  id: string;
  name: string;
  role: "Farmer" | "Buyer" | "Institution" | "Admin" | "Extension Officer";
  org: string;
  channel: string;
  lastActive: string;
}

export const USERS: User[] = [
  {
    id: "u9",
    name: "T. Moyo",
    role: "Extension Officer",
    org: "Ministry of Lands and Agriculture — Extension Services",
    channel: "Web / WhatsApp",
    lastActive: "Today",
  },
  {
    id: "u1",
    name: "Lesego Ndlovu",
    role: "Admin",
    org: "LocalGrow",
    channel: "Web",
    lastActive: "Today",
  },
  {
    id: "u2",
    name: "Tshepo Kgomotso",
    role: "Institution",
    org: "BHC — Ngamiland",
    channel: "Web",
    lastActive: "Today",
  },
  {
    id: "u3",
    name: "Keneilwe Moatshe",
    role: "Institution",
    org: "BHC — Kweneng",
    channel: "Web / WhatsApp",
    lastActive: "Yesterday",
  },
  {
    id: "u4",
    name: "Wilderness Safaris procurement",
    role: "Buyer",
    org: "Wilderness Safaris",
    channel: "Web",
    lastActive: "3 days ago",
  },
  {
    id: "u5",
    name: "Choppies fresh buying",
    role: "Buyer",
    org: "Choppies",
    channel: "Web",
    lastActive: "1 week ago",
  },
  {
    id: "u6",
    name: "Amogelang Molefe",
    role: "Farmer",
    org: "Molepolole",
    channel: "Web / WhatsApp",
    lastActive: "Today",
  },
  {
    id: "u7",
    name: "Naledi Kgosidintsi",
    role: "Farmer",
    org: "Palapye",
    channel: "USSD",
    lastActive: "2 days ago",
  },
  {
    id: "u8",
    name: "Lorato Seretse",
    role: "Farmer",
    org: "Maun",
    channel: "Web",
    lastActive: "Today",
  },
];

export const PROGRAMMES = [
  {
    name: "BHC Horticulture Accelerator",
    lead: "Botswana Horticulture Council",
    districts: "Kweneng, Kgatleng, Southern, Central, North East",
  },
  {
    name: "Ngamiland Lodge Supply Programme",
    lead: "BHC with Ngamiland lodges",
    districts: "Ngamiland",
  },
  { name: "Chobe Lodge Supply Pilot", lead: "BHC with Chobe lodges", districts: "Chobe" },
  { name: "Palapye Youth Farmers", lead: "BHC youth desk", districts: "Central" },
];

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

export const farmerById = (id: string) => FARMERS.find((f) => f.id === id)!;
export const buyerById = (id: string) => BUYERS.find((b) => b.id === id)!;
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

export const CURRENT_FARMER_ID = "f01";
