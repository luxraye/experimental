import type { PipelineResult } from "@/lib/pipeline";
import { RULE_LABELS, type RuleId } from "@/lib/pipeline";

function Tile({
  label,
  value,
  tone,
}: {
  label: string;
  value: number | string;
  tone?: "warn" | "good" | undefined;
}) {
  return (
    <div className="rounded-lg border p-3">
      <p className="text-xs uppercase tracking-wide text-muted-foreground">{label}</p>
      <p
        className={`mt-1 font-display text-xl font-semibold ${tone === "warn" ? "text-destructive" : tone === "good" ? "text-status-green" : ""}`}
      >
        {value}
      </p>
    </div>
  );
}

/** Shows exactly what the pipeline did to the file, so a reviewer can trust (or reject) it. */
export function CleaningReport({ result }: { result: PipelineResult }) {
  const { report, prepNotes, changes, flags } = result;
  const grouped = new Map<RuleId, typeof changes>();
  for (const c of changes) grouped.set(c.rule, [...(grouped.get(c.rule) ?? []), c]);
  const warnings = flags.filter((f) => f.severity === "warn");

  return (
    <div className="mt-5 rounded-lg border p-4" aria-label="Cleaning report">
      <h3 className="font-semibold">Cleaning report</h3>
      <p className="mt-1 text-xs text-muted-foreground">
        The original file is never changed. Every edit below is logged with its source row so it can
        be checked or the batch rejected.
      </p>
      <div className="mt-3 grid gap-2 sm:grid-cols-3 lg:grid-cols-6">
        <Tile label="Rows read" value={report.rowsIn} />
        <Tile label="Records" value={report.rowsPrepared} />
        <Tile label="Cells cleaned" value={report.cellsChanged} />
        <Tile label="Ready" value={report.valid} tone="good" />
        <Tile label="Held for review" value={report.held} tone={report.held ? "warn" : undefined} />
        <Tile
          label="Warnings"
          value={report.warnings}
          tone={report.warnings ? "warn" : undefined}
        />
      </div>

      {prepNotes.length > 0 && (
        <div className="mt-4">
          <h4 className="text-sm font-semibold">Layout fixes</h4>
          <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
            {prepNotes.map((n, i) => (
              <li key={i}>{n.message}</li>
            ))}
          </ul>
        </div>
      )}

      {grouped.size > 0 && (
        <div className="mt-4 space-y-2">
          <h4 className="text-sm font-semibold">Value fixes</h4>
          {[...grouped.entries()].map(([rule, list]) => (
            <details key={rule} className="rounded-md border px-3 py-2 text-sm">
              <summary className="cursor-pointer font-medium">
                {RULE_LABELS[rule]} <span className="text-muted-foreground">· {list.length}</span>
              </summary>
              <div className="mt-2 max-h-56 overflow-auto">
                <table className="w-full text-left text-xs">
                  <thead className="text-muted-foreground">
                    <tr>
                      <th className="py-1 pr-2">Row</th>
                      <th className="pr-2">Field</th>
                      <th className="pr-2">Before</th>
                      <th className="pr-2">After</th>
                      <th>Note</th>
                    </tr>
                  </thead>
                  <tbody>
                    {list.slice(0, 50).map((c, i) => (
                      <tr key={i} className="border-t">
                        <td className="py-1 pr-2">{c.row}</td>
                        <td className="pr-2">{c.field}</td>
                        <td className="pr-2 font-mono">{c.before || "(blank)"}</td>
                        <td className="pr-2 font-mono">{c.after || "(blank)"}</td>
                        <td className="text-muted-foreground">{c.note ?? ""}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {list.length > 50 && (
                  <p className="mt-1 text-xs text-muted-foreground">
                    Showing 50 of {list.length}. Download the full log below.
                  </p>
                )}
              </div>
            </details>
          ))}
        </div>
      )}

      {warnings.length > 0 && (
        <div className="mt-4">
          <h4 className="text-sm font-semibold">Needs a human look</h4>
          <ul className="mt-1 space-y-1 text-sm">
            {warnings.slice(0, 25).map((f, i) => (
              <li key={i} className="rounded-md bg-destructive/10 px-3 py-1.5 text-destructive">
                {f.row ? `Row ${f.row} · ` : ""}
                {f.message}
              </li>
            ))}
          </ul>
          {warnings.length > 25 && (
            <p className="mt-1 text-xs text-muted-foreground">
              {warnings.length - 25} more in the log download.
            </p>
          )}
        </div>
      )}
      {changes.length === 0 && warnings.length === 0 && prepNotes.length === 0 && (
        <p className="mt-4 text-sm text-status-green">
          This file was already clean. Nothing needed changing.
        </p>
      )}
    </div>
  );
}
