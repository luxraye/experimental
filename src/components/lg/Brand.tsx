import type { ReactNode } from "react";

export function BrandMark({ className = "" }: { className?: string }) {
  return (
    <span className={`lg-brandmark ${className}`} aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none">
        <path
          d="M5 5.5 10.5 10M5 18.5 10.5 14M13.5 10l5.5-4.5M13.5 14l5.5 4.5"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="square"
        />
        <circle cx="4" cy="5" r="2" fill="currentColor" />
        <circle cx="4" cy="19" r="2" fill="currentColor" />
        <circle cx="12" cy="12" r="2.6" fill="currentColor" />
        <circle cx="20" cy="5" r="2" fill="currentColor" />
        <circle cx="20" cy="19" r="2" fill="currentColor" />
      </svg>
    </span>
  );
}

export function BrandLockup({
  compact = false,
  children,
}: {
  compact?: boolean;
  children?: ReactNode;
}) {
  return (
    <span className={`lg-brand-lockup${compact ? " is-compact" : ""}`}>
      <BrandMark />
      <span className="lg-brand-wordmark">
        <strong>LocalGrow</strong>
        {!compact && <small>FIELD SIGNAL / DATA RELAY</small>}
      </span>
      {children}
    </span>
  );
}
