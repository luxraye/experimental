// Sample external lab records.
export type LabStatus = "Pending" | "Passed" | "Failed";
export interface LabTest {
  id: string;
  farmerId: string;
  crop: string;
  batch: string;
  date: string;
  status: LabStatus;
  note: string;
}

export const LAB_TESTS: LabTest[] = [
  {
    id: "NARDI-001",
    farmerId: "f02",
    crop: "Leafy greens",
    batch: "KS-SP-01",
    date: "2026-11-10",
    status: "Passed",
    note: "Residue and hygiene checks passed.",
  },
  {
    id: "NARDI-002",
    farmerId: "f03",
    crop: "Potatoes",
    batch: "MD-PT-01",
    date: "2026-11-10",
    status: "Pending",
    note: "Sample received; result awaited. Formal matching is blocked.",
  },
  {
    id: "NARDI-003",
    farmerId: "f03",
    crop: "Onions",
    batch: "MD-ON-01",
    date: "2026-11-09",
    status: "Passed",
    note: "Residue check passed for this crop batch.",
  },
  {
    id: "NARDI-004",
    farmerId: "f07",
    crop: "Tomatoes",
    batch: "LS-TM-01",
    date: "2026-11-09",
    status: "Passed",
    note: "Residue and hygiene checks passed.",
  },
  {
    id: "NARDI-005",
    farmerId: "f07",
    crop: "Leafy greens",
    batch: "LS-LG-01",
    date: "2026-11-09",
    status: "Passed",
    note: "Hygiene checks passed.",
  },
  {
    id: "NARDI-006",
    farmerId: "f05",
    crop: "Butternut",
    batch: "BR-BN-01",
    date: "2026-11-08",
    status: "Passed",
    note: "Residue check passed.",
  },
  {
    id: "NARDI-007",
    farmerId: "f01",
    crop: "Tomatoes",
    batch: "AM-TM-01",
    date: "2026-11-10",
    status: "Pending",
    note: "Officer to arrange sample collection.",
  },
  {
    id: "NARDI-008",
    farmerId: "f01",
    crop: "Butternut",
    batch: "AM-BN-01",
    date: "2026-11-10",
    status: "Passed",
    note: "Batch test passed for the catering requirement.",
  },
  {
    id: "NARDI-010",
    farmerId: "f01",
    crop: "Potatoes",
    batch: "AM-PT-01",
    date: "2026-11-10",
    status: "Passed",
    note: "Residue and hygiene checks passed for this potato batch.",
  },
  {
    id: "NARDI-009",
    farmerId: "f04",
    crop: "Tomatoes",
    batch: "NK-TM-01",
    date: "2026-11-08",
    status: "Failed",
    note: "Check failed; corrective action and retesting required.",
  },
];

export const BAITS_POLICY_NOTE =
  "Proposed BAITS workflow: require a Passed NARDI result for the crop batch before formal-buyer matching. This is not an enacted policy.";

export function labTestFor(farmerId: string, crop: string): LabTest | undefined {
  return LAB_TESTS.filter(
    (test) => test.farmerId === farmerId && test.crop.toLowerCase() === crop.toLowerCase(),
  ).sort((a, b) => b.date.localeCompare(a.date))[0];
}

export function labStatusFor(farmerId: string, crop: string): LabStatus {
  return labTestFor(farmerId, crop)?.status ?? "Pending";
}

export function canMatchFormalBuyer(farmerId: string, crop: string) {
  return labStatusFor(farmerId, crop) === "Passed";
}
