import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/lg/Shell";
import { WorkspaceEmptyState } from "@/components/lg/WorkspaceEmptyState";

export const Route = createFileRoute("/farmer/plan")({
  head: () => ({
    meta: [{ title: "Improvement plan — LocalGrow" }, { name: "robots", content: "noindex" }],
  }),
  component: FarmerPlan,
});

function FarmerPlan() {
  return (
    <AppShell
      role="farmer"
      title="Improvement plan"
      subtitle="Actions tied to your verified readiness gaps."
    >
      <WorkspaceEmptyState
        title="No improvement actions are assigned"
        description="Actions will appear after a real readiness assessment is recorded for your farm."
      />
    </AppShell>
  );
}
