import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Database,
  FileSpreadsheet,
  ShieldCheck,
  TriangleAlert,
} from "lucide-react";
import { useState } from "react";
import { BrandLockup } from "@/components/lg/Brand";
import { DEMO_PIPELINES, getDemoFieldLabels, getDemoStagePreview } from "@/data/demo";
import type { DatasetKey, NormalizedImportRow } from "@/data/switchboard";

export const Route = createFileRoute("/demo")({
  head: () => ({
    meta: [
      { title: "Switchboard walkthrough — LocalGrow" },
      {
        name: "description",
        content:
          "Trace sample agricultural records through source mapping, validation, and output preview.",
      },
      { property: "og:title", content: "LocalGrow data switchboard walkthrough" },
      {
        property: "og:description",
        content: "Follow sample agricultural records from source to a traceable output preview.",
      },
    ],
  }),
  component: Demo,
});

const STAGES = [
  {
    label: "Receive",
    detail: "Start with a source file and its original column names.",
  },
  {
    label: "Map",
    detail: "Align incoming headers to a small, shared record contract.",
  },
  {
    label: "Check",
    detail: "Validate required values and hold rows that need attention.",
  },
  {
    label: "Preview",
    detail: "Inspect what an authorized output could contain before any connection.",
  },
] as const;

const DATASET_OPTIONS: { key: DatasetKey; label: string }[] = [
  { key: "statistics_observations", label: "Statistics observations" },
  { key: "localgrow_production", label: "LocalGrow production" },
];

function Demo() {
  const [datasetKey, setDatasetKey] = useState<DatasetKey>("statistics_observations");
  const [activeStage, setActiveStage] = useState(0);
  const run = DEMO_PIPELINES[datasetKey];
  const invalidRows = run.normalizedRows.filter((row) => row.issues.length > 0);
  const fieldLabels = getDemoFieldLabels(datasetKey);
  const readyCount = run.validRecords.length;
  const stageValues = [
    `${run.normalizedRows.length} rows`,
    `${Object.keys(run.mapping).length}/${fieldLabels.length} fields`,
    `${readyCount} ready · ${invalidRows.length} held`,
    "Output preview",
  ];
  const stagePreview = getDemoStagePreview(datasetKey, activeStage);

  function chooseDataset(nextDataset: DatasetKey) {
    setDatasetKey(nextDataset);
    setActiveStage(0);
  }

  function advanceStage() {
    setActiveStage((current) => Math.min(current + 1, STAGES.length - 1));
  }

  return (
    <main className="lg-public-page">
      <header className="lg-public-nav">
        <Link to="/" aria-label="LocalGrow home">
          <BrandLockup />
        </Link>
        <span className="lg-public-status">Switchboard · sample pipeline</span>
        <nav className="lg-public-nav-links" aria-label="Main navigation">
          <a href="#walkthrough">Walkthrough</a>
          <Link to="/partner-discovery">Partner questions</Link>
          <Link to="/switchboard" className="lg-nav-cta">
            Operator console <ArrowUpRight size={14} aria-hidden="true" />
          </Link>
        </nav>
      </header>

      <section className="lg-home-hero lg-demo-hero">
        <div className="lg-home-hero-copy">
          <h1>
            Many sources.
            <br />
            <span>One clear path.</span>
          </h1>
          <p>Follow records from source headers to a validated output preview.</p>
          <div className="lg-home-hero-actions">
            <a href="#walkthrough" className="lg-button lg-button--signal">
              Trace the sample batch <ArrowRight size={16} aria-hidden="true" />
            </a>
          </div>
          <p className="lg-home-hero-note">
            Sample dataset · processed in this browser; no live partner feed.
          </p>
        </div>

        <div className="lg-demo-pipeline">
          <img
            src="/images/harvest-hands.webp"
            alt="Workers carrying harvested produce through a crop field"
            loading="eager"
            fetchPriority="high"
            decoding="async"
          />
          <div className="lg-demo-pipeline-content">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/70">
                  Batch LG-014
                </p>
                <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight sm:text-3xl">
                  Source → contract → output
                </h2>
              </div>
            </div>
            <div className="relative mt-8">
              <svg
                className="pointer-events-none absolute left-0 top-[1.2rem] hidden h-1 w-full lg:block"
                viewBox="0 0 1000 4"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <path d="M125 2H875" stroke="rgba(226,237,222,.35)" strokeWidth="2" />
                <path
                  d="M125 2H875"
                  className="switchboard-signal-line"
                  stroke="var(--color-sidebar-primary)"
                  strokeWidth="2"
                />
              </svg>
              <ol className="relative grid grid-cols-4 gap-1" aria-label="Data pipeline stages">
                {STAGES.map((stage, index) => {
                  const selected = activeStage === index;
                  const completed = index < activeStage;
                  return (
                    <li key={stage.label} className="min-w-0">
                      <button
                        type="button"
                        aria-pressed={selected}
                        aria-current={selected ? "step" : undefined}
                        onClick={() => setActiveStage(index)}
                        className={`group flex w-full flex-col items-center text-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sidebar-ring lg:items-start lg:text-left ${
                          selected ? "text-white" : "text-white/75"
                        }`}
                      >
                        <span
                          className={`grid size-10 place-items-center border text-sm font-bold transition ${
                            selected
                              ? "border-sidebar-primary bg-sidebar-primary text-sidebar-primary-foreground"
                              : completed
                                ? "border-sidebar-primary/75 bg-black/45 text-sidebar-primary"
                                : "border-white/45 bg-black/40 text-white group-hover:border-sidebar-primary"
                          }`}
                        >
                          {completed ? <Check className="size-4" aria-hidden="true" /> : index + 1}
                        </span>
                        <span className="mt-2 text-xs font-semibold sm:text-sm">{stage.label}</span>
                        <span className="mt-1 hidden text-xs text-white/75 sm:block">
                          {stageValues[index]}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ol>
            </div>
            <div
              aria-live="polite"
              aria-atomic="true"
              className="mt-6 rounded-xl border border-white/20 bg-black/55 p-4 sm:p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#7cf994]">
                    Step {activeStage + 1} of {STAGES.length}
                  </p>
                  <h3 className="mt-1 text-base font-semibold sm:text-lg">
                    {STAGES[activeStage]?.label}
                  </h3>
                </div>
                <span className="rounded-full border border-white/20 px-2.5 py-1 text-xs text-white/85">
                  {stageValues[activeStage]}
                </span>
              </div>
              <p className="mt-2 text-sm leading-5 text-white/85">{STAGES[activeStage]?.detail}</p>
              <ul className="mt-3 divide-y divide-white/15" aria-label="Sample evidence">
                {stagePreview.map((item) => (
                  <li
                    key={`${item.label}-${item.detail}`}
                    className="flex min-w-0 items-center justify-between gap-3 py-2 first:pt-0 last:pb-0"
                  >
                    <div className="min-w-0">
                      <span className="block truncate text-xs font-semibold text-white">
                        {item.label}
                      </span>
                      <span className="block truncate text-xs text-white/75" title={item.detail}>
                        {item.detail}
                      </span>
                    </div>
                    {item.status && (
                      <span
                        className={`shrink-0 text-[10px] font-semibold uppercase tracking-wide ${
                          item.status === "held" ? "text-amber-200" : "text-[#7cf994]"
                        }`}
                      >
                        {item.status}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <div className="lg-home-meta" aria-label="Pipeline stages">
        <strong>CSV input</strong>
        <span>Header mapping</span>
        <span>Row validation</span>
        <span>Output preview</span>
      </div>
      <section id="walkthrough" className="lg-home-section lg-demo-workspace scroll-mt-8">
        <div className="flex flex-col justify-between gap-6 border-b border-border pb-7 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              Follow the data through each stage.
            </h2>
            <p className="mt-3 max-w-[68ch] leading-7 text-muted-foreground">
              The operator workflow applies the same mapping and validation rules. Select a source
              or stage to inspect each decision.
            </p>
          </div>
          <div className="flex flex-wrap gap-2" aria-label="Choose a source contract">
            {DATASET_OPTIONS.map((option) => (
              <button
                key={option.key}
                type="button"
                aria-pressed={datasetKey === option.key}
                onClick={() => chooseDataset(option.key)}
                className={`rounded-full border px-4 py-2.5 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                  datasetKey === option.key
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card hover:border-primary hover:text-primary"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-8 py-8 lg:grid-cols-[0.72fr_1.28fr] lg:gap-12">
          <div>
            <div className="flex items-center gap-3">
              <FileSpreadsheet className="size-5 text-primary" aria-hidden="true" />
              <div>
                <p className="font-semibold">{run.fileName}</p>
                <p className="text-sm text-muted-foreground">{run.sourceLabel}</p>
              </div>
            </div>
            <div className="mt-7 border-y border-border">
              {STAGES.map((stage, index) => (
                <button
                  key={stage.label}
                  type="button"
                  aria-current={activeStage === index ? "step" : undefined}
                  onClick={() => setActiveStage(index)}
                  className={`flex w-full items-center gap-4 border-b border-border py-4 text-left last:border-b-0 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring ${
                    activeStage === index ? "text-primary" : "text-foreground hover:text-primary"
                  }`}
                >
                  <span className="w-6 font-mono text-xs text-muted-foreground">0{index + 1}</span>
                  <span className="flex-1 font-semibold">{stage.label}</span>
                  {activeStage === index && <ArrowRight className="size-4" aria-hidden="true" />}
                </button>
              ))}
            </div>
            <p className="mt-5 text-sm leading-6 text-muted-foreground">
              {STAGES[activeStage]?.detail}
            </p>
            <div className="mt-7 flex gap-2">
              <button
                type="button"
                disabled={activeStage === 0}
                onClick={() => setActiveStage((current) => Math.max(current - 1, 0))}
                className="rounded-full border border-border px-4 py-2.5 text-sm font-semibold transition hover:border-primary disabled:cursor-not-allowed disabled:opacity-40"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={activeStage === STAGES.length - 1}
                onClick={advanceStage}
                className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Continue <ArrowRight className="size-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="min-w-0 border-t-2 border-primary pt-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-xl font-semibold">{STAGES[activeStage]?.label} evidence</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  {activeStage === 0 && "Original source headers and bundled example values"}
                  {activeStage === 1 &&
                    "Automatic header matches to the current canonical contract"}
                  {activeStage === 2 &&
                    "Rows that pass validation and rows held with a specific reason"}
                  {activeStage === 3 && "Approved rows prepared for an authorized output"}
                </p>
              </div>
            </div>
            <div className="mt-5 min-w-0">
              {activeStage === 0 && <SourceRows run={run} />}
              {activeStage === 1 && <MappingRows datasetKey={datasetKey} run={run} />}
              {activeStage === 2 && <ValidationRows run={run} />}
              {activeStage === 3 && <OutputPreview datasetKey={datasetKey} run={run} />}
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-border bg-surface">
        <div className="mx-auto grid max-w-7xl gap-8 px-5 py-12 md:grid-cols-3 lg:px-8 lg:py-16">
          <div>
            <div className="flex items-center gap-2 text-primary">
              <FileSpreadsheet className="size-4" aria-hidden="true" />
              <h2 className="font-semibold">Map</h2>
            </div>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              Keep source headers and map them to a small, explicit contract instead of guessing at
              meanings later.
            </p>
          </div>
          <div>
            <div className="flex items-center gap-2 text-primary">
              <ShieldCheck className="size-4" aria-hidden="true" />
              <h2 className="font-semibold">Check</h2>
            </div>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              Show why a row is held; keep it out of the preview until the data owner resolves the
              issue.
            </p>
          </div>
          <div>
            <div className="flex items-center gap-2 text-primary">
              <Database className="size-4" aria-hidden="true" />
              <h2 className="font-semibold">Trace</h2>
            </div>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              Preserve source context so a future approved output can be explained and reviewed.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-10 px-5 py-14 lg:grid-cols-[1fr_0.85fr] lg:px-8 lg:py-20">
        <div>
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            A useful pilot starts with the right questions.
          </h2>
          <p className="mt-4 max-w-[68ch] leading-7 text-muted-foreground">
            Agree source ownership, identifiers, geography, update cadence, governance and permitted
            outputs with partner teams.
          </p>
          <Link
            to="/partner-discovery"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90"
          >
            Open the partner questionnaire <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
        <aside className="border-t-2 border-earth pt-5">
          <h3 className="text-lg font-semibold">Operational data routing</h3>
          <p className="mt-4 text-sm leading-6 text-muted-foreground">
            Map, validate and review imported records in the authenticated operator console.
          </p>
          <Link
            to="/switchboard"
            className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-primary underline-offset-4 hover:underline"
          >
            Open operator console <ArrowUpRight className="size-4" aria-hidden="true" />
          </Link>
        </aside>
      </section>

      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-5 py-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between lg:px-8">
          <p>LocalGrow · Agricultural data contracts, validation and routing</p>
        </div>
      </footer>
    </main>
  );
}

function SourceRows({ run }: { run: (typeof DEMO_PIPELINES)[DatasetKey] }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-border bg-card">
      <table className="w-full min-w-[620px] border-collapse text-left text-xs">
        <caption className="sr-only">Sample source rows from {run.fileName}</caption>
        <thead className="bg-surface-2 text-muted-foreground">
          <tr>
            <th scope="col" className="whitespace-nowrap px-3 py-3 font-semibold">
              Row
            </th>
            {run.headers.map((header) => (
              <th key={header} scope="col" className="whitespace-nowrap px-3 py-3 font-semibold">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {run.rows.map((row, index) => (
            <tr key={`${run.fileName}-${index}`} className="border-t border-border">
              <th scope="row" className="px-3 py-3 font-mono font-normal text-muted-foreground">
                {index + 2}
              </th>
              {run.headers.map((header) => (
                <td key={header} className="whitespace-nowrap px-3 py-3">
                  {row[header]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function MappingRows({
  datasetKey,
  run,
}: {
  datasetKey: DatasetKey;
  run: (typeof DEMO_PIPELINES)[DatasetKey];
}) {
  return (
    <div className="divide-y divide-border border-y border-border">
      {getDemoFieldLabels(datasetKey).map((field) => (
        <div
          key={field.key}
          className="grid gap-1 py-3 sm:grid-cols-[1fr_auto_1fr] sm:items-center sm:gap-4"
        >
          <span className="text-sm font-semibold">
            {run.mapping[field.key] ?? "No matching source column"}
          </span>
          <ArrowRight className="hidden size-4 text-primary sm:block" aria-hidden="true" />
          <span className="text-sm text-muted-foreground">{field.label}</span>
        </div>
      ))}
    </div>
  );
}

function ValidationRows({ run }: { run: (typeof DEMO_PIPELINES)[DatasetKey] }) {
  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">
        {run.validRecords.length} rows pass this contract;{" "}
        {run.normalizedRows.length - run.validRecords.length} row
        {run.normalizedRows.length - run.validRecords.length === 1 ? "" : "s"} stay out of the
        preview.
      </p>
      <div className="divide-y divide-border border-y border-border">
        {run.normalizedRows.map((row) => (
          <ValidationEntry key={row.rowNumber} row={row} />
        ))}
      </div>
    </div>
  );
}

function ValidationEntry({ row }: { row: NormalizedImportRow }) {
  const held = row.issues.length > 0;
  return (
    <div className="flex flex-col gap-2 py-3 sm:flex-row sm:items-start sm:justify-between">
      <div className="flex items-center gap-3">
        {held ? (
          <TriangleAlert className="size-4 shrink-0 text-earth" aria-hidden="true" />
        ) : (
          <Check className="size-4 shrink-0 text-primary" aria-hidden="true" />
        )}
        <span className="text-sm font-medium">Source row {row.rowNumber}</span>
      </div>
      <span
        className={`text-sm sm:max-w-[65%] sm:text-right ${held ? "text-earth" : "text-muted-foreground"}`}
      >
        {held ? row.issues.join(" ") : "Passes required-field and format checks."}
      </span>
    </div>
  );
}

function OutputPreview({
  datasetKey,
  run,
}: {
  datasetKey: DatasetKey;
  run: (typeof DEMO_PIPELINES)[DatasetKey];
}) {
  if (datasetKey === "statistics_observations") {
    return (
      <div className="overflow-x-auto border-y border-border">
        <table className="w-full min-w-[570px] border-collapse text-left text-sm">
          <caption className="sr-only">Sample observation output preview</caption>
          <thead className="text-xs text-muted-foreground">
            <tr>
              {["Geography", "Period", "Indicator", "Value", "Unit"].map((heading) => (
                <th key={heading} scope="col" className="whitespace-nowrap py-3 pr-4 font-semibold">
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {run.summary.statistics.map((record, index) => (
              <tr
                key={`${record.geography}-${record.period}-${record.indicator}-${index}`}
                className="border-t border-border"
              >
                <td className="whitespace-nowrap py-3 pr-4">{record.geography}</td>
                <td className="whitespace-nowrap py-3 pr-4 font-mono text-xs">{record.period}</td>
                <td className="py-3 pr-4">{record.indicator}</td>
                <td className="whitespace-nowrap py-3 pr-4 font-semibold">{record.value}</td>
                <td className="whitespace-nowrap py-3 pr-4 text-muted-foreground">{record.unit}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="py-3 text-xs text-muted-foreground">
          Source rows:{" "}
          {run.normalizedRows
            .filter((row) => row.issues.length === 0)
            .map((row) => row.rowNumber)
            .join(", ")}{" "}
          · local output preview
        </p>
      </div>
    );
  }

  return (
    <div className="border-y border-border">
      <div className="grid grid-cols-[1fr_auto_auto] gap-3 py-3 text-xs font-semibold text-muted-foreground">
        <span>Crop</span>
        <span>Cycles</span>
        <span>Forecast kg</span>
      </div>
      {run.summary.productionByCrop.map((record) => (
        <div
          key={record.crop}
          className="grid grid-cols-[1fr_auto_auto] gap-3 border-t border-border py-3 text-sm"
        >
          <span>{record.crop}</span>
          <span className="text-right">{record.cycles}</span>
          <span className="min-w-20 text-right font-semibold">
            {record.forecastKg.toLocaleString()}
          </span>
        </div>
      ))}
      <p className="py-3 text-xs text-muted-foreground">
        {run.summary.productionCycles} valid cycles · {run.summary.forecastKg.toLocaleString()} kg
        forecast
      </p>
    </div>
  );
}
