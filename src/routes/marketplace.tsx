import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/lg/Shell";
import { WorkspaceEmptyState } from "@/components/lg/WorkspaceEmptyState";

export const Route = createFileRoute("/marketplace")({
  head: () => ({
    meta: [{ title: "Marketplace — LocalGrow" }, { name: "robots", content: "noindex" }],
  }),
  component: Marketplace,
});

function Marketplace() {
  return (
    <AppShell
      role="marketplace"
      title="Harvest window"
      subtitle="Available supply and delivery options."
    >
      <WorkspaceEmptyState
        title="No verified supply is available"
        description="Harvest and delivery information will appear when real production records and partner terms are connected."
      />
    </AppShell>
  );
}
