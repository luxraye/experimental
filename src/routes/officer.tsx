import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { ClipboardCheck, Plus, Save } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/lg/Shell";
import { Advisory, ReadinessBadge } from "@/components/lg/Badges";
import { BlindHarvestRiskTracker, PhlRiskBadge } from "@/components/lg/PhlRisk";
import { Progress } from "@/components/ui/progress";
import { formatLand, landUtilization } from "@/data/land";
import { DIMENSIONS, dimStatus, type DimStatus, type Farmer } from "@/data/mock";
import {
  EXTENSION_OFFICER,
  OFFICER_VERIFICATIONS,
  URGENT_VISITS,
  assessmentCompletion,
  assignedFarmers,
  dataQuality,
  phlRisk,
  type PhlRisk,
} from "@/data/phl";

export const Route = createFileRoute("/officer")({
  head: () => ({
    meta: [
      { title: "Extension Officer field audits — LocalGrow" },
      {
        name: "description",
        content:
          "Mobile-friendly assigned farmer list, land-use checks, eight-dimension field audits and Blind Harvest Risk tracking.",
      },
      { property: "og:title", content: "Extension Officer field audits — LocalGrow" },
      {
        property: "og:description",
        content:
          "Collect farm evidence and log readiness and PHL risk without placing data-entry burden on farmers.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Officer,
});

type AuditDimension = Exclude<DimStatus, "unassessed">;
interface FieldAudit {
  id: string;
  farmerId: string;
  crop: string;
  totalHeld: number;
  active: number;
  dimensions: Record<string, AuditDimension>;
  risk: PhlRisk;
  date: string;
}

const STEPS = ["Farmer", "Crop", "Land", "Readiness", "PHL risk"];

function FieldAuditForm({
  farmers,
  onSave,
  onCancel,
}: {
  farmers: Farmer[];
  onSave: (audit: FieldAudit) => void;
  onCancel: () => void;
}) {
  const first = farmers[0]!;
  const [step, setStep] = useState(1);
  const [farmerId, setFarmerId] = useState(first.id);
  const [crop, setCrop] = useState(first.crops[0] ?? "");
  const [totalHeld, setTotalHeld] = useState(first.totalLandHeldHa);
  const [active, setActive] = useState(first.activelyCultivatedHa);
  const [dimensions, setDimensions] = useState<Record<string, AuditDimension>>(
    () =>
      Object.fromEntries(
        DIMENSIONS.map((d) => [
          d.id,
          dimStatus(first, d.id) === "unassessed" ? "not_met" : dimStatus(first, d.id),
        ]),
      ) as Record<string, AuditDimension>,
  );
  const [risk, setRisk] = useState<PhlRisk>(phlRisk(first));
  const selected = farmers.find((farmer) => farmer.id === farmerId) ?? first;
  const landInvalid = totalHeld <= 0 || active < 0 || active > totalHeld;

  function chooseFarmer(id: string) {
    const farmer = farmers.find((item) => item.id === id);
    if (!farmer) return;
    setFarmerId(id);
    setCrop(farmer.crops[0] ?? "");
    setTotalHeld(farmer.totalLandHeldHa);
    setActive(farmer.activelyCultivatedHa);
    setDimensions(
      Object.fromEntries(
        DIMENSIONS.map((d) => [
          d.id,
          dimStatus(farmer, d.id) === "unassessed" ? "not_met" : dimStatus(farmer, d.id),
        ]),
      ) as Record<string, AuditDimension>,
    );
    setRisk(phlRisk(farmer));
  }

  function submit() {
    if (landInvalid) {
      setStep(3);
      return;
    }
    onSave({
      id: `audit-${Date.now()}`,
      farmerId,
      crop,
      totalHeld,
      active,
      dimensions,
      risk,
      date: new Date().toISOString().slice(0, 10),
    });
  }

  return (
    <section
      id="field-audit"
      className="card-surface mb-6 p-4 sm:p-5"
      aria-label="Conduct Field Audit"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold">Conduct Field Audit</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Session-only field record · no database changes
          </p>
        </div>
        <button
          onClick={onCancel}
          className="rounded-md border px-3 py-1.5 text-xs font-semibold hover:bg-muted"
        >
          Cancel
        </button>
      </div>
      <ol className="mt-5 grid grid-cols-5 gap-1" aria-label="Audit progress">
        {STEPS.map((label, index) => (
          <li key={label} className="text-center">
            <span
              className={`mx-auto grid size-7 place-items-center rounded-full text-xs font-semibold ${index + 1 <= step ? "bg-primary text-primary-foreground" : "bg-surface-2 text-muted-foreground"}`}
            >
              {index + 1}
            </span>
            <span className="mt-1 hidden text-xs text-muted-foreground sm:block">{label}</span>
          </li>
        ))}
      </ol>

      <div className="mt-6 rounded-lg bg-surface p-4">
        {step === 1 && (
          <label className="block text-sm">
            <span className="font-semibold">1. Select Farmer</span>
            <select
              className="field mt-2"
              value={farmerId}
              onChange={(event) => chooseFarmer(event.target.value)}
            >
              {farmers.map((farmer) => (
                <option key={farmer.id} value={farmer.id}>
                  {farmer.name} · {farmer.location}
                </option>
              ))}
            </select>
          </label>
        )}
        {step === 2 && (
          <label className="block text-sm">
            <span className="font-semibold">2. Select Crop</span>
            <select
              className="field mt-2"
              value={crop}
              onChange={(event) => setCrop(event.target.value)}
            >
              {selected.crops.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
            <p className="mt-2 text-xs text-muted-foreground">
              The audit applies to {selected.name}'s {crop.toLowerCase()} crop and does not create a
              lab result.
            </p>
          </label>
        )}
        {step === 3 && (
          <div>
            <h3 className="text-sm font-semibold">3. The Land Paradox</h3>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <label className="text-sm">
                Total Land Held (ha)
                <input
                  type="number"
                  min="0.01"
                  step="0.25"
                  className="field mt-1"
                  value={totalHeld}
                  onChange={(event) => setTotalHeld(event.target.valueAsNumber)}
                />
              </label>
              <label className="text-sm">
                Actively Cultivated (ha)
                <input
                  type="number"
                  min="0"
                  step="0.25"
                  className="field mt-1"
                  value={active}
                  onChange={(event) => setActive(event.target.valueAsNumber)}
                />
              </label>
            </div>
            <p className="mt-3 text-sm">
              Land utilization:{" "}
              <strong>
                {Number.isFinite(totalHeld) && totalHeld > 0
                  ? formatLand(landUtilization(totalHeld, active))
                  : "0"}
                %
              </strong>
            </p>
            {landInvalid && (
              <p role="alert" className="mt-2 text-xs font-semibold text-status-red">
                Land held must be above zero, and actively cultivated land cannot exceed land held.
              </p>
            )}
          </div>
        )}
        {step === 4 && (
          <div>
            <h3 className="text-sm font-semibold">4. Eight Readiness Dimensions checklist</h3>
            <div className="mt-3 space-y-2">
              {DIMENSIONS.map((dimension) => (
                <label
                  key={dimension.id}
                  className="grid gap-2 rounded-md bg-card p-3 text-sm sm:grid-cols-[1fr_160px] sm:items-center"
                >
                  <span>
                    <span className="font-medium">{dimension.name}</span>
                    <span className="block text-xs text-muted-foreground">
                      {dimension.evidenceExamples}
                    </span>
                  </span>
                  <select
                    aria-label={`${dimension.name} audit status`}
                    className="field"
                    value={dimensions[dimension.id]}
                    onChange={(event) =>
                      setDimensions((current) => ({
                        ...current,
                        [dimension.id]: event.target.value as AuditDimension,
                      }))
                    }
                  >
                    <option value="met">Met</option>
                    <option value="partial">Partially met</option>
                    <option value="not_met">Not met</option>
                  </select>
                </label>
              ))}
            </div>
          </div>
        )}
        {step === 5 && (
          <fieldset>
            <legend className="text-sm font-semibold">5. Log PHL Risk</legend>
            <div className="mt-3 grid gap-2 sm:grid-cols-3">
              {(["High", "Medium", "Low"] as PhlRisk[]).map((level) => (
                <label
                  key={level}
                  className={`flex cursor-pointer items-center gap-2 rounded-lg border p-3 text-sm ${risk === level ? "bg-accent font-semibold" : "bg-card"}`}
                >
                  <input
                    type="radio"
                    name="phl-risk"
                    value={level}
                    checked={risk === level}
                    onChange={() => setRisk(level)}
                  />
                  {level}
                </label>
              ))}
            </div>
            <div className="mt-4 rounded-lg bg-card p-3 text-sm">
              <p className="font-semibold">
                {selected.name} · {crop}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {formatLand(active)} of {formatLand(totalHeld)} ha active ·{" "}
                {Object.values(dimensions).filter((status) => status === "met").length} of 8
                dimensions met · {risk} PHL risk
              </p>
            </div>
          </fieldset>
        )}
      </div>

      <div className="mt-5 flex items-center justify-between gap-3">
        <button
          disabled={step === 1}
          onClick={() => setStep((current) => Math.max(1, current - 1))}
          className="rounded-lg border px-4 py-2 text-sm font-semibold disabled:opacity-40"
        >
          Back
        </button>
        {step < 5 ? (
          <button
            onClick={() => {
              if (step === 3 && landInvalid) return;
              setStep((current) => current + 1);
            }}
            className="rounded-lg bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground"
          >
            Continue
          </button>
        ) : (
          <button
            onClick={submit}
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground"
          >
            <Save className="size-4" />
            Save field audit
          </button>
        )}
      </div>
    </section>
  );
}

function Officer() {
  const farmers = assignedFarmers();
  const [auditOpen, setAuditOpen] = useState(false);
  const [audits, setAudits] = useState<FieldAudit[]>([]);
  const avgQuality = Math.round(
    farmers.reduce((sum, farmer) => sum + dataQuality(farmer), 0) / (farmers.length || 1),
  );
  const complete = farmers.filter((farmer) => assessmentCompletion(farmer) === 100).length;
  const verified = farmers.filter((farmer) => OFFICER_VERIFICATIONS[farmer.id]).length;

  function saveAudit(audit: FieldAudit) {
    setAudits((current) => [audit, ...current]);
    setAuditOpen(false);
    toast.success("Field audit saved for this session");
  }

  return (
    <AppShell
      role="officer"
      wide
      title={`Dumela, ${EXTENSION_OFFICER.name}`}
      subtitle={`${EXTENSION_OFFICER.org} · Greater Gaborone field audits`}
      actions={
        <>
          <Link
            to="/admin/onboard"
            className="rounded-lg border px-4 py-2 text-sm font-semibold hover:bg-muted"
          >
            <Plus className="mr-1 inline size-4" />
            Onboard farmer
          </Link>
          <button
            onClick={() => setAuditOpen(true)}
            className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
          >
            <ClipboardCheck className="mr-1 inline size-4" />
            Conduct Field Audit
          </button>
        </>
      }
    >
      <button
        onClick={() => setAuditOpen(true)}
        className="mb-5 flex w-full items-center justify-center gap-3 rounded-xl bg-primary px-5 py-5 text-lg font-semibold text-primary-foreground shadow-soft hover:bg-primary/90"
      >
        <ClipboardCheck className="size-7" />
        Conduct Field Audit
      </button>
      {auditOpen && (
        <FieldAuditForm farmers={farmers} onSave={saveAudit} onCancel={() => setAuditOpen(false)} />
      )}

      <div className="mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          ["Assigned farmers", `${farmers.length}`],
          ["Assessments complete", `${complete} of ${farmers.length}`],
          ["Verified in the field", `${verified}`],
          ["Average data quality", `${avgQuality} / 100`],
        ].map(([label, value]) => (
          <div key={label} className="card-surface p-4">
            <p className="text-xs uppercase tracking-wide text-muted-foreground">{label}</p>
            <p className="mt-1 font-display text-2xl font-semibold">{value}</p>
          </div>
        ))}
      </div>

      <div className="mb-5">
        <BlindHarvestRiskTracker farmers={farmers} />
      </div>

      {audits.length > 0 && (
        <section className="card-surface mb-5 p-5">
          <h2 className="font-semibold">Field audits saved this session</h2>
          <div className="mt-3 space-y-2">
            {audits.map((audit) => {
              const farmer = farmers.find((item) => item.id === audit.farmerId)!;
              return (
                <article key={audit.id} className="rounded-lg bg-surface p-3 text-sm">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold">
                      {farmer.name} · {audit.crop}
                    </p>
                    <PhlRiskBadge risk={audit.risk} />
                    <span className="ml-auto text-xs text-muted-foreground">{audit.date}</span>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {formatLand(audit.active)} of {formatLand(audit.totalHeld)} ha active ·{" "}
                    {Object.values(audit.dimensions).filter((status) => status === "met").length}/8
                    dimensions met · session only
                  </p>
                </article>
              );
            })}
          </div>
        </section>
      )}

      <div className="card-surface mb-5 p-5">
        <h2 className="font-semibold">Urgent visits</h2>
        <p className="text-xs text-muted-foreground">
          Unverified assigned profiles with high post-harvest loss risk.
        </p>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {farmers
            .filter((farmer) => URGENT_VISITS.includes(farmer.id))
            .map((farmer) => (
              <li
                key={farmer.id}
                className="flex items-center justify-between gap-2 rounded-lg bg-surface px-3 py-2 text-sm"
              >
                <span>
                  {farmer.name} · {farmer.location}
                </span>
                <span className="text-xs font-semibold text-status-red">
                  Unverified / High PHL Risk
                </span>
              </li>
            ))}
        </ul>
      </div>

      <section aria-label="Assigned farmers">
        <h2 className="text-xl font-semibold">{farmers.length} Farmers in Greater Gaborone</h2>
        <p className="mt-1 text-xs text-muted-foreground">
          Select Conduct Field Audit to collect or update field evidence.
        </p>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {farmers.map((farmer) => {
            const completion = assessmentCompletion(farmer);
            const verification = OFFICER_VERIFICATIONS[farmer.id];
            const audited = audits.find((audit) => audit.farmerId === farmer.id);
            return (
              <article key={farmer.id} className="card-surface p-4">
                <div className="flex flex-wrap items-start gap-2">
                  <div>
                    <Link
                      to="/institution/farmers/$farmerId"
                      params={{ farmerId: farmer.id }}
                      className="font-semibold hover:underline"
                    >
                      {farmer.name}
                    </Link>
                    <p className="text-xs text-muted-foreground">
                      {farmer.location}, {farmer.district}
                    </p>
                  </div>
                  <span className="ml-auto">
                    <PhlRiskBadge risk={audited?.risk ?? phlRisk(farmer)} />
                  </span>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <ReadinessBadge status={farmer.readiness} />
                  <span className="text-xs text-muted-foreground">
                    {verification ? `Field verified ${verification.date}` : "Self-reported"}
                  </span>
                  {audited && (
                    <span className="rounded-full bg-status-blue-soft px-2 py-1 text-xs font-semibold text-status-blue">
                      Audit saved this session
                    </span>
                  )}
                </div>
                <div className="mt-3">
                  <Progress value={completion} aria-label={`Assessment ${completion}% complete`} />
                  <p className="mt-1 text-xs text-muted-foreground">
                    Assessment {completion}% · Data quality {dataQuality(farmer)}
                  </p>
                </div>
                <p className="mt-3 text-sm">
                  {formatLand(audited?.active ?? farmer.activelyCultivatedHa)} of{" "}
                  {formatLand(audited?.totalHeld ?? farmer.totalLandHeldHa)} ha active{" "}
                  <span className="text-muted-foreground">
                    (
                    {formatLand(
                      landUtilization(
                        audited?.totalHeld ?? farmer.totalLandHeldHa,
                        audited?.active ?? farmer.activelyCultivatedHa,
                      ),
                    )}
                    %)
                  </span>
                </p>
              </article>
            );
          })}
        </div>
      </section>
      <p className="mt-3 text-xs text-muted-foreground">
        Data quality combines assessment completeness (60%) and field verification (40%).
      </p>
      <div className="mt-4">
        <Advisory>
          Field audit notes stay in this browser session and do not replace lab results.
        </Advisory>
      </div>
    </AppShell>
  );
}
