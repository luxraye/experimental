import { Link } from "@tanstack/react-router";
import { FARMERS, PRODUCTION } from "@/data/mock";
import { getPublishedStatistics, useDemoVersion } from "@/lib/demo-store";

const norm = (v: string) =>
  v
    .toLowerCase()
    .replace(/\s+district$/, "")
    .replace(/-/g, " ")
    .trim();

/** Partner statistics that came through the pipeline, set against LocalGrow's own records. */
export function StatsContext({ compact = false }: { compact?: boolean }) {
  useDemoVersion();
  const stats = getPublishedStatistics();

  if (!stats.length) {
    return (
      <section className="card-surface mb-5 p-5">
        <h2 className="font-semibold">Statistics Botswana context</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          No partner statistics have been published yet. Run a file through the data switchboard and
          approved observations will appear here, next to LocalGrow's own farmers and forecasts.
        </p>
        <Link to="/switchboard" className="mt-3 inline-block text-sm font-semibold underline">
          Open the data switchboard
        </Link>
      </section>
    );
  }

  // Latest period per geography + indicator + unit.
  const latest = new Map<string, (typeof stats)[number]>();
  for (const s of stats) {
    const key = `${norm(s.geography)}|${s.indicator.toLowerCase()}|${s.unit}`;
    const prev = latest.get(key);
    if (!prev || s.period > prev.period) latest.set(key, s);
  }
  const geos = [...new Set([...latest.values()].map((s) => s.geography))];
  const sources = [...new Set(stats.map((s) => s.source))];
  const asOf = stats
    .map((s) => s.asOf ?? "")
    .sort()
    .pop();

  const rows = geos.map((geo) => {
    const g = norm(geo);
    const farmers = FARMERS.filter((f) => norm(f.district) === g);
    const kg = PRODUCTION.filter((p) => farmers.some((f) => f.id === p.farmerId)).reduce(
      (n, p) => n + p.volumeKg,
      0,
    );
    const obs = [...latest.values()].filter((s) => norm(s.geography) === g);
    const holdings = obs.find((o) => /holding|farm/i.test(o.indicator) && o.unit === "count");
    const production = obs.find((o) => /production/i.test(o.indicator) && o.unit === "tonnes");
    return { geo, farmers: farmers.length, kg, obs, holdings, production };
  });

  return (
    <section className="card-surface mb-5 p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-semibold">Statistics Botswana context</h2>
        <p className="text-xs text-muted-foreground">
          {sources.join(", ")}
          {asOf ? ` · imported ${asOf}` : ""} · {stats.length} observations
        </p>
      </div>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-180 text-left text-sm">
          <thead className="text-xs text-muted-foreground">
            <tr>
              <th className="px-2 py-2">Area</th>
              <th className="px-2 py-2">Latest reported</th>
              <th className="px-2 py-2">LocalGrow farmers</th>
              {!compact && <th className="px-2 py-2">Share of reported holdings</th>}
              {!compact && <th className="px-2 py-2">Forecast vs reported output</th>}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.geo} className="border-t align-top">
                <td className="px-2 py-2 font-medium">{r.geo}</td>
                <td className="px-2 py-2">
                  {r.obs.map((o) => (
                    <p key={`${o.indicator}${o.unit}`} className="text-xs">
                      {o.indicator}: <strong>{o.value.toLocaleString()}</strong> {o.unit}{" "}
                      <span className="text-muted-foreground">({o.period})</span>
                    </p>
                  ))}
                </td>
                <td className="px-2 py-2">{r.farmers}</td>
                {!compact && (
                  <td className="px-2 py-2 text-xs">
                    {r.holdings
                      ? `${((r.farmers / r.holdings.value) * 100).toFixed(2)}% of ${r.holdings.value.toLocaleString()}`
                      : "—"}
                  </td>
                )}
                {!compact && (
                  <td className="px-2 py-2 text-xs">
                    {r.production && r.kg
                      ? `${(r.kg / 1000).toLocaleString(undefined, { maximumFractionDigits: 1 })} t forecast = ${((r.kg / 1000 / r.production.value) * 100).toFixed(2)}% of ${r.production.value.toLocaleString()} t`
                      : "—"}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">
        Illustrative comparison: LocalGrow records cover a pilot cohort, and forecast volumes are
        per cycle while partner output is annual. Source figures are shown as published after
        cleaning; see the switchboard for the cleaning log.
      </p>
    </section>
  );
}
