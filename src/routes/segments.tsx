import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/lg/Shell";
import { WorkspaceEmptyState } from "@/components/lg/WorkspaceEmptyState";

export const Route = createFileRoute("/segments")({
  head: () => ({
    meta: [{ title: "Buyer segments — LocalGrow" }, { name: "robots", content: "noindex" }],
  }),
  component: BuyerSegments,
});

function BuyerSegments() {
  return (
    <AppShell
      role="buyer"
      title="Buyer segments"
      subtitle="Standards and terms defined by participating buyers."
    >
      <WorkspaceEmptyState
        title="No buyer standards have been configured"
        description="Segment-specific standards will appear after participating buyers provide and approve them. No illustrative requirements are shown."
      />
    </AppShell>
  );
}
