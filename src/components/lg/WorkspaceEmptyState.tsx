import { Database } from "lucide-react";

export function WorkspaceEmptyState({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <section className="card-surface p-6 sm:p-8" aria-labelledby="workspace-empty-title">
      <Database aria-hidden="true" className="size-5 text-muted-foreground" />
      <h2 id="workspace-empty-title" className="mt-4 font-display text-xl font-semibold">
        {title}
      </h2>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">{description}</p>
    </section>
  );
}
