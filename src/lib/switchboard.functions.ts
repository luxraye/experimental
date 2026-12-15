import { createServerFn } from "@tanstack/react-start";
import Papa from "papaparse";
import { z } from "zod";
import { postgrest } from "@/lib/switchboard-postgrest.server";
import {
  DATASET_SPECS,
  normalizeImportRows,
  type SwitchboardBatchSummary,
  type SwitchboardDashboard,
  type SwitchboardImportIssue,
  type SwitchboardRole,
} from "@/data/switchboard";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const DATASET_KEYS = ["statistics_observations", "localgrow_production"] as const;
const MAX_CSV_BYTES = 2 * 1024 * 1024;
const MAX_ROWS = 2000;
const SCHEMA_VERSION = "1";
const switchboardRoleSchema = z.enum(["operator", "admin", "partner_viewer"]);

const stageInputSchema = z.object({
  datasetKey: z.enum(DATASET_KEYS),
  fileName: z.string().min(1).max(200),
  csvText: z.string().max(MAX_CSV_BYTES),
  sourceMapping: z.record(z.string(), z.string()),
});

const stageResultSchema = z.object({
  batchId: z.string().uuid(),
  duplicateImport: z.boolean(),
  totalRows: z.number().int().nonnegative().optional(),
  validRows: z.number().int().nonnegative().optional(),
  invalidRows: z.number().int().nonnegative().optional(),
});

const batchSchema = z.object({
  id: z.string().uuid(),
  source_id: z.string(),
  dataset_key: z.enum(DATASET_KEYS),
  file_name: z.string(),
  source_mapping: z.record(z.string(), z.string()),
  status: z.enum(["staged", "approved", "rejected"]),
  total_rows: z.number().int(),
  valid_rows: z.number().int(),
  invalid_rows: z.number().int(),
  approved_rows: z.number().int(),
  duplicate_rows: z.number().int(),
  schema_version: z.string(),
  created_by: z.string().uuid(),
  approved_by: z.string().uuid().nullable(),
  rejected_by: z.string().uuid().nullable(),
  created_at: z.string(),
  approved_at: z.string().nullable(),
  rejected_at: z.string().nullable(),
}) satisfies z.ZodType<SwitchboardBatchSummary>;

const productionBoardItemSchema = z.object({
  crop: z.string(),
  harvestMonth: z.string(),
  cycles: z.number().int(),
  forecastKg: z.number(),
  source: z.string(),
  asOf: z.string().nullable(),
  calculationVersion: z.string(),
});

const dashboardSchema = z.object({
  role: switchboardRoleSchema,
  batchCounts: z.object({
    total: z.number().int(),
    staged: z.number().int(),
    approved: z.number().int(),
    rejected: z.number().int(),
  }),
  statisticsObservations: z.array(
    z.object({
      geography: z.string(),
      period: z.string(),
      indicator: z.string(),
      value: z.number(),
      unit: z.string(),
      source: z.string(),
      asOf: z.string().nullable(),
      schemaVersion: z.string(),
      batchId: z.string().uuid(),
      sourceRow: z.number().int().positive(),
    }),
  ),
  productionByCropAndMonth: z.array(productionBoardItemSchema),
}) satisfies z.ZodType<SwitchboardDashboard>;

const productionBoardSchema = z.array(productionBoardItemSchema);

const approvalResultSchema = z.object({
  batchId: z.string().uuid(),
  status: z.literal("approved"),
  acceptedRows: z.number().int(),
  duplicateRows: z.number().int(),
  approvedAt: z.string(),
});

const importIssueSchema = z.object({
  row_number: z.number().int().positive(),
  issues: z.array(z.string()),
}) satisfies z.ZodType<SwitchboardImportIssue>;

async function currentSwitchboardRole(): Promise<SwitchboardRole | null> {
  return switchboardRoleSchema
    .nullable()
    .parse(await postgrest("rpc/switchboard_current_role", { method: "POST", body: "{}" }));
}

async function activeFarmerIdList(): Promise<string[]> {
  return z.array(z.string().min(1).max(64)).parse(
    await postgrest("rpc/switchboard_get_active_farmer_ids", {
      method: "POST",
      body: "{}",
    }),
  );
}

async function digestHex(value: string) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function stableJson(value: Record<string, string>) {
  return JSON.stringify(
    Object.fromEntries(Object.entries(value).sort(([left], [right]) => left.localeCompare(right))),
  );
}

export const getSwitchboardRole = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(currentSwitchboardRole);

export const getSwitchboardDashboard = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async () => {
    const result = await postgrest("rpc/switchboard_get_dashboard", { method: "POST", body: "{}" });
    return dashboardSchema.parse(result);
  });

export const getApprovedProductionBoard = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async () => {
    const result = await postgrest("rpc/localgrow_get_production_board", {
      method: "POST",
      body: "{}",
    });
    return productionBoardSchema.parse(result);
  });

export const listSwitchboardBatches = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async () => {
    const query = new URLSearchParams({
      select:
        "id,source_id,dataset_key,file_name,source_mapping,status,total_rows,valid_rows,invalid_rows,approved_rows,duplicate_rows,schema_version,created_by,approved_by,rejected_by,created_at,approved_at,rejected_at",
      order: "created_at.desc",
      limit: "25",
    });
    return z
      .array(batchSchema)
      .parse(await postgrest(`switchboard_import_batches?${query.toString()}`));
  });

export const getSwitchboardImportIssues = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ batchId: z.string().uuid() }).parse(input))
  .handler(async ({ data }) => {
    const query = new URLSearchParams({
      select: "row_number,issues",
      batch_id: `eq.${data.batchId}`,
      status: "eq.invalid",
      order: "row_number.asc",
      limit: "2000",
    });
    return z
      .array(importIssueSchema)
      .parse(await postgrest(`switchboard_import_rows?${query.toString()}`));
  });

export const stageSwitchboardImport = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => stageInputSchema.parse(input))
  .handler(async ({ data }) => {
    if (new TextEncoder().encode(data.csvText).byteLength > MAX_CSV_BYTES) {
      throw new Error("The CSV is larger than 2 MB. Split it into smaller imports.");
    }

    const spec = DATASET_SPECS[data.datasetKey];
    const fields = spec.fields.map((field) => field.key);
    const sourceMapping = Object.fromEntries(
      fields.map((field) => [field, data.sourceMapping[field] ?? ""]),
    );
    const mappedColumns: string[] = fields.map((field) => sourceMapping[field] ?? "");
    if (
      Object.keys(data.sourceMapping).length !== fields.length ||
      mappedColumns.some((column) => column.length === 0) ||
      new Set(mappedColumns).size !== mappedColumns.length
    ) {
      throw new Error(
        "Map every required field to a different CSV column before staging the import.",
      );
    }

    const parsed = Papa.parse<Record<string, string>>(data.csvText, {
      header: true,
      skipEmptyLines: "greedy",
      dynamicTyping: false,
    });
    if (parsed.errors.length) {
      throw new Error(
        `CSV parsing failed on row ${parsed.errors[0]?.row ?? "unknown"}: ${parsed.errors[0]?.message ?? "invalid CSV"}`,
      );
    }
    if (!parsed.meta.fields?.length || parsed.data.length === 0) {
      throw new Error("The CSV needs a header row and at least one data row.");
    }
    if (parsed.data.length > MAX_ROWS) {
      throw new Error(`The CSV has ${parsed.data.length} data rows; the limit is ${MAX_ROWS}.`);
    }
    const missingColumns = fields.filter((field) => !parsed.meta.fields?.includes(field));
    if (missingColumns.length) {
      throw new Error(`Mapped column not found in the CSV: ${missingColumns.join(", ")}.`);
    }

    const canonicalMapping = Object.fromEntries(fields.map((field) => [field, field]));
    const activeFarmerIds =
      data.datasetKey === "localgrow_production" ? new Set(await activeFarmerIdList()) : null;
    const normalized = normalizeImportRows(data.datasetKey, parsed.data, canonicalMapping).map(
      (row) => {
        if (
          row.record?.datasetKey === "localgrow_production" &&
          activeFarmerIds &&
          !activeFarmerIds.has(row.record.farmerId)
        ) {
          return {
            ...row,
            record: null,
            recordKey: null,
            issues: [...row.issues, "Unknown or inactive LocalGrow farmer ID."],
          };
        }
        return row;
      },
    );
    const canonicalHashes = await Promise.all(
      normalized.map((row) =>
        row.record ? digestHex(JSON.stringify(row.record)) : Promise.resolve(null),
      ),
    );
    const rows = normalized.map((row, index) => ({
      rowNumber: row.rowNumber,
      rawFields: row.rawFields,
      record: row.record,
      recordKey: row.recordKey,
      recordSha256: canonicalHashes[index],
      issues: row.issues,
    }));
    const fileSha256 = await digestHex(data.csvText);
    const mappingSha256 = await digestHex(stableJson(sourceMapping));
    const result = await postgrest("rpc/switchboard_stage_import", {
      method: "POST",
      body: JSON.stringify({
        p_source_id: spec.sourceId,
        p_dataset_key: data.datasetKey,
        p_file_name: data.fileName,
        p_file_sha256: fileSha256,
        p_mapping_sha256: mappingSha256,
        p_source_mapping: sourceMapping,
        p_schema_version: SCHEMA_VERSION,
        p_rows: rows,
      }),
    });
    return stageResultSchema.parse(result);
  });

export const approveSwitchboardImport = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ batchId: z.string().uuid() }).parse(input))
  .handler(async ({ data }) => {
    const result = await postgrest("rpc/switchboard_approve_import", {
      method: "POST",
      body: JSON.stringify({ p_batch_id: data.batchId }),
    });
    return approvalResultSchema.parse(result);
  });

export const rejectSwitchboardImport = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ batchId: z.string().uuid() }).parse(input))
  .handler(async ({ data }) => {
    const result = await postgrest("rpc/switchboard_reject_import", {
      method: "POST",
      body: JSON.stringify({ p_batch_id: data.batchId }),
    });
    return z.object({ batchId: z.string().uuid(), status: z.literal("rejected") }).parse(result);
  });
