import { useMemo, useState } from "react";
import Papa from "papaparse";
import { CleaningReport } from "@/components/lg/CleaningReport";
import {
  DATASET_SPECS,
  type ColumnMapping,
  type DatasetKey,
  type LocalGrowProductionRecord,
  type StatisticsObservation,
  type StatisticsOutput,
} from "@/data/switchboard";
import { FARMERS, type ProductionCycle } from "@/data/mock";
import { publishProduction, publishStatistics } from "@/lib/demo-store";
import { runPipeline } from "@/lib/pipeline";
import { readTableFile } from "@/lib/pipeline/read-file";

export interface StagePayload {
  datasetKey: DatasetKey;
  fileName: string;
  csvText: string;
  sourceMapping: Record<string, string>;
}

const SAMPLES: Record<DatasetKey, { file: string; label: string }> = {
  statistics_observations: {
    file: "statistics-botswana-messy.csv",
    label: "messy Statistics Botswana table",
  },
  localgrow_production: { file: "production-messy.csv", label: "messy production sheet" },
};

function download(name: string, text: string, type = "text/csv") {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

/**
 * Upload → layout repair → cleaning → validation → publish. In "server" mode the cleaned rows are
 * staged for operator approval; in "sandbox" mode valid rows are published to this browser only.
 */
export function PipelineWorkbench({
  mode,
  onStage,
  busy = false,
}: {
  mode: "server" | "sandbox";
  onStage?: (payload: StagePayload) => Promise<void>;
  busy?: boolean;
}) {
  const [datasetKey, setDatasetKey] = useState<DatasetKey>("statistics_observations");
  const [fileName, setFileName] = useState("");
  const [matrix, setMatrix] = useState<string[][]>([]);
  const [mapping, setMapping] = useState<ColumnMapping>({});
  const [sheetNote, setSheetNote] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const fields = DATASET_SPECS[datasetKey].fields;
  const knownFarmerIds = useMemo(() => new Set(FARMERS.map((f) => f.id)), []);
  const result = useMemo(
    () => (matrix.length ? runPipeline({ datasetKey, matrix, mapping, knownFarmerIds }) : null),
    [datasetKey, matrix, mapping, knownFarmerIds],
  );
  const mappingComplete =
    fields.every((f) => mapping[f.key]) &&
    new Set(fields.map((f) => mapping[f.key])).size === fields.length;

  function load(next: string[][], name: string, key: DatasetKey, note = "") {
    const first = runPipeline({ datasetKey: key, matrix: next, knownFarmerIds });
    setMatrix(next);
    setFileName(name);
    setMapping(first.mapping);
    setSheetNote(note);
    setNotice("");
    setError("");
  }

  async function selectFile(file?: File) {
    if (!file) return;
    try {
      const table = await readTableFile(file);
      load(
        table.matrix,
        file.name,
        datasetKey,
        table.sheetName
          ? `Read sheet "${table.sheetName}"${table.sheetCount && table.sheetCount > 1 ? ` (${table.sheetCount} sheets; the fullest one was used)` : ""}.`
          : "",
      );
    } catch (e) {
      setMatrix([]);
      setFileName("");
      setError(e instanceof Error ? e.message : "Could not read that file.");
    }
  }

  async function loadSample() {
    try {
      const s = SAMPLES[datasetKey];
      const text = await (await fetch(`/samples/${s.file}`)).text();
      load(Papa.parse<string[]>(text, { skipEmptyLines: false }).data, s.file, datasetKey);
    } catch {
      setError("Couldn't load the sample file.");
    }
  }

  function changeDataset(next: DatasetKey) {
    setDatasetKey(next);
    if (matrix.length)
      setMapping(runPipeline({ datasetKey: next, matrix, knownFarmerIds }).mapping);
    setNotice("");
  }

  function logCsv() {
    if (!result) return;
    const rows = [
      ...result.changes.map((c) => ({
        type: "change",
        row: c.row,
        field: c.field,
        before: c.before,
        after: c.after,
        rule: c.rule,
        note: c.note ?? "",
      })),
      ...result.flags.map((f) => ({
        type: f.severity,
        row: f.row,
        field: f.field,
        before: "",
        after: "",
        rule: "flag",
        note: f.message,
      })),
    ];
    download(`${fileName.replace(/\.[^.]+$/, "")}-cleaning-log.csv`, Papa.unparse(rows));
  }

  function cleanedCsv() {
    if (!result) return "";
    const keys = fields.map((f) => f.key);
    const data = result.rows
      .filter((r) => !r.issues.length)
      .map((r) => Object.fromEntries(keys.map((k) => [k, r.rawFields[k] ?? ""])));
    return Papa.unparse({ fields: keys, data });
  }

  function publishSandbox() {
    if (!result) return;
    const good = result.rows.filter((r) => !r.issues.length && r.record);
    const batchId = `sandbox-${Date.now().toString(36)}`;
    const today = new Date().toISOString().slice(0, 10);
    if (datasetKey === "statistics_observations") {
      const out: StatisticsOutput[] = good.map((r) => {
        const rec = r.record as StatisticsObservation;
        return {
          geography: rec.geography,
          period: rec.period,
          indicator: rec.indicator,
          value: rec.value,
          unit: rec.unit,
          source: "Statistics Botswana (sandbox import)",
          asOf: today,
          schemaVersion: "v1",
          batchId,
          sourceRow: r.rowNumber,
        };
      });
      publishStatistics(out);
      setNotice(
        `Published ${out.length} observations to this browser's platform views. ${result.report.held} held back.`,
      );
    } else {
      const unknown = new Set<string>();
      const cycles: ProductionCycle[] = [];
      for (const r of good) {
        const rec = r.record as LocalGrowProductionRecord;
        if (!knownFarmerIds.has(rec.farmerId)) {
          unknown.add(rec.farmerId);
          continue;
        }
        cycles.push({
          id: `px-${batchId}-${r.rowNumber}`,
          farmerId: rec.farmerId,
          crop: rec.crop,
          variety: "—",
          plantingDate: "",
          harvestWindow: `${rec.harvestStart} to ${rec.harvestEnd}`,
          volumeKg: rec.volumeKg,
          supply: rec.supplyStatus,
        });
      }
      publishProduction(cycles);
      setNotice(
        `Published ${cycles.length} production cycles to the production board.${unknown.size ? ` Skipped unknown farmer IDs: ${[...unknown].join(", ")}.` : ""}`,
      );
    }
  }

  async function stage() {
    if (!result || !onStage) return;
    const keys = fields.map((f) => f.key);
    // Cleaned rows keep their original column names, so the existing mapping still applies.
    const csvText = Papa.unparse({
      fields: result.headers,
      data: result.cleanedRows.map((r) => result.headers.map((h) => r[h] ?? "")),
    });
    await onStage({
      datasetKey,
      fileName,
      csvText,
      sourceMapping: Object.fromEntries(keys.map((k) => [k, mapping[k] ?? ""])),
    });
  }

  return (
    <section className="card-surface mb-6 p-5">
      <h2 className="text-lg font-semibold">
        {mode === "sandbox" ? "Try the pipeline" : "Import, clean and stage"}
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Upload a CSV or Excel file exactly as the partner sent it. LocalGrow finds the header,
        removes footnotes, reshapes year columns, standardises names, units and dates, then
        validates every row.
        {mode === "sandbox"
          ? " Sandbox mode keeps results in this browser only; nothing is uploaded."
          : " Cleaned rows are staged first; an operator must approve a batch before it feeds outputs."}
      </p>
      {error && (
        <p role="alert" className="mt-3 rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
          {error}
        </p>
      )}
      {notice && (
        <p
          role="status"
          className="mt-3 rounded-lg bg-status-green-soft p-3 text-sm text-status-green"
        >
          {notice}
        </p>
      )}

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <label className="text-sm">
          Dataset
          <select
            className="field mt-1 w-full"
            value={datasetKey}
            onChange={(e) => changeDataset(e.target.value as DatasetKey)}
          >
            {Object.entries(DATASET_SPECS).map(([k, spec]) => (
              <option key={k} value={k}>
                {spec.label}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm">
          File (.csv or .xlsx, up to 5 MB)
          <input
            className="field mt-1 w-full"
            type="file"
            accept=".csv,.xlsx,text/csv"
            onChange={(e) => void selectFile(e.target.files?.[0])}
          />
        </label>
      </div>
      <div className="mt-3 flex flex-wrap gap-3 text-xs">
        <button
          type="button"
          onClick={() => void loadSample()}
          className="rounded-md border px-3 py-1.5 font-semibold hover:bg-muted"
        >
          Load sample: {SAMPLES[datasetKey].label}
        </button>
        <a
          className="py-1.5 text-primary underline"
          href={`/samples/${datasetKey === "statistics_observations" ? "statistics-observations-template.csv" : "localgrow-production-template.csv"}`}
          download
        >
          Download clean template
        </a>
        {fileName && (
          <span className="py-1.5 text-muted-foreground">
            Selected: {fileName}
            {sheetNote ? ` · ${sheetNote}` : ""}
          </span>
        )}
      </div>

      {result && (
        <>
          <CleaningReport result={result} />

          <details className="mt-4 rounded-lg border p-3">
            <summary className="cursor-pointer text-sm font-semibold">
              Column mapping {mappingComplete ? "(auto-detected)" : "(needs attention)"}
            </summary>
            <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {fields.map((field) => (
                <label key={field.key} className="text-sm">
                  {field.label}
                  <select
                    className="field mt-1 w-full"
                    value={mapping[field.key] ?? ""}
                    onChange={(e) => setMapping((m) => ({ ...m, [field.key]: e.target.value }))}
                  >
                    <option value="">Choose a column</option>
                    {result.headers.map((h) => (
                      <option key={h} value={h}>
                        {h}
                      </option>
                    ))}
                  </select>
                </label>
              ))}
            </div>
          </details>

          <div className="mt-4 rounded-lg border p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-semibold">Validation preview</h3>
              <span className="text-xs text-muted-foreground">
                {result.rows.length} records · {result.report.valid} ready · {result.report.held}{" "}
                held
              </span>
            </div>
            <div className="mt-3 max-h-80 overflow-auto">
              <table className="w-full min-w-180 text-left text-xs">
                <thead className="sticky top-0 bg-surface">
                  <tr>
                    <th className="px-2 py-2">Source row</th>
                    {fields.map((f) => (
                      <th key={f.key} className="px-2 py-2">
                        {f.label}
                      </th>
                    ))}
                    <th className="px-2 py-2">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {result.rows.slice(0, 100).map((row, i) => (
                    <tr key={`${row.rowNumber}-${i}`} className="border-t align-top">
                      <td className="px-2 py-2">{row.rowNumber}</td>
                      {fields.map((f) => (
                        <td key={f.key} className="px-2 py-2">
                          {row.rawFields[f.key] ?? ""}
                        </td>
                      ))}
                      <td className="px-2 py-2">
                        {row.issues.length ? (
                          <span className="text-destructive">{row.issues.join(" ")}</span>
                        ) : (
                          <span className="text-status-green">Ready</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {result.rows.length > 100 && (
                <p className="mt-2 text-xs text-muted-foreground">
                  Showing the first 100 of {result.rows.length}; all are validated.
                </p>
              )}
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-3">
            {mode === "server" ? (
              <button
                onClick={() => void stage()}
                disabled={busy || !mappingComplete}
                className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground disabled:opacity-50"
              >
                Stage cleaned import for review
              </button>
            ) : (
              <button
                onClick={publishSandbox}
                disabled={!mappingComplete || result.report.valid === 0}
                className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground disabled:opacity-50"
              >
                Publish {result.report.valid} ready rows to the platform (sandbox)
              </button>
            )}
            <button
              onClick={logCsv}
              className="rounded-lg border px-4 py-2.5 text-sm font-semibold hover:bg-muted"
            >
              Download cleaning log
            </button>
            <button
              onClick={() =>
                download(`${fileName.replace(/\.[^.]+$/, "")}-cleaned.csv`, cleanedCsv())
              }
              className="rounded-lg border px-4 py-2.5 text-sm font-semibold hover:bg-muted"
            >
              Download cleaned CSV
            </button>
          </div>
          {!mappingComplete && (
            <p className="mt-2 text-xs text-destructive">
              Open "Column mapping" and choose a different column for each required field.
            </p>
          )}
        </>
      )}
    </section>
  );
}
