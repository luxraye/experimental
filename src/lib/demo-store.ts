// Browser-local persistence for the demo's mutable records. The bundled mock arrays are
// mutated in place so every screen sees the same data. This is demo storage only; it never
// leaves the browser and is not a production datastore.
import { useSyncExternalStore } from "react";
import {
  ACTIONS,
  AUDIT,
  FARMERS,
  PRODUCTION,
  REQUIREMENTS,
  type ActionStatus,
  type AuditEntry,
  type Farmer,
  type ProductionCycle,
  type Requirement,
} from "@/data/mock";
import type { StatisticsOutput } from "@/data/switchboard";
import { SEGMENTS } from "@/data/segments";

const KEY = "lg-demo-state-v1";

type SegmentPatch = Record<string, string>;
interface DemoState {
  farmers: Farmer[];
  audit: AuditEntry[];
  requirements: Requirement[];
  segmentEdits: Record<string, SegmentPatch>;
  actionStatus: Record<string, ActionStatus>;
  stats: StatisticsOutput[];
  production: ProductionCycle[];
}

const EMPTY: DemoState = {
  farmers: [],
  audit: [],
  requirements: [],
  segmentEdits: {},
  actionStatus: {},
  stats: [],
  production: [],
};

let state: DemoState = structuredClone(EMPTY);
let hydrated = false;
let version = 0;
let hydrationVersion = 0;
const listeners = new Set<() => void>();

function emit() {
  version += 1;
  listeners.forEach((l) => l());
}

function persist() {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* storage blocked or full: changes last for this tab only */
  }
}

function applyToSources() {
  for (const f of state.farmers) if (!FARMERS.some((x) => x.id === f.id)) FARMERS.push(f);
  for (const a of [...state.audit].reverse())
    if (!AUDIT.some((x) => x.id === a.id)) AUDIT.unshift(a);
  for (const r of state.requirements)
    if (!REQUIREMENTS.some((x) => x.id === r.id)) REQUIREMENTS.unshift(r);
  for (const [id, patch] of Object.entries(state.segmentEdits)) {
    const seg = SEGMENTS.find((s) => s.id === id);
    if (seg) Object.assign(seg, patch);
  }
  for (const p of state.production) if (!PRODUCTION.some((x) => x.id === p.id)) PRODUCTION.push(p);
  for (const [id, status] of Object.entries(state.actionStatus)) {
    const action = ACTIONS.find((a) => a.id === id);
    if (action) action.status = status;
  }
}

/** Load persisted records into the mock arrays. Safe to call more than once. */
export function hydrateDemoState(): boolean {
  if (hydrated || typeof window === "undefined") return false;
  hydrated = true;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw) as Partial<DemoState>;
    state = { ...structuredClone(EMPTY), ...parsed };
  } catch {
    return false;
  }
  applyToSources();
  hydrationVersion += 1;
  emit();
  return true;
}

export function addFarmer(farmer: Farmer, audit: AuditEntry) {
  state.farmers.push(farmer);
  state.audit.push(audit);
  applyToSources();
  persist();
  emit();
}

export function addRequirement(requirement: Requirement) {
  state.requirements.push(requirement);
  applyToSources();
  persist();
  emit();
}

export function saveSegmentEdit(id: string, patch: SegmentPatch) {
  state.segmentEdits[id] = { ...state.segmentEdits[id], ...patch };
  applyToSources();
  persist();
  emit();
}

export function setActionStatus(id: string, status: ActionStatus) {
  state.actionStatus[id] = status;
  applyToSources();
  persist();
  emit();
}

/** Publish cleaned, approved Statistics observations. Same batch id replaces its earlier rows. */
export function publishStatistics(records: StatisticsOutput[]) {
  const batches = new Set(records.map((r) => r.batchId));
  state.stats = [...state.stats.filter((r) => !batches.has(r.batchId)), ...records];
  persist();
  emit();
}

/** Replace statistics that came from the server's approved outputs (signed-in mode). */
export function replaceServerStatistics(records: StatisticsOutput[]) {
  state.stats = [...state.stats.filter((r) => r.batchId.startsWith("sandbox-")), ...records];
  persist();
  emit();
}

export function publishProduction(cycles: ProductionCycle[]) {
  const ids = new Set(cycles.map((c) => c.id));
  state.production = [...state.production.filter((c) => !ids.has(c.id)), ...cycles];
  for (const c of cycles) {
    const at = PRODUCTION.findIndex((x) => x.id === c.id);
    if (at >= 0) PRODUCTION[at] = c;
  }
  applyToSources();
  persist();
  emit();
}

export function getPublishedStatistics(): StatisticsOutput[] {
  return state.stats;
}

export function resetDemoState() {
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
  window.location.reload();
}

export function hasDemoChanges(): boolean {
  return (
    state.farmers.length + state.audit.length + state.requirements.length > 0 ||
    Object.keys(state.segmentEdits).length +
      Object.keys(state.actionStatus).length +
      state.stats.length +
      state.production.length >
      0
  );
}

/** Re-renders subscribers whenever persisted demo data changes or finishes loading. */
export function useDemoVersion(): number {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => version,
    () => 0,
  );
}

export function useDemoHydrated(): boolean {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => hydrated,
    () => false,
  );
}

/** Changes once, when saved records are loaded from browser storage after the first render. */
export function useDemoHydration(): number {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => hydrationVersion,
    () => 0,
  );
}
