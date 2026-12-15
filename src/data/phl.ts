import type { Farmer, ProductionCycle } from "@/data/mock";

export type PhlRisk = "High" | "Medium" | "Low";

export function hasCommittedBuyer(farmer: Farmer, production: ProductionCycle[]) {
  return production.some((cycle) => cycle.farmerId === farmer.id && cycle.supply !== "Available");
}

export function phlRisk(farmer: Farmer, production: ProductionCycle[]): PhlRisk {
  const ready = farmer.readiness === "buyer_ready" || farmer.readiness === "verified";
  const buyer = hasCommittedBuyer(farmer, production);
  if (ready && buyer) return "Low";
  if ((farmer.readiness === "gaps" || farmer.readiness === "not_assessed") && !buyer) return "High";
  return "Medium";
}

export function assessmentCompletion(farmer: Farmer) {
  const dimensions = Object.values(farmer.dims);
  if (dimensions.length === 0) return 0;
  return Math.round(
    (dimensions.filter((dimension) => dimension.status !== "unassessed").length /
      dimensions.length) *
      100,
  );
}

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

export function harvestStart(cycle: ProductionCycle): Date | null {
  const match = cycle.harvestWindow.match(
    /(\d{1,2})\s*(?:–\s*\d{1,2}\s*)?([A-Z][a-z]{2})[a-z]*\s.*?(\d{4})/,
  );
  if (!match) return null;
  return new Date(Date.UTC(Number(match[3]), MONTHS[match[2] ?? "Jan"] ?? 0, Number(match[1])));
}

export function daysToHarvest(cycle: ProductionCycle, referenceDate = new Date()) {
  const start = harvestStart(cycle);
  return start ? Math.round((start.getTime() - referenceDate.getTime()) / 86_400_000) : null;
}

export function imminentHarvests(
  production: ProductionCycle[],
  maxDays = 14,
  referenceDate = new Date(),
) {
  return production
    .map((cycle) => ({ cycle, days: daysToHarvest(cycle, referenceDate) }))
    .filter(
      (item): item is { cycle: ProductionCycle; days: number } =>
        item.days !== null && item.days >= 0 && item.days <= maxDays,
    )
    .sort((left, right) => left.days - right.days);
}

export function blindHarvestRisks(
  farmers: Farmer[],
  production: ProductionCycle[],
  referenceDate = new Date(),
) {
  const farmerIds = new Set(farmers.map((farmer) => farmer.id));
  return imminentHarvests(production, 14, referenceDate).filter(
    ({ cycle }) => farmerIds.has(cycle.farmerId) && cycle.supply === "Available",
  );
}
