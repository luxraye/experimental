import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { AppShell } from "@/components/lg/Shell";
import { ReadinessBadge } from "@/components/lg/Badges";
import {
  FARMERS,
  ACTIONS,
  DIMENSIONS,
  PROGRAMMES,
  PRODUCTION,
  READINESS_SHORT,
  dimStatus,
  metCount,
  type ReadinessStatus,
} from "@/data/mock";
import { SEGMENTS, farmerSegments } from "@/data/segments";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import {
  phlPrevented,
  subsidyProgress,
  verificationSplit,
  LOSS_RATE_UNMATCHED,
  NATIONAL_IMPACT_BASELINE,
} from "@/data/phl";
import { formatLand, landOverview, landUtilization } from "@/data/land";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { StatisticsPanel, OfficerActivityPanel, LabFeedPanel } from "@/components/lg/PartnerPanels";
import { StatsContext } from "@/components/lg/StatsContext";
import { SwitchboardPortfolioPanel } from "@/components/lg/SwitchboardPortfolioPanel";
import { BaitsApiPlaceholder } from "@/components/lg/Compliance";

export const Route = createFileRoute("/institution/")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title: "Partnering Institutions Dashboard — LocalGrow" },
      {
        name: "description",
        content:
          "Partner portfolio for Statistics Botswana, NARDI, MoLA, BITC and BoHoCo: readiness, lab records, extension activity and land activation.",
      },
      { property: "og:title", content: "Partnering Institutions Dashboard — LocalGrow" },
      {
        property: "og:description",
        content:
          "National data scenarios, NARDI lab feed, officer activity and advisory horticulture readiness.",
      },
    ],
  }),
  component: Portfolio,
});

const ORDER: ReadinessStatus[] = ["not_assessed", "gaps", "in_progress", "buyer_ready", "verified"];

function Portfolio() {
  const [district, setDistrict] = useState("All districts");
  const [programme, setProgramme] = useState("All programmes");
  const [threshold, setThreshold] = useState(25);

  const districts = ["All districts", ...Array.from(new Set(FARMERS.map((f) => f.district)))];
  const rows = FARMERS.filter(
    (f) =>
      (district === "All districts" || f.district === district) &&
      (programme === "All programmes" || f.programme === programme),
  );

  const counts = ORDER.map((s) => ({ s, n: rows.filter((f) => f.readiness === s).length }));
  const total = rows.length || 1;
  const land = landOverview(rows, threshold);
  const phl = phlPrevented(rows);
  const sub = subsidyProgress(rows);
  const ver = verificationSplit(rows);
  const volume = PRODUCTION.filter((p) => rows.some((f) => f.id === p.farmerId)).reduce(
    (s, p) => s + p.volumeKg,
    0,
  );

  const gapRank = DIMENSIONS.map((d) => ({
    d,
    n: rows.filter((f) => ["not_met", "partial"].includes(dimStatus(f, d.id))).length,
  })).sort((a, b) => b.n - a.n);

  return (
    <AppShell
      role="institution"
      wide
      title="Partnering Institutions Dashboard"
      subtitle="BoHoCo · BITC · Ministry of Lands and Agriculture · Statistics Botswana · NARDI. Sample portfolio with modelled metrics."
      visual={{
        src: "/images/grower-at-work.webp",
        alt: "A grower tending a mixed vegetable plot",
        caption: "Fresh leafy produce prepared for market.",
      }}
    >
      <SwitchboardPortfolioPanel />
      <StatsContext />
      <Tabs defaultValue="all" className="mb-6">
        <TabsList
          className="h-auto w-full flex-wrap justify-start gap-1"
          aria-label="Partnering institution"
        >
          <TabsTrigger value="all">All partners</TabsTrigger>
          <TabsTrigger value="bohoco">BoHoCo</TabsTrigger>
          <TabsTrigger value="bitc">BITC</TabsTrigger>
          <TabsTrigger value="mola">MoLA</TabsTrigger>
          <TabsTrigger value="statistics">Statistics Botswana</TabsTrigger>
          <TabsTrigger value="nardi">NARDI</TabsTrigger>
        </TabsList>
        <TabsContent value="all" className="space-y-5">
          <StatisticsPanel />
          <OfficerActivityPanel farmers={rows} />
          <LabFeedPanel farmers={rows} />
        </TabsContent>
        <TabsContent value="statistics">
          <StatisticsPanel />
        </TabsContent>
        <TabsContent value="mola">
          <OfficerActivityPanel farmers={rows} />
        </TabsContent>
        <TabsContent value="nardi">
          <LabFeedPanel farmers={rows} />
        </TabsContent>
        <TabsContent value="bohoco">
          <section className="border-y py-5">
            <h2 className="text-xl font-semibold">Production &amp; Farmer Progression</h2>
            <p className="mt-3 text-sm">
              {(volume / 1000).toFixed(1)} t forward supply · {sub.ready} buyer-ready farmers ·{" "}
              {sub.progressing} progressing.
            </p>
            <p className="mt-2 text-xs text-muted-foreground">
              Readiness distribution and the shared production calendar for the current portfolio.
            </p>
            <Link to="/production" className="mt-3 inline-block text-sm font-semibold text-primary">
              Production calendar →
            </Link>
          </section>
        </TabsContent>
        <TabsContent value="bitc">
          <section className="border-y py-5">
            <h2 className="text-xl font-semibold">Asset Activation &amp; Domestic Value</h2>
            <p className="mt-3 text-sm">
              {formatLand(land.activatedHa)} ha activated · {formatLand(land.averageUtilization)}%
              average land utilization · BWP {phl.bwp.toLocaleString()} estimated PHL value
              protected.
            </p>
            <p className="mt-2 text-xs text-muted-foreground">
              Modelled estimate; not observed savings.
            </p>
          </section>
        </TabsContent>
      </Tabs>
      <div className="card-surface mb-5 p-5">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          National Economic Impact Baseline
        </h2>
        <dl className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {NATIONAL_IMPACT_BASELINE.map((m) => (
            <div key={m.label} className="rounded-lg bg-surface p-3">
              <dt className="text-xs text-muted-foreground">{m.label}</dt>
              <dd className="mt-1 font-display text-2xl font-semibold">{m.value}</dd>
              <dd className="text-xs text-muted-foreground">{m.note}</dd>
              <dd className="mt-2 text-xs text-muted-foreground">
                BETP &amp; NDP 12 reference · not measured LocalGrow outcomes.
              </dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="card-surface mb-5 p-5">
        <h2 className="font-semibold">Readiness by buyer segment</h2>
        <p className="text-xs text-muted-foreground">
          Farmers in view, scored against each segment's own standard.
        </p>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {SEGMENTS.map((s) => {
            const st = rows.map(
              (f) => farmerSegments(f).find((x) => x.segment.id === s.id)?.status,
            );
            const n = (k: string) => st.filter((x) => x === k).length;
            return (
              <div key={s.id} className="rounded-lg bg-surface p-3 text-sm">
                <p className="font-medium">{s.short}</p>
                <p className="mt-1 text-xs">
                  <span className="text-status-green font-semibold">{n("ready")} ready</span> ·{" "}
                  <span className="text-status-amber font-semibold">{n("partial")} partial</span> ·{" "}
                  <span className="text-status-red font-semibold">{n("not_ready")} not ready</span>
                </p>
              </div>
            );
          })}
        </div>
      </div>

      <div className="mb-5 flex flex-wrap gap-3">
        <select
          value={district}
          onChange={(e) => setDistrict(e.target.value)}
          className="field max-w-56"
        >
          {districts.map((d) => (
            <option key={d}>{d}</option>
          ))}
        </select>
        <select
          value={programme}
          onChange={(e) => setProgramme(e.target.value)}
          className="field max-w-72"
        >
          {["All programmes", ...PROGRAMMES.map((p) => p.name)].map((p) => (
            <option key={p}>{p}</option>
          ))}
        </select>
      </div>

      <div className="mb-5 grid gap-4 lg:grid-cols-3">
        <section className="card-surface p-5" aria-label="PHL prevention tracker">
          <h2 className="font-semibold">PHL Prevention Tracker</h2>
          <p className="mt-3 font-display text-3xl font-semibold text-primary">
            BWP {phl.bwp.toLocaleString()}
          </p>
          <p className="text-sm">
            estimated losses prevented ({phl.kg.toLocaleString()} kg) across {phl.cycles} harvests
            matched with buyers before harvest.
          </p>
          <p className="mt-3 text-sm text-status-red">
            BWP {phl.atRiskBwp.toLocaleString()} still at risk on unmatched harvests.
          </p>
          <p className="mt-2 text-xs text-muted-foreground">
            Estimate: {Math.round(LOSS_RATE_UNMATCHED * 100)}% typical loss without a buyer ×
            estimated farm-gate prices.
          </p>
        </section>
        <section className="card-surface p-5" aria-label="Subsidy ROI tracker">
          <h2 className="font-semibold">Subsidy ROI Tracker</h2>
          <p className="mt-3 font-display text-3xl font-semibold text-primary">
            {sub.ready} of {sub.subsidised}
          </p>
          <p className="text-sm">
            {sub.ready} subsidised farmers moved from Gaps Identified to Buyer-Ready;{" "}
            {sub.progressing} more are in progress.
          </p>
          <Progress
            value={(sub.ready / (sub.subsidised || 1)) * 100}
            aria-label="Subsidised farmers now buyer-ready"
            className="mt-3"
          />
          <p className="mt-2 text-xs text-muted-foreground">
            Baseline assumes each programme farmer entered at “Gaps identified.”
          </p>
        </section>
        <section className="card-surface p-5" aria-label="Extension officer data quality">
          <h2 className="font-semibold">Extension Officer Data Quality</h2>
          <p className="mt-3 font-display text-3xl font-semibold text-primary">
            {ver.verified} verified
          </p>
          <p className="text-sm">
            {ver.verified} profiles verified by an extension officer · {ver.selfReported}{" "}
            self-reported.
          </p>
          <Progress
            value={(ver.verified / (rows.length || 1)) * 100}
            aria-label="Officer-verified profiles"
            className="mt-3"
          />
          <Link
            to="/officer"
            className="mt-3 inline-block text-sm font-semibold text-primary hover:underline"
          >
            Open extension officer view →
          </Link>
        </section>
      </div>

      <div className="mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <section className="col-span-full border-y py-5" aria-label="Land activation overview">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-semibold">Land Activation Overview</h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Land Paradox · {rows.length} farmers in view
              </p>
            </div>
            <label
              className="flex items-center gap-2 text-sm text-muted-foreground"
              htmlFor="land-threshold"
            >
              Low-use threshold (%)
              <Input
                id="land-threshold"
                type="number"
                min={0}
                max={100}
                step={1}
                value={threshold}
                onChange={(event) => {
                  const value = event.target.valueAsNumber;
                  if (Number.isFinite(value)) setThreshold(Math.min(100, Math.max(0, value)));
                }}
                className="w-20"
              />
            </label>
          </div>
          <dl className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ["Total land held", `${formatLand(land.totalHeld)} ha`],
              ["Actively cultivated", `${formatLand(land.totalActive)} ha`],
              ["Average land utilization", `${formatLand(land.averageUtilization)}%`],
              [`Farmers below ${threshold}%`, `${land.belowThreshold}`],
            ].map(([label, value]) => (
              <div key={label}>
                <dt className="text-xs text-muted-foreground">{label}</dt>
                <dd className="mt-1 font-display text-2xl font-semibold">{value}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-5 border-t pt-4">
            <h3 className="text-sm font-semibold">
              Asset Activation Rate{" "}
              <span className="ml-2 text-primary">{formatLand(land.activationRate)}%</span>
            </h3>
            <Progress
              value={land.activationRate}
              aria-label="Dormant land activated during pilot"
              className="mt-2"
            />
            <p className="mt-3 text-sm">
              {rows.length
                ? `Average active footprint moved from ${formatLand(land.baselineAverage)} ha to ${formatLand(land.currentAverage)} ha.`
                : "No farmers in this selection."}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {formatLand(land.activatedHa)} ha activated out of{" "}
              {formatLand(land.totalHeld - land.baselineAverage * rows.length)} ha dormant at
              baseline · average utilization is the mean of individual farmer rates.
            </p>
            <p className="mt-2 text-xs text-muted-foreground">
              Sample portfolio period · 1 September–1 October 2026 · estimated outcomes.
            </p>
          </div>
        </section>
        {[
          ["Farmers in view", `${rows.length}`, `${districts.length - 1} districts`],
          [
            "Buyer-ready or verified",
            `${rows.filter((f) => f.readiness === "buyer_ready" || f.readiness === "verified").length}`,
            "Against defined requirements",
          ],
          ["Forward supply", `${(volume / 1000).toFixed(1)} t`, "Next 3 months"],
          [
            "Open blocking actions",
            `${ACTIONS.filter((a) => a.blocking && a.status !== "Verified" && rows.some((f) => f.id === a.farmerId)).length}`,
            "Across the portfolio",
          ],
        ].map(([k, v, s]) => (
          <div key={k} className="card-surface p-4">
            <p className="text-xs uppercase tracking-wide text-muted-foreground">{k}</p>
            <p className="mt-1 font-display text-2xl font-semibold">{v}</p>
            <p className="text-xs text-muted-foreground">{s}</p>
          </div>
        ))}
      </div>

      <div className="mb-5 grid gap-4 lg:grid-cols-2">
        <section className="card-surface p-5">
          <h2 className="font-semibold">Readiness distribution</h2>
          <div className="mt-4 space-y-3">
            {counts.map(({ s, n }) => (
              <div key={s} className="flex items-center gap-3 text-sm">
                <span className="w-40 shrink-0 text-muted-foreground">{READINESS_SHORT[s]}</span>
                <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-surface-2">
                  <div
                    className="h-full rounded-full bg-leaf"
                    style={{ width: `${(n / total) * 100}%` }}
                  />
                </div>
                <span className="w-8 text-right font-semibold">{n}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="card-surface p-5">
          <h2 className="font-semibold">Most common gaps</h2>
          <p className="text-xs text-muted-foreground">Dimensions not met or only partially met.</p>
          <div className="mt-4 space-y-3">
            {gapRank.slice(0, 6).map(({ d, n }) => (
              <div key={d.id} className="flex items-center gap-3 text-sm">
                <span className="w-40 shrink-0 text-muted-foreground">{d.short}</span>
                <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-surface-2">
                  <div
                    className="h-full rounded-full bg-earth"
                    style={{ width: `${(n / total) * 100}%` }}
                  />
                </div>
                <span className="w-8 text-right font-semibold">{n}</span>
              </div>
            ))}
          </div>
          <p className="mt-4 rounded-lg bg-surface p-3 text-xs text-muted-foreground">
            Where one gap blocks many farmers — food safety records, for example — a single group
            training or shared service is worth more than individual visits.
          </p>
        </section>
      </div>

      <div className="card-surface overflow-x-auto">
        <table className="w-full min-w-200 text-sm">
          <thead className="bg-surface text-left text-xs uppercase tracking-wide text-muted-foreground">
            <tr>
              {[
                "Farmer",
                "District",
                "Crops",
                "Land held / active",
                "Land utilization",
                "Dimensions met",
                "Readiness",
                "Blocking actions",
                "",
              ].map((h) => (
                <th key={h} className="px-4 py-3 font-semibold">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((f) => {
              const blocking = ACTIONS.filter(
                (a) => a.farmerId === f.id && a.blocking && a.status !== "Verified",
              ).length;
              return (
                <tr key={f.id} className="border-t">
                  <td className="px-4 py-3 font-medium">{f.name}</td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {f.location}, {f.district}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{f.crops.join(", ")}</td>
                  <td className="whitespace-nowrap px-4 py-3">
                    {formatLand(f.totalLandHeldHa)} / {formatLand(f.activelyCultivatedHa)} ha
                  </td>
                  <td className="px-4 py-3 font-semibold">
                    {formatLand(landUtilization(f.totalLandHeldHa, f.activelyCultivatedHa))}%
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 w-20 overflow-hidden rounded-full bg-surface-2">
                        <div
                          className="h-full rounded-full bg-leaf"
                          style={{ width: `${(metCount(f) / 8) * 100}%` }}
                        />
                      </div>
                      {metCount(f)}/8
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <ReadinessBadge status={f.readiness} />
                  </td>
                  <td className="px-4 py-3">{blocking || "—"}</td>
                  <td className="px-4 py-3">
                    <Link
                      to="/institution/farmers/$farmerId"
                      params={{ farmerId: f.id }}
                      className="rounded-md border px-2.5 py-1 text-xs font-semibold hover:bg-muted"
                    >
                      Open
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="mt-4">
        <BaitsApiPlaceholder />
      </div>
    </AppShell>
  );
}
