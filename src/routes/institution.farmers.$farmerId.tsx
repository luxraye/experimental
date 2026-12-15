import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/lg/Shell";
import { WorkspaceEmptyState } from "@/components/lg/WorkspaceEmptyState";

export const Route = createFileRoute("/institution/farmers/$farmerId")({
  head: () => ({
    meta: [{ title: "Farmer record — LocalGrow" }, { name: "robots", content: "noindex" }],
  }),
  component: FarmerRecord,
});

function FarmerRecord() {
  return (
    <AppShell
      role="institution"
      title="Farmer record"
      subtitle="A record from an authorized source."
    >
      <WorkspaceEmptyState
        title="This farmer record is unavailable"
        description="The requested record is not in a connected, verified data source."
      />
    </AppShell>
  );
}
