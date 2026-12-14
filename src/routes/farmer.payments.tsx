import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/lg/Shell";
import { SEGMENTS } from "@/data/segments";
import { PaymentPathwaysPanel } from "@/components/lg/PaymentPathways";

export const Route = createFileRoute("/farmer/payments")({
  head: () => ({
    meta: [
      { title: "Payment options — LocalGrow" },
      {
        name: "description",
        content:
          "How each buyer segment pays farmers. LocalGrow does not process or hold payments.",
      },
      { property: "og:title", content: "Payment options — LocalGrow" },
      {
        property: "og:description",
        content: "Payment terms and routes by buyer segment for Botswana smallholder farmers.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: PaymentsPage,
});

function PaymentsPage() {
  return (
    <AppShell
      role="farmer"
      title="Payment options"
      subtitle="What to expect from each type of buyer, so you can plan your cash flow."
    >
      <div className="mb-4 rounded-lg border-l-4 border-primary bg-accent p-4 text-sm text-accent-foreground">
        <strong>LocalGrow does not process, hold or guarantee payments.</strong> Payment is agreed
        directly between you and the buyer, or through an aggregator or finance partner you choose.
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {SEGMENTS.map((s) => (
          <div key={s.id} className="card-surface p-5">
            <h2 className="font-semibold">{s.name}</h2>
            <dl className="mt-3 space-y-1.5 text-sm">
              <div className="flex justify-between gap-3">
                <dt className="text-muted-foreground">Terms</dt>
                <dd>{s.paymentTerms}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted-foreground">Route</dt>
                <dd className="text-right">{s.paymentRoute}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted-foreground">Willingness</dt>
                <dd>{s.willingness}</dd>
              </div>
            </dl>
            {s.paymentTerms === "30 days" && (
              <p className="mt-3 text-xs text-muted-foreground">
                30-day terms mean waiting a month for cash. Ask your programme officer about
                bridging finance before committing.
              </p>
            )}
          </div>
        ))}
      </div>
      <div className="mt-4">
        <PaymentPathwaysPanel />
      </div>
    </AppShell>
  );
}
