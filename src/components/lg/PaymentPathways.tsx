import { PAYMENT_NOTE, PAYMENT_PATHWAYS } from "@/data/payments";

export function PaymentPathwaysPanel() {
  return (
    <section aria-label="Marketplace drop-off and payment pathways" className="card-surface p-5">
      <h2 className="font-semibold">Marketplace Drop-Off &amp; Payment Pathways</h2>
      <p className="mt-1 text-xs text-muted-foreground">
        Reference structures for aggregator, market-floor, digital and buying-club sales.
      </p>
      <p className="mt-3 rounded-lg border-l-4 border-primary bg-accent p-3 text-sm text-accent-foreground">
        {PAYMENT_NOTE}
      </p>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-180 text-sm">
          <thead className="bg-surface text-left text-xs uppercase tracking-wide text-muted-foreground">
            <tr>
              {["Pathway", "How it works", "Payment on drop-off", "Balance"].map((h) => (
                <th key={h} className="px-3 py-2 font-semibold">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {PAYMENT_PATHWAYS.map((p) => (
              <tr key={p.id} className="border-t align-top">
                <td className="px-3 py-3 font-medium">{p.name}</td>
                <td className="px-3 py-3 text-muted-foreground">{p.how}</td>
                <td className="px-3 py-3">{p.onDropOff}</td>
                <td className="px-3 py-3 text-muted-foreground">{p.balance}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
