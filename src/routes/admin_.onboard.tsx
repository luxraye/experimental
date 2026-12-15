import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/lg/Shell";
import { WorkspaceEmptyState } from "@/components/lg/WorkspaceEmptyState";

export const Route = createFileRoute("/admin_/onboard")({
  head: () => ({
    meta: [{ title: "Farmer onboarding — LocalGrow" }, { name: "robots", content: "noindex" }],
  }),
  component: FarmerOnboarding,
});

function FarmerOnboarding() {
  return (
    <AppShell
      role="admin"
      title="Farmer onboarding"
      subtitle="Create records only after the data service is connected."
    >
      <WorkspaceEmptyState
        title="Farmer onboarding is not connected"
        description="This workspace will accept farmer records once the API and persistence layer are ready. No local-only or example profiles are created."
      />
    </AppShell>
  );
}
