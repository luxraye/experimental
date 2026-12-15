# LocalGrow

> LocalGrow coordinates supply, buyer demand, and agricultural data workflows for Botswana horticulture. It **never takes ownership of produce, certifies compliance, or processes payments**.
>
> **Preview status:** Public walkthroughs use synthetic examples. The switchboard currently supports a limited CSV pilot; it is not connected to a live Statistics Botswana feed, and most farmer, buyer, and readiness records are not production-backed.

## The problem

> _"Botswana's farmers don't fail on farming. They fail on readiness."_

Producers across Botswana struggle to reach formal markets. The cause is usually not their ability to grow good produce. It's the gap between how they operate and what each buyer requires.

### The Land Paradox

Farmers often hold much more land than they cultivate, because they can't be sure anyone will buy what they grow. LocalGrow tracks each farmer's **Land Utilization Rate** (actively cultivated ÷ total land held) and the portfolio **Asset Activation Rate**. Together, these show how matching farmers to buyer demand can bring idle land into production.

## Operating principles

1. **Readiness before marketplace.** Farmers are assessed before they're matched with buyers.
2. **Readiness depends on the buyer segment.** Farmers are assessed against a specific buyer segment's standard, not one universal standard.
3. **Evidence before progression.** Each action moves through Open → In Progress → Evidenced → Verified.
4. **Advisory, not certification.** Only authorised external bodies can mark something "Verified".
5. **Coordinate, never aggregate.** LocalGrow does not buy, hold or resell produce. Payment is agreed directly between the farmer and the buyer, or through a third party.
6. **Multi-channel direction.** Web is the current channel; WhatsApp (`+267 74 000 111`) and USSD (`*123*45#`) are not connected integrations.

## Buyer segments

| Segment                         | Grade                | Food safety                                | Cold chain                  | Packaging                    | Payment    |
| ------------------------------- | -------------------- | ------------------------------------------ | --------------------------- | ---------------------------- | ---------- |
| A — Supermarkets / Retail       | Class 1 / Choice     | GlobalG.A.P., MRL, full traceability       | Unbroken 4–8°C              | Barcoded cartons / flow-wrap | 30 days    |
| B — Tourism / Safari Lodges     | Class 1 / Grade A    | HACCP / GHP, pesticide-free                | Insulated crates 4–6°C      | Small-batch breathable       | 30 days    |
| C — Hospitality / Fine Dining   | Class 1 / Specialty  | Health inspection, PHI records             | Ventilated food-grade totes | Pre-sorted, clean            | Negotiable |
| D — Catering / Bulk Foodservice | Class 2 / Processing | Municipal health certificate, batch labels | Ambient or refrigerated     | 10–25 kg crates / mesh sacks | Negotiable |

## Eight readiness dimensions

1. Production Consistency
2. Quality Control & Grading
3. Food Safety Practices
4. Traceability & Record Keeping
5. Packaging & Presentation
6. Volume Reliability & Timing
7. Delivery & Logistics Readiness (cold chain)
8. Documentation & Compliance

## Screens

| Path                             | Purpose                                                                                                                    |
| -------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `/`                              | Public landing page with links to the demo, switchboard sign-in, role views, and pilot contact                            |
| `/demo`                          | Public, read-only switchboard walkthrough using bundled synthetic rows                                                     |
| `/login`                         | Email/password sign-in for provisioned Supabase accounts                                                                   |
| `/farmer`                        | Farmer dashboard: segment readiness, top gaps, land utilization, payment routes                                            |
| `/farmer/assessment`             | Segment-specific assessment across eight dimensions                                                                        |
| `/farmer/plan`                   | Improvement plan: Gap → Action → Evidence → Target date → Status                                                           |
| `/farmer/payments`               | Payment pathways and drop-off points (no payments processed)                                                               |
| `/production`                    | Forward production & harvest board                                                                                         |
| `/buyer`                         | Buyer requirements registry                                                                                                |
| `/buyer/matching`                | Strong Match / Partial Match / Not Suitable, with reasons                                                                  |
| `/segments`                      | Buyer segment standards and farmer readiness counts                                                                        |
| `/institution`                   | Portfolio dashboard incl. Land Activation Overview                                                                         |
| `/institution/farmers/$farmerId` | Farmer profile, evidence and land utilization records                                                                      |
| `/admin`                         | Users, readiness framework, segment editor, audit trail                                                                    |
| `/switchboard`                   | Authenticated operator console for staging CSV imports, reviewing validation issues and publishing aggregate pilot outputs |

The public walkthrough does not require Supabase and uses synthetic examples only. The Statistics Botswana discovery questionnaire is a separate discussion handout at [`docs/partner/statistics-botswana-questionnaire.md`](docs/partner/statistics-botswana-questionnaire.md), not an app route or submission form. See [`docs/DEMO-DEPLOYMENT.md`](docs/DEMO-DEPLOYMENT.md) for deployment and Supabase setup.

## Data

All data is illustrative mock data for Botswana (Kweneng, Kgatleng, Southern District, Palapye, Francistown, Tonota, Maun, Kasane), kept in browser-safe modules:

- `src/data/mock.ts`: farmers, production, buyers, requirements, actions, evidence, audit
- `src/data/segments.ts`: buyer segments, segment scoring and matching
- `src/data/land.ts`: land utilization calculations and illustrative pilot records
- `src/data/payments.ts`: payment pathways and drop-off points
- `src/data/switchboard.ts`: versioned pilot dataset contracts, column mapping, normalization, validation and aggregate export

Land utilization records and drop-off partners are **illustrative**. They are not measured impact or real partners.

## Data Switchboard pilot

The switchboard supports two CSV schemas: aggregate Statistics Botswana observations (`geography,period,indicator,value,unit`) and LocalGrow production cycles (`farmerId,crop,harvestStart,harvestEnd,volumeKg,supplyStatus`). It previews mappings and validation, stages batches, and requires an authorized operator to approve a clean batch before records feed the dashboard. Only mapped columns and their source-header mapping are sent to the server; unmapped data remains in the browser. Re-imports are idempotent by file/mapping/schema and canonical-record hash. Corrected records are retained in import history; approved outputs use the latest approved version of each canonical record key.

The migration `supabase/migrations/20261212120000_switchboard_pipeline.sql` is applied to the linked Supabase project, which is marked production. Create a separate staging project before testing imports. Configure `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_URL`, and `SUPABASE_PUBLISHABLE_KEY` in the appropriate build and server environments. The user reports that an admin account has been created and elevated; verify sign-in and the assigned role before relying on it. `partner_viewer` is intended to access aggregate dashboard outputs only. The server uses the authenticated user's token and database row-level policies; it does not use a service-role key for switchboard reads or writes.

The institutional dashboard reads approved switchboard observations and crop/month production summaries, and the production board displays the same authorized aggregate forecast. The farmer-level rows remain illustrative and are not linked to imported farmer IDs; readiness, land, PHL and buyer-matching calculations are not recalculated from switchboard imports until a reviewed identity crosswalk and required source fields are agreed.

The `localgrow-alt` project is deployed on Vercel at <https://localgrow-alt.vercel.app> using Nitro's Vercel preset. The `deploy:cloudflare` and `preview` scripts remain Cloudflare/Wrangler-specific and do not validate Vercel. Email/password sign-in does not require Supabase Auth redirect URLs; configure exact redirect URLs only if email confirmation or password recovery is enabled. Before a live pilot, test least-privilege roles in a separate staging project, agree source-data permissions and retention, and establish monitoring plus backup/restore procedures.

The pilot does not include a live Statistics Botswana connector. Confirm the dataset schema, sharing terms, identifiers, and permitted output grain before importing partner data. Outputs are descriptive aggregates and do not claim to measure impact or establish a causal relationship.

## Tech stack

TanStack Start (React 19, Vite), TypeScript, Tailwind CSS v4, shadcn/ui, Recharts, and Lucide icons. Typography uses a system sans-serif with a Georgia display face.

## Running locally

```sh
npm ci
npm run dev
npm run preview
npm run typecheck
npm test
npm run build
```

Then open http://localhost:8080. `npm run preview` runs the generated Cloudflare Worker locally through Wrangler; it does not verify Vercel deployment compatibility.

## Notice

Public preview data is synthetic and does not indicate a live Statistics Botswana connection or measured impact. No screen grants certification, and no transaction, logistics, or payment is handled by LocalGrow.

## Data pipeline (ingest → clean → validate → approve → route)

`/switchboard` accepts CSV or Excel files as partners send them. Code lives in `src/lib/pipeline/`:

- `table.ts` finds the header row, drops title/footnote/blank rows, fills merged-cell blanks and reshapes year-per-column tables.
- `clean.ts` standardises districts, crops, units, numbers, periods and dates, converts tonnes to kg, flags implausible values and holds them for review. Every change is returned as a row-level log.
- `index.ts` (`runPipeline`) chains those steps into the existing validation in `src/data/switchboard.ts`.
- `src/components/lg/PipelineWorkbench.tsx` is the UI. Signed-in operators stage cleaned batches to Supabase; everyone else gets a browser-only sandbox that publishes to the platform views (`src/lib/demo-store.ts`).
- `src/components/lg/StatsContext.tsx` shows published statistics beside LocalGrow farmers on `/institution` and `/production`.

Sample files: `public/samples/statistics-botswana-messy.csv`, `production-messy.csv`. Tests: `npm test`. Pitch notes: `docs/PITCH-STATISTICS-BOTSWANA.md`. Roles and redirect URLs: `docs/ACCESS.md`. Copy `.env.example` to `.env` to run locally.
