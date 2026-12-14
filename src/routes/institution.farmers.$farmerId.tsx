import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { AppShell } from "@/components/lg/Shell";
import {
  ReadinessBadge,
  DimBadge,
  ActionBadge,
  SupplyBadge,
  MatchBadge,
} from "@/components/lg/Badges";
import {
  FARMERS,
  DIMENSIONS,
  ACTIONS,
  EVIDENCE,
  ASSESSMENT_HISTORY,
  PRODUCTION,
  REQUIREMENTS,
  READINESS_LABEL,
  buyerById,
  dimById,
  metCount,
} from "@/data/mock";
import { useDemoHydrated, useDemoVersion } from "@/lib/demo-store";
import { MATCHES } from "@/data/segments";
import { LandUtilization } from "@/components/lg/LandUtilization";
import { LAND_UTILIZATION_RECORDS, formatLand } from "@/data/land";

export const Route = createFileRoute("/institution/farmers/$farmerId")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title: "Farmer detail — LocalGrow" },
      {
        name: "description",
        content:
          "Full readiness record for one farmer: dimension status with evidence, improvement actions, production cycles, matching and assessment history.",
      },
      { property: "og:title", content: "Farmer detail — LocalGrow" },
      {
        property: "og:description",
        content: "One farmer's readiness record, evidence and support history.",
      },
    ],
  }),
  loader: ({ params }) => {
    // Onboarded demo farmers (fx-…) live in browser storage, so only the client can resolve them.
    if (!params.farmerId.startsWith("fx-") && !FARMERS.some((f) => f.id === params.farmerId)) {
      throw notFound();
    }
    return { farmerId: params.farmerId };
  },
  component: FarmerDetail,
});

function FarmerDetail() {
  const { farmerId } = Route.useLoaderData();
  useDemoVersion();
  const hydrated = useDemoHydrated();
  const f = FARMERS.find((x) => x.id === farmerId);
  if (!f) {
    return (
      <AppShell role="institution" title={hydrated ? "Farmer not found" : "Loading farmer…"}>
        <p className="text-sm text-muted-foreground">
          {hydrated
            ? "This farmer record isn't available in this browser."
            : "Loading the saved profile…"}
        </p>
        <Link to="/institution" className="mt-3 inline-block text-sm underline">
          Back to portfolio
        </Link>
      </AppShell>
    );
  }
  if (!f) throw notFound();
  const actions = ACTIONS.filter((a) => a.farmerId === f.id);
  const evidence = EVIDENCE.filter((e) => e.farmerId === f.id);
  const history = ASSESSMENT_HISTORY.filter((h) => h.farmerId === f.id);
  const cycles = PRODUCTION.filter((p) => p.farmerId === f.id);
  const matches = MATCHES.filter((m) => m.farmerId === f.id);

  return (
    <AppShell
      role="institution"
      wide
      title={f.name}
      subtitle={`${f.location}, ${f.district} · ${f.totalLandHeldHa} ha held · ${f.activelyCultivatedHa} ha cultivated · ${f.plots} plots · ${f.waterSource} · joined ${f.joined}`}
      actions={
        <Link
          to="/institution"
          className="rounded-lg border px-4 py-2 text-sm font-semibold hover:bg-muted"
        >
          Back to portfolio
        </Link>
      }
    >
      <LandUtilization farmer={f} />
      <section className="mb-5 border-b pb-5">
        <h2 className="font-semibold">Land utilization records</h2>
        <p className="mt-1 text-xs text-muted-foreground">
          Sample portfolio history · 1 September–1 October 2026
        </p>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-160 text-left text-sm">
            <thead className="text-xs text-muted-foreground">
              <tr>
                {["Date", "Land held", "Actively cultivated", "Utilization", "Notes"].map(
                  (label) => (
                    <th key={label} className="px-3 py-2 font-semibold">
                      {label}
                    </th>
                  ),
                )}
              </tr>
            </thead>
            <tbody>
              {LAND_UTILIZATION_RECORDS.filter((record) => record.farmerId === f.id).map(
                (record) => (
                  <tr key={record.date} className="border-t">
                    <td className="whitespace-nowrap px-3 py-3">{record.date}</td>
                    <td className="px-3 py-3">{formatLand(record.totalLandHeldHa)} ha</td>
                    <td className="px-3 py-3">{formatLand(record.activelyCultivatedHa)} ha</td>
                    <td className="px-3 py-3 font-semibold">
                      {formatLand(record.utilizationRate)}%
                    </td>
                    <td className="px-3 py-3 text-xs text-muted-foreground">{record.notes}</td>
                  </tr>
                ),
              )}
            </tbody>
          </table>
        </div>
      </section>
      <div className="mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="card-surface p-4">
          <p className="text-xs uppercase tracking-wide text-muted-foreground">Readiness</p>
          <div className="mt-2">
            <ReadinessBadge status={f.readiness} />
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            {READINESS_LABEL[f.readiness]}
            {f.readinessFor ? ` — ${f.readinessFor}` : ""}
            {f.verifiedBy ? ` (${f.verifiedBy})` : ""}
          </p>
        </div>
        <div className="card-surface p-4">
          <p className="text-xs uppercase tracking-wide text-muted-foreground">Dimensions met</p>
          <p className="mt-1 font-display text-2xl font-semibold">{metCount(f)} / 8</p>
        </div>
        <div className="card-surface p-4">
          <p className="text-xs uppercase tracking-wide text-muted-foreground">Contact & channel</p>
          <p className="mt-1 text-sm font-medium">{f.phone}</p>
          <p className="text-xs text-muted-foreground">
            {f.channel} · {f.programme}
          </p>
        </div>
        <div className="card-surface p-4">
          <p className="text-xs uppercase tracking-wide text-muted-foreground">Crops</p>
          <p className="mt-1 text-sm font-medium">{f.crops.join(", ")}</p>
          <p className="text-xs text-muted-foreground">
            {cycles.length} production cycles on record
          </p>
        </div>
      </div>

      <section className="card-surface mb-5 p-5">
        <h2 className="font-semibold">Readiness by dimension</h2>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {DIMENSIONS.map((d) => {
            const rec = f.dims[d.id]!;
            return (
              <div key={d.id} className="rounded-lg border p-3">
                <div className="flex items-center gap-2">
                  <p className="font-medium">{d.name}</p>
                  <span className="ml-auto">
                    <DimBadge status={rec.status} />
                  </span>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">{d.description}</p>
                {rec.evidence && (
                  <p className="mt-2 text-xs">
                    <span className="font-semibold">Evidence:</span> {rec.evidence}
                    {rec.date ? ` (${rec.date})` : ""}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <div className="mb-5 grid gap-4 lg:grid-cols-2">
        <section className="card-surface p-5">
          <h2 className="font-semibold">Improvement actions</h2>
          {actions.length ? (
            <ul className="mt-3 space-y-3 text-sm">
              {actions.map((a) => (
                <li key={a.id} className="rounded-lg border p-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium">{dimById(a.dimensionId).short}</span>
                    {a.blocking && (
                      <span className="rounded-full bg-earth-soft px-2 py-0.5 text-xs font-semibold text-earth">
                        Blocking
                      </span>
                    )}
                    <span className="ml-auto">
                      <ActionBadge status={a.status} />
                    </span>
                  </div>
                  <p className="mt-1">{a.action}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Gap: {a.gap} · Evidence needed: {a.evidenceRequired} · Target {a.targetDate}
                    {a.evidence ? ` · Attached: ${a.evidence}` : ""}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-sm text-muted-foreground">
              No improvement actions recorded yet.
            </p>
          )}
        </section>

        <section className="card-surface p-5">
          <h2 className="font-semibold">Evidence on file</h2>
          {evidence.length ? (
            <ul className="mt-3 space-y-2 text-sm">
              {evidence.map((e) => (
                <li key={e.id} className="flex flex-wrap items-center gap-2 rounded-lg border p-3">
                  <span className="rounded-md bg-surface-2 px-2 py-0.5 text-xs font-semibold">
                    {e.type}
                  </span>
                  <span className="font-medium">{e.file}</span>
                  <span className="text-xs text-muted-foreground">
                    {dimById(e.dimensionId).short} · {e.date}
                  </span>
                  <span className="w-full text-xs text-muted-foreground">{e.note}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-sm text-muted-foreground">No evidence uploaded yet.</p>
          )}

          <h2 className="mt-6 font-semibold">Assessment history</h2>
          {history.length ? (
            <ol className="mt-3 space-y-3 border-l pl-4 text-sm">
              {history.map((h) => (
                <li key={h.date}>
                  <p className="font-medium">
                    {h.date} — {h.metCount} of 8 met
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {h.assessor} · {h.note}
                  </p>
                </li>
              ))}
            </ol>
          ) : (
            <p className="mt-3 text-sm text-muted-foreground">No prior assessments recorded.</p>
          )}
        </section>
      </div>

      <div className="mb-5 grid gap-4 lg:grid-cols-2">
        <section className="card-surface p-5">
          <h2 className="font-semibold">Production cycles</h2>
          {cycles.length ? (
            <ul className="mt-3 space-y-2 text-sm">
              {cycles.map((c) => (
                <li key={c.id} className="flex flex-wrap items-center gap-2 rounded-lg border p-3">
                  <span className="font-medium">{c.crop}</span>
                  <span className="text-xs text-muted-foreground">{c.variety}</span>
                  <span className="ml-auto">{c.volumeKg.toLocaleString()} kg</span>
                  <SupplyBadge status={c.supply} />
                  <span className="w-full text-xs text-muted-foreground">
                    Planted {c.plantingDate} · Harvest {c.harvestWindow}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-sm text-muted-foreground">No production cycles recorded.</p>
          )}
        </section>

        <section className="card-surface p-5">
          <h2 className="font-semibold">Matching against buyer requirements</h2>
          {matches.length ? (
            <ul className="mt-3 space-y-2 text-sm">
              {matches.map((m) => {
                const r = REQUIREMENTS.find((x) => x.id === m.requirementId)!;
                return (
                  <li key={m.id} className="rounded-lg border p-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-medium">
                        {buyerById(r.buyerId).name} — {r.crop}
                      </span>
                      <span className="ml-auto">
                        <MatchBadge status={m.status} />
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">{m.reason}</p>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="mt-3 text-sm text-muted-foreground">
              Not yet assessed against any requirement.
            </p>
          )}
          <Link
            to="/buyer/matching"
            className="mt-3 inline-block rounded-md border px-3 py-1.5 text-xs font-semibold hover:bg-muted"
          >
            Open matching view
          </Link>
        </section>
      </div>
    </AppShell>
  );
}
