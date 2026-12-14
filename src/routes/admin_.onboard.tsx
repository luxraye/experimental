import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import Papa from "papaparse";
import { toast } from "sonner";
import { FileUp, Loader2, ScanLine, AlertTriangle, Check, Trash2, Download } from "lucide-react";
import { AppShell } from "@/components/lg/Shell";
import { Advisory } from "@/components/lg/Badges";
import { extractFarmers, type FarmerDraft, type DraftField } from "@/lib/onboard.functions";
import { FARMERS, DIMENSIONS, type Farmer } from "@/data/mock";
import { addFarmer } from "@/lib/demo-store";
import { landUtilization, formatLand } from "@/data/land";

export const Route = createFileRoute("/admin_/onboard")({
  head: () => ({
    meta: [
      { title: "Onboard farmers with AI scanning — LocalGrow" },
      {
        name: "description",
        content:
          "Upload PDF forms, CSV spreadsheets or photos of paper forms. AI drafts farmer profiles for an officer to check and confirm.",
      },
      { property: "og:title", content: "Onboard farmers with AI scanning — LocalGrow" },
      {
        property: "og:description",
        content:
          "AI-drafted farmer profiles from PDFs, CSVs and photos, confirmed by an officer before they're added.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Onboard,
});

const MAX_BYTES = 10 * 1024 * 1024;

type Draft = FarmerDraft & { key: string };

function toBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result).split(",")[1] ?? "");
    r.onerror = () => reject(r.error);
    r.readAsDataURL(file);
  });
}

function draftProblems(d: Draft): string[] {
  const p: string[] = [];
  if (!d.name.trim()) p.push("Name is required");
  if (!d.district.trim()) p.push("District is required");
  if (d.totalLandHeldHa < 0 || d.activelyCultivatedHa < 0) p.push("Land can't be negative");
  if (d.activelyCultivatedHa > d.totalLandHeldHa) p.push("Cultivated land can't exceed land held");
  return p;
}

function Onboard() {
  const extract = useServerFn(extractFarmers);
  const [busy, setBusy] = useState(false);
  const [fileName, setFileName] = useState("");
  const [error, setError] = useState("");
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [added, setAdded] = useState<string[]>([]);

  async function handleFile(file: File) {
    setError("");
    if (file.size > MAX_BYTES)
      return setError("This file is larger than 10 MB. Try a smaller scan.");
    const isCsv = file.name.toLowerCase().endsWith(".csv") || file.type === "text/csv";
    const ok = isCsv || file.type === "application/pdf" || file.type.startsWith("image/");
    if (!ok) return setError("Please upload a PDF, CSV or photo (JPG/PNG).");
    setFileName(file.name);
    setBusy(true);
    try {
      let res;
      if (isCsv) {
        const parsed = Papa.parse<string[]>(await file.text(), { skipEmptyLines: true });
        const rows = parsed.data.slice(0, 51);
        if (rows.length < 2) throw new Error("This CSV has no farmer rows.");
        res = await extract({
          data: { kind: "csv", filename: file.name, text: Papa.unparse(rows) },
        });
      } else {
        res = await extract({
          data: {
            kind: "file",
            filename: file.name,
            mime: file.type,
            base64: await toBase64(file),
          },
        });
      }
      if (res.error) setError(res.error);
      setDrafts((prev) => [
        ...prev,
        ...res.drafts.map((d, i) => ({ ...d, key: `${Date.now()}-${i}` })),
      ]);
      if (res.drafts.length)
        toast.success(
          `${res.drafts.length} farmer draft${res.drafts.length > 1 ? "s" : ""} ready to check`,
        );
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't read this file.");
    } finally {
      setBusy(false);
    }
  }

  async function loadSample(path: string, name: string, type: string) {
    setError("");
    try {
      const res = await fetch(path);
      if (!res.ok) throw new Error(`Sample file not found (${res.status}).`);
      const blob = await res.blob();
      void handleFile(new File([blob], name, { type }));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't load the sample file.");
    }
  }

  const update = (key: string, patch: Partial<Draft>) =>
    setDrafts((all) =>
      all.map((d) =>
        d.key === key ? { ...d, ...patch, uncertain: d.uncertain.filter((f) => !(f in patch)) } : d,
      ),
    );

  function confirm(d: Draft) {
    if (draftProblems(d).length) return;
    const id = `fx-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;
    const dims: Farmer["dims"] = {};
    DIMENSIONS.forEach((dim) => (dims[dim.id] = { status: "unassessed", evidence: "", date: "" }));
    const farmer: Farmer = {
      id,
      name: d.name,
      location: d.location,
      district: d.district,
      phone: d.phone,
      channel: d.channel,
      farmSizeHa: d.activelyCultivatedHa,
      totalLandHeldHa: d.totalLandHeldHa,
      activelyCultivatedHa: d.activelyCultivatedHa,
      plots: d.plots,
      waterSource: d.waterSource,
      crops: d.crops,
      readiness: "not_assessed" as Farmer["readiness"],
      dims,
      programme: d.programme || "Unassigned",
      joined: new Date().toISOString().slice(0, 10),
    };
    addFarmer(farmer, {
      id: `l-${id}`,
      at: new Date().toISOString().slice(0, 16).replace("T", " "),
      actor: "Officer",
      role: "Institution",
      entity: `Farmer ${id}`,
      change: "Onboarded via AI scan — confirmed by officer",
    });
    setDrafts((all) => all.filter((x) => x.key !== d.key));
    setAdded((a) => [...a, `${d.name}|${id}`]);
    toast.success(`${d.name} added to the farmer list`);
  }

  return (
    <AppShell
      role="admin"
      wide
      title="Onboard farmers"
      subtitle="Upload a PDF form, CSV spreadsheet or photo of a paper form. The AI drafts each farmer's profile; you check and confirm before anything is added."
    >
      <section className="card-surface mb-5 p-5">
        <label
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const f = e.dataTransfer.files[0];
            if (f) void handleFile(f);
          }}
          className="flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 border-dashed border-border bg-surface p-8 text-center hover:bg-muted"
        >
          {busy ? (
            <Loader2 className="size-8 animate-spin text-primary" />
          ) : (
            <FileUp className="size-8 text-primary" />
          )}
          <span className="font-semibold">
            {busy ? `Reading ${fileName}…` : "Drop a file here or click to choose"}
          </span>
          <span className="text-xs text-muted-foreground">
            PDF, CSV (up to 50 rows) or JPG/PNG photo · max 10 MB
          </span>
          <input
            type="file"
            className="sr-only"
            disabled={busy}
            accept=".pdf,.csv,image/*,application/pdf,text/csv"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void handleFile(f);
              e.target.value = "";
            }}
          />
        </label>
        <div className="mt-3 flex flex-wrap gap-2 text-sm">
          <span className="text-muted-foreground">Try a sample:</span>
          <button
            disabled={busy}
            onClick={() => loadSample("/samples/paper-form.jpg", "paper-form.jpg", "image/jpeg")}
            className="inline-flex items-center gap-1 rounded-md bg-accent px-3 py-1 font-medium text-accent-foreground"
          >
            <ScanLine className="size-3.5" /> Scan paper form photo
          </button>
          <button
            disabled={busy}
            onClick={() =>
              loadSample("/samples/farmers-sample.csv", "farmers-sample.csv", "text/csv")
            }
            className="inline-flex items-center gap-1 rounded-md bg-accent px-3 py-1 font-medium text-accent-foreground"
          >
            <ScanLine className="size-3.5" /> Read sample CSV
          </button>
          <a
            href="/samples/farmers-sample.csv"
            download
            className="inline-flex items-center gap-1 rounded-md px-3 py-1 text-muted-foreground hover:bg-muted"
          >
            <Download className="size-3.5" /> CSV template
          </a>
        </div>
        {error && (
          <p className="mt-3 flex items-center gap-2 rounded-md bg-destructive/10 p-3 text-sm text-destructive">
            <AlertTriangle className="size-4" /> {error}
          </p>
        )}
      </section>

      {drafts.length > 0 && (
        <section className="mb-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-semibold">Check scanned details ({drafts.length})</h2>
            <button
              onClick={() => drafts.forEach(confirm)}
              className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
            >
              Confirm all valid
            </button>
          </div>
          <div className="space-y-4">
            {drafts.map((d) => (
              <DraftCard
                key={d.key}
                d={d}
                onChange={(p) => update(d.key, p)}
                onConfirm={() => confirm(d)}
                onDiscard={() => setDrafts((a) => a.filter((x) => x.key !== d.key))}
              />
            ))}
          </div>
        </section>
      )}

      {added.length > 0 && (
        <section className="card-surface mb-5 p-5">
          <h2 className="font-semibold">Added this session</h2>
          <ul className="mt-2 space-y-1 text-sm">
            {added.map((a) => {
              const [name, id] = a.split("|");
              return (
                <li key={id} className="flex items-center gap-2">
                  <Check className="size-4 text-leaf" /> {name} —{" "}
                  <Link
                    to="/institution/farmers/$farmerId"
                    params={{ farmerId: id! }}
                    className="text-primary underline"
                  >
                    view profile
                  </Link>
                </li>
              );
            })}
          </ul>
          <p className="mt-2 text-xs text-muted-foreground">
            New profiles are saved in this browser for the demo and appear in the portfolio and
            production views.
          </p>
        </section>
      )}

      <Advisory>
        AI-extracted fields are drafts. Confirm before adding; new profiles start as not assessed.
      </Advisory>
    </AppShell>
  );
}

const TEXT_FIELDS: [DraftField, string][] = [
  ["name", "Full name"],
  ["location", "Village / town"],
  ["district", "District"],
  ["phone", "Phone"],
  ["programme", "Programme"],
  ["waterSource", "Water source"],
];

function DraftCard({
  d,
  onChange,
  onConfirm,
  onDiscard,
}: {
  d: Draft;
  onChange: (p: Partial<Draft>) => void;
  onConfirm: () => void;
  onDiscard: () => void;
}) {
  const problems = draftProblems(d);
  const flag = (f: DraftField) => d.uncertain.includes(f);
  const cls = (f: DraftField) =>
    `field mt-1 w-full ${flag(f) ? "border-earth ring-1 ring-earth" : ""}`;
  const Label = ({ f, label }: { f: DraftField; label: string }) => (
    <span className="flex items-center gap-1 text-muted-foreground">
      {label}
      {flag(f) && (
        <span className="rounded bg-earth-soft px-1.5 text-[10px] font-semibold text-earth">
          Check this
        </span>
      )}
    </span>
  );
  const rate =
    d.totalLandHeldHa > 0 ? landUtilization(d.totalLandHeldHa, d.activelyCultivatedHa) : 0;
  return (
    <div className="card-surface p-5">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {TEXT_FIELDS.map(([f, label]) => (
          <label key={f} className="text-sm">
            <Label f={f} label={label} />
            <input
              className={cls(f)}
              value={d[f] as string}
              onChange={(e) => onChange({ [f]: e.target.value } as Partial<Draft>)}
            />
          </label>
        ))}
        <label className="text-sm">
          <Label f="channel" label="Channel" />
          <select
            className={cls("channel")}
            value={d.channel}
            onChange={(e) => onChange({ channel: e.target.value as Draft["channel"] })}
          >
            {["Web", "WhatsApp", "USSD"].map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label className="text-sm">
          <Label f="crops" label="Crops (comma separated)" />
          <input
            className={cls("crops")}
            value={d.crops.join(", ")}
            onChange={(e) =>
              onChange({
                crops: e.target.value
                  .split(",")
                  .map((s) => s.trim())
                  .filter(Boolean),
              })
            }
          />
        </label>
        <label className="text-sm">
          <Label f="plots" label="Plots" />
          <input
            type="number"
            min={0}
            className={cls("plots")}
            value={d.plots}
            onChange={(e) => onChange({ plots: Number(e.target.value) })}
          />
        </label>
        <label className="text-sm">
          <Label f="totalLandHeldHa" label="Total land held (ha)" />
          <input
            type="number"
            min={0}
            step={0.05}
            className={cls("totalLandHeldHa")}
            value={d.totalLandHeldHa}
            onChange={(e) => onChange({ totalLandHeldHa: Number(e.target.value) })}
          />
        </label>
        <label className="text-sm">
          <Label f="activelyCultivatedHa" label="Actively cultivated (ha)" />
          <input
            type="number"
            min={0}
            step={0.05}
            className={cls("activelyCultivatedHa")}
            value={d.activelyCultivatedHa}
            onChange={(e) => onChange({ activelyCultivatedHa: Number(e.target.value) })}
          />
        </label>
        <div className="text-sm">
          <span className="text-muted-foreground">Land utilization</span>
          <p className="mt-1 font-display text-xl font-semibold">{formatLand(rate)}%</p>
        </div>
      </div>
      {problems.length > 0 && (
        <p className="mt-3 text-sm text-destructive">{problems.join(" · ")}</p>
      )}
      <div className="mt-4 flex gap-2">
        <button
          disabled={problems.length > 0}
          onClick={onConfirm}
          className="inline-flex items-center gap-1 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-50"
        >
          <Check className="size-4" /> Confirm & add
        </button>
        <button
          onClick={onDiscard}
          className="inline-flex items-center gap-1 rounded-lg px-4 py-2 text-sm text-muted-foreground hover:bg-muted"
        >
          <Trash2 className="size-4" /> Discard
        </button>
      </div>
    </div>
  );
}
