import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { requireSwitchboardOperatorAccess } from "@/lib/switchboard-auth.server";

const inputSchema = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("file"),
    filename: z.string().max(200),
    mime: z.string().max(100),
    base64: z.string().max(14_000_000),
  }),
  z.object({
    kind: z.literal("csv"),
    filename: z.string().max(200),
    text: z.string().max(200_000),
  }),
]);

export type DraftField =
  | "name"
  | "location"
  | "district"
  | "phone"
  | "channel"
  | "programme"
  | "crops"
  | "plots"
  | "waterSource"
  | "totalLandHeldHa"
  | "activelyCultivatedHa";

export interface FarmerDraft {
  name: string;
  location: string;
  district: string;
  phone: string;
  channel: "Web" | "WhatsApp" | "USSD";
  programme: string;
  crops: string[];
  plots: number;
  waterSource: string;
  totalLandHeldHa: number;
  activelyCultivatedHa: number;
  uncertain: DraftField[];
}

export type ExtractResult = { drafts: FarmerDraft[]; error?: string };

const FIELDS: DraftField[] = [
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
];

const SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["farmers"],
  properties: {
    farmers: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: [...FIELDS, "uncertain"],
        properties: {
          name: { type: "string" },
          location: { type: "string", description: "Village or town" },
          district: { type: "string" },
          phone: { type: "string" },
          channel: { type: "string", enum: ["Web", "WhatsApp", "USSD"] },
          programme: { type: "string" },
          crops: { type: "array", items: { type: "string" } },
          plots: { type: "number" },
          waterSource: { type: "string" },
          totalLandHeldHa: { type: "number" },
          activelyCultivatedHa: { type: "number" },
          uncertain: {
            type: "array",
            items: { type: "string", enum: FIELDS },
            description: "Fields missing, illegible or guessed",
          },
        },
      },
    },
  },
} as const;

const PROMPT = `You read farmer onboarding documents for LocalGrow, a Botswana horticulture programme.
Extract every farmer in the document. Use empty strings or 0 for anything not present and list those fields in "uncertain".
Also list any field you had to guess or could not read clearly. Never invent values. Land is in hectares; convert acres (×0.4047) if needed and mark as uncertain.
Channel defaults to "Web" (mark uncertain) unless WhatsApp or USSD is stated. Crops should be short names like "Tomatoes", "Leafy greens".`;

function outputText(res: unknown): string {
  const out = (res as { output?: unknown[] }).output ?? [];
  for (const item of out) {
    const content = (item as { type?: string; content?: unknown[] }).content;
    if ((item as { type?: string }).type !== "message" || !Array.isArray(content)) continue;
    for (const c of content) {
      const part = c as { type?: string; text?: string };
      if (part.type === "output_text" && part.text) return part.text;
    }
  }
  return "";
}

type AiInput = z.infer<typeof inputSchema>;

/** Direct Anthropic Messages API call, used whenever ANTHROPIC_API_KEY is set (works on any host). */
async function extractWithAnthropic(data: AiInput, apiKey: string): Promise<FarmerDraft[]> {
  const content: unknown[] =
    data.kind === "csv"
      ? [{ type: "text", text: `${PROMPT}\n\nCSV file "${data.filename}":\n${data.text}` }]
      : [
          { type: "text", text: PROMPT },
          data.mime.startsWith("image/")
            ? {
                type: "image",
                source: { type: "base64", media_type: data.mime, data: data.base64 },
              }
            : {
                type: "document",
                source: { type: "base64", media_type: "application/pdf", data: data.base64 },
              },
        ];
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: process.env["AI_MODEL"] || "claude-sonnet-5-5",
      max_tokens: 8000,
      tools: [
        {
          name: "record_farmers",
          description: "Record the farmers found in the file.",
          input_schema: SCHEMA,
        },
      ],
      tool_choice: { type: "tool", name: "record_farmers" },
      messages: [{ role: "user", content }],
    }),
  });
  if (!res.ok) throw Object.assign(new Error(`Anthropic ${res.status}`), { status: res.status });
  const body = (await res.json()) as {
    content?: { type: string; input?: { farmers?: FarmerDraft[] } }[];
  };
  const block = body.content?.find((b) => b.type === "tool_use");
  return block?.input?.farmers ?? [];
}

async function extractWithGateway(data: AiInput): Promise<FarmerDraft[]> {
  const { generateResponse } = await import("@lovable.dev/ai-gateway");
  const content =
    data.kind === "csv"
      ? [
          {
            type: "input_text" as const,
            text: `${PROMPT}\n\nCSV file "${data.filename}":\n${data.text}`,
          },
        ]
      : [
          { type: "input_text" as const, text: PROMPT },
          data.mime.startsWith("image/")
            ? {
                type: "input_image" as const,
                image_url: `data:${data.mime};base64,${data.base64}`,
                detail: "high" as const,
              }
            : {
                type: "input_file" as const,
                filename: data.filename,
                file_data: `data:${data.mime};base64,${data.base64}`,
              },
        ];
  const res = await generateResponse({
    model: "openai/gpt-6-astra",
    input: [{ role: "user", content }],
    text: { format: { type: "json_schema", name: "farmer_drafts", schema: SCHEMA, strict: true } },
  });
  return (JSON.parse(outputText(res) || "{}") as { farmers?: FarmerDraft[] }).farmers ?? [];
}

export const extractFarmers = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => inputSchema.parse(d))
  .handler(async ({ data }): Promise<ExtractResult> => {
    await requireSwitchboardOperatorAccess();
    const apiKey = process.env["ANTHROPIC_API_KEY"];
    try {
      const found = apiKey
        ? await extractWithAnthropic(data, apiKey)
        : await extractWithGateway(data);
      const drafts = found.slice(0, 50);
      if (!drafts.length) return { drafts: [], error: "No farmers could be found in this file." };
      return { drafts };
    } catch (e) {
      console.error("extractFarmers failed", e);
      const status = (e as { status?: number }).status;
      const name = (e as { name?: string }).name ?? "";
      if (status === 402 || status === 401 || name === "PaymentRequiredError")
        return {
          drafts: [],
          error:
            "The AI provider rejected the request (credits or API key). Check ANTHROPIC_API_KEY.",
        };
      if (status === 429 || status === 529 || name === "RateLimitError")
        return { drafts: [], error: "The AI is busy right now. Wait a minute and try again." };
      if (!apiKey && /Cannot find|import|ERR_MODULE|gateway/i.test(String((e as Error).message)))
        return {
          drafts: [],
          error:
            "AI extraction isn't configured on this deployment. Set ANTHROPIC_API_KEY, or use the CSV import.",
        };
      if (status || name === "GatewayError")
        return {
          drafts: [],
          error: "The AI couldn't read this file. Try a clearer scan or a different format.",
        };
      return { drafts: [], error: "Something went wrong reading this file." };
    }
  });
