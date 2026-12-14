import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { CheckCircle2, AlertTriangle, LockKeyhole } from "lucide-react";
import { PolicyBadge } from "@/components/lg/Compliance";
import { BAITS_POLICY_NOTE } from "@/data/compliance";
import { AppShell } from "@/components/lg/Shell";
import { MatchBadge, ReadinessBadge, DimBadge } from "@/components/lg/Badges";
import {
  REQUIREMENTS,
  DIMENSIONS,
  buyerById,
  farmerById,
  dimStatus,
  metCount,
  PRODUCTION,
} from "@/data/mock";
import { MATCHES, segmentById, farmerSegments, scoreDim, dimLabel } from "@/data/segments";
import { SegmentBadge } from "@/components/lg/Badges";
import { dropOffFor, pathwayById } from "@/data/payments";

export const Route = createFileRoute("/buyer/matching")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title: "Matching — LocalGrow" },
      {
        name: "description",
        content:
          "See which farmers fit a buyer requirement and, just as importantly, why others do not — dimension by dimension.",
      },
      { property: "og:title", content: "Matching — LocalGrow" },
      {
        property: "og:description",
        content: "Requirement-specific matching with explained fits and readiness gaps.",
      },
    ],
  }),
  component: Matching,
});

const ICON = {
  "Verified Match": CheckCircle2,
  "Pending Match": AlertTriangle,
  "Blocked Match": LockKeyhole,
} as const;

function Matching() {
  const [reqId, setReqId] = useState(REQUIREMENTS[0]?.id ?? "");
  const req = REQUIREMENTS.find((r) => r.id === reqId);
  if (!req)
    return (
      <AppShell role="buyer" title="Matching">
        <p>No requirement selected.</p>
      </AppShell>
    );
  const buyer = buyerById(req.buyerId);
  const matches = MATCHES.filter((m) => m.requirementId === reqId);
  const seg = segmentById(req.segment);

  return (
    <AppShell
      role="buyer"
      wide
      title="Matching"
      subtitle="Matching is requirement-specific. A farmer who fits a lodge order may not fit a supermarket order — and the reason is always shown."
      visual={{
        src: "/images/field-rows.webp",
        alt: "Aerial view of cultivated crop rows",
        caption: "Cultivated crop rows viewed from above.",
      }}
    >
      <p className="mb-5 rounded-md border border-status-amber/30 bg-status-amber-soft p-4 text-sm">
        {BAITS_POLICY_NOTE}
      </p>
      <p className="mb-5 text-sm text-muted-foreground">
        Blocked example: Mpho Dintwa has 9,000 kg of potatoes and fits the Choppies requirement, but
        NARDI testing is Pending. Select the supermarket potatoes requirement below.
      </p>
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <label className="text-sm font-medium">Requirement</label>
        <select value={reqId} onChange={(e) => setReqId(e.target.value)} className="field max-w-lg">
          {REQUIREMENTS.map((r) => (
            <option key={r.id} value={r.id}>
              {segmentById(r.segment).short} · {buyerById(r.buyerId).name} — {r.crop} ({r.volume})
            </option>
          ))}
        </select>
        <Link
          to="/buyer"
          className="ml-auto rounded-md border px-3 py-1.5 text-xs font-semibold hover:bg-muted"
        >
          Back to requirements
        </Link>
      </div>

      <div className="card-surface mb-6 p-5">
        <p className="text-xs uppercase tracking-wide text-muted-foreground">Assessing against</p>
        <h2 className="font-display text-lg font-semibold">
          {buyer.name} · {req.crop} · {req.volume}
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {req.spec} — {req.packaging}. {req.window}, delivered to {req.deliveryPoint}.{" "}
          {req.conditions}.
        </p>
        <div className="mt-4 rounded-lg bg-surface p-3 text-sm">
          <p className="font-semibold">
            Scored against the {seg.name} standard · {seg.willingnessTier} · {seg.phase}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {seg.grade} · {seg.foodSafety} · Cold chain: {seg.coldChain} · {seg.packaging} · Terms:{" "}
            {seg.paymentTerms}
          </p>
          {seg.priority === 1 && (
            <p className="mt-2 text-xs font-semibold text-primary">
              High-willingness segment — these are immediate opportunities for ready farmers.
            </p>
          )}
        </div>
        <p className="mt-3 text-xs text-muted-foreground">
          {matches.filter((m) => m.status === "Verified Match").length} verified ·{" "}
          {matches.filter((m) => m.status === "Pending Match").length} pending ·{" "}
          {matches.filter((m) => m.status === "Blocked Match").length} blocked
        </p>
      </div>

      <div className="space-y-4">
        {matches.map((m) => {
          const f = farmerById(m.farmerId);
          const Icon = ICON[m.status];
          const cycles = PRODUCTION.filter((p) => p.farmerId === f.id);
          return (
            <article key={m.id} className="card-surface p-5">
              <div className="flex flex-wrap items-start gap-3">
                <Icon
                  className="mt-0.5 size-5"
                  style={{
                    color:
                      m.status === "Verified Match"
                        ? "var(--status-green)"
                        : m.status === "Pending Match"
                          ? "var(--status-amber)"
                          : "var(--status-red)",
                  }}
                />
                <div>
                  <h3 className="font-semibold">{f.name}</h3>
                  <p className="text-xs text-muted-foreground">
                    {f.location}, {f.district} · {f.totalLandHeldHa} ha held ·{" "}
                    {f.activelyCultivatedHa} ha cultivated · {f.crops.join(", ")} · {metCount(f)} of
                    8 dimensions met
                  </p>
                </div>
                <div className="ml-auto flex flex-wrap items-center gap-2">
                  <ReadinessBadge status={f.readiness} />
                  <MatchBadge status={m.status} />
                  <PolicyBadge farmerId={f.id} crop={req.crop} />
                </div>
              </div>

              <p className="mt-3 text-sm">{m.reason}</p>
              <p className="mt-2 text-xs text-muted-foreground">
                Drop-off: {dropOffFor(f).name} · Payment pathway:{" "}
                {pathwayById(dropOffFor(f).pathway).name} —{" "}
                {pathwayById(dropOffFor(f).pathway).short}. Handled by the partner, not LocalGrow.
              </p>

              {m.flaggedDims.length > 0 && (
                <div className="mt-4 rounded-lg bg-surface p-3">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    {seg.short} gaps (scored against this segment)
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {m.flaggedDims.map((d) => (
                      <span
                        key={d}
                        className="inline-flex items-center gap-2 rounded-md border bg-card px-2.5 py-1 text-xs"
                      >
                        {dimLabel(d)}
                        <DimBadge status={scoreDim(dimStatus(f, d), seg, d)} />
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {m.status === "Verified Match" && (
                <div className="mt-4 grid gap-2 text-xs text-muted-foreground sm:grid-cols-2">
                  {DIMENSIONS.slice(0, 4).map((d) => (
                    <span key={d.id} className="inline-flex items-center gap-2">
                      {d.short} <DimBadge status={dimStatus(f, d.id)} />
                    </span>
                  ))}
                </div>
              )}

              <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                <span className="text-muted-foreground">Same farmer, other segments:</span>
                {farmerSegments(f)
                  .filter((r) => r.segment.id !== seg.id)
                  .map((r) => (
                    <span
                      key={r.segment.id}
                      className="inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5"
                    >
                      {r.segment.short} <SegmentBadge status={r.status} />
                    </span>
                  ))}
              </div>

              {cycles.length > 0 && (
                <p className="mt-3 text-xs text-muted-foreground">
                  Forward supply:{" "}
                  {cycles
                    .map((c) => `${c.crop} ${c.volumeKg.toLocaleString()} kg (${c.harvestWindow})`)
                    .join(" · ")}
                </p>
              )}
            </article>
          );
        })}
      </div>
    </AppShell>
  );
}
