import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/lg/Shell";
import { Advisory, ReadinessBadge, SupplyBadge } from "@/components/lg/Badges";
import { PhlRiskBadge } from "@/components/lg/PhlRisk";
import { farmerById } from "@/data/mock";
import { dropOffFor } from "@/data/payments";
import { imminentHarvests, phlRisk } from "@/data/phl";

export const Route = createFileRoute("/marketplace")({
  head: () => ({
    meta: [
      { title: "Harvest Window (Immediate Market) — LocalGrow" },
      {
        name: "description",
        content:
          "Farmers 1–2 weeks from harvest, with readiness and expected volume, for marketplaces and aggregators.",
      },
      { property: "og:title", content: "Harvest Window (Immediate Market) — LocalGrow" },
      {
        property: "og:description",
        content:
          "See who is about to harvest so marketplaces can line up collection and payment with farmers directly.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Marketplace,
});

function Marketplace() {
  const rows = imminentHarvests(14);
  const kg = rows.reduce((s, r) => s + r.p.volumeKg, 0);
  return (
    <AppShell
      role="marketplace"
      wide
      title="Harvest Window (Immediate Market)"
      subtitle={`Farmers starting harvest in the next 14 days (from 24 Oct 2026) · ${rows.length} harvests · ${kg.toLocaleString()} kg expected`}
      visual={{
        src: "/images/harvest-hands.webp",
        alt: "Workers carrying harvested produce through a crop field",
        caption: "Harvested produce moves from field to collection.",
      }}
    >
      <div className="card-surface overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-surface text-left text-xs uppercase tracking-wide text-muted-foreground">
            <tr>
              {[
                "Starts in",
                "Farmer",
                "Crop",
                "Expected volume",
                "Harvest window",
                "Readiness",
                "PHL risk",
                "Supply",
                "Drop-off",
              ].map((h) => (
                <th key={h} className="px-4 py-3">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(({ p, days }) => {
              const f = farmerById(p.farmerId);
              return (
                <tr key={p.id} className="border-t">
                  <td className="px-4 py-3 font-semibold">
                    {days === 0 ? "Today" : `${days} days`}
                  </td>
                  <td className="px-4 py-3">
                    {f.name}
                    <p className="text-xs text-muted-foreground">
                      {f.location}, {f.district} · {f.phone}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    {p.crop}
                    <p className="text-xs text-muted-foreground">{p.variety}</p>
                  </td>
                  <td className="px-4 py-3">{p.volumeKg.toLocaleString()} kg</td>
                  <td className="px-4 py-3">{p.harvestWindow}</td>
                  <td className="px-4 py-3">
                    <ReadinessBadge status={f.readiness} />
                  </td>
                  <td className="px-4 py-3">
                    <PhlRiskBadge risk={phlRisk(f)} />
                  </td>
                  <td className="px-4 py-3">
                    <SupplyBadge status={p.supply} />
                  </td>
                  <td className="px-4 py-3 text-xs">{dropOffFor(f).name}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="mt-4">
        <Advisory>Contact the farmer to arrange collection, logistics and payment.</Advisory>
      </div>
    </AppShell>
  );
}
