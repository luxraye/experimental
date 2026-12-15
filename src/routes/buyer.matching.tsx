import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/lg/Shell";
import { WorkspaceEmptyState } from "@/components/lg/WorkspaceEmptyState";

export const Route = createFileRoute("/buyer/matching")({
  head: () => ({
    meta: [{ title: "Supply matching — LocalGrow" }, { name: "robots", content: "noindex" }],
  }),
  component: BuyerMatching,
});

function BuyerMatching() {
  return (
    <AppShell
      role="buyer"
      title="Supply matching"
      subtitle="Assess supply against a specific buyer requirement."
    >
      <WorkspaceEmptyState
        title="Matching is waiting for verified records"
        description="Matches require real buyer requirements, farm records, and any relevant compliance evidence. No example or inferred matches are displayed."
      />
    </AppShell>
  );
}
