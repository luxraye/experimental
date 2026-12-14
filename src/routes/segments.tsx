import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/lg/Shell";
import { SegmentBadge } from "@/components/lg/Badges";
import { SEGMENTS, farmerSegments } from "@/data/segments";
import { FARMERS } from "@/data/mock";

export const Route = createFileRoute("/segments")({
  head: () => ({
    meta: [
      { title: "Buyer segments — LocalGrow" },
      {
        name: "description",
        content:
          "Four Botswana buyer segments, their standards, payment terms and how many farmers are ready for each.",
      },
      { property: "og:title", content: "Buyer segments — LocalGrow" },
      {
        property: "og:description",
        content:
          "Supermarkets, tourism, hospitality and catering: standards and farmer readiness per segment.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SegmentsPage,
});

function SegmentsPage() {
  const results = FARMERS.map(farmerSegments);
  const sorted = [...SEGMENTS].sort((a, b) => a.priority - b.priority);
  return (
    <AppShell
      role="buyer"
      title="Buyer segments"
      subtitle="Each segment has its own standard. A farmer can be ready for catering and not yet for supermarkets."
      wide
    >
      <div className="grid gap-4 md:grid-cols-2">
        {sorted.map((s) => {
          const counts = { ready: 0, partial: 0, not_ready: 0 };
          results.forEach((r) => counts[r.find((x) => x.segment.id === s.id)!.status]++);
          return (
            <div key={s.id} className="card-surface p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Segment {s.letter} · {s.phase}
                  </p>
                  <h2 className="mt-1 text-lg font-semibold">{s.name}</h2>
                </div>
                <span className="rounded-full bg-earth-soft px-2.5 py-0.5 text-xs font-semibold text-earth">
                  {s.entryBarrier} barrier
                </span>
              </div>
              <dl className="mt-4 space-y-1.5 text-sm">
                {[
                  ["Grade", s.grade],
                  ["Food safety", s.foodSafety],
                  ["Cold chain", s.coldChain],
                  ["Packaging", s.packaging],
                  ["Look & quality", s.visual],
                  ["Payment terms", `${s.paymentTerms} · ${s.paymentRoute}`],
                  ["Willingness", s.willingnessTier],
                ].map(([k, v]) => (
                  <div key={k} className="grid grid-cols-[7.5rem_1fr] gap-2">
                    <dt className="text-muted-foreground">{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-4 flex flex-wrap gap-2 border-t pt-3 text-xs">
                <SegmentBadge status="ready" /> <span className="self-center">{counts.ready}</span>
                <SegmentBadge status="partial" />{" "}
                <span className="self-center">{counts.partial}</span>
                <SegmentBadge status="not_ready" />{" "}
                <span className="self-center">{counts.not_ready}</span>
              </div>
            </div>
          );
        })}
      </div>
    </AppShell>
  );
}
