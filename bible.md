# LocalGrow Project Bible

**Purpose:** The comprehensive working reference for LocalGrow's product intent, current application, data model, system boundaries, visual identity, operational setup, and remaining work.  
**Last reconciled:** 2026-12-15
**Project root:** `C:\Users\Taylith\workspaces\localgrow-alt`

This is a guide to what the project is intended to become and what the code actually does today. When they differ, this document calls out the gap rather than presenting a planned or illustrative behavior as a live capability. It does not contain passwords, API keys, access tokens, or values from `.env`.

> **Current-state note:** This Bible retains historical analysis and older snapshots in sections 3–15. The executive brief, operational snapshot, and section 17 supersede older claims about bundled synthetic records, public demo fixtures, authentication, and deployment.

## 1. Executive brief

LocalGrow is a Botswana horticulture coordination platform. It helps farmers understand buyer-specific readiness and helps buyers, extension officers, and institutions coordinate around supply, evidence, and demand. Its platform direction adds a governed agricultural data switchboard: receive multiple sources, map them to explicit shared records, validate them, preserve provenance, and route only authorized outputs to appropriate consumers.

The project's central metaphor is an agricultural dispatch desk joined to a data-routing console. Every hand-off should make its source, transformation, review status, permission, and destination understandable.

The current source implements a public workflow explanation without sample records, protected role-based workspaces, email/password and Google authentication, farmer-only public sign-up, and an initial CSV-first switchboard workflow for two data contracts. User-facing farmer, buyer, programme, readiness, land, matching, field-officer, laboratory, and economic records are not bundled. The original switchboard migration is recorded as applied to the production-linked Supabase project; the additive user-profile/role migration is not applied. The user's existing Auth users must remain untouched. No Statistics Botswana integration or approved partner data use is established.

### Current operational snapshot

- **Local app:** `npm run dev`, normally at `http://127.0.0.1:8080`.
- **Supabase CLI:** installed locally as a development dependency; version 3.6.0 was verified.
- **Supabase project:** `localgrow`, ref `otqsvyqpasosdccnqcca`, region `eu-west-1`, on the `main` production branch.
- **Local connection:** the app's Vite and server environment variable names are set in the root `.env`, which is ignored by `.gitignore`. Do not copy its values into tracked files or documentation.
- **Database:** `supabase/migrations/20261212120000_switchboard_pipeline.sql` is recorded as applied. `supabase/migrations/20261215120000_user_profiles_and_roles.sql` is additive and has not been applied.
- **Authentication:** Email/password and Google flows, farmer-only public sign-up, role routing, guarded workspaces, and admin role management are implemented in code. Provider configuration and end-to-end account behavior are unverified.
- **Hosting:** Vercel deployment is recorded at `https://localgrow-alt.vercel.app`. This source continuation has not been deployed; the live site may still show the older synthetic-data version.
- **Partner connection:** no Statistics Botswana API, live feed, approved data contract, sharing agreement, or partner endorsement is configured.

The Supabase project is labelled production, not staging. Do not apply the new migration or change its Auth settings without explicit approval. Use a separate staging project for account, role, or import integration tests.

## 2. Product truth and non-negotiable boundaries

### What LocalGrow is

- A readiness and coordination layer connecting horticultural supply, buyer requirements, support activity, and evidence.
- A way to make readiness gaps specific and actionable rather than presenting one universal score.
- A proposed, governed relay between agricultural data sources and permitted downstream uses.
- A concept demo for LocalGrow teammates and prospective institutional partners to inspect and critique.

### What LocalGrow is not

- It does not take title to, buy, hold, aggregate, or resell produce.
- It does not certify farms, regulatory compliance, food safety, or laboratory quality.
- It does not process, hold, guarantee, or escrow payments.
- It is not a live Statistics Botswana connector or a source of official Statistics Botswana observations.
- It does not establish an endorsement or agreement with Statistics Botswana, NARDI, MoLA, BITC, BoHoCo, or any named buyer or service provider.
- User-facing seeded farmers, buyers, partner names, lab events, programme activity, timelines, prices, impact estimates, land-use history, and forecasts have been removed from the current source.

### Evidence language

Keep these categories distinct in interface copy, charts, exports, and presentations:

1. **Illustrative / synthetic:** fabricated examples used to demonstrate a workflow. Do not include these in user-facing routes under the current product decision.
2. **Source-reported:** supplied by a source, but not independently verified by LocalGrow.
3. **Observed / officer-recorded:** documented by a named authorized person, with date and provenance; this is still not certification.
4. **Externally verified:** a claim explicitly made by the relevant authorized external body, associated with its scope, date, and evidence.
5. **Approved aggregate:** an output that passed the switchboard's review and permission workflow. Approval to publish an aggregate does not certify the underlying farms or prove causality.

Use the word “verified” only with clear source and scope. A field visit, readiness assessment, or approved import cannot stand in for external certification.

### Partner status

Gift reported that Statistics Botswana was ready to make LocalGrow its agricultural arm for data handling. This is the user's reported opportunity and informs the product ambition; it is not evidence in this repository of a signed agreement, production integration, official endorsement, data-sharing permission, source schema, or API specification. Phrase it as a prospective partnership until the organization confirms the details.

## 3. Audience and product jobs

| Audience                        | Job the product should support                                                                                                        | Current application surface                                         |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| Farmer                          | Understand a buyer-specific readiness gap, next action, harvest timing, and payment route without implying certification.             | `/farmer`, `/farmer/assessment`, `/farmer/plan`, `/farmer/payments` |
| Buyer / procurement             | State exact crop, quality, volume, timing, packaging, delivery, and conditions; see why a supply match is ready, pending, or blocked. | `/buyer`, `/buyer/matching`, `/segments`                            |
| Extension officer               | Review farmer evidence in the field, record an assessment, identify urgent harvest risk, and support onboarding.                      | `/officer`, `/admin/onboard`                                        |
| Institution / programme partner | Inspect portfolio signals, readiness gaps, land use, programme activity, and authorized aggregates.                                   | `/institution`, `/institution/farmers/$farmerId`, `/production`     |
| Marketplace / aggregator        | See upcoming supply and coordinate collection and payment directly with the farmer.                                                   | `/marketplace`, `/production`                                       |
| LocalGrow operator / admin      | Prepare data imports, map source columns, investigate validation issues, control approvals, and review traceable outputs.             | `/switchboard`, `/admin`                                            |
| Statistics Botswana reviewer    | Understand the proposed data hand-off, inspect synthetic mappings/validation, and use the separate discovery handout.                   | `/demo`; see `docs/partner/statistics-botswana-questionnaire.md`    |

Farmer access through WhatsApp and USSD is part of the product concept and mock content. This web code does not implement a live WhatsApp service or USSD gateway.

## 4. Product workflows

### 4.1 Farmer readiness and improvement

1. Profile information records location, crops, land, channel, programme, and dimension-level evidence.
2. Readiness is evaluated against the particular buyer segment or requirement, not a single universal bar.
3. The assessment uses eight operational dimensions (see below).
4. A gap can become an improvement action with required evidence and target date.
5. Evidence moves through an illustrative progression: `Open → In Progress → Evidenced → Verified`.
6. External authorization is required for actual certification. In the prototype, several action and assessment changes are held only in React component state and are lost after refresh.

### 4.2 Buyer specification and matching

1. A buyer requirement describes crop, grade/specification, volume, delivery window, packaging, delivery point, conditions, and buyer segment.
2. Segment scoring applies that segment's standard to the farmer's eight dimensions.
3. Crop/batch laboratory status is an additional illustrative formal-match gate.
4. The prototype presents `Verified Match`, `Pending Match`, and `Blocked Match` with explanatory gap reasons.
5. A match is requirement-specific. A farmer may suit a hospitality order and not a supermarket order.
6. The current buyer requirement form adds a requirement to local component state only. The precomputed `MATCHES` collection is seeded; newly created requirements do not yet trigger a durable recalculation pipeline.

These are prototype rules, not a legally binding standard or a certification decision.

### 4.3 Switchboard data handling

The intended pipeline is:

`Source file → map to contract → validate and hold exceptions → stage batch → authorized review → approve/reject → traceable permitted output`

- The raw source and source mapping should remain explainable.
- Missing, malformed, or duplicate rows should produce reviewable outcomes rather than silent drops.
- Re-imports should be idempotent for an identical file, mapping, schema version, and canonical content.
- Corrections should remain traceable in import history.
- Only authorized, approved data should feed partner-facing outputs.
- Statistics observations and LocalGrow production aggregates are distinct datasets and must not be conflated.

### 4.4 Partner discovery

The Statistics Botswana discussion guide lives outside the application at `docs/partner/statistics-botswana-questionnaire.md`. It has 15 questions across five themes: ownership and meaning; structure/place/time; refresh and quality; governance and permitted use; and connection/pilot success. It is a handout, not an app route or submission form. Share notes and non-sensitive examples only through a channel agreed by both organizations.

Do not include personal farmer data, credentials, confidential documents, tokens, or secrets in questionnaire responses.

## 5. Buyer segments and readiness model

### Eight readiness dimensions

| Dimension                        | Example evidence                                                           |
| -------------------------------- | -------------------------------------------------------------------------- |
| Production consistency           | Planting calendar; yields from recent cycles                               |
| Quality control and grading      | Grading sheet; photos against a written spec                               |
| Food safety practices            | Spray records; water test; hygiene and withholding-period records          |
| Traceability and record keeping  | Plot register; batch labels; harvest log                                   |
| Packaging and presentation       | Packed-crate photos; supplier invoice                                      |
| Volume reliability and timing    | Forecasts; delivery notes                                                  |
| Delivery and logistics readiness | Transport arrangement; shade or cold-chain plan                            |
| Documentation and compliance     | Business registration, tax clearance, invoice, or buyer-specific paperwork |

Dimension-level statuses are `met`, `partial`, `not_met`, and `unassessed`. Overall seeded farmer statuses include `not_assessed`, `gaps`, `in_progress`, `buyer_ready`, and `verified`. Readiness is advisory and may vary by segment.

### Seeded buyer segments

| Segment                         | Prototype standard                                                                                                                 | Prototype phase / caveat                           |
| ------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| A — Supermarkets / Retail       | Class 1 / Choice; strict quality and traceability; full cold chain; standardized/barcoded packaging; typically 30-day terms.       | High barrier, later phase.                         |
| B — Tourism / Safari Lodges     | Grade A; food-safety documentation; 4–6°C cold chain; small-batch breathable packaging; typically 30-day terms.                    | Aggregation and logistics dependencies; phase 2.   |
| C — Hospitality / Fine Dining   | Specialty quality; PHI and inspector requirements; ventilated totes; smaller, regular volumes; negotiable terms.                   | Lower-barrier immediate pilot target in the model. |
| D — Catering / Bulk Foodservice | Class 2 / processing; basic municipal documentation; bulk crates or mesh sacks; ambient or refrigerated options; negotiable terms. | Lower-barrier immediate pilot target in the model. |

All standards are seeded product assumptions; confirm real buyer specifications before using them operationally.

### Illustrative compliance and matching

`src/data/compliance.ts` contains illustrative crop-batch lab records with `Pending`, `Passed`, and `Failed` states. `canMatchFormalBuyer` requires a passed test. The related BAITS copy explicitly labels this as a proposed demonstration model, not an enacted policy or a live NARDI connection. The data does not represent actual NARDI results or farm certification.

## 6. Illustrative models and calculations

`src/data/mock.ts` is the primary static seed source for farmer profiles, production cycles, requirements, buyer records, dimensions, evidence, actions, user lists, programmes, and audit entries. The scenario is Botswana-focused; seeded place names include Molepolole, Mochudi, Kanye, Palapye, Francistown, Tonota, Maun, and Kasane.

### Land

- Farmer utilization: `actively cultivated hectares ÷ total land held hectares × 100`.
- `src/data/land.ts` contains generated historical snapshots dated September–October 2026 and a portfolio overview.
- Snapshots and activation comparisons are explicitly illustrative, not a measured before/after impact evaluation.

### PHL / field operations

`src/data/phl.ts` includes:

- A fixed `PROTOTYPE_TODAY` of **2026-10-24**, which drives the demo harvest window and makes its “next 14 days” behavior time-stale unless intentionally updated.
- Seeded extension-officer assignments and field-verification records.
- A demonstration PHL classification based on readiness and whether production is committed/matched.
- A simple modeled unmatched-loss rate of 30% and seeded BWP/kg prices for selected crops.
- Synthetic CPI/import-substitution scenarios, policy baselines, land-activation targets, officer activity, subsidy progression, and ROI series.

These inputs are not verified statistics, measured PHL prevention, realized financial savings, observed CPI, or causal impact. Any numerical claim needs a cited source, transparent formula, real observations, and an agreed methodology before external use.

### Payments

`src/data/payments.ts` describes four informational pathways: private aggregator/packhouse, commission agent, digital farm-to-kitchen platform, and buying club/farm box. Drop-off names and partners are illustrative. They are explanatory scenarios only; LocalGrow never processes, holds, or guarantees payment.

## 7. Application surfaces and route inventory

| Route                            | Purpose                                                                                                                  | Current persistence / status                                                                 |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------- |
| `/`                              | Public landing page; introduces coordination and the switchboard concept, roles, synthetic signals, and calls to action. | Mostly static seed data.                                                                     |
| `/demo`                          | Public synthetic switchboard walkthrough; choose one of two sample sources and inspect receive/map/check/preview stages. | Browser-local only; no upload or partner connection.                                         |
| `/farmer`                        | Farmer-style update/message feed for a seeded farmer.                                                                    | Mock illustrative content.                                                                   |
| `/farmer/assessment`             | Eight-dimension assessment, segment selector, evidence, history, and crop-batch lab status.                              | Form interaction is component-local; lab/evidence data is seeded.                            |
| `/farmer/plan`                   | Gap/action/evidence/target-date/status plan.                                                                             | Status buttons update component state only.                                                  |
| `/farmer/payments`               | Payment terms and routes by segment, with partner-handled transaction disclaimer.                                        | Informational mock data.                                                                     |
| `/buyer`                         | Requirements registry and in-page requirement form.                                                                      | New requirements are not persisted; seeded `MATCHES` are not recomputed from new form state. |
| `/buyer/matching`                | Requirement selector, segment standards, match reasons, flagged dimensions, and lab/policy gate.                         | Precomputed against static seed data.                                                        |
| `/segments`                      | Buyer segment standards and readiness distribution by segment.                                                           | Static illustrative data.                                                                    |
| `/marketplace`                   | Upcoming harvest window, readiness, PHL risk, supply status, and illustrative drop-off.                                  | Seed data; fixed demo reference date.                                                        |
| `/production`                    | Forward production board with crop/status filters and approved aggregate panel.                                          | Farmer rows are mock; aggregate panel reads approved switchboard output when signed in.      |
| `/institution`                   | Partner portfolio tabs and illustrative metrics; includes authorized switchboard aggregate panel.                        | Mix of mock/scenario data and Supabase-approved aggregate output.                            |
| `/institution/farmers/$farmerId` | Farmer profile and evidence detail.                                                                                      | Seed records; dynamic ID route.                                                              |
| `/officer`                       | Officer dashboard, assigned farmers, risk tracker, and five-step field audit.                                            | Audit entries are session-only and disappear on refresh.                                     |
| `/admin`                         | Mock system inventory, user/channel summaries, programme list, audit trail, and segment editor.                          | Segment edits and other interactions are not persisted.                                      |
| `/admin/onboard`                 | Upload a CSV, PDF, or image; use AI to draft farmer fields; review/edit uncertain fields and confirm drafts.             | New farmer additions and audit events mutate in-memory arrays only; not stored in Supabase.  |
| `/switchboard`                   | Operator sign-in, CSV mapping/validation, batch staging/review, approval/rejection, and authorized outputs.              | Supabase-backed workflow after auth and role provisioning.                                   |

The shared workspace shell is `src/components/lg/Shell.tsx`; public pages have their own public navigation. The sidebar's role-specific navigation is a presentation and routing aid, not by itself a complete authorization system.

## 8. Data switchboard: technical contract

### Supported input contracts

The initial implementation supports two CSV dataset keys in `src/data/switchboard.ts`:

1. **`statistics_observations`**
   - Canonical fields: `geography`, `period`, `indicator`, numeric `value`, `unit`.
   - Current demo accepts a period of year (`YYYY`) or year-month (`YYYY-MM`).
   - The demo schema is a LocalGrow contract example, not a confirmed Statistics Botswana schema.
2. **`localgrow_production`**
   - Canonical fields: `farmerId`, `crop`, `harvestStart`, `harvestEnd`, numeric `volumeKg`, `supplyStatus`.
   - Supply status is one of `Available`, `Committed`, or `Matched`.
   - Date validation expects valid ISO calendar dates and rejects impossible dates/reversed windows.

Header aliases are normalized and guessed against a fixed list. Operators can review/change the mapping; never treat a guessed mapping as authoritative without review.

### Import constraints and lineage

- UI constants: maximum CSV size **2 MiB** and maximum **2,000 data rows**.
- Parsing is done in the browser with Papa Parse. Rows are normalized against the selected contract before staging.
- Only mapped contract fields and their source-header mapping are included in the server request; arbitrary unmapped source columns stay in the browser.
- File, mapping, schema version, and canonical record hashes support idempotency/duplicate detection.
- Validation issues and source row numbers are retained for operator review.
- Valid records are staged; approval/rejection is a privileged state transition.
- Approved dashboards expose Statistics observations with source and batch/row metadata and LocalGrow production summarized by crop/month with a calculation version.
- The production summary is an aggregate; it does not join `farmerId` to the farmer UI or reveal farmer identities.

### Supabase schema and roles

Migration: `supabase/migrations/20261212120000_switchboard_pipeline.sql`.

Primary objects:

- `public.switchboard_members`: maps `auth.users.id` to a switchboard role.
- `public.switchboard_sources`: known source registry; initial values include Statistics Botswana and LocalGrow.
- `public.switchboard_import_batches`: source, dataset, file/mapping fingerprints, schema version, status, counts, actors, and timestamps.
- `public.switchboard_import_rows`: row number, mapped canonical fields, normalized record, hash, validation issues, and row state.
- `public.switchboard_records`: approved canonical records with source and batch lineage.
- SQL functions cover role checks, staging, approval/rejection, and dashboard aggregation.

Roles:

- `operator`: perform operator functions and inspect batch history.
- `admin`: operator abilities plus administration of switchboard membership.
- `partner_viewer`: access the authorized aggregate dashboard, not operational import batches/raw rows.

The migration enables row-level security and grants restricted table/function access. A user must exist in Supabase Auth and then be explicitly inserted into `switchboard_members`; creating an Auth user alone does not grant switchboard access.

### Authentication and key handling

- The browser uses `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`.
- Server functions use `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY`, together with the signed-in user's bearer token. `src/integrations/supabase/auth-middleware.ts` validates claims and provides user context.
- The switchboard's PostgREST operations use that caller identity and database RLS; they do not need a service-role key.
- `src/integrations/supabase/client.server.ts` contains a separate generated service-role client stub and expects `SUPABASE_SERVICE_ROLE_KEY`. Do not add a service-role key to the browser or use that helper for switchboard operations without a separate security review.
- The actual user-provided URL/key values live only in ignored local `.env`; do not commit, print, document, or paste credentials into chat.
- The switchboard uses Supabase email/password sign-in for accounts provisioned in Supabase Auth; self-service sign-up is not enabled. Password sign-in does not use Auth redirect URLs. Configure Site URL and allowed redirects only for email confirmation, password recovery, or another email-based flow.

### Important authorization boundary

The switchboard is the only inspected application area with the explicit Supabase role workflow described above. Do not infer that `/admin`, `/admin/onboard`, `/officer`, `/buyer`, or other role-labelled pages are protected by authentication merely because their names or navigation labels say “admin” or “officer”. Verify and implement server-side authorization before those pages process real personal or partner data.

The AI onboarding server function (`src/lib/onboard.functions.ts`) forwards uploaded documents/images or CSV text to the configured AI gateway for extraction. Inputs can contain names, phone numbers, land details, and other personal data. Do not use real farmer documents until provider terms, privacy notice/consent, retention, data minimization, access control, and production authorization are reviewed and implemented. The UI requires a human to check/confirm extracted drafts, but that confirmation is not persistence or authorization.

## 9. Architecture and source map

### Runtime and build

- React 19, TypeScript, TanStack Start/Router, Vite, Tailwind CSS v4, shadcn/Radix components, Recharts, Lucide icons, Papa Parse, Zod, and Supabase JS.
- Nitro builds for Cloudflare Workers; Wrangler runs/deploys the generated Worker.
- Supabase CLI is a local dev dependency (`supabase` `^3.6.0`).

### Main code areas

| Path                                          | Responsibility                                                                                                              |
| --------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `src/routes/`                                 | File-based page routes and page-level interactions.                                                                         |
| `src/components/lg/`                          | Product components: authenticated role-aware shell, empty states, brand, and switchboard pipeline.                         |
| `src/components/ui/`                          | Shared shadcn/Radix primitives.                                                                                             |
| `src/data/mock.ts`                            | Shared farmer, buyer, production, readiness, evidence, action, user, and audit schemas; no seeded records.                  |
| `src/data/segments.ts`                        | Segment scoring contracts; no sample segment standards or matches.                                                         |
| `src/data/land.ts`                            | Land-utilization calculations; no dated sample records.                                                                    |
| `src/data/phl.ts`                             | Data-driven PHL and harvest-timing calculations; no seeded assumptions or national baseline.                               |
| `src/data/payments.ts`                        | Payment-pathway schemas; no sample partner routes or drop-off points.                                                       |
| `src/data/compliance.ts`                      | Lab-test schema; no sample statuses or policy claims.                                                                       |
| `src/data/switchboard.ts`                     | Canonical import contracts, mapping/validation, and export logic.                                                           |
| `src/lib/switchboard.functions.ts`            | Authenticated switchboard server functions.                                                                                 |
| `src/lib/onboard.functions.ts`                | AI draft extraction from onboarding material.                                                                               |
| `src/integrations/supabase/`                  | Browser Supabase client, auth middleware, generated types, and separate service-role helper stub.                           |
| `supabase/migrations/`                        | Database migrations.                                                                                                        |
| `public/images/`                              | Local bundled Field Signal photographs.                                                                                     |
| `public/samples/`                             | Blank CSV import templates only.                                                                                            |
| `DESIGN.md`                                   | Normative Field Signal token system and visual rules.                                                                       |
| `.impeccable/surfaces/`                       | Per-surface design briefs for public walkthrough and workspace shell.                                                       |
| `PRODUCT.md`                                  | Durable product audience, positioning, constraints, and product principles.                                                 |
| `history.md`                                  | Chronology, implementation record, source references, verification, and prior next-step notes.                              |
| `docs/DEMO-DEPLOYMENT.md`                     | Vercel target, current Cloudflare/Wrangler mismatch, Supabase environment, Auth, and preview safety requirements.            |
| `docs/IMAGE-CREDITS.md`                       | Photographer attribution and illustrative-image disclaimer.                                                                 |

## 10. Design identity: Field Signal

The Lovable-era presentation was explicitly retired. New product surfaces should use the current system in `DESIGN.md`.

- **Creative direction:** agricultural dispatch manifest + data-routing console.
- **Palette:** ink-blue surfaces, cobalt actions, signal-lime route markers, restrained inspection orange, paper/field-mist backgrounds.
- **Typography:** system display stack (Bahnschrift/Arial Narrow fallbacks), neutral system sans for body copy, compact UI monospace for labels. Do not restore the retired remote Fraunces/Manrope font dependency.
- **Visual language:** square controls, compact stamped labels, visible source-to-output paths, row/status provenance, asymmetric photo-led public hero, restrained borders and shadows.
- **Imagery:** local Unsplash-derived WebP assets, captioned as illustrative stock. They do not prove LocalGrow/Botswana activity.
- **Accessibility:** retain semantic route/stage controls, visible keyboard focus, responsive navigation, alt text/captions, and reduced-motion behavior.

Image attribution and original URLs are maintained in `docs/IMAGE-CREDITS.md`.

## 11. Local development and deployment

### Local development

```powershell
cd C:\Users\Taylith\workspaces\lovable-localgrow-export
npm ci
npm run dev
```

Open `http://127.0.0.1:8080`. Environment variable names (never values) are documented in `.env.example`. The ignored `.env` is configured for the current Supabase project.

### Validation commands

```sh
npm run typecheck
npm test
npx eslint <changed-source-files>
npx prettier --check <changed-files>
npm run build
npm run preview
```

The focused test suite covers import contracts, parser/cleaner behavior using test-only fixtures, duplicate rows, invalid dates, and CSV export. Public demo fixtures and baseline metrics were removed. Historical full-repo lint reports formatting findings in unrelated files; do not describe the repository-wide lint as clean without rerunning it.

### Supabase setup in the current workspace

The CLI is locally installed and linked to project ref `otqsvyqpasosdccnqcca`; `supabase/config.toml` points to the same ref. The switchboard migration has already been applied and CLI dry-run reported the remote database up to date. Do not rerun or alter production migrations without reviewing the dry run and intended scope.

Still required for verified operator access:

1. Password sign-in works without Auth redirect URLs. If email confirmation or password recovery is enabled, set the app's Site URL and allow only the required local/deployed callback URLs in Supabase **Authentication → URL Configuration**.
2. Keep the Supabase Site URL aligned with the intended production app origin for any email-based Auth flow.
3. The user reports that the authorized admin account was created and elevated. Verify sign-in and the effective role in the intended environment; never send or store a user's password in source code or `bible.md`.
4. Create a separate staging project before testing import workflows; the linked project is marked production.
5. Test sign-in, role checks, staging, invalid rows, duplicates, approval/rejection, and partner-viewer aggregates with synthetic data.

### Vercel deployment

The `localgrow-alt` project is deployed on Vercel at <https://localgrow-alt.vercel.app> using Nitro's Vercel preset. `deploy:cloudflare` and `preview` remain Cloudflare/Wrangler-specific and do not validate Vercel.

- The project is connected to its Vercel production project through Git; inspect deployment readiness after pushing changes.
- Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` for the browser build, and `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` for server runtime. Never expose a service-role key.
- Use a separate Supabase staging project for import and authorization tests; the connected project is marked production.
- Email/password sign-in does not require Auth redirect URLs. Configure exact redirect URLs only if email confirmation or password recovery is enabled.
- The user reports that the admin account is created/elevated, but verify sign-in and the effective role.
- Test public synthetic `/demo`, the separate partner handout, and switchboard permissions before broad sharing.
- Establish environment separation, monitoring, backups/restore, retention, and incident response before a live pilot.

## 12. Partner integration principles

Before any real Statistics Botswana data is imported, confirm in writing:

- data owner and authorized data steward;
- dataset, official schema/data dictionary, identifier systems, and schema version;
- geographic and time grain, units, definitions, revisions, known quality limitations, refresh cadence, and file sizes;
- sharing basis, classification/privacy, residency, retention/deletion, and permitted recipients;
- aggregation and suppression rules, minimum cell sizes where applicable, audit/provenance needs;
- transport, encryption, authentication, environment, support, exception handling, and correction/retry procedure;
- acceptance criteria for a pilot and responsibility for approving outputs.

Start with a non-sensitive sample and a versioned contract. The first implemented connector is manual CSV, not a Statistics Botswana API. Do not create a farmer identity crosswalk until the parties agree the identifier, purpose, access, and retention. Do not link imported production cycles into farmer-level readiness, land, PHL, or buyer matching until that crosswalk and necessary source fields have been reviewed.

## 13. Current limitations, inconsistencies, and risk register

| Item                          | Current state                                                                                                                                                              | Why it matters                                                                                                                                                                                  |
| ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Auth setup                    | User reports admin creation/elevation; sign-in and effective role are not independently verified. Password sign-in does not require redirect URLs.                            | Users may still be unable to complete sign-in or may have an unexpected role until tested on the intended host.                                                                                |
| Production environment        | The connected Supabase project is labelled production; no separate staging ref is recorded.                                                                                | Do not test with real or sensitive data or perform speculative schema edits there.                                                                                                              |
| Non-switchboard authorization | Role-named pages are not proven to have server-side access control.                                                                                                        | Do not treat navigation or labels as access control. Review before exposing personal or partner data.                                                                                           |
| AI onboarding                 | Uploaded files/text are sent to the AI gateway; current draft additions are in-memory.                                                                                     | Provider/privacy review and server-side authorization are required before real farmer documents.                                                                                                |
| Local-state persistence       | Assessments, plans, buyer-created requirements, segment editor, officer field audits, and onboarded farmers have local component/module state, not durable DB persistence. | Refreshing or opening another session may lose edits; do not promise operational records.                                                                                                       |
| Seeded farmer data            | Names, phones, values, evidence, statuses, production cycles, and partner references are mock.                                                                             | They may resemble plausible records but are not verified real people or outcomes; confirm provenance before any external use.                                                                   |
| Policy/lab gate               | NARDI and BAITS values/rules are explanatory demo constructs.                                                                                                              | Do not state that BAITS is enacted or that a live NARDI test occurred.                                                                                                                          |
| National baselines            | Macroeconomic and PHL/import figures in `src/data/phl.ts` lack per-figure source citations in the application.                                                             | Keep them explicitly illustrative/contextual until independently sourced and reviewed.                                                                                                          |
| Harvest clock                 | `PROTOTYPE_TODAY` is fixed at 2026-10-24.                                                                                                                                  | Time-window screens are stale relative to today's date unless updated deliberately.                                                                                                             |
| Vercel deployment              | The `localgrow-alt` project is deployed with Nitro's Vercel preset; `deploy:cloudflare` and `preview` still target Cloudflare/Wrangler.                                     | Verify each new production deployment; do not use the Cloudflare preview as Vercel validation.                                                                                                  |
| General integrations          | No live messaging, USSD, payment, logistics, NARDI, Statistics Botswana, BAITS, or buyer system integrations.                                                              | These are mock concepts or future integration targets.                                                                                                                                          |
| Public demo trust             | Public sample outputs are synthetic and local.                                                                                                                             | Preserve no-upload/no-connection notices and avoid exposing any real data in public preview.                                                                                                    |

## 14. Decisions and assumptions

### Confirmed by the user

- Gift is the developer for the group.
- The intended concept is a multi-input/multi-output agricultural switchboard.
- A team-shareable, deployable demo is desired, eventually to support a Statistics Botswana conversation and operational questionnaire.
- Vercel is the user's selected hosting provider.
- The user reports that an admin account has been created and elevated; sign-in and effective role are not independently verified.
- The `localgrow-alt` experimental project is deployed on Vercel at `https://localgrow-alt.vercel.app`.
- The Field notes panel should remain outside the app; the narrative is internal pitch material.
- The Statistics Botswana discovery questionnaire is a Markdown handout, not a public app route or submission form.
- Public navigation should be Demo → Switchboard → Sign in; the public “Request a pilot conversation” path uses the user-provided contact details.
- Buyer segments remain part of the role-based app.
- The inherited Lovable visual identity was explicitly rejected; the app should use a new visual identity and high-resolution agricultural imagery.
- The new `localgrow` Supabase project was created by the user, and the supplied public project URL/publishable key were used for local configuration. Secret values are intentionally excluded from this document.

### Working assumptions, not partner facts

- Public `/demo` remains synthetic and read-only; the partner questionnaire is a separate document, not an application route.
- Real imports, reviews, and approvals require authenticated, least-privilege roles.
- A limited CSV/manual first pilot is an acceptable initial connector.
- Approved outputs should be aggregated and traceable; farmer-level cross-system linking is excluded until explicitly designed and authorized.

### Still to decide with the team / partner

- Which Statistics Botswana dataset to pilot, its contract, geography/time grain, and permitted output.
- Whether a production-facing preview is public, private, or access-controlled.
- Pilot environment topology and which organization controls each environment.
- Data-sharing, privacy, retention, suppression, audit, and correction responsibilities.
- Crosswalk and calculation governance for any future farmer-level integration.
- Whether and how WhatsApp/USSD, payments, logistics, NARDI laboratory, or buyer systems are actually integrated.

## 15. Priority next work

1. **Configure Vercel:** establish a verified Vercel-compatible TanStack Start/Nitro build and server runtime. The current setup and `npm run deploy` / `npm run preview` scripts target Cloudflare/Wrangler.
2. **Create staging:** the linked Supabase project is marked production. Establish a separate staging project before import-flow tests or any sensitive data use.
3. **Verify access:** configure Auth redirects for the exact Vercel HTTPS host, then verify the user-reported admin account's sign-in and role. Review route-level authorization outside the switchboard.
4. **Validate the switchboard end to end:** test role boundaries, CSV mapping/validation, staged issues, duplicates, approval/rejection, and aggregate provenance in staging with synthetic data.
5. **Publish the synthetic preview:** deploy only after access boundaries are reviewed; verify public synthetic routes and record the actual Vercel URL.
6. **Settle the partner contract:** obtain an approved non-sensitive sample and document schema/version, identifiers, quality checks, exception handling, permitted aggregate grain, sharing basis, retention, and lineage.
7. **Govern calculations:** only design crosswalk-driven farmer calculations after the partner identifiers and permitted use are agreed; do not conflate population aggregates with individual records.
8. **Review onboarding privacy:** review AI gateway data processing, retention, consent, and authorization before sending real farmer documents.
9. **Prepare pilot operations:** establish monitoring, backup/restore, retention/deletion, incident handling, role administration, environment separation, and safe rollback before a live pilot.
10. **Maintain current documentation:** keep `roadmap.md`, `README.md`, `PRODUCT.md`, `history.md`, this Bible, and the Vercel deployment guide aligned with verified state.

## 16. Source-of-truth index

Read these files alongside this Bible when making changes:

- **Product intent and boundaries:** `PRODUCT.md`.
- **Visual tokens and direction:** `DESIGN.md`.
- **Full chronology and validation notes:** `history.md`.
- **Current routes/features/data overview:** `README.md` (use code and this Bible to resolve stale details).
- **Deployment steps:** `docs/DEMO-DEPLOYMENT.md`.
- **Image attribution:** `docs/IMAGE-CREDITS.md`.
- **Workspace invariants:** `AGENTS.md`.
- **Prior product backlog:** `roadmap.md`.
- **Route source:** `src/routes/`.
- **Domain schemas and calculations:** `src/data/mock.ts`, `src/data/segments.ts`, `src/data/land.ts`, `src/data/phl.ts`, `src/data/payments.ts`, and `src/data/compliance.ts`; do not reintroduce synthetic user-facing records.
- **Import pipeline:** `src/data/switchboard.ts`, `src/routes/switchboard.tsx`, `src/lib/switchboard.functions.ts`, and `supabase/migrations/20261212120000_switchboard_pipeline.sql`. CSV test fixtures are private to the test suite.
- **Authentication:** `src/integrations/supabase/auth-middleware.ts`, `src/integrations/supabase/client.ts`, and the Supabase migration policies.
- **AI onboarding:** `src/routes/admin_.onboard.tsx` and `src/lib/onboard.functions.ts`.
- **Brand system:** `src/styles.css`, `src/components/lg/Brand.tsx`, `src/components/lg/PhotoPanel.tsx`, `src/components/lg/Shell.tsx`, and `public/images/`.

### Maintenance rule

Update this Bible when product positioning, a verified integration, persistence model, role policy, data contract, deployment state, or major surface changes. Record the date and distinguish user-reported partner context from confirmed evidence. Never paste passwords, API keys, access tokens, private personal data, or sensitive partner files into this document.

## 17. Account and data-surface update (2026-12-15)

- Public email/password sign-up creates farmer accounts only. Google sign-in/sign-up is supported by application code; both flows use the current origin's `/login` callback.
- Existing Supabase Auth users are preserved. The additive profile/role migration backfills missing profiles and maps existing switchboard membership roles. The linked project is marked production, so the migration and provider settings have not been changed.
- A single `dashboard_role` controls workspace routing. Administrators can list accounts and assign roles; the server-side RPC enforces administrator access and prevents self-demotion. Partner-viewer/institution accounts are limited to aggregate partner surfaces. These behaviors have typechecked and built, but have not been integration-tested against staging or a database.
- All workspace routes are protected; `/` and `/demo` remain public. The public demo now explains the flow without fixture rows. Public CSVs are blank templates; messy CSVs are private test fixtures.
- User-facing mock records and baseline metrics were removed. Schemas and calculation contracts remain, and history-dependent land activation metrics remain unavailable unless dated source records are provided.
- Current code validation passed: TypeScript, targeted ESLint, 24 tests, and Vercel-targeted build. No migration, deployment, or production Auth setting was changed.
