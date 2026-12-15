import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/lg/Shell";
import { WorkspaceEmptyState } from "@/components/lg/WorkspaceEmptyState";

export const Route = createFileRoute("/buyer/")({
  head: () => ({
    meta: [{ title: "Buyer workspace — LocalGrow" }, { name: "robots", content: "noindex" }],
  }),
  component: BuyerHome,
});

function BuyerHome() {
  return (
    <AppShell role="buyer" title="Buyer workspace" subtitle="Requirements and available supply.">
      <WorkspaceEmptyState
        title="No buyer requirements are connected"
        description="Buyer accounts and sourcing requirements will appear here when the buyer data service is connected. No sample buyers or requirements are included."
      />
    </AppShell>
  );
}
