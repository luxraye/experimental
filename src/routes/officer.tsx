import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/lg/Shell";
import { WorkspaceEmptyState } from "@/components/lg/WorkspaceEmptyState";

export const Route = createFileRoute("/officer")({
  head: () => ({
    meta: [{ title: "Officer workspace — LocalGrow" }, { name: "robots", content: "noindex" }],
  }),
  component: OfficerHome,
});

function OfficerHome() {
  return (
    <AppShell
      role="officer"
      title="Extension officer workspace"
      subtitle="Assigned farmers and field updates."
    >
      <WorkspaceEmptyState
        title="No farmer assignments are connected"
        description="Your assigned farmer list will appear when officer assignments are supplied by the data service."
      />
    </AppShell>
  );
}
