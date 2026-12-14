import type {
  DimStatus,
  ReadinessStatus,
  MatchStatus,
  ActionStatus,
  SupplyStatus,
} from "@/data/mock";
import { READINESS_SHORT, DIM_LABEL } from "@/data/mock";

function Pill({ tone, children }: { tone: string; children: React.ReactNode }) {
  return (
    <span
      className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold"
      style={{ backgroundColor: `var(--status-${tone}-soft)`, color: `var(--status-${tone})` }}
    >
      <span
        className="size-1.5 rounded-full"
        style={{ backgroundColor: `var(--status-${tone})` }}
      />
      {children}
    </span>
  );
}

const READINESS_TONE: Record<ReadinessStatus, string> = {
  not_assessed: "grey",
  gaps: "red",
  in_progress: "amber",
  buyer_ready: "green",
  verified: "blue",
};

export function ReadinessBadge({ status }: { status: ReadinessStatus }) {
  return <Pill tone={READINESS_TONE[status]}>{READINESS_SHORT[status]}</Pill>;
}

const DIM_TONE: Record<DimStatus, string> = {
  met: "green",
  partial: "amber",
  not_met: "red",
  unassessed: "grey",
};

export function DimBadge({ status }: { status: DimStatus }) {
  return <Pill tone={DIM_TONE[status]}>{DIM_LABEL[status]}</Pill>;
}

const MATCH_TONE: Record<MatchStatus, string> = {
  "Verified Match": "green",
  "Pending Match": "amber",
  "Blocked Match": "red",
};

export function MatchBadge({ status }: { status: MatchStatus }) {
  return <Pill tone={MATCH_TONE[status]}>{status}</Pill>;
}

const ACTION_TONE: Record<ActionStatus, string> = {
  Open: "red",
  "In Progress": "amber",
  Evidenced: "blue",
  Verified: "green",
};

export function ActionBadge({ status }: { status: ActionStatus }) {
  return <Pill tone={ACTION_TONE[status]}>{status}</Pill>;
}

const SUPPLY_TONE: Record<SupplyStatus, string> = {
  Available: "green",
  Committed: "blue",
  Matched: "amber",
};

export function SupplyBadge({ status }: { status: SupplyStatus }) {
  return <Pill tone={SUPPLY_TONE[status]}>{status}</Pill>;
}

export function Advisory({ children }: { children?: React.ReactNode }) {
  return (
    <p className="rounded-lg border border-dashed bg-surface px-3 py-2 text-xs text-muted-foreground">
      {children ?? "Readiness is buyer-specific; certification is external."}
    </p>
  );
}

const SEG_TONE = { ready: "green", partial: "amber", not_ready: "red" } as const;
const SEG_TEXT = {
  ready: "Buyer-Ready",
  partial: "Partially Ready",
  not_ready: "Not Ready",
} as const;

export function SegmentBadge({ status }: { status: keyof typeof SEG_TONE }) {
  return <Pill tone={SEG_TONE[status]}>{SEG_TEXT[status]}</Pill>;
}
