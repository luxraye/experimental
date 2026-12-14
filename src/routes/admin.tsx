import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/lg/Shell";
import { Advisory } from "@/components/lg/Badges";
import {
  USERS,
  AUDIT,
  PROGRAMMES,
  FARMERS,
  BUYERS,
  REQUIREMENTS,
  ACTIONS,
  EVIDENCE,
  PRODUCTION,
  DIMENSIONS,
} from "@/data/mock";
import { MATCHES, SEGMENTS } from "@/data/segments";
import { useState } from "react";
import { saveSegmentEdit } from "@/lib/demo-store";
import { toast } from "sonner";
import { LAND_UTILIZATION_RECORDS } from "@/data/land";

const EDIT_FIELDS = [
  ["grade", "Grade"],
  ["foodSafety", "Food safety"],
  ["coldChain", "Cold chain"],
  ["packaging", "Packaging"],
  ["paymentTerms", "Payment terms"],
  ["entryBarrier", "Entry barrier"],
] as const;

function SegmentEditor() {
  const [segs, setSegs] = useState(() => SEGMENTS.map((s) => ({ ...s })));
  const [open, setOpen] = useState(segs[0]!.id);
  const s = segs.find((x) => x.id === open)!;
  const update = (k: string, v: string) =>
    setSegs((all) => all.map((x) => (x.id === open ? { ...x, [k]: v } : x)));
  return (
    <section className="card-surface mb-5 p-5">
      <h2 className="font-semibold">Buyer segment standards</h2>
      <p className="text-xs text-muted-foreground">
        Changes are saved in this browser for the demo and update the segment standards shown across
        the app.
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        {segs.map((x) => (
          <button
            key={x.id}
            onClick={() => setOpen(x.id)}
            className={`rounded-md px-3 py-1.5 text-sm ${x.id === open ? "bg-accent font-semibold text-accent-foreground" : "bg-surface text-muted-foreground"}`}
          >
            {x.short}
          </button>
        ))}
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {EDIT_FIELDS.map(([k, label]) => (
          <label key={k} className="text-sm">
            <span className="text-muted-foreground">{label}</span>
            <input
              className="field mt-1 w-full"
              value={s[k]}
              onChange={(e) => update(k, e.target.value)}
            />
          </label>
        ))}
      </div>
      <button
        onClick={() => {
          saveSegmentEdit(s.id, Object.fromEntries(EDIT_FIELDS.map(([k]) => [k, s[k]])));
          toast.success(`${s.short} standard saved`);
        }}
        className="mt-4 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
      >
        Apply changes
      </button>
    </section>
  );
}

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title: "System view — LocalGrow admin" },
      {
        name: "description",
        content: "Manage users, channels, programmes, readiness data and status history.",
      },
      { property: "og:title", content: "System view — LocalGrow admin" },
      {
        property: "og:description",
        content: "Users, channels, data model and status history for LocalGrow.",
      },
    ],
  }),
  component: Admin,
});

const MODEL = [
  [
    "Farmer",
    `${FARMERS.length} records`,
    "Profile, location, plots, water source, crops, channel, programme",
  ],
  [
    "Land utilization record",
    `${LAND_UTILIZATION_RECORDS.length} records`,
    "Farmer ID, date, land held, actively cultivated hectares, calculated utilization rate and notes",
  ],
  [
    "Readiness dimension",
    `${DIMENSIONS.length} per farmer`,
    "Status (Met / Partial / Not met / Not assessed) with evidence and date",
  ],
  [
    "Evidence",
    `${EVIDENCE.length} items`,
    "Photo, document, lab result or officer note attached to a dimension",
  ],
  [
    "Improvement action",
    `${ACTIONS.length} actions`,
    "Gap, action, evidence required, target date, blocking flag, status",
  ],
  [
    "Production cycle",
    `${PRODUCTION.length} cycles`,
    "Crop, variety, planting date, harvest window, volume, supply status",
  ],
  [
    "Buyer requirement",
    `${REQUIREMENTS.length} requirements`,
    "Spec, volume, window, packaging, delivery point, conditions",
  ],
  [
    "Match",
    `${MATCHES.length} assessments`,
    "Requirement × farmer, status and written reason with flagged dimensions",
  ],
];

function Admin() {
  const byChannel = ["Web", "WhatsApp", "USSD"].map((c) => ({
    c,
    n: FARMERS.filter((f) => f.channel === c).length,
  }));

  return (
    <AppShell
      role="admin"
      wide
      title="System view"
      subtitle="Who is on the platform, how they reach it, what the platform stores, and every status change on record."
    >
      <div className="mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          ["Farmers", `${FARMERS.length}`, `${PROGRAMMES.length} programmes`],
          ["Buyers", `${BUYERS.length}`, `${REQUIREMENTS.length} live requirements`],
          ["Platform users", `${USERS.length}`, "Farmer, buyer, institution, admin"],
          ["Audit entries", `${AUDIT.length}`, "Every readiness change logged"],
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
          <h2 className="font-semibold">Farmer access channels</h2>
          <p className="text-xs text-muted-foreground">
            Low-bandwidth channels are first-class: a farmer can answer assessment questions over
            WhatsApp or USSD.
          </p>
          <div className="mt-4 space-y-3">
            {byChannel.map(({ c, n }) => (
              <div key={c} className="flex items-center gap-3 text-sm">
                <span className="w-24 text-muted-foreground">{c}</span>
                <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-surface-2">
                  <div
                    className="h-full rounded-full bg-leaf"
                    style={{ width: `${(n / FARMERS.length) * 100}%` }}
                  />
                </div>
                <span className="w-8 text-right font-semibold">{n}</span>
              </div>
            ))}
          </div>
          <p className="mt-4 text-xs text-muted-foreground">
            WhatsApp +267 74 000 111 · USSD *123*45#
          </p>
        </section>

        <section className="card-surface p-5">
          <h2 className="font-semibold">Programmes</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {PROGRAMMES.map((p) => (
              <li key={p.name} className="rounded-lg border p-3">
                <p className="font-medium">{p.name}</p>
                <p className="text-xs text-muted-foreground">
                  {p.lead} · {p.districts} · {FARMERS.filter((f) => f.programme === p.name).length}{" "}
                  farmers
                </p>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="card-surface mb-5 overflow-x-auto">
        <div className="p-5 pb-0">
          <h2 className="font-semibold">Users</h2>
        </div>
        <table className="mt-3 w-full min-w-150 text-sm">
          <thead className="bg-surface text-left text-xs uppercase tracking-wide text-muted-foreground">
            <tr>
              {["Name", "Role", "Organisation / location", "Channel", "Last active"].map((h) => (
                <th key={h} className="px-4 py-3 font-semibold">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {USERS.map((u) => (
              <tr key={u.id} className="border-t">
                <td className="px-4 py-3 font-medium">{u.name}</td>
                <td className="px-4 py-3">{u.role}</td>
                <td className="px-4 py-3 text-muted-foreground">{u.org}</td>
                <td className="px-4 py-3 text-muted-foreground">{u.channel}</td>
                <td className="px-4 py-3 text-muted-foreground">{u.lastActive}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="card-surface mb-5 p-5">
        <h2 className="font-semibold">Data model</h2>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          {MODEL.map(([name, count, desc]) => (
            <div key={name} className="rounded-lg border p-3">
              <div className="flex items-center gap-2">
                <p className="font-medium">{name}</p>
                <span className="ml-auto text-xs text-muted-foreground">{count}</span>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      <SegmentEditor />

      <section className="card-surface mb-5 p-5">
        <h2 className="font-semibold">Audit trail</h2>
        <p className="text-xs text-muted-foreground">
          Every readiness or action change records who made it, when, and what changed.
        </p>
        <ol className="mt-4 space-y-3 border-l pl-4 text-sm">
          {AUDIT.map((a) => (
            <li key={a.id}>
              <p className="font-medium">{a.change}</p>
              <p className="text-xs text-muted-foreground">
                {a.at} · {a.actor} ({a.role}) · {a.entity}
              </p>
            </li>
          ))}
        </ol>
      </section>

      <Advisory>Verified entries name the external auditor and source.</Advisory>
    </AppShell>
  );
}
