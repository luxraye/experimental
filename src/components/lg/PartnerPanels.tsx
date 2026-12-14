import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
} from "recharts";
import { FlaskConical, BarChart3, Users, TrendingUp, LandPlot } from "lucide-react";
import { LAB_TESTS } from "@/data/compliance";
import {
  IMPORT_SUBSTITUTION_SCENARIO,
  LAND_ACTIVATION_TARGET,
  officerActivity,
  subsidyRoiSeries,
} from "@/data/phl";
import { farmerById, type Farmer } from "@/data/mock";
import { LabBadge } from "./Compliance";
import { BlindHarvestRiskTracker } from "./PhlRisk";

export function MolaPanel({ farmers }: { farmers: Farmer[] }) {
  const roi = subsidyRoiSeries(farmers);
  const current = roi[1]!;
  return (
    <div className="space-y-5">
      <section className="card-surface p-5" aria-label="MoLA subsidy return on investment">
        <h2 className="flex items-center gap-2 text-xl font-semibold">
          <TrendingUp className="size-5 text-primary" />
          Subsidy ROI — Not Ready to NARDI Compliant
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Ministry of Lands and Agriculture · programme farmers in the current portfolio filter.
        </p>
        <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_240px]">
          <div
            className="h-72 w-full min-w-0"
            role="img"
            aria-label={`Sample subsidy progress: ${current.nardiCompliant} farmers buyer-ready with a passed lab test.`}
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={roi} margin={{ top: 10, right: 12, bottom: 5, left: 0 }}>
                <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" />
                <XAxis dataKey="stage" stroke="var(--muted-foreground)" />
                <YAxis allowDecimals={false} stroke="var(--muted-foreground)" width={35} />
                <Tooltip
                  contentStyle={{
                    background: "var(--card)",
                    borderColor: "var(--border)",
                    color: "var(--foreground)",
                  }}
                />
                <Legend />
                <Bar
                  dataKey="notReady"
                  name="Not Ready"
                  fill="var(--status-amber)"
                  radius={[4, 4, 0, 0]}
                  isAnimationActive={false}
                />
                <Bar
                  dataKey="nardiCompliant"
                  name="NARDI test passed"
                  fill="var(--status-green)"
                  radius={[4, 4, 0, 0]}
                  isAnimationActive={false}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="rounded-lg bg-leaf-soft p-4">
            <LandPlot className="size-6 text-primary" />
            <h3 className="mt-3 text-sm font-semibold">Land Activation metric</h3>
            <p className="mt-2 font-display text-2xl font-semibold">
              {LAND_ACTIVATION_TARGET.baselineHa} ha → {LAND_ACTIVATION_TARGET.targetHa}+ ha
            </p>
            <p className="mt-2 text-xs text-muted-foreground">
              Scenario target; profile data is shown separately.
            </p>
          </div>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">
          Transitions assume enrolment at “Not ready”; passed tests describe crop batches, not farm
          certification.
        </p>
      </section>
      <BlindHarvestRiskTracker farmers={farmers} />
      <OfficerActivityPanel farmers={farmers} />
    </div>
  );
}

export function StatisticsPanel() {
  return (
    <section
      className="card-surface p-5"
      aria-label="Statistics Botswana import substitution scenario"
    >
      <h2 className="flex items-center gap-2 text-xl font-semibold">
        <BarChart3 className="size-5 text-status-blue" />
        Import Substitution Scenario
      </h2>
      <p className="mt-2 text-sm text-muted-foreground">
        National price and local-supply scenario.
      </p>
      <div
        className="mt-5 h-80 w-full min-w-0"
        role="img"
        aria-label="Scenario model: imported horticulture CPI falls from 12.4% to 7.2% as local supply rises from zero to thirty tonnes."
      >
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={IMPORT_SUBSTITUTION_SCENARIO}
            margin={{ top: 10, right: 12, bottom: 10, left: 0 }}
          >
            <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" />
            <XAxis dataKey="month" stroke="var(--muted-foreground)" />
            <YAxis yAxisId="cpi" unit="%" stroke="var(--status-blue)" width={44} />
            <YAxis
              yAxisId="supply"
              orientation="right"
              unit=" t"
              stroke="var(--primary)"
              width={50}
            />
            <Tooltip
              contentStyle={{
                background: "var(--card)",
                borderColor: "var(--border)",
                color: "var(--foreground)",
              }}
            />
            <Legend />
            <Line
              yAxisId="cpi"
              type="monotone"
              dataKey="importedCpiPercent"
              name="Imported vegetables CPI %"
              stroke="var(--status-blue)"
              strokeWidth={2}
              isAnimationActive={false}
            />
            <Line
              yAxisId="supply"
              type="monotone"
              dataKey="verifiedSupplyTonnes"
              name="Modelled local supply (t)"
              stroke="var(--primary)"
              strokeWidth={2}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <p className="mt-3 text-xs text-muted-foreground">
        June–November 2026 model; not official Statistics Botswana observations.
      </p>
    </section>
  );
}

export function OfficerActivityPanel({ farmers }: { farmers: Farmer[] }) {
  const activity = officerActivity(farmers);
  return (
    <section className="border-y py-5" aria-label="Extension officer activity">
      <h2 className="flex items-center gap-2 text-xl font-semibold">
        <Users className="size-5 text-primary" />
        Extension Officer Activity
      </h2>
      <p className="mt-2 text-xs text-muted-foreground">
        Estimated onboarding attribution and PHL prevention for farmers in view.
      </p>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-96 text-left text-sm">
          <thead className="text-xs text-muted-foreground">
            <tr>
              <th className="py-2">Officer</th>
              <th>Farmers onboarded</th>
              <th>Estimated PHL prevented</th>
            </tr>
          </thead>
          <tbody>
            {activity.map((officer) => (
              <tr key={officer.name} className="border-t">
                <td className="py-3 font-medium">{officer.name}</td>
                <td>{officer.onboarded}</td>
                <td>BWP {officer.estimatedPhlBwp.toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-xs text-muted-foreground">
        Onboarding is attributed by district; PHL estimates use the 30% loss model.
      </p>
    </section>
  );
}

export function LabFeedPanel({ farmers }: { farmers: Farmer[] }) {
  const tests = LAB_TESTS.filter((test) => farmers.some((f) => f.id === test.farmerId)).sort(
    (a, b) => b.date.localeCompare(a.date),
  );
  return (
    <section className="card-surface p-5" aria-label="NARDI laboratory testing feed">
      <h2 className="flex items-center gap-2 text-xl font-semibold">
        <FlaskConical className="size-5 text-primary" />
        NARDI Laboratory Testing Feed
      </h2>
      <p className="mt-2 text-xs text-muted-foreground">
        Sample records · updated 10 November 2026.
      </p>
      <div className="mt-4 divide-y">
        {tests.map((test) => (
          <article key={test.id} className="flex flex-wrap items-start justify-between gap-3 py-4">
            <div>
              <h3 className="text-sm font-semibold">
                {farmerById(test.farmerId).name} · {test.crop}
              </h3>
              <p className="mt-1 text-xs text-muted-foreground">
                {test.id} · Batch {test.batch} · {test.date}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">{test.note}</p>
            </div>
            <LabBadge status={test.status} />
          </article>
        ))}
        {tests.length === 0 && (
          <p className="py-5 text-sm text-muted-foreground">
            No sample lab records for these farmers.
          </p>
        )}
      </div>
    </section>
  );
}
