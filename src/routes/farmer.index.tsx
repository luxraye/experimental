import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/lg/Shell";
import { WorkspaceEmptyState } from "@/components/lg/WorkspaceEmptyState";

export const Route = createFileRoute("/farmer/")({
  head: () => ({
    meta: [{ title: "Farmer workspace — LocalGrow" }, { name: "robots", content: "noindex" }],
  }),
  component: FarmerHome,
});

function FarmerHome() {
  return (
    <AppShell
      role="farmer"
      title="Farmer workspace"
      subtitle="Your farm information and next steps."
    >
      <WorkspaceEmptyState
        title="No farm profile is connected"
        description="Your account is ready, but a verified farm profile has not been linked yet. Farm records will appear here when the farmer data service is connected."
      />
    </AppShell>
  );
}
