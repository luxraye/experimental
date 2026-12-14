import { CalendarClock, ShieldAlert } from "lucide-react";
import type { Farmer } from "@/data/mock";
import { farmerById, READINESS_SHORT } from "@/data/mock";
import {
  blindHarvestRisks,
  hasCommittedBuyer,
  isOfficerVerified,
  phlRisk,
  type PhlRisk,
} from "@/data/phl";

const TONE: Record<PhlRisk, string> = { High: "red", Medium: "amber", Low: "green" };
const LEVELS: PhlRisk[] = ["High", "Medium", "Low"];

export function PhlRiskBadge({ risk }: { risk: PhlRisk }) {
  const t = TONE[risk];
  return (
    <span
      className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold"
      style={{ backgroundColor: `var(--status-${t}-soft)`, color: `var(--status-${t})` }}
    >
      <span className="size-1.5 rounded-full" style={{ backgroundColor: `var(--status-${t})` }} />
      {risk === "Low" ? "Low risk (Ready)" : `${risk} risk`}
    </span>
  );
}

export function BlindHarvestRiskTracker({ farmers }: { farmers?: Farmer[] }) {
  const rows = blindHarvestRisks(farmers);
  return (
    <section
      className="card-surface border-status-red/30 p-5"
      aria-label="Blind Harvest Risk tracker"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 font-semibold">
            <ShieldAlert className="size-5 text-status-red" />
            Blind Harvest Risk
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Harvest starts within 14 days of 24 October 2026 and no buyer is matched or committed.
          </p>
        </div>
        <span className="rounded-full bg-status-red-soft px-3 py-1 text-xs font-semibold text-status-red">
          {rows.length} immediate risks
        </span>
      </div>
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        {rows.map(({ p, days }) => {
          const farmer = farmerById(p.farmerId);
          return (
            <article
              key={p.id}
              className="rounded-lg border border-status-red/30 bg-status-red-soft p-4"
            >
              <p className="text-xs font-bold uppercase tracking-wide text-status-red">
                Immediate Post-Harvest Loss Risk
              </p>
              <h3 className="mt-2 font-semibold">
                {farmer.name} · {p.crop}
              </h3>
              <p className="mt-1 text-sm">
                {farmer.location}, {farmer.district} · {p.volumeKg.toLocaleString()} kg expected
              </p>
              <p className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
                <CalendarClock className="size-3.5" />
                {days === 0 ? "Harvest starts today" : `Harvest starts in ${days} days`} ·{" "}
                {p.harvestWindow}
              </p>
              <p className="mt-2 text-xs font-semibold text-status-red">No matched buyer</p>
            </article>
          );
        })}
      </div>
      {rows.length === 0 && (
        <p className="mt-4 rounded-lg bg-surface p-3 text-sm text-muted-foreground">
          No unmatched harvests in this 14-day window.
        </p>
      )}
      <p className="mt-3 text-xs text-muted-foreground">
        Risk estimate based on production and supply records.
      </p>
    </section>
  );
}

export function PhlRiskWidget({ farmer }: { farmer: Farmer }) {
  const risk = phlRisk(farmer);
  const buyer = hasCommittedBuyer(farmer);
  return (
    <section aria-label="PHL risk and market readiness" className="card-surface mb-5 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 font-semibold">
          <ShieldAlert className="size-5 text-primary" />
          PHL Risk &amp; Market Readiness
        </h2>
        <PhlRiskBadge risk={risk} />
      </div>
      <div className="mt-4 grid grid-cols-3 gap-1.5">
        {LEVELS.map((l) => (
          <div
            key={l}
            className="h-3 rounded-full"
            style={{
              backgroundColor:
                l === risk ? `var(--status-${TONE[l]})` : `var(--status-${TONE[l]}-soft)`,
            }}
          />
        ))}
      </div>
      <div className="mt-1 grid grid-cols-3 text-xs text-muted-foreground">
        <span>High</span>
        <span className="text-center">Medium</span>
        <span className="text-right">Low (Ready)</span>
      </div>
      <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-3">
        <div>
          <dt className="text-muted-foreground">Readiness</dt>
          <dd className="font-semibold">{READINESS_SHORT[farmer.readiness]}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Committed buyer for next harvest</dt>
          <dd className="font-semibold">{buyer ? "Yes" : "Not yet"}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Profile</dt>
          <dd className="font-semibold">
            {isOfficerVerified(farmer) ? "Verified by Extension Officer" : "Self-reported"}
          </dd>
        </div>
      </dl>
      <p className="mt-4 text-sm">
        Securing a buyer before harvest reduces your risk of post-harvest loss.
      </p>
    </section>
  );
}
