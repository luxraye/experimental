import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { LabBadge } from "@/components/lg/Compliance";
import { BAITS_POLICY_NOTE, labStatusFor, labTestFor } from "@/data/compliance";
import { AppShell } from "@/components/lg/Shell";
import { DimBadge, ReadinessBadge, Advisory, SegmentBadge } from "@/components/lg/Badges";
import {
  SEGMENTS,
  segmentById,
  scoreDim,
  assessSegment,
  dimLabel,
  SEG_READY_LABEL,
  type SegmentId,
} from "@/data/segments";
import {
  ASSESSMENT_HISTORY,
  CURRENT_FARMER_ID,
  DIMENSIONS,
  EVIDENCE,
  farmerById,
  type DimStatus,
} from "@/data/mock";

export const Route = createFileRoute("/farmer/assessment")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title: "Readiness assessment — LocalGrow" },
      {
        name: "description",
        content:
          "NARDI lab testing and an eight-dimension buyer-specific readiness assessment with evidence and history.",
      },
      { property: "og:title", content: "Readiness assessment — LocalGrow" },
      {
        property: "og:description",
        content:
          "Proposed BAITS lab clearance alongside eight advisory operational readiness dimensions.",
      },
    ],
  }),
  component: Assessment,
});

const OPTIONS: { value: DimStatus; label: string }[] = [
  { value: "met", label: "Yes, with evidence" },
  { value: "partial", label: "Partly / no records" },
  { value: "not_met", label: "Not yet" },
];

function Assessment() {
  const f = farmerById(CURRENT_FARMER_ID);
  const [answers, setAnswers] = useState<Record<string, DimStatus>>(
    Object.fromEntries(DIMENSIONS.map((d) => [d.id, f.dims[d.id]?.status ?? "unassessed"])),
  );
  const [open, setOpen] = useState<string | null>(DIMENSIONS[0]?.id ?? null);
  const [labCrop, setLabCrop] = useState(f.crops[0] ?? "");
  const lab = labTestFor(f.id, labCrop);

  const [segId, setSegId] = useState<SegmentId>("catering");
  const seg = segmentById(segId);
  const scored = (id: string) => scoreDim(answers[id] ?? "unassessed", seg, id);
  const met = DIMENSIONS.filter((d) => scored(d.id) === "met").length;
  const summary = SEGMENTS.map((sg) => assessSegment(answers, sg));
  const history = ASSESSMENT_HISTORY.filter((h) => h.farmerId === f.id);

  return (
    <AppShell
      role="farmer"
      title="Readiness assessment"
      subtitle="NARDI lab clearance and eight advisory operational dimensions, assessed against your target buyer segment."
      actions={<ReadinessBadge status={f.readiness} />}
    >
      <section className="mb-5 border-y py-5" aria-label="NARDI lab testing">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-semibold">NARDI Lab Testing</h2>
          <LabBadge status={labStatusFor(f.id, labCrop)} />
        </div>
        <label className="mt-3 flex flex-wrap items-center gap-3 text-sm">
          Crop batch
          <select
            aria-label="Lab crop batch"
            className="field max-w-64"
            value={labCrop}
            onChange={(e) => setLabCrop(e.target.value)}
          >
            {f.crops.map((crop) => (
              <option key={crop}>{crop}</option>
            ))}
          </select>
        </label>
        <p className="mt-3 text-sm">
          {lab?.note ??
            "No lab result recorded. Testing defaults to Pending; formal matching remains blocked."}
        </p>
        {lab && (
          <p className="mt-1 text-xs text-muted-foreground">
            {lab.id} · Batch {lab.batch} · {lab.date} · sample lab record
          </p>
        )}
        <p className="mt-3 text-xs font-semibold text-muted-foreground">
          Officers record external results; self-assessment cannot clear this gate.
        </p>
        <p className="mt-3 rounded-md bg-status-amber-soft p-3 text-sm text-foreground">
          {BAITS_POLICY_NOTE}
        </p>
      </section>
      <div className="mb-4 card-surface p-4">
        <p className="font-semibold">Which buyer segment are you targeting?</p>
        <p className="text-xs text-muted-foreground">
          Each dimension is scored against that segment's standard — not one universal bar.
        </p>
        <div className="mt-3 grid gap-2 sm:grid-cols-4">
          {SEGMENTS.map((sg) => (
            <Button
              variant="outline"
              key={sg.id}
              onClick={() => setSegId(sg.id)}
              className={`h-auto flex-col items-start whitespace-normal rounded-lg border p-3 text-left text-sm ${segId === sg.id ? "border-primary bg-accent font-semibold text-accent-foreground" : "hover:bg-muted"}`}
            >
              {sg.short}
              <span className="block text-xs font-normal text-muted-foreground">
                {sg.willingnessTier}
              </span>
            </Button>
          ))}
        </div>
      </div>

      <div className="mb-4 card-surface flex flex-wrap items-center gap-4 p-4">
        <div>
          <p className="text-xs uppercase tracking-wide text-muted-foreground">
            Met for {seg.short}
          </p>
          <p className="font-display text-2xl font-semibold">{met} / 8</p>
        </div>
        <div className="h-2 min-w-40 flex-1 overflow-hidden rounded-full bg-surface-2">
          <div
            className="h-full rounded-full bg-primary transition-all"
            style={{ width: `${(met / 8) * 100}%` }}
          />
        </div>
        <Link
          to="/farmer/plan"
          className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
        >
          See my improvement plan
        </Link>
      </div>

      <div className="space-y-3">
        {DIMENSIONS.map((d, i) => {
          const isOpen = open === d.id;
          const evidence = EVIDENCE.filter((e) => e.farmerId === f.id && e.dimensionId === d.id);
          return (
            <div key={d.id} className="card-surface overflow-hidden">
              <Button
                variant="ghost"
                onClick={() => setOpen(isOpen ? null : d.id)}
                className="h-auto flex w-full items-center gap-3 whitespace-normal px-4 py-3 text-left hover:bg-muted"
              >
                <span className="grid size-7 shrink-0 place-items-center rounded-full bg-surface-2 text-xs font-semibold">
                  {i + 1}
                </span>
                <span className="font-medium">{d.name}</span>
                <span className="ml-auto">
                  <DimBadge status={scored(d.id)} />
                </span>
              </Button>

              {isOpen && (
                <div className="border-t px-4 py-4">
                  <p className="text-sm text-muted-foreground">{d.description}</p>
                  <p className="mt-2 rounded-lg border-l-4 border-primary bg-surface px-3 py-2 text-sm">
                    <span className="font-semibold">{seg.short} standard:</span>{" "}
                    {seg.standard[d.id]}
                  </p>
                  <p className="mt-2 text-xs text-muted-foreground">Your answer:</p>

                  <div className="mt-3 flex flex-wrap gap-2">
                    {OPTIONS.map((o) => (
                      <Button
                        variant="outline"
                        key={o.value}
                        onClick={() => setAnswers((a) => ({ ...a, [d.id]: o.value }))}
                        className={`rounded-lg border px-3 py-1.5 text-sm ${
                          answers[d.id] === o.value
                            ? "border-primary bg-accent font-semibold text-accent-foreground"
                            : "hover:bg-muted"
                        }`}
                      >
                        {o.label}
                      </Button>
                    ))}
                  </div>

                  <div className="mt-4 grid gap-3 md:grid-cols-2">
                    <div className="rounded-lg bg-surface p-3">
                      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                        Gap
                      </p>
                      <p className="mt-1 text-sm">
                        {scored(d.id) === "met"
                          ? "No gap recorded for this dimension."
                          : f.dims[d.id]?.evidence || "Not yet assessed."}
                      </p>
                    </div>
                    <div className="rounded-lg bg-surface p-3">
                      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                        Evidence on file
                      </p>
                      {evidence.length ? (
                        <ul className="mt-1 space-y-1 text-sm">
                          {evidence.map((e) => (
                            <li key={e.id}>
                              <span className="font-medium">{e.type}:</span> {e.file}
                              <span className="block text-xs text-muted-foreground">
                                {e.note} · {e.date}
                              </span>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="mt-1 text-sm text-muted-foreground">
                          None yet. Accepted evidence: {d.evidenceExamples}.
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-6 card-surface p-5">
        <h2 className="font-semibold">Segment readiness summary</h2>
        <p className="text-xs text-muted-foreground">
          The same answers, scored against all four segments.
        </p>
        <ul className="mt-3 space-y-2">
          {summary.map((r) => (
            <li key={r.segment.id} className="rounded-lg bg-surface p-3 text-sm">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold">
                  {r.status === "ready" ? "✅" : r.status === "partial" ? "🟡" : "❌"}{" "}
                  {r.status === "ready"
                    ? "Buyer-Ready for"
                    : r.status === "partial"
                      ? "Partially Ready for"
                      : "Not Ready for"}{" "}
                  {r.segment.short}
                </span>
                <span className="ml-auto">
                  <SegmentBadge status={r.status} />
                </span>
              </div>
              {r.gaps.length > 0 && (
                <p className="mt-1 text-xs text-muted-foreground">
                  {r.status === "not_ready"
                    ? "Blocking: " + r.blocking.map(dimLabel).join(", ") + " · "
                    : ""}
                  Gaps: {r.gaps.map(dimLabel).join(", ")}
                </p>
              )}
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-6 card-surface p-5">
        <h2 className="font-semibold">Assessment history</h2>
        <ul className="mt-3 space-y-3">
          {history.map((h) => (
            <li
              key={h.date}
              className="flex flex-wrap items-center gap-3 rounded-lg bg-surface p-3 text-sm"
            >
              <span className="w-24 font-medium">{h.date}</span>
              <ReadinessBadge status={h.outcome} />
              <span className="text-muted-foreground">
                {h.metCount}/8 met · {h.note}
              </span>
              <span className="ml-auto text-xs text-muted-foreground">{h.assessor}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-4">
        <Advisory>
          Answers are self-reported until reviewed; certification remains with the external body.
        </Advisory>
      </div>
    </AppShell>
  );
}
