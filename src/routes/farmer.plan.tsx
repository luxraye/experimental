import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { AppShell } from "@/components/lg/Shell";
import { ActionBadge, Advisory } from "@/components/lg/Badges";
import { setActionStatus } from "@/lib/demo-store";
import {
  ACTIONS,
  CURRENT_FARMER_ID,
  EVIDENCE,
  dimById,
  farmerById,
  type ActionStatus,
} from "@/data/mock";

export const Route = createFileRoute("/farmer/plan")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title: "Improvement plan — LocalGrow" },
      {
        name: "description",
        content:
          "Each readiness gap turned into a concrete action, the evidence required, a target date and its current status.",
      },
      { property: "og:title", content: "Improvement plan — LocalGrow" },
      {
        property: "og:description",
        content: "Gap, action, evidence required and status for every open readiness item.",
      },
    ],
  }),
  component: Plan,
});

const NEXT: Record<ActionStatus, ActionStatus> = {
  Open: "In Progress",
  "In Progress": "Evidenced",
  Evidenced: "Evidenced",
  Verified: "Verified",
};

function Plan() {
  const f = farmerById(CURRENT_FARMER_ID);
  const [statuses, setStatuses] = useState<Record<string, ActionStatus>>(
    Object.fromEntries(ACTIONS.filter((a) => a.farmerId === f.id).map((a) => [a.id, a.status])),
  );
  const list = ACTIONS.filter((a) => a.farmerId === f.id);
  const done = list.filter((a) => ["Evidenced", "Verified"].includes(statuses[a.id]!)).length;

  return (
    <AppShell
      role="farmer"
      title="Improvement plan"
      subtitle="Every gap becomes one action with one piece of evidence. Blocking items must close before a buyer introduction."
    >
      <div className="mb-4 grid gap-3 sm:grid-cols-3">
        {[
          ["Actions in plan", `${list.length}`],
          ["Evidence submitted or verified", `${done}`],
          [
            "Blocking and still open",
            `${list.filter((a) => a.blocking && statuses[a.id] === "Open").length}`,
          ],
        ].map(([k, v]) => (
          <div key={k} className="card-surface p-4">
            <p className="text-xs uppercase tracking-wide text-muted-foreground">{k}</p>
            <p className="mt-1 font-display text-2xl font-semibold">{v}</p>
          </div>
        ))}
      </div>

      <div className="space-y-3">
        {list.map((a) => {
          const status = statuses[a.id]!;
          const evidence = EVIDENCE.filter(
            (e) => e.farmerId === f.id && e.dimensionId === a.dimensionId,
          );
          return (
            <div key={a.id} className="card-surface p-5">
              <div className="flex flex-wrap items-start gap-3">
                <div className="min-w-60 flex-1">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    {dimById(a.dimensionId).name}
                    {a.blocking && (
                      <span className="ml-2 rounded bg-status-red-soft px-1.5 py-0.5 text-status-red">
                        Blocking
                      </span>
                    )}
                  </p>
                  <p className="mt-1 font-medium">{a.action}</p>
                </div>
                <ActionBadge status={status} />
              </div>

              <div className="mt-4 grid gap-3 md:grid-cols-3">
                <div className="rounded-lg bg-status-red-soft/60 p-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Gap
                  </p>
                  <p className="mt-1 text-sm">{a.gap}</p>
                </div>
                <div className="rounded-lg bg-surface p-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Evidence required
                  </p>
                  <p className="mt-1 text-sm">{a.evidenceRequired}</p>
                </div>
                <div className="rounded-lg bg-surface p-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Evidence on file
                  </p>
                  <p className="mt-1 text-sm">
                    {a.evidence ?? evidence[0]?.file ?? "Nothing uploaded yet"}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-3 text-sm">
                <span className="text-muted-foreground">Target date {a.targetDate}</span>
                {status !== "Verified" && status !== "Evidenced" && (
                  <button
                    onClick={() => {
                      setStatuses((s) => ({ ...s, [a.id]: NEXT[status] }));
                      setActionStatus(a.id, NEXT[status]);
                    }}
                    className="rounded-lg bg-primary px-3 py-1.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
                  >
                    {status === "Open" ? "Start this action" : "Submit evidence"}
                  </button>
                )}
                {status === "Evidenced" && (
                  <span className="text-xs text-muted-foreground">
                    Waiting for extension officer review.
                  </span>
                )}
                {status === "Verified" && (
                  <span className="text-xs text-muted-foreground">
                    Reviewed by K. Moatshe, BHC extension officer.
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-4">
        <Advisory>
          Officer review confirms evidence was seen; it does not replace regulatory checks.
        </Advisory>
      </div>
    </AppShell>
  );
}
