import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/lg/Shell";
import { WorkspaceEmptyState } from "@/components/lg/WorkspaceEmptyState";

export const Route = createFileRoute("/farmer/payments")({
  head: () => ({
    meta: [{ title: "Payment terms — LocalGrow" }, { name: "robots", content: "noindex" }],
  }),
  component: FarmerPayments,
});

function FarmerPayments() {
  return (
    <AppShell
      role="farmer"
      title="Payment options"
      subtitle="Terms agreed directly between farmers and buyers."
    >
      <WorkspaceEmptyState
        title="No buyer payment terms are linked"
        description="Payment terms and delivery locations will appear here when they are supplied by a verified buyer or marketplace partner. LocalGrow does not process payments."
      />
    </AppShell>
  );
}
