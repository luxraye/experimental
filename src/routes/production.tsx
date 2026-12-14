import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { AppShell } from "@/components/lg/Shell";
import { ReadinessBadge, SupplyBadge, Advisory } from "@/components/lg/Badges";
import { PRODUCTION, farmerById } from "@/data/mock";
import { dropOffFor, pathwayById } from "@/data/payments";
import { StatsContext } from "@/components/lg/StatsContext";
import { SwitchboardPortfolioPanel } from "@/components/lg/SwitchboardPortfolioPanel";

export const Route = createFileRoute("/production")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title: "Production board — LocalGrow" },
      {
        name: "description",
        content:
          "Forward supply visibility: what is planted, when it harvests, how much, and whether it is still available.",
      },
      { property: "og:title", content: "Production board — LocalGrow" },
      {
        property: "og:description",
        content: "Planned harvests across Botswana districts with volumes and supply status.",
      },
    ],
  }),
  component: Board,
});

const CROPS = ["All crops", "Tomatoes", "Leafy greens", "Butternut", "Potatoes", "Onions"];
const MONTHS = ["Sep 2026", "Oct 2026", "Nov 2026", "Dec 2026"];

function monthOf(window: string) {
  const found = MONTHS.filter((m) => window.includes(m.split(" ")[0]!));
  return found.length ? found : [MONTHS[1]!];
}

function Board() {
  const [crop, setCrop] = useState("All crops");
  const [status, setStatus] = useState("All statuses");

  const rows = PRODUCTION.filter(
    (p) =>
      (crop === "All crops" || p.crop === crop) &&
      (status === "All statuses" || p.supply === status),
  );
  const total = rows.reduce((s, p) => s + p.volumeKg, 0);

  return (
    <AppShell
      role="institution"
      wide
      title="Production board"
      subtitle="Forward supply across the programme — planted area today becomes deliverable volume in six to twelve weeks."
      visual={{
        src: "/images/field-rows.webp",
        alt: "Aerial view of parallel cultivated crop rows",
        caption: "Cultivated rows across a growing field.",
      }}
    >
      <SwitchboardPortfolioPanel variant="production" />
      <StatsContext compact />
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <select value={crop} onChange={(e) => setCrop(e.target.value)} className="field max-w-52">
          {CROPS.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="field max-w-52"
        >
          {["All statuses", "Available", "Committed", "Matched"].map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <span className="ml-auto text-sm text-muted-foreground">
          {rows.length} cycles · {(total / 1000).toFixed(1)} t forecast
        </span>
      </div>

      <div className="mb-4 grid gap-3 md:grid-cols-4">
        {MONTHS.map((m) => {
          const kg = rows
            .filter((p) => monthOf(p.harvestWindow).includes(m))
            .reduce((s, p) => s + p.volumeKg, 0);
          return (
            <div key={m} className="card-surface p-4">
              <p className="text-xs uppercase tracking-wide text-muted-foreground">{m}</p>
              <p className="mt-1 font-display text-xl font-semibold">{(kg / 1000).toFixed(1)} t</p>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface-2">
                <div
                  className="h-full rounded-full bg-leaf"
                  style={{ width: `${Math.min(100, (kg / 15000) * 100)}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="card-surface overflow-x-auto">
        <table className="w-full min-w-200 text-sm">
          <thead className="bg-surface text-left text-xs uppercase tracking-wide text-muted-foreground">
            <tr>
              {[
                "Farmer",
                "District",
                "Crop / variety",
                "Planted",
                "Harvest window",
                "Volume",
                "Readiness",
                "Supply",
                "Drop-off & payment",
              ].map((h) => (
                <th key={h} className="px-4 py-3 font-semibold">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((p) => {
              const f = farmerById(p.farmerId);
              return (
                <tr key={p.id} className="border-t">
                  <td className="px-4 py-3 font-medium">{f.name}</td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {f.location}, {f.district}
                  </td>
                  <td className="px-4 py-3">
                    {p.crop}
                    <span className="block text-xs text-muted-foreground">{p.variety}</span>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{p.plantingDate}</td>
                  <td className="px-4 py-3">{p.harvestWindow}</td>
                  <td className="px-4 py-3 whitespace-nowrap">{p.volumeKg.toLocaleString()} kg</td>
                  <td className="px-4 py-3">
                    <ReadinessBadge status={f.readiness} />
                  </td>
                  <td className="px-4 py-3">
                    <SupplyBadge status={p.supply} />
                  </td>
                  <td className="px-4 py-3 text-xs">
                    <span className="font-medium">{dropOffFor(f).name}</span>
                    <span className="block text-muted-foreground">
                      {pathwayById(dropOffFor(f).pathway).short}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="mt-4">
        <Advisory>
          Forecast volumes are based on planted area; they are not confirmed deliveries.
        </Advisory>
      </div>
    </AppShell>
  );
}
