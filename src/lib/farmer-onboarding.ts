import Papa from "papaparse";
import { z } from "zod";

const CSV_HEADERS = [
  "farmerId",
  "email",
  "name",
  "location",
  "district",
  "phone",
  "channel",
  "programme",
  "crops",
  "plots",
  "waterSource",
  "totalLandHeldHa",
  "activelyCultivatedHa",
] as const;

const nullableText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((value) => value || null)
    .nullable();

export const farmerProfileInputSchema = z
  .object({
    farmerId: nullableText(64),
    sourceSystem: z.string().trim().min(1).max(80),
    sourceRecordId: nullableText(128),
    email: z
      .string()
      .trim()
      .max(254)
      .refine(
        (value) => !value || /^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(value),
        "Enter a valid email.",
      )
      .transform((value) => value.toLowerCase() || null),
    name: z.string().trim().min(1, "Name is required.").max(120),
    location: nullableText(120),
    district: nullableText(120),
    phone: nullableText(40),
    channel: z.enum(["Web", "WhatsApp", "USSD"]).nullable(),
    programme: nullableText(120),
    crops: z.array(z.string().trim().min(1).max(80)).max(20),
    plots: z.number().int().min(0).max(999_999).nullable(),
    waterSource: nullableText(120),
    totalLandHeldHa: z.number().min(0).max(999_999_999.99).nullable(),
    activelyCultivatedHa: z.number().min(0).max(999_999_999.99).nullable(),
  })
  .superRefine((record, context) => {
    if (
      record.totalLandHeldHa !== null &&
      record.activelyCultivatedHa !== null &&
      record.activelyCultivatedHa > record.totalLandHeldHa
    ) {
      context.addIssue({
        code: "custom",
        path: ["activelyCultivatedHa"],
        message: "Cultivated land cannot exceed total land held.",
      });
    }
  });

export type FarmerProfileInput = z.infer<typeof farmerProfileInputSchema>;

export interface FarmerCsvPreviewRow {
  rowNumber: number;
  record: FarmerProfileInput | null;
  raw: Record<string, string>;
  issues: string[];
}

export interface FarmerCsvPreview {
  rows: FarmerCsvPreviewRow[];
  issues: string[];
}

function optionalNumber(value: string | undefined, field: string, integer = false): number | null {
  const normalized = value?.trim() ?? "";
  if (!normalized) return null;
  const pattern = integer ? /^\d{1,6}$/u : /^\d{1,9}(?:\.\d{1,2})?$/u;
  if (!pattern.test(normalized)) {
    throw new Error(`${field} must be a non-negative${integer ? " whole" : ""} number.`);
  }
  return Number(normalized);
}

function nullableValue(value: string | undefined): string | null {
  return value?.trim() || null;
}

export function parseFarmerOnboardingCsv(csvText: string): FarmerCsvPreview {
  const parsed = Papa.parse<Record<string, string>>(csvText.replace(/^\uFEFF/u, ""), {
    header: true,
    skipEmptyLines: "greedy",
    dynamicTyping: false,
  });
  if (parsed.errors.length) {
    return {
      rows: [],
      issues: parsed.errors.map(
        (error) => `Row ${(error.row ?? 0) + 1}: ${error.message || "invalid CSV"}.`,
      ),
    };
  }
  if (!parsed.meta.fields?.length || parsed.data.length === 0) {
    return { rows: [], issues: ["Add a header row and at least one farmer record."] };
  }

  const missingHeaders = CSV_HEADERS.filter((header) => !parsed.meta.fields?.includes(header));
  if (missingHeaders.length) {
    return {
      rows: [],
      issues: [`Missing required columns: ${missingHeaders.join(", ")}.`],
    };
  }
  if (parsed.data.length > 200) {
    return { rows: [], issues: ["Import no more than 200 farmers at a time."] };
  }

  const rows: FarmerCsvPreviewRow[] = parsed.data.map((raw, index) => {
    const rowNumber = index + 2;
    try {
      const channel = nullableValue(raw["channel"]);
      if (channel && channel !== "Web" && channel !== "WhatsApp" && channel !== "USSD") {
        throw new Error("Channel must be Web, WhatsApp, or USSD.");
      }
      const record = farmerProfileInputSchema.parse({
        farmerId: nullableValue(raw["farmerId"]),
        sourceSystem: "onboarding_csv",
        sourceRecordId: nullableValue(raw["sourceRecordId"]),
        email: raw["email"]?.trim() ?? "",
        name: raw["name"] ?? "",
        location: nullableValue(raw["location"]),
        district: nullableValue(raw["district"]),
        phone: nullableValue(raw["phone"]),
        channel,
        programme: nullableValue(raw["programme"]),
        crops: (raw["crops"] ?? "")
          .split(/[;|]/u)
          .map((crop) => crop.trim())
          .filter(Boolean),
        plots: optionalNumber(raw["plots"], "Plots", true),
        waterSource: nullableValue(raw["waterSource"]),
        totalLandHeldHa: optionalNumber(raw["totalLandHeldHa"], "Total land held (ha)"),
        activelyCultivatedHa: optionalNumber(
          raw["activelyCultivatedHa"],
          "Actively cultivated (ha)",
        ),
      });
      return { rowNumber, record, raw, issues: [] };
    } catch (error) {
      const message =
        error instanceof z.ZodError
          ? error.issues.map((issue) => issue.message).join(" ")
          : error instanceof Error
            ? error.message
            : "Invalid farmer record.";
      return { rowNumber, record: null, raw, issues: [message] };
    }
  });

  const firstRowByFarmerId = new Map<string, number>();
  for (const [index, row] of rows.entries()) {
    const farmerId = parsed.data[index]?.["farmerId"]?.trim();
    if (!farmerId) continue;
    const firstRow = firstRowByFarmerId.get(farmerId);
    if (firstRow !== undefined) {
      row.record = null;
      row.issues.push(`Farmer ID is repeated; first used on row ${firstRow}.`);
    } else {
      firstRowByFarmerId.set(farmerId, row.rowNumber);
    }
  }

  return { rows, issues: [] };
}
