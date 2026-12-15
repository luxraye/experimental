# LocalGrow project history

**Last updated:** 2026-12-15
**Current project folder:** `C:\Users\Taylith\workspaces\localgrow-alt` (older chronology below refers to the Lovable export)
**Current status:** The prior version is recorded as deployed to Vercel at `https://localgrow-alt.vercel.app`; the latest account and data-removal changes are not deployed. The original switchboard migration is recorded as applied to the production-linked Supabase project. The additive user-profile/role migration and provider changes have not been applied. Existing Auth users must be preserved.

This document records the goals, analysis, implementation, sources, verification, and outstanding work captured in the conversation and the current project files. Earlier conversation dates were not recorded, so the chronology below follows the order of work rather than assigning dates that are not known.

## Executive summary

LocalGrow began as a Lovable-generated horticulture coordination prototype. The project's purpose expanded toward an agricultural data switchboard: a governed relay that can receive varied data inputs, map them to shared contracts, validate and retain provenance, and route authorized outputs to appropriate views. Statistics Botswana is a prospective integration partner, not a confirmed live connector or endorsement.

The existing application already contained role-specific farmer, buyer, extension, institutional, marketplace, administrative, and operator views, plus an initial CSV-first switchboard workflow. Public demo and partner-discovery surfaces use synthetic examples and do not require Supabase. Operational imports and approvals are designed for authenticated roles.

The most recent implementation replaced the inherited visual presentation with **Field Signal**, a high-contrast agricultural dispatch and data-routing identity. It added documentary stock photography as locally bundled WebP assets, a custom connected-route brand mark, responsive workspace navigation, visual treatment across the main routes, and durable design and image-credit documentation.

The project builds and the configured local Cloudflare Worker preview responded on its key routes; this does not verify Vercel compatibility. The app is not yet hosted for external sharing. The current build configuration and deploy scripts are Cloudflare/Wrangler-specific, so Vercel runtime configuration is still needed. Partner data contracts, permissions, and integration approvals also remain future work.

## Goals and decisions from the conversation

1. **Understand the source material.** The conversation started with an inspection of the Agrimart folder, moving and extracting the LocalGrow WhatsApp export there, and building a timeline of group activity.
2. **Understand the prototype.** The Lovable export was reviewed by feature, and the user's role in the group was discussed. Gift clarified that they are the group's developer.
3. **Move toward a data switchboard.** The next product direction was described as analogous to a switchboard operator: many inputs and outputs, with explicit mapping, routing, and linking. Data ingestion and cleaning should have consistent downstream effects across the product.
4. **Prepare a shareable demonstration.** The target is a deployable demo that LocalGrow teammates can review and that can eventually be shared with Statistics Botswana alongside a discovery questionnaire. The intended near-term handoff is a trustworthy preview, not a claim that the partner integration is already live.
5. **Replace the visual identity.** Gift explicitly asked to abandon the Lovable-era presentation, devise and apply a substantially upgraded look and feel, and use high-resolution agricultural imagery throughout the platform.

## Chronology

### 1. Group and activity context

- The user supplied `C:\Users\Taylith\Downloads\WhatsApp Chat with LocalGrow🚜🌱.zip`.
- As requested, the archive was moved into the Agrimart workspace and extracted there. The workspace discussed in the conversation was `C:\Users\Taylith\workspaces\Agrimart`.
- The chat was reviewed and an activity timeline was assembled. The product brief later cited that timeline as product context.
- The user asked where the work currently stood and what role they appeared to have in the group, then clarified: “I'm Gift, the developer for the group.”

### 2. Lovable prototype analysis and product direction

- The concept export at `C:\Users\Taylith\workspaces\lovable-localgrow-export` was inspected and broken down by feature.
- The conversation established LocalGrow as an advisory horticulture coordination platform: it helps farmers understand readiness and connects supply and buyer requirements; it does not own produce, certify compliance, or process payments.
- The user described a future Statistics Botswana collaboration and the need for a multi-input, multi-output data-routing layer.
- The user reported that Statistics Botswana was ready to make LocalGrow the agricultural arm of its data handling. This is recorded as the user's reported opportunity; the repository contains no signed agreement, partner schema, API documentation, or live connector to substantiate an operational integration.
- The user clarified the target milestone: continue building until only creation and connection of a new Supabase project remain, with a demo that can be shared internally and presented for partner discussion.
- The feature baseline and product boundaries are documented in `README.md` and `PRODUCT.md`. The user’s request and the existing prototype were treated as requirements; partner schemas, permissions, and agreements were not assumed.

### 3. Initial switchboard and partner-discovery work

Before the visual redesign described below, the project had been extended with a synthetic switchboard walkthrough, a browser-local partner questionnaire, a CSV-first pilot pipeline, deployment instructions, and an approved-aggregate panel. The current files show that work as follows:

- `src/data/switchboard.ts` defines canonical data contracts, dataset specifications, source-header aliases, normalization, validation, record keys, and aggregate summaries.
- The pilot supports two initial dataset shapes:
  - Statistics observations: geography, period, indicator, value, and unit.
  - LocalGrow production cycles: farmer identifier, crop, harvest dates, expected volume, and supply status.
- `src/routes/demo.tsx` and `src/data/demo.ts` provide a public, read-only walkthrough with bundled synthetic rows, selectable data sources, header mapping, validation, a held-row explanation, and a local output preview.
- `src/routes/partner-discovery.tsx` provides a partner questionnaire about data ownership, definitions, identifiers, geography/time grain, refresh cadence, validation, governance, output permissions, exchange methods, security requirements, and pilot outcomes. Draft answers remain in browser storage until explicitly exported; the page does not submit them to LocalGrow.
- The questionnaire contains 15 prompts across five groups: ownership and meaning; structure, place, and time; refresh and quality; governance and permitted use; and connection and pilot success.
- `src/routes/switchboard.tsx` contains the operational interface for CSV imports, mapping, validation, staging, review, approval or rejection, and authorized output views.
- `src/lib/switchboard.functions.ts` contains the corresponding server functions.
- `supabase/migrations/20261212120000_switchboard_pipeline.sql` defines the switchboard database migration.
- `src/components/lg/SwitchboardPortfolioPanel.tsx`, `src/routes/institution.index.tsx`, and `src/routes/production.tsx` surface authorized aggregate views separately from illustrative farmer-level records.
- `docs/DEMO-DEPLOYMENT.md` records the Vercel deployment target, the current Cloudflare/Wrangler configuration mismatch, and the Supabase setup requirements.

The completed sections of `roadmap.md` also record earlier product increments that predate the current visual redesign:

- **Land activation:** active/held hectares and utilization calculations; dated pilot records; farmer widgets and profile history; an institution overview with an adjustable threshold.
- **PHL and extension operations:** Extension Officer role/dashboard, farmer post-harvest-loss risk, Harvest Window marketplace, and policy/subsidy panels.
- **National data and compliance concepts:** illustrative NARDI testing and a passed-only formal matching gate; institution selection, CPI scenarios, officer activity and lab feeds; a proposed BAITS Policy API placeholder.
- **Onboarding finish work:** land-use figure, menu links, and onboarding-flow fixes.

These features remain governed by product constraints: scenario and farmer records are illustrative; readiness is advisory; external verification is not performed by LocalGrow; and the BAITS/NARDI/Statistics Botswana references do not constitute live integrations.

Important boundary: the institutional dashboard can use approved switchboard aggregates, but farmer-level readiness, land utilization, post-harvest-loss, and matching calculations are not yet recalculated from those imports. A reviewed identity crosswalk and agreed source fields are prerequisites. Current farmer records remain illustrative.

### 4. Visual redesign: Field Signal

Gift requested a major visual overhaul and specifically authorized replacing the previous Lovable-era design. The implemented direction is recorded as **Field Signal**: an agricultural dispatch-manifest and data-routing language. The direction is associated in the project notes with Impeccable seed `77b2636a`, assigned candidate 5.

The visual vocabulary is:

- Ink-blue workspace and hero surfaces.
- Cobalt actions and primary emphasis.
- Signal-lime route markers and active states.
- Inspection-orange review cues.
- Condensed system display typography, neutral system body typography, and compact mono labels.
- Documentary agricultural crop imagery, with visible captions identifying every photo as illustrative stock rather than LocalGrow or Botswana evidence.
- Square-edged controls, thin route borders, provenance labels, and restrained shadows.

### 5. Changes made for the redesign

#### Brand, typography, and shared design system

- `src/components/lg/Brand.tsx` now provides a custom connected-route mark, LocalGrow lockup, and the direction-contract helper used by the public concept pages.
- `public/favicon.svg` adds a matching route-node favicon.
- `src/routes/__root.tsx` updates default title metadata to the LocalGrow data-relay positioning, removes the previous Google Fonts stylesheet and preconnects, and points the favicon at the new SVG. This removes a runtime dependency on externally hosted Fraunces and Manrope fonts.
- `src/styles.css` replaces the previous earth/leaf theme with the Field Signal tokens and component styles. It includes the public hero and route treatments, workspace shell, image treatments, questionnaire layout and progress indicator, status cues, responsive layouts, reduced-motion behavior, and print rules.
- The shared page-shell surface is now documented separately in `.impeccable/surfaces/src-components-lg-shell-tsx.md`; the public demo/questionnaire brief was updated in `.impeccable/surfaces/src-routes-demo-tsx.md`.
- `DESIGN.md` records the resulting design system and normative tokens. `PRODUCT.md` now states that the previous visual presentation is retired and that stock photography must remain clearly illustrative.

#### Shared workspace and imagery

- `src/components/lg/PhotoPanel.tsx` provides a reusable accessible image figure with alt text, loading behavior, and an explicit stock-image caption.
- `src/components/lg/Shell.tsx` replaces the former header treatment with a desktop workspace rail, role-specific navigation, compact workspace context, and responsive mobile navigation. It supports an optional route-specific photo panel.
- `src/components/lg/EcosystemInsights.tsx` receives styling to fit the new shell and uses the shorter “Field notes” label.
- Four local WebP derivatives are bundled under `public/images/`:
  - `harvest-hands.webp`
  - `field-rows.webp`
  - `grower-at-work.webp`
  - `lettuce-crate.webp`
- `docs/IMAGE-CREDITS.md` credits the photographers and source pages, links the Unsplash License, and states that the photos do not depict LocalGrow farmers, Botswana locations, verified supply, partner datasets, or live records.

#### Public and operational routes

- `src/routes/index.tsx` becomes a photographic product landing page with an explicit source-to-output route, synthetic-data and advisory notices, a four-stage switchboard explanation, prototype records, role directory, and partner-questionnaire entry point.
- `src/routes/demo.tsx` is restyled around a photo-led, interactive pipeline hero while preserving data-source selection, stage navigation, mapping, validation, held-row reasons, and the local-only output preview.
- `src/routes/partner-discovery.tsx` receives a photo-led introduction and the new visual language while retaining browser-local answers, progress, export, print, and clear behavior.
- Route-specific photos and the redesigned shared shell are applied in `src/routes/farmer.index.tsx`, `src/routes/buyer.index.tsx`, `src/routes/buyer.matching.tsx`, `src/routes/institution.index.tsx`, `src/routes/marketplace.tsx`, `src/routes/production.tsx`, and `src/routes/switchboard.tsx`.
- An unused `Database` icon import was removed from `src/routes/index.tsx`.

#### Responsive corrections found during review

- Photo panels initially exceeded their columns at tablet/desktop widths because their minimum height and aspect ratio imposed a larger intrinsic width. Their ratio and minimum height were adjusted, with a narrower-screen override.
- The page body no longer enforces a 320px minimum width, which caused horizontal scrolling in a 320px embedded viewport.
- At widths of 360px and below, the redundant mobile role label is hidden so the brand and “Insights” control fit on the same row. The page title and navigation remain available.

### 6. Supabase CLI setup

- Installed `supabase` as a local development dependency (`^3.6.0`) in `package.json`; `package-lock.json` was updated by npm. Verified the local executable reports Supabase CLI **3.6.0**.
- The repository initially contained `supabase/config.toml` with project ref `tjrcrffycaqvbkfdoecu`. That value did not match the user's new project and was not present in the accessible project list; it was replaced with the confirmed `localgrow` project ref.
- Checked the local environment without printing secrets: no `.env` or `.env.local` exists, and no Supabase account credentials were available.
- `npx supabase projects list` confirmed the CLI is not authenticated and requires `supabase login` or `SUPABASE_ACCESS_TOKEN`. No account sign-in or cloud project creation was performed.
- To continue, authenticate the CLI using the user's own Supabase account, then confirm the desired organization, project name, and region. Do not paste a personal access token or database password into chat. The project creation also needs an initial database password; decide how to securely generate and store it before provisioning.
- `npm install` reported 6 audit findings in the full dependency tree. A production-only audit (`npm audit --omit=dev`) also reported high-severity advisories for the existing Vite 8.1.5 and Zod dependency ranges. No automatic upgrades were applied because those could include breaking changes and are unrelated to installing the CLI.

### 7. Supabase project connection and schema setup

- The user created a Supabase project named `localgrow` and provided its project URL and publishable key. The supplied dashboard screenshot showed a healthy project in `eu-west-1` (West EU / Ireland), on the `main` production branch.
- The authenticated CLI project listing independently confirmed project ref `otqsvyqpasosdccnqcca` as `ACTIVE_HEALTHY`, in `eu-west-1`. The previously configured ref `tjrcrffycaqvbkfdoecu` did not match this project and was not present in the accessible project list.
- Added the user's URL and publishable key to the app's expected Vite variables in root `.env`: `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, plus server runtime aliases `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY`. The `.gitignore` already excludes `.env`; verification confirmed the file is ignored. The publishable key was not copied into this history file.
- Linked the local Supabase CLI workspace to `otqsvyqpasosdccnqcca`; `.temp/project-ref` now points at the new project.
- Updated `supabase/config.toml` to use the same confirmed project ref so both project configuration and CLI link target are consistent.
- Ran `npx supabase db push --remote --dry-run` first. It showed only `20261212120000_switchboard_pipeline.sql` pending. Applied that migration to the project's production database with `npx supabase db push --remote --yes`.
- Verified the migration push is now up to date and `supabase migration list` reports `20261212120000` present on both local and remote.
- No database password or service-role key was supplied or saved. The server-side switchboard functions use the publishable key with the signed-in user's access token and RLS; keep any service-role key out of the browser and do not add one unless a separately reviewed server-side feature requires it.
- At the time of this migration work, Supabase Auth site/redirect settings and administrator provisioning were still outstanding. The migration creates roles and policies but does not automatically grant the user an admin role.
- Restarted the local Vite development server at `http://127.0.0.1:8080`. HTTP smoke checks returned 200 for `/`, `/switchboard`, and `/demo`; the rendered switchboard reached its expected “Operator sign-in” screen after initialization.

### 8. Admin and hosting update

- The user later reported that an admin account had been created and elevated to admin. This is user-reported status; no end-to-end sign-in or role check has been recorded.
- The user selected Vercel as the hosting provider. No Vercel project, deployment, or public URL has been recorded.
- The current Vite configuration inherits Nitro's Cloudflare default, and `npm run deploy` / `npm run preview` use Wrangler. These commands do not deploy to or validate a Vercel runtime; configure and verify the Vercel build/runtime before publishing.

### 9. Readiness documentation reconciliation

- Replaced the stale `roadmap.md` checklist with a status snapshot distinguishing implemented switchboard work from partial validation and unstarted partner/deployment work.
- Updated `README.md`, `PRODUCT.md`, `bible.md`, and this history to reflect the applied Supabase migration, the user-reported (not independently tested) admin account, and Vercel as the selected but not-yet-configured host.
- Rewrote `docs/DEMO-DEPLOYMENT.md` to document the Vercel target, the current Cloudflare/Wrangler mismatch, environment variable names, Auth redirect checks, and synthetic-preview safety boundaries.

## Current product and data boundaries

- The public `/demo` walkthrough uses bundled synthetic examples and performs its mapping/validation locally. It does not upload data or connect to Statistics Botswana.
- `/partner-discovery` is a discussion aid, not a submission endpoint. Answers remain in the visitor’s browser until export.
- `/switchboard` is designed for authenticated operator/admin workflows. The source schema, roles, and environment must be configured before real imports.
- The import pipeline is limited to the currently declared CSV schemas and size/row limits in code; it is not a general-purpose connector framework.
- No confirmed Statistics Botswana API, data dictionary, source schema, sharing terms, identifiers, approved output grain, endorsement, or data-sharing agreement is available in the project evidence.
- Do not present illustrative farmer records, seeded metrics, stock photos, or readiness statuses as measured partner evidence or certification.
- The Supabase project is connected and its switchboard migration is applied to the project marked production. The user reports that an admin account has been provisioned; sign-in, role behavior, and Auth redirects are not verified. No separate staging project or public Vercel deployment URL is recorded.

## Sources and reference files

Paths below are relative to the project root unless marked absolute.

### User-provided historical context

| Source                                                                      | Use                                                                                                                     |
| --------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `C:\Users\Taylith\Downloads\WhatsApp Chat with LocalGrow🚜🌱.zip`           | User-provided group chat export; moved into the Agrimart workspace and extracted there during the earlier conversation. |
| `C:\Users\Taylith\workspaces\Agrimart\WhatsApp Chat with LocalGrow🚜🌱.zip` | Destination archive path implied by the requested move into the Agrimart folder.                                        |
| `C:\Users\Taylith\workspaces\Agrimart\LocalGrow Activity Timeline.md`       | Activity timeline cited as product context in `PRODUCT.md`.                                                             |
| `C:\Users\Taylith\workspaces\lovable-localgrow-export`                      | Lovable concept export and current project folder analyzed and extended.                                                |

### Product, deployment, and feature sources

| Project file                                                                                              | What it documents or implements                                                                                                                        |
| --------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `README.md`                                                                                               | Product purpose, operating principles, route inventory, data modules, switchboard pilot, current Supabase state, Vercel selection, and local commands. |
| `PRODUCT.md`                                                                                              | Product purpose, intended users, partner assumptions, data boundaries, and current visual commitment.                                                  |
| `roadmap.md`                                                                                              | Current delivery status and remaining Vercel preview, validation, partner-contract, and pilot-readiness work.                                          |
| `AGENTS.md`                                                                                               | Repository-specific guidance on keeping calculated and illustrative data consistent across views.                                                      |
| `docs/DEMO-DEPLOYMENT.md`                                                                                 | Vercel deployment target and outstanding runtime configuration, Supabase environment variables, Auth redirects, and preview safety requirements.       |
| `src/data/mock.ts`, `src/data/segments.ts`, `src/data/land.ts`, `src/data/payments.ts`, `src/data/phl.ts` | Existing illustrative farmer, production, buyer, readiness, land, payment, and PHL data/calculations.                                                  |
| `src/data/switchboard.ts`                                                                                 | Dataset schemas, mappings, normalization, validation, canonical keys, and output summaries.                                                            |
| `src/data/demo.ts`                                                                                        | Synthetic demo fixtures and derived pipeline snapshots.                                                                                                |
| `src/lib/switchboard.functions.ts`                                                                        | Authenticated server operations for switchboard roles, imports, and dashboard data.                                                                    |
| `supabase/migrations/20261212120000_switchboard_pipeline.sql`                                             | Switchboard schema, access policies, and database-side operations; applied to the linked production project.                                           |

### Design and implementation sources

| Project file                                                                                                                                                                                                              | What changed or informed the work                                                                 |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| `DESIGN.md`                                                                                                                                                                                                               | Current Field Signal tokens and guidance for future screens.                                      |
| `.impeccable/surfaces/src-routes-demo-tsx.md`                                                                                                                                                                             | Public walkthrough/questionnaire direction, copy boundaries, and synthetic-data requirements.     |
| `.impeccable/surfaces/src-components-lg-shell-tsx.md`                                                                                                                                                                     | Shared workspace-shell direction and Operate-mode constraints.                                    |
| `src/styles.css`                                                                                                                                                                                                          | Global colors, fonts, responsive rules, image treatments, and public/workspace component styling. |
| `src/components/lg/Brand.tsx`                                                                                                                                                                                             | Connected-route brand mark and lockup.                                                            |
| `src/components/lg/PhotoPanel.tsx`                                                                                                                                                                                        | Reusable photo panel with caption and accessibility behavior.                                     |
| `src/components/lg/Shell.tsx`                                                                                                                                                                                             | Responsive workspace shell and role navigation.                                                   |
| `src/components/lg/EcosystemInsights.tsx`                                                                                                                                                                                 | Shared insights control styling.                                                                  |
| `src/routes/__root.tsx`                                                                                                                                                                                                   | Global title, metadata, stylesheet, and favicon.                                                  |
| `src/routes/index.tsx`, `src/routes/demo.tsx`, `src/routes/partner-discovery.tsx`                                                                                                                                         | Redesigned public entry, pipeline walkthrough, and partner questionnaire.                         |
| `src/routes/farmer.index.tsx`, `src/routes/buyer.index.tsx`, `src/routes/buyer.matching.tsx`, `src/routes/institution.index.tsx`, `src/routes/marketplace.tsx`, `src/routes/production.tsx`, `src/routes/switchboard.tsx` | Route-specific image selection and shared-shell integration.                                      |
| `public/favicon.svg`, `public/images/*.webp`                                                                                                                                                                              | Local brand and image assets.                                                                     |
| `docs/IMAGE-CREDITS.md`                                                                                                                                                                                                   | Photographer/source attribution and illustrative-image disclaimer.                                |

### Image sources

- `public/images/harvest-hands.webp` — Tim Mossholder, [Fast Strawberries](https://unsplash.com/photos/xDwEa2kaeJA).
- `public/images/field-rows.webp` — Bernd Dittrich, [Vegetable rows in agricultural field](https://unsplash.com/photos/vegetable-rows-in-agricultural-field-8yHA4SMtYKc).
- `public/images/grower-at-work.webp` — Annie Spratt, [Woman planting during daytime](https://unsplash.com/photos/woman-planting-during-daytime-QYcSeY7vuZM).
- `public/images/lettuce-crate.webp` — Gina Spinelli, [Farmer carries a wooden crate of fresh lettuce](https://unsplash.com/photos/farmer-carries-a-wooden-crate-of-fresh-lettuce-QNI-67gMTeA).
- License reference: [Unsplash License](https://unsplash.com/license). Local assets are cropped/compressed derivatives; see `docs/IMAGE-CREDITS.md`.

## Verification record

Checks were run after the visual changes:

- `npm run typecheck` — passed when run without competing build/test processes. One concurrent validation attempt exhausted Node memory; rerunning the type-check by itself succeeded.
- `npm test` — all 6 tests passed:
  - synthetic Statistics observations validate and hold a malformed period;
  - impossible production harvest dates are excluded from preview;
  - common Statistics Botswana headers map and valid observations normalize;
  - malformed periods/numeric values and duplicate observations are rejected/flagged;
  - invalid production dates and reversed harvest windows are rejected;
  - Statistics CSV export escapes fields and retains traceability metadata.
- `npx eslint` on the changed TypeScript/React files — passed.
- `npx prettier --check` on the changed source, styles, design docs, and product docs — passed.
- `npm run build` — passed and generated the Nitro/Cloudflare Worker output under `.output`.
- The project-configured `npm run preview` started Wrangler at `http://127.0.0.1:4173`. Root, `/demo`, `/partner-discovery`, `/switchboard`, `/farmer`, `/marketplace`, `/production`, `/favicon.svg`, and all four bundled images returned HTTP 200. The preview process was stopped after verification.
- The public demo was inspected in a browser text snapshot. Selecting the **Check** stage displayed three valid rows and held the malformed `2025-13` source period with a specific reason.
- Responsive page dimensions were checked against rendered pages at narrow mobile, standard mobile, and desktop sizes. The documented layout corrections removed the observed horizontal overflow.

Known verification caveats:

- A browser screenshot capture repeatedly timed out. Responsive structure, copy, asset loading, and dimensions were therefore checked through the live rendered DOM rather than a saved screenshot.
- Repository-wide `npm run lint` still fails on formatting diagnostics in 36 untouched files. The changed TypeScript/React files pass targeted lint; unrelated files were not reformatted as part of this visual task.
- Direct `npx vite preview` was not the right preview command for this TanStack/Nitro output: its plugin looked for `dist/server/server.js`. The project's configured `npm run preview` correctly used the generated `.output/server/wrangler.json`.
- Running the dev server while rebuilding caused Vite's watcher to error while scanning `.output`; the production preview was subsequently started independently and verified successfully.

## Next steps

### Documentation and visual handoff

1. Keep `roadmap.md`, `README.md`, `PRODUCT.md`, this history, the project Bible, and the deployment guide aligned with verified code and user-reported decisions.
2. Replace or supplement the older images in `screenshots/` with fresh desktop and mobile captures of the Field Signal pages. Confirm a working browser screenshot route; the prior browser-canvas screenshot action timed out.
3. Review the rendered pages visually with Gift and the team, especially the public landing page, `/demo`, `/partner-discovery`, and the workspace shell.

### Supabase and deployment

1. Configure the Vercel-compatible TanStack Start/Nitro build and runtime. The current configuration and scripts target Cloudflare/Wrangler; no Vercel deployment has been verified.
2. Create a separate Supabase staging project before import-flow testing. The linked project is marked production; keep it free of exploratory or sensitive pilot data.
3. Configure Supabase Auth for local development and the exact Vercel HTTPS origin/callback once known. Verify the user-reported admin account can sign in and receives the intended role.
4. Exercise CSV staging, invalid-row review, duplicate/re-import behavior, approval/rejection, partner-viewer access, and aggregate output policies in staging using synthetic data.
5. Review access control for all operational routes and endpoints before sharing the app broadly. Keep the public preview limited to synthetic surfaces until that review is complete.
6. Deploy through the verified Vercel configuration, smoke-test the public routes and authorized switchboard flows, and record the resulting URL. No live URL exists yet.
7. Establish monitoring, backup/restore, retention, environment separation, and an operational incident/recovery process before a real pilot.

### Statistics Botswana discovery and data integration

1. Review the questionnaire responses with Statistics Botswana and confirm source ownership, schemas/data dictionaries, identifiers, geography/time grain, refresh cadence, data quality rules, sharing permissions, retention, audit requirements, and permitted output definitions.
2. Agree a versioned data contract and a non-sensitive representative sample before importing partner data. CSV/manual import is the current initial connector; a live API is not implemented.
3. Design and review an identity crosswalk before linking imported production records to farmer profiles or recalculating farmer-level readiness, land activation, post-harvest-loss, or buyer matching.
4. Define the transformation lineage and authorized data products for each destination, including how corrections, duplicates, held rows, approvals, and revoked permissions propagate.
5. Keep all partner-facing examples synthetic until the data-sharing basis, permissions, and partner approval are explicit.

### Quality and technical follow-up

1. Re-run the production dependency audit; the last recorded audit reported high-severity advisories for the existing Vite 8.1.5 and Zod ranges. Do not assume the findings are still current without checking.
2. Decide whether to format/fix the 36 unrelated repository-wide lint findings or adjust the lint gate to the desired baseline; do not silently treat the current full lint command as clean.
3. Review non-blocking toolchain warnings, including deprecated TanStack `inputValidator()` use and the Vite config notice for `vite-tsconfig-paths`.
4. Expand automated tests around authenticated role access, row-level policies, corrected imports, aggregation provenance, and any future crosswalk-driven calculations.
5. Keep stock-image credits and the “synthetic, not evidence” captions intact in any later visual edits.

## 10. Product-surface boundary update (2026-12-15)

This update records work in the `localgrow-alt` repository after the historical project and deployment snapshots above. The older chronology remains as originally recorded; for current deployment status, see `handover.md`, `roadmap.md`, and `docs/DEMO-DEPLOYMENT.md`.

- The user approved removing the internal Field notes panel from desktop and mobile app navigation while retaining its narrative in internal pitch material.
- The user approved moving the 15-prompt Statistics Botswana discussion questionnaire out of the product UI into a Markdown handout. The questionnaire is a discussion guide, not evidence of a partnership and not a submission form.
- The user requested the public navigation be Demo → Switchboard → Sign in, removal of partner-question links from the public landing page and demo, and a “Request a pilot conversation” path using the contact details they supplied.
- The user explicitly chose to keep Buyer segments in the app and retain the four national baseline metrics with the existing BETP / NDP 12 reference context and the caveat that these are not measured LocalGrow outcomes. No per-metric citations were found; none should be invented.
- The approved plan is implemented in the `localgrow-alt` worktree. Build, typecheck, targeted lint, unit tests, route checks, and desktop DOM checks passed. A dedicated mobile viewport review and deployment have not been completed; no commit or push was made.

## 11. Accounts, roles, and removal of user-facing synthetic records (2026-12-15)

The user asked to start the next development phase with accounts, roles, and routing before broader dashboard-to-dashboard data services or CSV integration. Confirmed decisions:

- Keep all existing Supabase Auth users; do not delete, replace, or reset accounts.
- Support email/password and Google sign-up/sign-in; do not use magic links.
- Public sign-up creates farmer accounts only. An administrator assigns any other role. Each account has one dashboard role.
- Protect all workspace routes; keep `/` and `/demo` public.
- Remove all user-facing seeded/synthetic records, demo CSV fixtures, and baseline metrics. Preserve reusable schemas, pipeline logic, and calculations for later real-data integration.
- Do not implement the broader cross-dashboard API/data-service in this account-focused phase.
- The linked Supabase project is marked production. Do not apply the role migration or change its Auth provider settings without explicit approval.

### Application implementation

- Added `src/lib/dashboard-roles.ts` for single-role types, workspace navigation, default destinations, and path ownership checks.
- Added `src/lib/user-profiles.functions.ts` for authenticated role lookup, administrator-only account listing, and administrator role assignment.
- Added `supabase/migrations/20261215120000_user_profiles_and_roles.sql`. It creates an additive `user_profiles` table, backfills existing `auth.users` without changing those Auth rows, maps existing switchboard membership roles, adds an auth-user trigger for new profiles, enforces RLS, and provides a role-assignment RPC. The RPC keeps switchboard roles synchronized and prevents administrator self-demotion.
- Updated `/login` and `SignInForm` for email/password signup/sign-in and Google OAuth. New public accounts default to the farmer role; other roles are assigned by an admin. Supabase email-confirmation and Google-provider settings are external dashboard configuration and remain unchanged.
- Updated the shared shell to verify the authenticated session and assigned role for each workspace path; removed localStorage-based role switching.
- Added real user listing and role assignment to `/admin`; added honest empty states to workspaces.
- Removed user-facing mock records and sample portfolio/baseline outputs. Public CSVs are blank templates; messy input fixtures now live under `src/lib/pipeline/fixtures/` for tests only.
- Removed role/demo stores and browser-only mock-data UI. The public home and `/demo` no longer display sample/seeded values or fixture rows.
- Retained data contracts and pipeline/calculation helpers. Land activation metrics now require complete dated baseline records; empty/no-history values are unavailable (`null`) rather than fabricated zeros.
- Updated account/deployment documentation, README, product Bible, roadmap, pitch notes, handover, repository guidance, and affected surface briefs to distinguish current source state from the older deployment.

### Verification and remaining work

- `npm run typecheck` — passed.
- `npm test` — 24 tests passed, including land-history availability, source-baseline calculations, and role-route restrictions.
- Targeted ESLint on changed TypeScript files — passed.
- `npm run build` — passed with the Vercel Nitro preset.
- No migration was applied, no Supabase provider setting was changed, and no deployment or database integration test was performed.
- Current account behavior has not been tested end-to-end against a staging Supabase project. The production-linked project must not be used for exploratory account testing.
- The last recorded Vercel deployment predates these changes and may still expose the previous synthetic preview. Do not report the live site as reflecting this source until a user-authorized deployment is completed and checked.

## Production account and aggregate activation

The user explicitly authorized additive account/data activation on the existing production Supabase project, with email invitations for non-farmer roles and the existing aggregate-statistics and production-cycle CSV contracts.

- Applied `20261215120000_user_profiles_and_roles.sql` and `20261215130000_production_board.sql`. The existing Auth user was preserved and backfilled as admin; verification found one Auth user, one profile, and one admin.
- Confirmed production Auth has email/password and Google enabled, public signup enabled, and email confirmation required. The Site URL is `https://localgrow-alt.vercel.app`, and the app origin plus `/login` are allowlisted.
- Deployed `admin-provision-user`. Its browser-facing gateway JWT check is disabled for CORS preflight, while the handler independently validates the bearer token and admin role. An allowed-origin preflight returned HTTP 204; a request without a user token returned HTTP 401. No test invitation was sent.
- Added admin invitation UI and server-side invitation handling, aggregate-only production-board retrieval, and institution/production views for approved aggregates. The production board returns crop/month aggregates without farmer identities.
- No real CSV has been imported. The approved aggregate/statistics and production-cycle outputs remain empty until an operator stages and approves real records.
- Typecheck, targeted ESLint, 24 tests, and the Vercel-targeted build passed. These checks do not prove authenticated browser journeys or real-data output.
- Commit `a9af6f0` was pushed to `auth-user-roles` and deployed to Vercel production as `dpl_HYzBC8EzesyeCLHqrZycgAJq1RGd`, Ready at `https://localgrow-alt.vercel.app`. Landing, demo, login, admin, institution, and production routes returned HTTP 200; admin, institution, and production assets contained expected feature labels. Authenticated browser flows were not verified.
