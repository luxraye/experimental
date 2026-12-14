import { Sprout } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { formatLand, landUtilization } from "@/data/land";
import type { Farmer } from "@/data/mock";

export function LandUtilization({
  farmer,
  encouragement = false,
}: {
  farmer: Farmer;
  encouragement?: boolean;
}) {
  const rate = landUtilization(farmer.totalLandHeldHa, farmer.activelyCultivatedHa);
  return (
    <section aria-label="Land utilization" className="mb-5 border-y py-5">
      <div className="flex items-center justify-between gap-4">
        <h2 className="flex items-center gap-2 font-semibold">
          <Sprout className="size-5 text-primary" />
          Land utilization
        </h2>
        <span className="font-display text-2xl font-semibold text-primary">
          {formatLand(rate)}%
        </span>
      </div>
      <Progress
        value={rate}
        aria-label="Land utilization rate"
        aria-valuenow={rate}
        className="mt-3 h-3"
      />
      <dl className="mt-4 grid grid-cols-2 gap-4 text-sm sm:grid-cols-3">
        <div>
          <dt className="text-muted-foreground">Total land held</dt>
          <dd className="mt-1 font-semibold">{formatLand(farmer.totalLandHeldHa)} ha</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Actively cultivated</dt>
          <dd className="mt-1 font-semibold">{formatLand(farmer.activelyCultivatedHa)} ha</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Dormant land</dt>
          <dd className="mt-1 font-semibold">
            {formatLand(farmer.totalLandHeldHa - farmer.activelyCultivatedHa)} ha
          </dd>
        </div>
      </dl>
      {encouragement && (
        <p className="mt-4 text-sm text-muted-foreground">
          You are actively cultivating {formatLand(farmer.activelyCultivatedHa)} ha out of{" "}
          {formatLand(farmer.totalLandHeldHa)} ha held. LocalGrow can help you safely activate more
          land by securing market demand.
        </p>
      )}
    </section>
  );
}
