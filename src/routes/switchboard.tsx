import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useMemo, useState } from "react";
import { AppShell } from "@/components/lg/Shell";
import { Advisory } from "@/components/lg/Badges";
import {
  toStatisticsCsv,
  type SwitchboardBatchSummary,
  type SwitchboardDashboard,
  type SwitchboardImportIssue,
} from "@/data/switchboard";
import { PipelineWorkbench, type StagePayload } from "@/components/lg/PipelineWorkbench";
import { SignInForm } from "@/components/lg/SignInForm";
import { SUPABASE_CONFIGURED, useSession } from "@/lib/use-session";
import {
  approveSwitchboardImport,
  getSwitchboardImportIssues,
  getSwitchboardDashboard,
  getSwitchboardRole,
  listSwitchboardBatches,
  rejectSwitchboardImport,
  stageSwitchboardImport,
} from "@/lib/switchboard.functions";
import { listActiveFarmerIds } from "@/lib/farmer-profiles.functions";

export const Route = createFileRoute("/switchboard")({
  head: () => ({
    meta: [
      { title: "Data Switchboard — LocalGrow" },
      {
        name: "description",
        content:
          "Stage, validate, approve and trace agricultural data imports and approved outputs.",
      },
    ],
  }),
  component: Switchboard,
});

function Switchboard() {
  const { session, userId, loading: authLoading, signOut: signOutSession } = useSession();
  const [role, setRole] = useState<"operator" | "admin" | "partner_viewer" | null>(null);
  const [batches, setBatches] = useState<SwitchboardBatchSummary[]>([]);
  const [activeFarmerIds, setActiveFarmerIds] = useState<string[]>([]);
  const [farmerIdsError, setFarmerIdsError] = useState("");
  const [issuesByBatch, setIssuesByBatch] = useState<Record<string, SwitchboardImportIssue[]>>({});
  const [dashboard, setDashboard] = useState<SwitchboardDashboard | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const getRole = useServerFn(getSwitchboardRole);
  const getDashboard = useServerFn(getSwitchboardDashboard);
  const getBatches = useServerFn(listSwitchboardBatches);
  const getIssues = useServerFn(getSwitchboardImportIssues);
  const getFarmerIds = useServerFn(listActiveFarmerIds);
  const stage = useServerFn(stageSwitchboardImport);
  const approve = useServerFn(approveSwitchboardImport);
  const reject = useServerFn(rejectSwitchboardImport);

  useEffect(() => {
    if (!userId) {
      setRole(null);
      setDashboard(null);
      setBatches([]);
      setActiveFarmerIds([]);
      setFarmerIdsError("");
      setIssuesByBatch({});
      return;
    }
    let active = true;
    setBusy(true);
    setError("");
    setFarmerIdsError("");
    void (async () => {
      try {
        const nextRole = await getRole();
        if (!active) return;
        setRole(nextRole);
        if (!nextRole) {
          setActiveFarmerIds([]);
          return;
        }
        const nextDashboard = await getDashboard();
        if (!active) return;
        setDashboard(nextDashboard);
        if (nextRole === "operator" || nextRole === "admin") {
          try {
            setActiveFarmerIds(await getFarmerIds());
          } catch (registryError) {
            if (active) {
              setActiveFarmerIds([]);
              setFarmerIdsError(
                registryError instanceof Error
                  ? registryError.message
                  : "Could not load active farmer IDs.",
              );
            }
          }
          setBatches(await getBatches());
        } else {
          setActiveFarmerIds([]);
        }
      } catch (loadError) {
        if (active)
          setError(
            loadError instanceof Error ? loadError.message : "Could not load switchboard data.",
          );
      } finally {
        if (active) setBusy(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [userId, getRole, getDashboard, getBatches, getFarmerIds]);

  const canOperate = role === "operator" || role === "admin";
  const knownFarmerIds = useMemo(() => new Set(activeFarmerIds), [activeFarmerIds]);

  async function signOut() {
    setBusy(true);
    setError("");
    try {
      await signOutSession();
    } catch (signOutError) {
      setError(signOutError instanceof Error ? signOutError.message : "Could not sign out.");
    } finally {
      setBusy(false);
    }
  }

  async function stageCleaned(payload: StagePayload) {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const result = await stage({ data: payload });
      setNotice(
        result.duplicateImport
          ? `This file and mapping were already staged as batch ${result.batchId}.`
          : `Staged ${result.totalRows} cleaned rows: ${result.validRows} valid and ${result.invalidRows} with issues. Batch ${result.batchId}.`,
      );
      await refreshData();
    } catch (stageError) {
      setError(stageError instanceof Error ? stageError.message : "Could not stage this import.");
    } finally {
      setBusy(false);
    }
  }

  async function refreshData() {
    const [nextDashboard, nextBatches] = await Promise.all([
      getDashboard(),
      canOperate ? getBatches() : Promise.resolve([]),
    ]);
    setDashboard(nextDashboard);
    setBatches(nextBatches);
    if (canOperate) {
      try {
        setActiveFarmerIds(await getFarmerIds());
        setFarmerIdsError("");
      } catch (registryError) {
        setActiveFarmerIds([]);
        setFarmerIdsError(
          registryError instanceof Error
            ? registryError.message
            : "Could not load active farmer IDs.",
        );
      }
    }
  }

  async function approveBatch(batchId: string) {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const result = await approve({ data: { batchId } });
      setNotice(
        `Approved batch: ${result.acceptedRows} new records and ${result.duplicateRows} duplicates.`,
      );
      await refreshData();
    } catch (approveError) {
      setError(
        approveError instanceof Error ? approveError.message : "Could not approve this batch.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function rejectBatch(batchId: string) {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await reject({ data: { batchId } });
      setNotice("Staged batch rejected. Its source-row issues remain in the audit history.");
      await refreshData();
    } catch (rejectError) {
      setError(rejectError instanceof Error ? rejectError.message : "Could not reject this batch.");
    } finally {
      setBusy(false);
    }
  }

  async function reviewBatchIssues(batchId: string) {
    if (issuesByBatch[batchId]) {
      setIssuesByBatch((current) => {
        const next = { ...current };
        delete next[batchId];
        return next;
      });
      return;
    }
    setBusy(true);
    setError("");
    try {
      const issues = await getIssues({ data: { batchId } });
      setIssuesByBatch((current) => ({ ...current, [batchId]: issues }));
    } catch (issueError) {
      setError(
        issueError instanceof Error
          ? issueError.message
          : "Could not load import validation issues.",
      );
    } finally {
      setBusy(false);
    }
  }

  function downloadStatistics() {
    if (!dashboard) return;
    const csv = toStatisticsCsv(dashboard.statisticsObservations);
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "localgrow-statistics-observations.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <AppShell
      role="switchboard"
      wide
      title="Data Switchboard"
      subtitle="Map approved inputs to LocalGrow's shared agricultural data model, review quality issues, and route accepted records to traceable outputs."
      visual={{
        src: "/images/field-rows.webp",
        alt: "Aerial view of cultivated crop rows",
        caption: "Cultivated crop rows viewed from above.",
      }}
    >
      {!SUPABASE_CONFIGURED ? (
        <section className="card-surface p-5">
          <h2 className="font-semibold">Connect the data store</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Add the Supabase URL and publishable key to enable saved imports. You can still try the
            pipeline below; results stay in this browser.
          </p>
        </section>
      ) : authLoading ? (
        <p role="status" className="rounded-lg bg-surface p-4 text-sm">
          Checking sign-in…
        </p>
      ) : !session ? (
        <section className="card-surface max-w-xl p-5">
          <h2 className="font-semibold">Operator sign-in</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Sign in with an authorized Supabase account. Import data is restricted to provisioned
            switchboard operators.
          </p>
          {error && (
            <p
              role="alert"
              className="mt-3 rounded-lg bg-destructive/10 p-3 text-sm text-destructive"
            >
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
          <div className="mt-4">
            <SignInForm />
          </div>
        </section>
      ) : (
        <>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3 text-sm">
            <span>
              Signed in as <strong>{session.user.email}</strong>
              {role ? ` · ${role.replace("_", " ")}` : ""}
            </span>
            <button
              onClick={() => void signOut()}
              disabled={busy}
              className="rounded-md border px-3 py-1.5 text-xs font-semibold"
            >
              Sign out
            </button>
          </div>
          {error && (
            <p
              role="alert"
              className="mb-4 rounded-lg bg-destructive/10 p-3 text-sm text-destructive"
            >
              {error}
            </p>
          )}
          {notice && (
            <p
              role="status"
              className="mb-4 rounded-lg bg-status-green-soft p-3 text-sm text-status-green"
            >
              {notice}
            </p>
          )}
          {busy && (
            <p role="status" className="mb-4 text-xs text-muted-foreground">
              Working…
            </p>
          )}

          {role === null ? (
            <section className="card-surface p-5">
              <h2 className="font-semibold">Account not provisioned</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Ask a Supabase project administrator to assign your user ID a switchboard role in
                <code className="mx-1">switchboard_members</code>. No import access is granted by
                signing in alone.
              </p>
            </section>
          ) : (
            <>
              <section className="mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  ["Import batches", dashboard?.batchCounts.total ?? 0],
                  ["Staged", dashboard?.batchCounts.staged ?? 0],
                  ["Approved", dashboard?.batchCounts.approved ?? 0],
                  ["Rejected", dashboard?.batchCounts.rejected ?? 0],
                ].map(([label, count]) => (
                  <div key={label} className="card-surface p-4">
                    <p className="text-xs uppercase tracking-wide text-muted-foreground">{label}</p>
                    <p className="mt-1 font-display text-2xl font-semibold">{count}</p>
                  </div>
                ))}
              </section>

              {canOperate && (
                <>
                  {farmerIdsError && (
                    <p
                      role="alert"
                      className="mb-4 rounded-lg bg-destructive/10 p-4 text-sm text-destructive"
                    >
                      Active farmer IDs could not be loaded: {farmerIdsError}. Production CSVs
                      cannot be validated until the farmer registry is available.
                    </p>
                  )}
                  <PipelineWorkbench
                    busy={busy}
                    knownFarmerIds={knownFarmerIds}
                    onStage={stageCleaned}
                  />
                </>
              )}

              <section className="mb-6">
                <h2 className="mb-3 text-lg font-semibold">Import history</h2>
                {batches.length === 0 ? (
                  <p className="rounded-lg bg-surface p-4 text-sm text-muted-foreground">
                    No import batches are available.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {batches.map((batch) => (
                      <article
                        key={batch.id}
                        className="card-surface flex flex-wrap items-center gap-3 p-4"
                      >
                        <div className="min-w-60 flex-1">
                          <p className="font-semibold">{batch.file_name}</p>
                          <p className="text-xs text-muted-foreground">
                            {batch.source_id} · {batch.dataset_key} ·{" "}
                            {new Date(batch.created_at).toLocaleString()}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Created by {batch.created_by.slice(0, 8)}
                            {batch.approved_by && batch.approved_at
                              ? ` · approved by ${batch.approved_by.slice(0, 8)} at ${new Date(batch.approved_at).toLocaleString()}`
                              : ""}
                            {batch.rejected_by && batch.rejected_at
                              ? ` · rejected by ${batch.rejected_by.slice(0, 8)} at ${new Date(batch.rejected_at).toLocaleString()}`
                              : ""}
                          </p>
                          <p className="mt-1 text-xs text-muted-foreground">
                            Mapped columns:{" "}
                            {Object.entries(batch.source_mapping)
                              .map(([field, column]) => `${field} ← ${column}`)
                              .join(" · ")}
                          </p>
                          <p className="mt-1 text-xs text-muted-foreground">
                            {batch.valid_rows} valid · {batch.invalid_rows} with issues ·{" "}
                            {batch.approved_rows} accepted · {batch.duplicate_rows} duplicates
                          </p>
                        </div>
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${batch.status === "approved" ? "bg-status-green-soft text-status-green" : batch.status === "rejected" ? "bg-status-red-soft text-status-red" : "bg-status-amber-soft text-status-amber"}`}
                        >
                          {batch.status}
                        </span>
                        {canOperate && batch.status === "staged" && (
                          <div className="flex gap-2">
                            <button
                              onClick={() => void approveBatch(batch.id)}
                              disabled={busy || batch.invalid_rows > 0}
                              title={
                                batch.invalid_rows > 0
                                  ? "Correct the CSV and stage a new batch; this batch contains invalid rows."
                                  : undefined
                              }
                              className="rounded-md bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground disabled:opacity-50"
                            >
                              Approve clean batch
                            </button>
                            <button
                              onClick={() => void rejectBatch(batch.id)}
                              disabled={busy}
                              className="rounded-md border px-3 py-1.5 text-xs font-semibold"
                            >
                              Reject
                            </button>
                          </div>
                        )}
                        {canOperate && batch.invalid_rows > 0 && (
                          <button
                            onClick={() => void reviewBatchIssues(batch.id)}
                            disabled={busy}
                            aria-expanded={Boolean(issuesByBatch[batch.id])}
                            className="rounded-md border px-3 py-1.5 text-xs font-semibold disabled:opacity-50"
                          >
                            {issuesByBatch[batch.id]
                              ? "Hide row issues"
                              : `Review ${batch.invalid_rows} invalid rows`}
                          </button>
                        )}
                        {issuesByBatch[batch.id] && (
                          <div className="w-full rounded-lg bg-surface p-3 text-xs">
                            <h3 className="font-semibold">Validation issues</h3>
                            <ul className="mt-2 space-y-1">
                              {issuesByBatch[batch.id]?.map((row) => (
                                <li key={row.row_number}>
                                  <strong>Row {row.row_number}:</strong> {row.issues.join(" ")}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </article>
                    ))}
                  </div>
                )}
              </section>

              <section className="card-surface mb-5 p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="font-semibold">Approved outputs</h2>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Statistics rows remain aggregate observations; production volumes are
                      summarized by crop and harvest month.
                    </p>
                  </div>
                  {dashboard && dashboard.statisticsObservations.length > 0 && (
                    <button
                      onClick={downloadStatistics}
                      className="rounded-md border px-3 py-1.5 text-xs font-semibold"
                    >
                      Download aggregate CSV
                    </button>
                  )}
                </div>
                <div className="mt-4 grid gap-5 lg:grid-cols-2">
                  <div>
                    <h3 className="text-sm font-semibold">Statistics Botswana observations</h3>
                    {dashboard?.statisticsObservations.length ? (
                      <div className="mt-2 max-h-80 overflow-auto">
                        <table className="w-full text-left text-xs">
                          <thead className="sticky top-0 bg-surface">
                            <tr>
                              {[
                                "Geography",
                                "Period",
                                "Indicator",
                                "Value",
                                "Unit",
                                "Source / as of",
                                "Batch / row",
                              ].map((item) => (
                                <th key={item} className="px-2 py-2">
                                  {item}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {dashboard.statisticsObservations.map((item) => (
                              <tr key={`${item.batchId}-${item.sourceRow}`} className="border-t">
                                <td className="px-2 py-2">{item.geography}</td>
                                <td className="px-2 py-2">{item.period}</td>
                                <td className="px-2 py-2">{item.indicator}</td>
                                <td className="px-2 py-2">{item.value}</td>
                                <td className="px-2 py-2">{item.unit}</td>
                                <td className="px-2 py-2">
                                  {item.source} ·{" "}
                                  {item.asOf ? new Date(item.asOf).toLocaleDateString() : "unknown"}
                                </td>
                                <td className="px-2 py-2">
                                  {item.batchId.slice(0, 8)} · {item.sourceRow}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <p className="mt-2 text-sm text-muted-foreground">
                        No approved Statistics Botswana observations yet.
                      </p>
                    )}
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold">LocalGrow forecast supply</h3>
                    {dashboard?.productionByCropAndMonth.length ? (
                      <ul className="mt-2 divide-y text-sm">
                        {dashboard.productionByCropAndMonth.map((item) => (
                          <li
                            key={`${item.crop}-${item.harvestMonth}`}
                            className="flex flex-wrap justify-between gap-2 py-2"
                          >
                            <span>
                              {item.crop} · {item.harvestMonth}
                              <span className="block text-xs text-muted-foreground">
                                {item.source} · latest approval{" "}
                                {item.asOf ? new Date(item.asOf).toLocaleDateString() : "unknown"} ·
                                calculation v{item.calculationVersion}
                              </span>
                            </span>
                            <span>
                              {item.cycles} cycles · {item.forecastKg.toLocaleString()} kg
                            </span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="mt-2 text-sm text-muted-foreground">
                        No approved production cycles yet.
                      </p>
                    )}
                  </div>
                </div>
                <p className="mt-4 text-xs text-muted-foreground">
                  Approved, mapped records retain their source lineage.
                </p>
              </section>
              <Advisory>
                Only mapped columns are uploaded. Confirm source permissions before import;
                aggregate statistics and farmer-linked records remain separate.
              </Advisory>
            </>
          )}
        </>
      )}
    </AppShell>
  );
}
