import type { Farmer } from "@/data/mock";

export function landUtilization(totalLandHeldHa: number, activelyCultivatedHa: number) {
  return totalLandHeldHa > 0 ? (activelyCultivatedHa / totalLandHeldHa) * 100 : 0;
}

export const formatLand = (value: number) =>
  value.toLocaleString("en-BW", { maximumFractionDigits: 2 });

export interface LandUtilizationRecord {
  farmerId: string;
  date: string;
  totalLandHeldHa: number;
  activelyCultivatedHa: number;
  utilizationRate: number;
  notes: string;
}

export function landOverview(
  farmers: Farmer[],
  threshold: number,
  records: LandUtilizationRecord[] = [],
) {
  const totalHeld = farmers.reduce((sum, f) => sum + f.totalLandHeldHa, 0);
  const totalActive = farmers.reduce((sum, f) => sum + f.activelyCultivatedHa, 0);
  const firstRecordByFarmer = new Map<string, LandUtilizationRecord>();
  for (const record of records) {
    const first = firstRecordByFarmer.get(record.farmerId);
    if (!first || record.date < first.date) firstRecordByFarmer.set(record.farmerId, record);
  }
  const baselineRecords = farmers.flatMap((farmer) => {
    const record = firstRecordByFarmer.get(farmer.id);
    return record ? [record] : [];
  });
  const baseline =
    farmers.length > 0 && baselineRecords.length === farmers.length
      ? baselineRecords.reduce((sum, record) => sum + record.activelyCultivatedHa, 0)
      : null;
  return {
    totalHeld: farmers.length ? totalHeld : null,
    totalActive: farmers.length ? totalActive : null,
    averageUtilization: farmers.length
      ? farmers.reduce(
          (sum, f) => sum + landUtilization(f.totalLandHeldHa, f.activelyCultivatedHa),
          0,
        ) / farmers.length
      : null,
    belowThreshold: farmers.length
      ? farmers.filter(
          (f) => landUtilization(f.totalLandHeldHa, f.activelyCultivatedHa) < threshold,
        ).length
      : null,
    baselineAverage: baseline === null ? null : baseline / farmers.length,
    currentAverage: farmers.length ? totalActive / farmers.length : null,
    activatedHa: baseline === null ? null : totalActive - baseline,
    activationRate:
      baseline === null || totalHeld <= baseline
        ? null
        : ((totalActive - baseline) / (totalHeld - baseline)) * 100,
  };
}
