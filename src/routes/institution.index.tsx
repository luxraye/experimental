import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/lg/Shell";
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
      subtitle="Approved portfolio and programme information."
    >
      <WorkspaceEmptyState
        title="No partner portfolio is connected"
        description="Portfolio records and programme reporting will appear here when an authorized source is connected. No sample farmer, programme, or impact figures are shown."
      />
    </AppShell>
  );
}
