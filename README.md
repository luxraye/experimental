# LocalGrow

> LocalGrow coordinates supply, buyer demand, and agricultural data workflows for Botswana horticulture. It **never takes ownership of produce, certifies compliance, or processes payments**.
>
> **Preview status:** The public walkthrough explains the proposed workflow without loading sample records. No live Statistics Botswana feed or user-facing farmer, buyer, and readiness dataset is connected.

## The problem

> _"Botswana's farmers don't fail on farming. They fail on readiness."_

Producers across Botswana struggle to reach formal markets. The cause is usually not their ability to grow good produce. It's the gap between how they operate and what each buyer requires.

### The Land Paradox

Farmers may hold more land than they cultivate when demand is uncertain. LocalGrow is designed to calculate **Land Utilization Rate** from verified land records; a portfolio **Asset Activation Rate** requires dated baseline records as well. These figures are not currently displayed because no verified source records are connected.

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

| Path                             | Purpose                                                                                                                       |
| -------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `/`                              | Public landing page with links to the demo, switchboard sign-in, role views, and pilot contact                                |
| `/demo`                          | Public, read-only explanation of the switchboard workflow; no sample rows are loaded                                          |
| `/login`                         | Email/password and Google sign-in; public email/password sign-up creates farmer accounts                                      |
| `/farmer`                        | Protected farmer workspace; data appears when verified records are connected                                                  |
| `/farmer/assessment`             | Protected assessment workspace; no seeded farmer or assessment records                                                        |
| `/farmer/plan`                   | Protected improvement-plan workspace; no seeded farmer records                                                                |
| `/farmer/payments`               | Protected payment-information workspace; LocalGrow does not process payments                                                  |
| `/production`                    | Protected production board showing approved crop/month aggregates; empty until production CSV records are approved            |
| `/buyer`                         | Protected buyer workspace; no seeded accounts or requirements                                                                 |
| `/buyer/matching`                | Protected matching workspace; no seeded matches                                                                               |
| `/segments`                      | Buyer segment standards and requirements                                                                                      |
| `/institution`                   | Protected institutional workspace with approved aggregate observations and production summaries; no farmer identities exposed |
| `/institution/farmers/$farmerId` | Protected farmer profile; only connected, authorized data may appear                                                          |
| `/admin`                         | Protected user management, role assignment, and invitations for non-farmer accounts                                           |
| `/switchboard`                   | Authenticated operator console for staging CSV imports, reviewing validation issues and publishing aggregate pilot outputs    |

The public walkthrough does not require Supabase and does not load sample records. The Statistics Botswana discovery questionnaire is a separate discussion handout at [`docs/partner/statistics-botswana-questionnaire.md`](docs/partner/statistics-botswana-questionnaire.md), not an app route or submission form. See [`docs/DEMO-DEPLOYMENT.md`](docs/DEMO-DEPLOYMENT.md) and [`docs/ACCESS.md`](docs/ACCESS.md) for deployment and account setup.

## Data

User-facing farmer, buyer, programme, production, assessment, lab, payment, and impact records are not bundled. The app shows explicit empty states until verified sources are connected. `src/data/mock.ts`, `src/data/segments.ts`, `src/data/land.ts`, `src/data/phl.ts`, `src/data/payments.ts`, and `src/data/compliance.ts` retain domain schemas and calculation contracts, not seeded records or baseline claims. `src/data/switchboard.ts` defines the CSV import contracts and validation rules.

## Data Switchboard pilot

The switchboard defines two initial CSV contracts: aggregate observations (`geography,period,indicator,value,unit`) and production cycles (`farmerId,crop,harvestStart,harvestEnd,volumeKg,supplyStatus`). Its code supports mapping, cleaning, validation, staging, and review; no partner feed or preloaded dataset is connected. Only mapped columns and their source-header mapping are sent to the server; unmapped data remains in the browser. Re-imports are idempotent by file/mapping/schema and canonical-record hash. Corrected records are retained in import history; approved outputs use the latest approved version of each canonical record key.

The migrations `20261212120000_switchboard_pipeline.sql`, `20261215120000_user_profiles_and_roles.sql`, and `20261215130000_production_board.sql` are applied to the linked production Supabase project, with the user's authorization for account/data activation. The existing Auth user was preserved and backfilled as the admin. Use a separate staging project for exploratory tests and test accounts. Configure `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_URL`, and `SUPABASE_PUBLISHABLE_KEY` in the appropriate build and server environments. Switchboard reads/writes use the signed-in user's token and row-level policies. The admin invitation Edge Function uses Supabase's built-in server-side service role and validates the caller's bearer token and admin role; no service-role key is exposed to Vercel.

Farmer-level, buyer, readiness, land, PHL, and matching workspaces remain empty until verified records are connected. Approved aggregate observations and production-cycle summaries can populate the institution and production views; no real CSV has been imported yet. Production Auth has email/password and Google enabled, public sign-up enabled, and email confirmation required. The linked project is production; avoid exploratory account or data tests there.

The `localgrow-alt` project is deployed on Vercel at <https://localgrow-alt.vercel.app> using Nitro's Vercel preset. The `deploy:cloudflare` and `preview` scripts remain Cloudflare/Wrangler-specific and do not validate Vercel. Email/password sign-in does not require Supabase Auth redirect URLs; Google OAuth requires the app origin to be allowlisted. Before a live pilot, test least-privilege roles in a separate staging project, agree source-data permissions and retention, and establish monitoring plus backup/restore procedures.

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

No synthetic farmer, buyer, lab, production, segment, or national-baseline records are included in the public preview or workspaces. No screen grants certification, and no transaction, logistics, or payment is handled by LocalGrow.

## Data pipeline (ingest → clean → validate → approve → route)

`/switchboard` accepts CSV or Excel files as partners send them. Code lives in `src/lib/pipeline/`:

- `table.ts` finds the header row, drops title/footnote/blank rows, fills merged-cell blanks and reshapes year-per-column tables.
- `clean.ts` standardises districts, crops, units, numbers, periods and dates, converts tonnes to kg, flags implausible values and holds them for review. Every change is returned as a row-level log.
- `index.ts` (`runPipeline`) chains those steps into the existing validation in `src/data/switchboard.ts`.
- `src/components/lg/PipelineWorkbench.tsx` is the authenticated Switchboard UI. Operators stage cleaned batches to Supabase for review; there is no browser-only publishing sandbox.
- `public/samples/` contains only blank CSV templates. Parser and cleaner test fixtures live under `src/lib/pipeline/fixtures/` and are not shipped as public assets.

Tests: `npm test`. Pitch notes: `docs/PITCH-STATISTICS-BOTSWANA.md`. Accounts, roles, and provider setup: `docs/ACCESS.md`. Copy `.env.example` to `.env` to run locally.
