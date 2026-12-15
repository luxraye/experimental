export type LabStatus = "Pending" | "Passed" | "Failed" | "Unavailable";

export interface LabTest {
  id: string;
  farmerId: string;
  crop: string;
  batch: string;
  date: string;
  status: Exclude<LabStatus, "Unavailable">;
  note: string;
}

export const LAB_TESTS: LabTest[] = [];

export function labTestFor(farmerId: string, crop: string): LabTest | undefined {
  return LAB_TESTS.filter(
    (test) => test.farmerId === farmerId && test.crop.toLowerCase() === crop.toLowerCase(),
  ).sort((a, b) => b.date.localeCompare(a.date))[0];
}

export function labStatusFor(farmerId: string, crop: string): LabStatus {
  return labTestFor(farmerId, crop)?.status ?? "Unavailable";
}

export function canMatchFormalBuyer(farmerId: string, crop: string) {
  return labStatusFor(farmerId, crop) === "Passed";
}
