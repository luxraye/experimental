import { Link } from "@tanstack/react-router";
import { CheckCheck, FlaskConical, MessageCircle, ShieldCheck, Cable, MapPin } from "lucide-react";
import { labStatusFor, type LabStatus } from "@/data/compliance";
import { CURRENT_FARMER_ID, farmerById } from "@/data/mock";
import { phlRisk } from "@/data/phl";
import { dropOffFor } from "@/data/payments";
import { formatLand } from "@/data/land";

const STATUS_CLASS: Record<LabStatus, string> = {
  Pending: "bg-status-amber-soft text-status-amber",
  Passed: "bg-status-green-soft text-status-green",
  Failed: "bg-status-red-soft text-status-red",
};

export function LabBadge({ status }: { status: LabStatus }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold ${STATUS_CLASS[status]}`}
    >
      <FlaskConical className="size-3" />
      NARDI · {status}
    </span>
  );
}

export function PolicyBadge({ farmerId, crop }: { farmerId: string; crop: string }) {
  const status = labStatusFor(farmerId, crop);
  return (
    <div className="flex flex-wrap gap-2">
      <LabBadge status={status} />
      {status === "Passed" && (
        <span className="inline-flex items-center gap-1 rounded-md bg-status-blue-soft px-2 py-1 text-xs font-semibold text-status-blue">
          <ShieldCheck className="size-3" />
          Test requirement met
        </span>
      )}
    </div>
  );
}

export function FarmerChat() {
  const farmer = farmerById(CURRENT_FARMER_ID);
  const risk = phlRisk(farmer);
  const dropOff = dropOffFor(farmer);
  return (
    <section
      className="mx-auto max-w-2xl overflow-hidden rounded-2xl border bg-card shadow-lift"
      aria-label="Farmer WhatsApp message feed"
    >
      <header className="flex items-center gap-3 bg-primary px-4 py-3 text-primary-foreground">
        <span className="grid size-10 place-items-center rounded-full bg-primary-foreground/10">
          <MessageCircle className="size-5" />
        </span>
        <div>
          <h2 className="font-sans text-sm font-semibold">LocalGrow Updates</h2>
          <p className="text-xs opacity-80">Message preview</p>
        </div>
        <span className="ml-auto rounded-full bg-primary-foreground/10 px-2.5 py-1 text-xs font-semibold">
          {risk} PHL risk
        </span>
      </header>

      <div className="space-y-3 bg-surface p-4 sm:p-5">
        <p className="text-center text-xs text-muted-foreground">Today · sample conversation</p>
        <article className="max-w-[92%] rounded-2xl rounded-tl-sm border bg-card p-4 shadow-soft">
          <p className="text-sm leading-relaxed">
            Good morning. Your potato harvest is in 14 days. You have a Verified Match with Gaborone
            Hotel. NARDI Compliance: PASSED. Please deliver to Letsema Market on Tuesday.
          </p>
          <div className="mt-2 flex items-center justify-end gap-1 text-xs text-muted-foreground">
            07:10 <CheckCheck className="size-4 text-status-blue" />
          </div>
        </article>

        <article className="ml-auto max-w-[92%] rounded-2xl rounded-tr-sm bg-leaf-soft p-4">
          <div className="flex flex-wrap items-center gap-2">
            <LabBadge status={labStatusFor(farmer.id, "Potatoes")} />
            <span className="rounded-md bg-status-green-soft px-2 py-1 text-xs font-semibold text-status-green">
              Verified Match
            </span>
          </div>
          <p className="mt-3 text-sm">
            <strong>Gaborone Hotel</strong> · 100 kg potatoes weekly
          </p>
          <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
            <MapPin className="size-3.5" />
            {dropOff.name} · Tuesday delivery
          </p>
          <Link
            to="/buyer/matching"
            className="mt-3 inline-block text-xs font-semibold text-primary hover:underline"
          >
            View matched buyers →
          </Link>
        </article>

        <article className="max-w-[92%] rounded-2xl rounded-tl-sm border bg-card p-4 shadow-soft">
          <p className="text-sm leading-relaxed">
            PHL status: <strong>{risk} risk</strong>. Your potato harvest has a matched buyer. Your
            other unmatched harvests still need a buyer before picking.
          </p>
          <p className="mt-3 text-xs text-muted-foreground">
            Land record: {formatLand(farmer.activelyCultivatedHa)} ha actively cultivated out of{" "}
            {formatLand(farmer.totalLandHeldHa)} ha held. Your extension officer handles farm data
            updates.
          </p>
          <div className="mt-2 flex items-center justify-end gap-1 text-xs text-muted-foreground">
            07:12 <CheckCheck className="size-4 text-status-blue" />
          </div>
        </article>
      </div>

      <footer className="flex flex-wrap items-center gap-2 border-t bg-card p-3">
        <Link
          to="/production"
          className="rounded-full border px-3 py-1.5 text-xs font-semibold hover:bg-muted"
        >
          Harvest updates
        </Link>
        <Link
          to="/farmer/payments"
          className="rounded-full border px-3 py-1.5 text-xs font-semibold hover:bg-muted"
        >
          Payment pathways
        </Link>
        <span className="ml-auto text-xs text-muted-foreground">
          Replies are handled by your officer
        </span>
      </footer>
    </section>
  );
}

export function BaitsApiPlaceholder() {
  return (
    <section className="border-y py-6" aria-label="New products and services">
      <p className="text-xs uppercase tracking-wide text-muted-foreground">Integration planning</p>
      <h2 className="mt-2 flex items-center gap-2 text-xl font-semibold">
        <Cable className="size-5 text-primary" />
        BAITS data pathway
      </h2>
      <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
        Maps crop-batch test status to formal-buyer eligibility and policy reporting.
      </p>
    </section>
  );
}
