import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import type { SwitchboardDashboard } from "@/data/switchboard";
import { getSwitchboardDashboard } from "@/lib/switchboard.functions";
import { SUPABASE_CONFIGURED, useSession } from "@/lib/use-session";

type SwitchboardPortfolioPanelProps = {
  variant?: "institution" | "production";
};

export function SwitchboardPortfolioPanel({
  variant = "institution",
}: SwitchboardPortfolioPanelProps) {
  const loadDashboard = useServerFn(getSwitchboardDashboard);
  const { session, loading: sessionLoading, error: sessionError } = useSession();
  const [dashboard, setDashboard] = useState<SwitchboardDashboard | null>(null);
  const [status, setStatus] = useState<
    "loading" | "ready" | "unconfigured" | "signed_out" | "error"
  >(SUPABASE_CONFIGURED ? "loading" : "unconfigured");
  const [error, setError] = useState("");
  const productionView = variant === "production";

  useEffect(() => {
    let active = true;
    if (!SUPABASE_CONFIGURED) return;
    if (sessionLoading) return;
    if (!session) {
      if (active) {
        setError("");
        setStatus(sessionError ? "error" : "signed_out");
        if (sessionError) setError("We couldn't check your sign-in session. Try again.");
      }
      return () => {
        active = false;
      };
    }

    void loadDashboard()
      .then((result) => {
        if (active) {
          setDashboard(result);
          setStatus("ready");
        }
      })
      .catch((loadError: unknown) => {
        if (active) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Could not load approved switchboard outputs.",
          );
          setStatus("error");
        }
      });

    return () => {
      active = false;
    };
  }, [loadDashboard, session, sessionError, sessionLoading]);

  return (
    <section className="card-surface mb-5 p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-semibold">
            {productionView ? "Approved forecast supply" : "Approved switchboard data"}
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            {productionView
              ? "Approved crop/month aggregates from the shared switchboard calculation. These are not linked to the farmer-level example rows below."
              : "Persisted, approved imports shared with authorized institutional viewers. Production summaries use calculation version 1."}
          </p>
        </div>
        <Link to="/switchboard" className="rounded-md border px-3 py-1.5 text-xs font-semibold">
          Open switchboard
        </Link>
      </div>

      {status === "loading" && (
        <p role="status" className="mt-4 text-sm text-muted-foreground">
          Loading approved outputs…
        </p>
      )}
      {status === "unconfigured" && (
        <p className="mt-4 text-sm text-muted-foreground">
          No connected pilot data store is configured. This panel will show approved imports after
          Supabase is connected.
        </p>
      )}
      {status === "signed_out" && (
        <p className="mt-4 text-sm text-muted-foreground">
          Sign in through the Data Switchboard with an authorized account to view persisted outputs.
        </p>
      )}
      {status === "error" && (
        <p role="alert" className="mt-4 text-sm text-destructive">
          {error}
        </p>
      )}
      {status === "ready" &&
        dashboard &&
        (productionView ? (
          <ProductionOutputList items={dashboard.productionByCropAndMonth} />
        ) : (
          <>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              <div className="rounded-lg bg-surface p-3">
                <p className="text-xs text-muted-foreground">Approved batches</p>
                <p className="mt-1 font-display text-2xl font-semibold">
                  {dashboard.batchCounts.approved}
                </p>
              </div>
              <div className="rounded-lg bg-surface p-3">
                <p className="text-xs text-muted-foreground">Statistics observations</p>
                <p className="mt-1 font-display text-2xl font-semibold">
                  {dashboard.statisticsObservations.length}
                </p>
              </div>
              <div className="rounded-lg bg-surface p-3">
                <p className="text-xs text-muted-foreground">Production crop-month groups</p>
                <p className="mt-1 font-display text-2xl font-semibold">
                  {dashboard.productionByCropAndMonth.length}
                </p>
              </div>
            </div>
            <div className="mt-4 grid gap-5 lg:grid-cols-2">
              <div>
                <h3 className="text-sm font-semibold">Statistics observations</h3>
                {dashboard.statisticsObservations.length ? (
                  <ul className="mt-2 divide-y text-sm">
                    {dashboard.statisticsObservations.slice(0, 5).map((item) => (
                      <li key={`${item.batchId}-${item.sourceRow}`} className="py-2">
                        <p>
                          {item.indicator} · {item.geography} · {item.period}:{" "}
                          {item.value.toLocaleString()} {item.unit}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {item.source} · batch {item.batchId.slice(0, 8)} row {item.sourceRow}
                        </p>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-2 text-sm text-muted-foreground">
                    No approved Statistics Botswana observations.
                  </p>
                )}
              </div>
              <div>
                <h3 className="text-sm font-semibold">LocalGrow forecast supply</h3>
                {dashboard.productionByCropAndMonth.length ? (
                  <ul className="mt-2 divide-y text-sm">
                    {dashboard.productionByCropAndMonth.slice(0, 5).map((item) => (
                      <li key={`${item.crop}-${item.harvestMonth}`} className="py-2">
                        <p>
                          {item.crop} · {item.harvestMonth}: {item.forecastKg.toLocaleString()} kg
                          across {item.cycles} cycles
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {item.source} · latest approval{" "}
                          {item.asOf ? new Date(item.asOf).toLocaleDateString() : "unknown"} ·
                          calculation v{item.calculationVersion}
                        </p>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-2 text-sm text-muted-foreground">
                    No approved LocalGrow production cycles.
                  </p>
                )}
              </div>
            </div>
          </>
        ))}
    </section>
  );
}

function ProductionOutputList({
  items,
}: {
  items: SwitchboardDashboard["productionByCropAndMonth"];
}) {
  if (!items.length) {
    return (
      <p className="mt-4 text-sm text-muted-foreground">
        No approved LocalGrow production cycles are available yet.
      </p>
    );
  }

  return (
    <div className="mt-4">
      <p className="mb-3 text-xs text-muted-foreground">
        Aggregate only · farmer identities are not matched or exposed in this view.
      </p>
      <ul className="divide-y border-y">
        {items.map((item) => (
          <li
            key={`${item.crop}-${item.harvestMonth}`}
            className="grid gap-2 py-3 text-sm sm:grid-cols-[minmax(0,1fr)_auto_auto]"
          >
            <div>
              <p className="font-semibold">
                {item.crop} · {item.harvestMonth}
              </p>
              <p className="text-xs text-muted-foreground">
                {item.source} · latest approval{" "}
                {item.asOf ? new Date(item.asOf).toLocaleDateString() : "unknown"} · calculation v
                {item.calculationVersion}
              </p>
            </div>
            <p className="text-muted-foreground">{item.cycles} cycles</p>
            <p className="font-semibold sm:text-right">{item.forecastKg.toLocaleString()} kg</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
