import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useCallback, useEffect, useState } from "react";
import { AppShell } from "@/components/lg/Shell";
import type { ProductionBoardItem } from "@/data/switchboard";
import { getApprovedProductionBoard } from "@/lib/switchboard.functions";
import { SUPABASE_CONFIGURED, useSession } from "@/lib/use-session";

export const Route = createFileRoute("/production")({
  head: () => ({
    meta: [{ title: "Production board — LocalGrow" }, { name: "robots", content: "noindex" }],
  }),
  component: Production,
});

function Production() {
  const loadBoard = useServerFn(getApprovedProductionBoard);
  const { session, loading: sessionLoading } = useSession();
  const [items, setItems] = useState<ProductionBoardItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setItems(await loadBoard());
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Could not load approved production records.",
      );
    } finally {
      setLoading(false);
    }
  }, [loadBoard]);

  useEffect(() => {
    if (!SUPABASE_CONFIGURED || sessionLoading || !session) return;
    void refresh();
  }, [refresh, session, sessionLoading]);

  return (
    <AppShell
      role="farmer"
      wide
      title="Production board"
      subtitle="Approved crop and harvest-window totals from connected production records."
    >
      <section className="card-surface overflow-hidden" aria-labelledby="production-board-title">
        <div className="border-b p-5">
          <h2 id="production-board-title" className="font-display text-xl font-semibold">
            Approved production forecasts
          </h2>
          <p className="mt-1 max-w-3xl text-sm leading-relaxed text-muted-foreground">
            Only approved production CSVs appear here. Figures are grouped by crop and harvest
            month; individual farmer identities are not disclosed on this board.
          </p>
        </div>

        {loading ? (
          <div className="space-y-3 p-5" aria-hidden="true">
            <div className="h-4 w-2/5 animate-pulse rounded bg-muted" />
            <div className="h-10 animate-pulse rounded bg-muted" />
            <div className="h-10 animate-pulse rounded bg-muted" />
            <p className="sr-only" role="status">
              Loading approved production forecasts…
            </p>
          </div>
        ) : error ? (
          <div className="p-5">
            <p role="alert" className="rounded-lg bg-destructive/10 p-4 text-sm text-destructive">
              {error}
            </p>
            <button
              type="button"
              onClick={() => void refresh()}
              className="mt-3 min-h-10 rounded-lg border px-4 py-2 text-sm font-semibold hover:bg-muted"
            >
              Try again
            </button>
          </div>
        ) : items.length === 0 ? (
          <p className="p-5 text-sm text-muted-foreground">
            No approved production cycles are available yet. An operator can import and approve a
            LocalGrow production CSV; the approved crop and harvest-month totals will appear here.
          </p>
        ) : (
          <>
            <div className="hidden md:block">
              <table className="w-full table-fixed text-left text-sm">
                <thead className="bg-surface text-xs uppercase tracking-wide text-muted-foreground">
                  <tr>
                    <th scope="col" className="w-[28%] px-4 py-3 font-semibold">
                      Crop
                    </th>
                    <th scope="col" className="w-[20%] px-4 py-3 font-semibold">
                      Harvest month
                    </th>
                    <th scope="col" className="w-[13%] px-4 py-3 text-right font-semibold">
                      Cycles
                    </th>
                    <th scope="col" className="w-[17%] px-4 py-3 text-right font-semibold">
                      Forecast kg
                    </th>
                    <th scope="col" className="w-[22%] px-4 py-3 font-semibold">
                      Source and approval
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item) => (
                    <tr key={`${item.crop}-${item.harvestMonth}`} className="border-t">
                      <td className="break-words px-4 py-3 align-top font-medium">{item.crop}</td>
                      <td className="break-words px-4 py-3 align-top">
                        {formatHarvestMonth(item.harvestMonth)}
                      </td>
                      <td className="px-4 py-3 text-right align-top tabular-nums">
                        {formatNumber(item.cycles)}
                      </td>
                      <td className="px-4 py-3 text-right align-top font-semibold tabular-nums">
                        {formatNumber(item.forecastKg)}
                      </td>
                      <td className="break-words px-4 py-3 align-top text-muted-foreground">
                        <p>{item.source}</p>
                        <p className="mt-0.5 text-xs">
                          Approved {formatApprovalDate(item.asOf)} · calculation v
                          {item.calculationVersion}
                        </p>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <ul className="divide-y md:hidden">
              {items.map((item) => (
                <li key={`${item.crop}-${item.harvestMonth}`} className="space-y-3 p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <h3 className="break-words font-semibold">{item.crop}</h3>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {formatHarvestMonth(item.harvestMonth)}
                      </p>
                    </div>
                    <p className="shrink-0 text-right">
                      <span className="block font-semibold tabular-nums">
                        {formatNumber(item.forecastKg)} kg
                      </span>
                      <span className="text-xs text-muted-foreground">forecast</span>
                    </p>
                  </div>
                  <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
                    <div>
                      <dt className="text-muted-foreground">Cycles</dt>
                      <dd className="mt-0.5 font-medium tabular-nums">
                        {formatNumber(item.cycles)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-muted-foreground">Approved</dt>
                      <dd className="mt-0.5 font-medium">{formatApprovalDate(item.asOf)}</dd>
                    </div>
                    <div className="col-span-2 min-w-0">
                      <dt className="text-muted-foreground">Source</dt>
                      <dd className="mt-0.5 break-words font-medium">
                        {item.source} · calculation v{item.calculationVersion}
                      </dd>
                    </div>
                  </dl>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>
    </AppShell>
  );
}

function formatNumber(value: number) {
  return new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 }).format(value);
}

function formatHarvestMonth(value: string) {
  const date = new Date(`${value}-01T00:00:00.000Z`);
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat(undefined, {
        month: "long",
        year: "numeric",
        timeZone: "UTC",
      }).format(date);
}

function formatApprovalDate(value: string | null) {
  if (!value) return "date unavailable";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "date unavailable"
    : new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(date);
}
