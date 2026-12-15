export function Advisory({ children }: { children?: React.ReactNode }) {
  return (
    <p className="rounded-lg border border-dashed bg-surface px-3 py-2 text-xs text-muted-foreground">
      {children ?? "Readiness is buyer-specific; certification is external."}
    </p>
  );
}
