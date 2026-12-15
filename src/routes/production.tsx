import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/lg/Shell";
import { WorkspaceEmptyState } from "@/components/lg/WorkspaceEmptyState";

export const Route = createFileRoute("/production")({
  head: () => ({
    meta: [{ title: "Production board — LocalGrow" }, { name: "robots", content: "noindex" }],
  }),
  component: Production,
});

function Production() {
  return (
    <AppShell
      role="farmer"
      wide
      title="Production board"
      subtitle="Harvest windows supplied by farm records."
    >
      <WorkspaceEmptyState
        title="No production cycles are available"
        description="Harvest windows and volumes will appear after verified production records are connected."
      />
    </AppShell>
  );
}
