import { FARMERS, type Farmer } from "@/data/mock";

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

// Sample portfolio snapshots used for the land-utilization view.
export const LAND_UTILIZATION_RECORDS: LandUtilizationRecord[] = FARMERS.flatMap((farmer) =>
  [
    { date: "2026-09-01", active: 0.25, notes: "Baseline land use; planting is limited." },
    {
      date: "2026-09-15",
      active: Math.round(((0.25 + farmer.activelyCultivatedHa) / 2) * 100) / 100,
      notes: "Mid-period land-use check; planting remains phased.",
    },
    {
      date: "2026-10-01",
      active: farmer.activelyCultivatedHa,
      notes: "Latest land-use record for this reporting period.",
    },
  ].map((snapshot) => ({
    farmerId: farmer.id,
    date: snapshot.date,
    totalLandHeldHa: farmer.totalLandHeldHa,
    activelyCultivatedHa: snapshot.active,
    utilizationRate: landUtilization(farmer.totalLandHeldHa, snapshot.active),
    notes: snapshot.notes,
  })),
);

export function landOverview(farmers: Farmer[], threshold: number) {
  const totalHeld = farmers.reduce((sum, f) => sum + f.totalLandHeldHa, 0);
  const totalActive = farmers.reduce((sum, f) => sum + f.activelyCultivatedHa, 0);
  const baseline = farmers.reduce((sum, farmer) => {
    const first = LAND_UTILIZATION_RECORDS.find((record) => record.farmerId === farmer.id);
    return sum + (first?.activelyCultivatedHa ?? 0);
  }, 0);
  return {
    totalHeld,
    totalActive,
    averageUtilization: farmers.length
      ? farmers.reduce(
          (sum, f) => sum + landUtilization(f.totalLandHeldHa, f.activelyCultivatedHa),
          0,
        ) / farmers.length
      : 0,
    belowThreshold: farmers.filter(
      (f) => landUtilization(f.totalLandHeldHa, f.activelyCultivatedHa) < threshold,
    ).length,
    baselineAverage: farmers.length ? baseline / farmers.length : 0,
    currentAverage: farmers.length ? totalActive / farmers.length : 0,
    activatedHa: totalActive - baseline,
    activationRate:
      totalHeld > baseline ? ((totalActive - baseline) / (totalHeld - baseline)) * 100 : 0,
  };
}
