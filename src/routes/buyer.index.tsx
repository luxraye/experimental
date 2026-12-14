import { addRequirement, useDemoVersion } from "@/lib/demo-store";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Plus } from "lucide-react";
import { AppShell } from "@/components/lg/Shell";
import { MatchBadge } from "@/components/lg/Badges";
import { BUYERS, REQUIREMENTS, buyerById, type Requirement } from "@/data/mock";
import { MATCHES, SEGMENTS, segmentById, type SegmentId } from "@/data/segments";

export const Route = createFileRoute("/buyer/")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title: "Buyer requirements — LocalGrow" },
      {
        name: "description",
        content:
          "Post what you need with clear specifications — crop, grade, volume, packaging, delivery point and conditions — and see which farmers fit.",
      },
      { property: "og:title", content: "Buyer requirements — LocalGrow" },
      {
        property: "og:description",
        content:
          "Requirement registry for lodges, hotels, supermarkets and aggregators buying Botswana horticulture.",
      },
    ],
  }),
  component: BuyerRequirements,
});

const BLANK = {
  segment: "tourism" as SegmentId,
  buyerId: "b1",
  crop: "Tomatoes",
  spec: "Grade 1, firm, uniform red, no blemishes, 60–80mm",
  volume: "100 kg weekly",
  window: "Delivered Tuesdays, from 20 Oct 2026",
  packaging: "Clean 10kg lugs, single layer",
  deliveryPoint: "Maun airport freight depot",
  conditions: "Spray records available on request",
};

function BuyerRequirements() {
  const [draft, setDraft] = useState(BLANK);
  const [open, setOpen] = useState(false);

  useDemoVersion();
  const all = REQUIREMENTS;

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const requirement: Requirement = {
      id: `rx-${Date.now().toString(36)}`,
      createdAt: new Date().toISOString().slice(0, 10),
      ...draft,
    };
    addRequirement(requirement);
    setOpen(false);
  }

  const field = (
    label: string,
    key: Exclude<keyof typeof BLANK, "segment">,
    placeholder: string,
    textarea = false,
  ) => (
    <label className="block text-sm">
      <span className="mb-1 block font-medium">{label}</span>
      {textarea ? (
        <textarea
          rows={2}
          className="field w-full"
          value={draft[key]}
          placeholder={placeholder}
          onChange={(e) => setDraft({ ...draft, [key]: e.target.value })}
        />
      ) : (
        <input
          className="field w-full"
          value={draft[key]}
          placeholder={placeholder}
          onChange={(e) => setDraft({ ...draft, [key]: e.target.value })}
        />
      )}
    </label>
  );

  return (
    <AppShell
      role="buyer"
      wide
      title="Buyer requirements"
      subtitle="A requirement is a written specification. The clearer it is, the more accurately farmers can be assessed against it."
      visual={{
        src: "/images/lettuce-crate.webp",
        alt: "Fresh leafy produce being placed into a crate",
        caption: "Fresh leafy produce being placed into a crate.",
      }}
      actions={
        <button
          onClick={() => setOpen((o) => !o)}
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
        >
          <Plus className="size-4" /> {open ? "Close form" : "New requirement"}
        </button>
      }
    >
      {open && (
        <form onSubmit={submit} className="card-surface mb-6 grid gap-4 p-5 md:grid-cols-2">
          <label className="block text-sm">
            <span className="mb-1 block font-medium">Buyer</span>
            <select
              className="field w-full"
              value={draft.buyerId}
              onChange={(e) => setDraft({ ...draft, buyerId: e.target.value })}
            >
              {BUYERS.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name} — {b.location}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm">
            <span className="mb-1 block font-medium">Buyer segment</span>
            <select
              className="field w-full"
              value={draft.segment}
              onChange={(e) => setDraft({ ...draft, segment: e.target.value as SegmentId })}
            >
              {SEGMENTS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </label>
          <div className="rounded-lg bg-surface p-3 text-xs text-muted-foreground md:col-span-2">
            <p className="font-semibold text-foreground">
              Standard applied automatically: {segmentById(draft.segment).name}
            </p>
            {segmentById(draft.segment).grade} · {segmentById(draft.segment).foodSafety} · Cold
            chain: {segmentById(draft.segment).coldChain} · {segmentById(draft.segment).packaging} ·
            Terms: {segmentById(draft.segment).paymentTerms}
          </div>
          {field("Crop", "crop", "Tomatoes")}
          {field("Quality specification", "spec", "Grade 1, 60–80mm…", true)}
          {field("Volume", "volume", "100 kg weekly")}
          {field("Delivery window", "window", "Tuesdays from 20 Oct 2026")}
          {field("Packaging", "packaging", "Clean 10kg lugs")}
          {field("Delivery point", "deliveryPoint", "Maun freight depot")}
          {field("Conditions", "conditions", "Spray records on request", true)}
          <div className="md:col-span-2">
            <button className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90">
              Publish requirement
            </button>
          </div>
        </form>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        {all.map((r) => {
          const b = buyerById(r.buyerId);
          const seg = segmentById(r.segment);
          const ms = MATCHES.filter((m) => m.requirementId === r.id);
          const fits = ms.filter((m) => m.status === "Verified Match").length;
          const partial = ms.filter((m) => m.status === "Pending Match").length;
          const blocked = ms.filter((m) => m.status === "Blocked Match").length;
          return (
            <article key={r.id} className="card-surface p-5">
              <div className="flex flex-wrap items-start gap-3">
                <div>
                  <h2 className="font-display text-lg font-semibold">{r.crop}</h2>
                  <p className="text-xs text-muted-foreground">
                    {b?.name ?? "New buyer"} · {b?.type} · {b?.location} · posted {r.createdAt}
                  </p>
                </div>
                <span className="ml-auto rounded-full bg-leaf-soft px-2.5 py-1 text-xs font-semibold text-primary">
                  {r.volume}
                </span>
              </div>

              <p className="mt-3 inline-flex rounded-md bg-surface-2 px-2 py-1 text-xs font-semibold">
                {seg.name} segment · {seg.phase}
              </p>
              <dl className="mt-4 grid gap-x-4 gap-y-3 text-sm sm:grid-cols-2">
                {[
                  ["Specification", r.spec],
                  ["Delivery window", r.window],
                  ["Packaging", r.packaging],
                  ["Delivery point", r.deliveryPoint],
                  ["Conditions", r.conditions],
                  [
                    "Segment standard",
                    `${seg.grade}; ${seg.foodSafety}; cold chain ${seg.coldChain}`,
                  ],
                  [
                    "Payment terms",
                    `${seg.paymentTerms} — settled by buyer or partner, not LocalGrow`,
                  ],
                ].map(([k, v]) => (
                  <div key={k}>
                    <dt className="text-xs uppercase tracking-wide text-muted-foreground">{k}</dt>
                    <dd className="mt-0.5">{v}</dd>
                  </div>
                ))}
              </dl>

              <div className="mt-4 flex flex-wrap items-center gap-2 border-t pt-4 text-sm">
                {ms.length ? (
                  <>
                    <MatchBadge
                      status={fits ? "Verified Match" : partial ? "Pending Match" : "Blocked Match"}
                    />
                    <span className="text-muted-foreground">
                      {fits} verified · {partial} pending · {blocked} blocked for the {seg.short}{" "}
                      standard under the proposed BAITS workflow
                    </span>
                  </>
                ) : (
                  <span className="text-muted-foreground">Not yet assessed against farmers.</span>
                )}
                <Link
                  to="/buyer/matching"
                  className="ml-auto rounded-md border px-3 py-1.5 text-xs font-semibold hover:bg-muted"
                >
                  View matching
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </AppShell>
  );
}
