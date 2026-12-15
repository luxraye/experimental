import type { ColumnMapping, DatasetKey } from "@/data/switchboard";
import {
  CROPS,
  CROP_ALIASES,
  GEOGRAPHIES,
  GEOGRAPHY_ALIASES,
  MISSING_MARKERS,
  SUPPLY_STATUS_ALIASES,
  UNIT_ALIASES,
} from "./reference";
import { closestMatch, lookupKey, squish, stripFootnotes, titleCase } from "./text";

export type RuleId =
  | "whitespace"
  | "footnote_marker"
  | "missing_marker"
  | "geography_canonical"
  | "geography_fuzzy"
  | "period_format"
  | "number_format"
  | "unit_canonical"
  | "unit_inferred"
  | "crop_canonical"
  | "crop_fuzzy"
  | "date_format"
  | "date_excel_serial"
  | "volume_unit_conversion"
  | "status_canonical"
  | "case_harmonized";

export interface CleanChange {
  /** Spreadsheet row number of the original file (header = first row). */
  row: number;
  field: string;
  before: string;
  after: string;
  rule: RuleId;
  note?: string | undefined;
}

export interface CleanFlag {
  row: number;
  /** Index into the prepared rows, or -1 for file-level flags. */
  index: number;
  /** True when the record should be held back from publishing until a person confirms it. */
  hold?: boolean | undefined;
  field: string;
  severity: "info" | "warn";
  message: string;
}

export interface CleanResult {
  rows: Record<string, string>[];
  changes: CleanChange[];
  flags: CleanFlag[];
}

export interface CleanOptions {
  datasetKey: DatasetKey;
  mapping: ColumnMapping;
  /** Original row numbers aligned with `rows` (defaults to index + 2). */
  sourceRows?: number[];
  knownFarmerIds?: ReadonlySet<string> | undefined;
}

const MONTHS: Record<string, number> = {
  jan: 1,
  january: 1,
  feb: 2,
  february: 2,
  mar: 3,
  march: 3,
  apr: 4,
  april: 4,
  may: 5,
  jun: 6,
  june: 6,
  jul: 7,
  july: 7,
  aug: 8,
  august: 8,
  sep: 9,
  sept: 9,
  september: 9,
  oct: 10,
  october: 10,
  nov: 11,
  november: 11,
  dec: 12,
  december: 12,
};

const pad = (n: number) => String(n).padStart(2, "0");

export function parseLooseNumber(
  input: string,
): { value: number; ambiguous?: boolean; negativeParens?: boolean } | null {
  let s = squish(input)
    .replace(/^(bwp|p|pula)\s*(?=[\d(-])/i, "")
    .replace(/%$/, "")
    .trim();
  let negative = false;
  if (/^\(.*\)$/.test(s)) {
    negative = true;
    s = s.slice(1, -1);
  }
  s = s.replace(/\s+/g, "");
  if (/^-?\d{1,3}(,\d{3})+(\.\d+)?$/.test(s)) s = s.replace(/,/g, "");
  else if (/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(s) && s.includes(","))
    s = s.replace(/\./g, "").replace(",", ".");
  else if (/^-?\d+,\d{1,2}$/.test(s)) {
    const value = Number(s.replace(",", "."));
    return Number.isFinite(value) ? { value: negative ? -value : value, ambiguous: true } : null;
  }
  if (!/^-?\d+(\.\d+)?$/.test(s)) return null;
  const value = Number(s);
  if (!Number.isFinite(value)) return null;
  return { value: negative ? -value : value, negativeParens: negative };
}

export function parseLooseDate(
  input: string,
): { iso: string; rule: "date_format" | "date_excel_serial"; note?: string | undefined } | null {
  const s = squish(input);
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return null; // already canonical
  let m = s.match(/^(\d{4})[/.](\d{1,2})[/.](\d{1,2})$/);
  if (m) return valid(+m[1]!, +m[2]!, +m[3]!, "date_format");
  m = s.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{2}|\d{4})$/);
  if (m) {
    const [a, b] = [+m[1]!, +m[2]!];
    const year = m[3]!.length === 2 ? 2000 + +m[3]! : +m[3]!;
    // Botswana writes day first; only swap when day-first is impossible.
    if (b > 12 && a <= 12)
      return valid(
        year,
        a,
        b,
        "date_format",
        "read as month/day because the second number is above 12",
      );
    return valid(
      year,
      b,
      a,
      "date_format",
      a <= 12 && b <= 12 && a !== b ? "read as day/month/year" : undefined,
    );
  }
  m = s.match(/^(\d{1,2})[\s-]+([A-Za-z]{3,9})\.?,?[\s-]+(\d{2}|\d{4})$/);
  if (m && MONTHS[m[2]!.toLowerCase()])
    return valid(
      m[3]!.length === 2 ? 2000 + +m[3]! : +m[3]!,
      MONTHS[m[2]!.toLowerCase()]!,
      +m[1]!,
      "date_format",
    );
  m = s.match(/^([A-Za-z]{3,9})\.?\s+(\d{1,2}),?\s+(\d{4})$/);
  if (m && MONTHS[m[1]!.toLowerCase()])
    return valid(+m[3]!, MONTHS[m[1]!.toLowerCase()]!, +m[2]!, "date_format");
  if (/^\d{5}$/.test(s)) {
    const serial = Number(s);
    if (serial > 30000 && serial < 70000) {
      const d = new Date(Date.UTC(1899, 11, 30) + serial * 86400000);
      return {
        iso: d.toISOString().slice(0, 10),
        rule: "date_excel_serial",
        note: "Excel serial date",
      };
    }
  }
  return null;
}

function valid(y: number, mo: number, d: number, rule: "date_format", note?: string) {
  const date = new Date(Date.UTC(y, mo - 1, d));
  if (date.getUTCFullYear() !== y || date.getUTCMonth() !== mo - 1 || date.getUTCDate() !== d)
    return null;
  return { iso: `${y}-${pad(mo)}-${pad(d)}`, rule, note };
}

export function parsePeriod(input: string): string | null {
  const s = stripFootnotes(input);
  if (/^\d{4}$/.test(s) || /^\d{4}-(0[1-9]|1[0-2])$/.test(s)) return null; // already canonical
  let m = s.match(/^(\d{4})[/.-](\d{1,2})$/);
  if (m && +m[2]! >= 1 && +m[2]! <= 12 && !(m[2]!.length === 2 && +m[2]! > 12))
    return `${m[1]}-${pad(+m[2]!)}`;
  m = s.match(/^(\d{1,2})[/.-](\d{4})$/);
  if (m && +m[1]! >= 1 && +m[1]! <= 12) return `${m[2]}-${pad(+m[1]!)}`;
  m = s.match(/^([A-Za-z]{3,9})\.?[\s-]+(\d{4}|\d{2})$/);
  if (m && MONTHS[m[1]!.toLowerCase()])
    return `${m[2]!.length === 2 ? 2000 + +m[2]! : m[2]}-${pad(MONTHS[m[1]!.toLowerCase()]!)}`;
  m = s.match(/^(\d{4})\s+([A-Za-z]{3,9})$/);
  if (m && MONTHS[m[2]!.toLowerCase()]) return `${m[1]}-${pad(MONTHS[m[2]!.toLowerCase()]!)}`;
  m = s.match(/^(?:cy\s*)?(\d{4})$/i);
  if (m) return m[1]!;
  return null;
}

export function canonicalGeography(
  input: string,
): { value: string; rule: "geography_canonical" | "geography_fuzzy" } | null {
  const key = lookupKey(input);
  const exact = GEOGRAPHIES.find((g) => lookupKey(g) === key);
  if (exact) return exact === input ? null : { value: exact, rule: "geography_canonical" };
  const alias = GEOGRAPHY_ALIASES[key] ?? GEOGRAPHY_ALIASES[key.replace(/-/g, " ")];
  if (alias) return { value: alias, rule: "geography_canonical" };
  const near = closestMatch(input, GEOGRAPHIES);
  return near ? { value: near, rule: "geography_fuzzy" } : null;
}

export function canonicalCrop(
  input: string,
): { value: string; rule: "crop_canonical" | "crop_fuzzy" } | null {
  const key = lookupKey(input);
  const exact = CROPS.find((c) => lookupKey(c) === key);
  if (exact) return exact === input ? null : { value: exact, rule: "crop_canonical" };
  const alias = CROP_ALIASES[key];
  if (alias) return { value: alias, rule: "crop_canonical" };
  const near = closestMatch(input, [...CROPS, ...Object.keys(CROP_ALIASES)]);
  if (near) return { value: CROP_ALIASES[lookupKey(near)] ?? near, rule: "crop_fuzzy" };
  return null;
}

export function canonicalUnit(input: string): string | null {
  const key = lookupKey(input).replace(/[\s.]/g, "");
  return UNIT_ALIASES[key] ?? null;
}

const isMissing = (v: string) => MISSING_MARKERS.has(lookupKey(v));

/** Apply deterministic cleaning rules, logging every changed cell and every doubtful value. */
export function cleanRows(rawRows: Record<string, string>[], options: CleanOptions): CleanResult {
  const { datasetKey, mapping } = options;
  const changes: CleanChange[] = [];
  const flags: CleanFlag[] = [];
  const rows = rawRows.map((r) => ({ ...r }));

  const rowNo = (i: number) => options.sourceRows?.[i] ?? i + 2;
  const set = (i: number, key: string, next: string, rule: RuleId, note?: string) => {
    const col = mapping[key];
    if (!col) return;
    const before = rows[i]![col] ?? "";
    if (before === next) return;
    rows[i]![col] = next;
    changes.push({ row: rowNo(i), field: key, before, after: next, rule, note });
  };
  const get = (i: number, key: string) => (mapping[key] ? (rows[i]![mapping[key]!] ?? "") : "");
  const flag = (
    i: number,
    field: string,
    message: string,
    severity: CleanFlag["severity"] = "warn",
  ) => flags.push({ row: rowNo(i), index: i, field, severity, message });

  const fields = Object.keys(mapping);
  // 1. whitespace, footnote markers, missing markers
  rows.forEach((_, i) => {
    for (const key of fields) {
      const original = get(i, key);
      let next = squish(original);
      if (next !== original) set(i, key, next, "whitespace");
      const stripped = key === "value" || key === "volumeKg" ? next : stripFootnotes(next);
      if (stripped !== next) {
        set(i, key, stripped, "footnote_marker");
        next = stripped;
      }
      if (next !== "" && isMissing(next)) {
        set(i, key, "", "missing_marker", `"${next}" means no data; left blank, not guessed`);
        flag(i, key, `No value supplied ("${next}"). It is held for review rather than filled in.`);
      }
    }
  });

  if (datasetKey === "statistics_observations") {
    rows.forEach((_, i) => {
      const geo = get(i, "geography");
      if (geo) {
        const hit = canonicalGeography(geo);
        if (hit) {
          set(
            i,
            "geography",
            hit.value,
            hit.rule,
            hit.rule === "geography_fuzzy" ? "close spelling match; please confirm" : undefined,
          );
          if (hit.rule === "geography_fuzzy")
            flag(
              i,
              "geography",
              `"${geo}" was matched to "${hit.value}" by spelling. Confirm before approving.`,
            );
        } else if (!GEOGRAPHIES.some((g) => g === geo)) {
          flag(i, "geography", `"${geo}" is not a recognised Botswana district or city.`);
        }
      }
      const period = get(i, "period");
      if (period) {
        const next = parsePeriod(period);
        if (next) set(i, "period", next, "period_format");
      }
      const valueText = get(i, "value");
      if (valueText) {
        const parsed = parseLooseNumber(valueText);
        if (parsed) {
          const canonical = String(parsed.value);
          if (canonical !== valueText)
            set(
              i,
              "value",
              canonical,
              "number_format",
              parsed.negativeParens ? "brackets read as a negative number" : undefined,
            );
          if (parsed.ambiguous)
            flag(
              i,
              "value",
              `"${valueText}" uses a decimal comma and was read as ${canonical}. Confirm.`,
            );
        }
        if (/%$/.test(valueText) && !get(i, "unit"))
          set(i, "unit", "%", "unit_inferred", "value ended in %");
        if (/^(bwp|p|pula)\s*\d/i.test(valueText) && !get(i, "unit"))
          set(i, "unit", "BWP", "unit_inferred", "value started with a currency");
      }
      const unit = get(i, "unit");
      if (unit) {
        const next = canonicalUnit(unit);
        if (next) set(i, "unit", next, "unit_canonical");
        else if (!/^[\w%/' ]{1,40}$/.test(unit)) flag(i, "unit", `Unrecognised unit "${unit}".`);
      }
    });
    harmonizeCase(rows, mapping, "indicator", changes, rowNo);
    harmonizeCase(rows, mapping, "unit", changes, rowNo);
    statisticalChecks(rows, mapping, flags, rowNo);
  } else {
    rows.forEach((_, i) => {
      const farmerId = get(i, "farmerId");
      if (farmerId && options.knownFarmerIds && !options.knownFarmerIds.has(farmerId)) {
        flags.push({
          row: rowNo(i),
          index: i,
          hold: true,
          field: "farmerId",
          severity: "warn",
          message: `Farmer ID "${farmerId}" is not in the LocalGrow farmer register.`,
        });
      }
      const crop = get(i, "crop");
      if (crop) {
        const hit = canonicalCrop(crop);
        if (hit) {
          set(
            i,
            "crop",
            hit.value,
            hit.rule,
            hit.rule === "crop_fuzzy" ? "close spelling match; please confirm" : undefined,
          );
          if (hit.rule === "crop_fuzzy")
            flag(
              i,
              "crop",
              `"${crop}" was matched to "${hit.value}" by spelling. Confirm before approving.`,
            );
        } else if (!CROPS.some((c) => c === crop)) {
          set(i, "crop", titleCase(crop), "case_harmonized");
          flag(i, "crop", `"${crop}" is not in the crop list; kept as written.`, "info");
        }
      }
      for (const key of ["harvestStart", "harvestEnd"]) {
        const v = get(i, key);
        if (!v) continue;
        const parsed = parseLooseDate(v);
        if (parsed) {
          set(i, key, parsed.iso, parsed.rule, parsed.note);
          if (parsed.note?.startsWith("read as month/day"))
            flag(i, key, `"${v}" was read as month/day. Confirm.`);
        }
      }
      const vol = get(i, "volumeKg");
      if (vol) {
        const m = vol.match(/^(.*?)\s*(kg|kgs|kilograms?|t|tons?|tonnes?|mt)\.?$/i);
        if (m) {
          const n = parseLooseNumber(m[1]!);
          const unit = canonicalUnit(m[2]!);
          if (n && unit) {
            const kg = unit === "tonnes" ? n.value * 1000 : n.value;
            set(
              i,
              "volumeKg",
              String(Math.round(kg * 1000) / 1000),
              "volume_unit_conversion",
              unit === "tonnes" ? `${n.value} tonnes = ${kg} kg` : "unit text removed",
            );
          }
        } else {
          const n = parseLooseNumber(vol);
          if (n && String(n.value) !== vol) set(i, "volumeKg", String(n.value), "number_format");
          if (!n && /bag|crate|box|bucket|lug/i.test(vol))
            flag(
              i,
              "volumeKg",
              `"${vol}" is not a weight. Convert to kg (needs a bag/crate weight).`,
            );
        }
      }
      const status = get(i, "supplyStatus");
      if (status) {
        const next = SUPPLY_STATUS_ALIASES[lookupKey(status)];
        if (next) set(i, "supplyStatus", next, "status_canonical");
      }
    });
    productionChecks(rows, mapping, flags, rowNo);
  }
  return { rows, changes, flags };
}

/** Make spellings that differ only by case/spacing agree with the most common version. */
function harmonizeCase(
  rows: Record<string, string>[],
  mapping: ColumnMapping,
  key: string,
  changes: CleanChange[],
  rowNo: (i: number) => number,
) {
  const col = mapping[key];
  if (!col) return;
  const tally = new Map<string, Map<string, number>>();
  for (const r of rows) {
    const v = r[col] ?? "";
    if (!v) continue;
    const k = lookupKey(v);
    const forms = tally.get(k) ?? new Map<string, number>();
    forms.set(v, (forms.get(v) ?? 0) + 1);
    tally.set(k, forms);
  }
  rows.forEach((r, i) => {
    const v = r[col] ?? "";
    const forms = tally.get(lookupKey(v));
    if (!forms || forms.size < 2) return;
    const winner = [...forms.entries()].sort(
      (a, b) => b[1] - a[1] || a[0].localeCompare(b[0]),
    )[0]![0];
    if (winner !== v) {
      r[col] = winner;
      changes.push({
        row: rowNo(i),
        field: key,
        before: v,
        after: winner,
        rule: "case_harmonized",
        note: "matched the most common spelling in this file",
      });
    }
  });
}

function median(values: number[]) {
  const s = [...values].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid]! : (s[mid - 1]! + s[mid]!) / 2;
}

function statisticalChecks(
  rows: Record<string, string>[],
  mapping: ColumnMapping,
  flags: CleanFlag[],
  rowNo: (i: number) => number,
) {
  const cols = ["geography", "indicator", "unit", "value"].map((k) => mapping[k]);
  if (cols.some((c) => !c)) return;
  const [geo, ind, unit, val] = cols as string[];
  const groups = new Map<string, { i: number; v: number }[]>();
  const unitsByIndicator = new Map<string, Set<string>>();
  rows.forEach((r, i) => {
    const v = Number(r[val!]);
    const key = `${lookupKey(r[ind!] ?? "")}|${lookupKey(r[unit!] ?? "")}`;
    unitsByIndicator.set(
      lookupKey(r[ind!] ?? ""),
      (unitsByIndicator.get(lookupKey(r[ind!] ?? "")) ?? new Set()).add(r[unit!] ?? ""),
    );
    if (!Number.isFinite(v) || r[val!] === "") return;
    groups.set(key, [...(groups.get(key) ?? []), { i, v }]);
    if (r[unit!] === "%" && (v < 0 || v > 100))
      flags.push({
        row: rowNo(i),
        index: i,
        hold: true,
        field: "value",
        severity: "warn",
        message: `${v}% is outside 0–100.`,
      });
    if (["count", "tonnes", "kg", "ha"].includes(r[unit!] ?? "") && v < 0)
      flags.push({
        row: rowNo(i),
        index: i,
        hold: true,
        field: "value",
        severity: "warn",
        message: `Negative ${r[unit!]} value (${v}).`,
      });
  });
  for (const list of groups.values()) {
    if (list.length < 5) continue;
    const m = median(list.map((x) => Math.abs(x.v)));
    if (m === 0) continue;
    for (const { i, v } of list) {
      if (Math.abs(v) > m * 20 || (Math.abs(v) > 0 && Math.abs(v) < m / 20)) {
        flags.push({
          row: rowNo(i),
          index: i,
          hold: true,
          field: "value",
          severity: "warn",
          message: `${v} is far from the typical value for this indicator (median ${Math.round(m * 100) / 100}). Possible unit or typing error.`,
        });
      }
    }
  }
  for (const [indicator, units] of unitsByIndicator) {
    if (units.size > 1)
      flags.push({
        row: 0,
        index: -1,
        field: "unit",
        severity: "warn",
        message: `Indicator "${indicator}" appears with several units (${[...units].filter(Boolean).join(", ")}). Values are not comparable until aligned.`,
      });
  }
  void geo;
}

function productionChecks(
  rows: Record<string, string>[],
  mapping: ColumnMapping,
  flags: CleanFlag[],
  rowNo: (i: number) => number,
) {
  const vol = mapping["volumeKg"];
  if (!vol) return;
  const nums = rows.map((r) => Number(r[vol])).filter((n) => Number.isFinite(n) && n > 0);
  if (nums.length >= 5) {
    const m = median(nums);
    rows.forEach((r, i) => {
      const n = Number(r[vol]);
      if (Number.isFinite(n) && n > m * 20)
        flags.push({
          row: rowNo(i),
          index: i,
          hold: true,
          field: "volumeKg",
          severity: "warn",
          message: `${n} kg is far above the typical ${Math.round(m)} kg. Check kg vs tonnes.`,
        });
    });
  }
}
