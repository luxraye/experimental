import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/lg/Shell";
import { WorkspaceEmptyState } from "@/components/lg/WorkspaceEmptyState";

export const Route = createFileRoute("/farmer/assessment")({
  head: () => ({
    meta: [{ title: "Readiness — LocalGrow" }, { name: "robots", content: "noindex" }],
  }),
  component: FarmerAssessment,
});

function FarmerAssessment() {
  return (
    <AppShell
      role="farmer"
      title="Readiness"
      subtitle="Buyer-specific readiness and supporting evidence."
    >
      <WorkspaceEmptyState
        title="No assessment is available"
        description="Readiness is not assessed until a verified farm profile and supporting evidence are connected. No example scores or compliance statuses are shown."
      />
    </AppShell>
  );
}
