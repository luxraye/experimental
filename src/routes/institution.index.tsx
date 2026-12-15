import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/lg/Shell";
import { SwitchboardPortfolioPanel } from "@/components/lg/SwitchboardPortfolioPanel";
import { WorkspaceEmptyState } from "@/components/lg/WorkspaceEmptyState";

export const Route = createFileRoute("/institution/")({
  head: () => ({
    meta: [{ title: "Partner workspace — LocalGrow" }, { name: "robots", content: "noindex" }],
  }),
  component: InstitutionHome,
});

function InstitutionHome() {
  return (
    <AppShell
      role="institution"
      wide
      title="Partner workspace"
      subtitle="Approved aggregate statistics and production summaries."
    >
      <SwitchboardPortfolioPanel variant="institution" />
      <WorkspaceEmptyState
        title="No farmer-level partner portfolio is connected"
        description="Individual farmer profiles and programme reporting remain unavailable until an authorized farmer-level data source is connected. No sample farmer or impact figures are shown."
      />
    </AppShell>
  );
}
