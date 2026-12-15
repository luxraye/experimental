import type { ReactNode } from "react";

const LIGHT_WORDMARK = "/images/brand/localgrow-wordmark.png";
const DARK_WORDMARK = "/images/brand/localgrow-wordmark-dark.png";
const LIGHT_LOCKUP = "/images/brand/localgrow-lockup.png";
const DARK_LOCKUP = "/images/brand/localgrow-lockup-dark.png";

export function BrandLockup({
  compact = false,
  children,
}: {
  compact?: boolean;
  children?: ReactNode;
}) {
  return (
    <span className={`lg-brand-lockup${compact ? " is-compact" : ""}`}>
      <BrandImage compact={compact} theme="light" />
      <BrandImage compact={compact} theme="dark" />
      {children}
    </span>
  );
}

function BrandImage({ compact, theme }: { compact: boolean; theme: "light" | "dark" }) {
  const wordmark = theme === "dark" ? DARK_WORDMARK : LIGHT_WORDMARK;
  const lockup = theme === "dark" ? DARK_LOCKUP : LIGHT_LOCKUP;

  return (
    <picture className={`lg-brand-image lg-brand-image--${theme}`}>
      {!compact && <source media="(max-width: 760px)" srcSet={wordmark} />}
      <img
        src={compact ? wordmark : lockup}
        alt={compact ? "LocalGrow" : "LocalGrow — Guaranteed Markets. Consistent Supply."}
        draggable={false}
      />
    </picture>
  );
}
