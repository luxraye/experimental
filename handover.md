# LocalGrow Alt Handover

**Prepared:** 2026-12-15
**Project root:** `C:\Users\Taylith\workspaces\localgrow-alt`
**GitHub repository:** `luxraye/experimental` (private)
**Current branch:** `auth-user-roles`
**Auth/data commit:** `69a7778` (`Implement user roles and remove seeded data`)
**Production site:** <https://localgrow-alt.vercel.app>

## Executive handoff

The current source implements email/password and Google authentication, farmer-only public sign-up, single-role workspace authorization, admin role management and non-farmer invitations, plus removal of user-facing synthetic records. Approved aggregate observations and production-cycle summaries can feed institution and production views; farmer-level workspaces remain empty until verified data is connected. There is no live Statistics Botswana integration or verified farmer dataset.

The user explicitly authorized additive account/data activation on the existing production Supabase project. Both profile/role and production-board migrations are applied; the existing Auth account was preserved and backfilled as admin. Production email/password and Google are enabled, public signup is enabled, and email confirmation is required. The `admin-provision-user` Edge Function is deployed and rejects unauthenticated requests. No invitation or CSV import was performed.

Commit `a9af6f0` is pushed to `auth-user-roles` and deployed to Vercel production as `dpl_HYzBC8EzesyeCLHqrZycgAJq1RGd` (Ready). The public app, demo, login, admin, institution, and production routes returned HTTP 200; downloaded admin, institution, and production bundles contain the expected feature labels. This was an unauthenticated smoke test, not verification of admin operations or authenticated role routing.

## Read this before relying on older project notes

- [`history.md`](history.md) is the detailed historical record this handover extends. It captures the original Lovable project, product direction, Supabase work, Field Signal visual redesign, and prior validation. Its snapshot predates the alternate repository and its deployment.
- [`README.md`](README.md), [`roadmap.md`](roadmap.md), [`bible.md`](bible.md), and [`docs/DEMO-DEPLOYMENT.md`](docs/DEMO-DEPLOYMENT.md) contain architecture, product constraints, and current deployment notes. [`history.md`](history.md) remains chronological and includes older snapshots that predate `localgrow-alt`.
- The prior plan was drafted in the Copilot session state at `C:\Users\Taylith\.copilot\session-state\40dd3d6f-044e-431e-81fa-63e6be3b4c1d\plan.md`. It preserves the broader data-switchboard pilot roadmap and adds the approved product-surface amendment. This handover reproduces the amendment so it remains usable outside that session.
- The latest scope is to activate real accounts, admin provisioning, and the initial CSV-backed aggregate surfaces while removing user-facing synthetic records. Broader farmer-level data services, partner connectors, and cross-dashboard calculations remain later phases.
- [`AGENTS.md`](AGENTS.md) is the repository instruction file. It now forbids generated baselines and synthetic user-facing records and requires history-dependent calculations to use supplied source records. The project is connected to Lovable: do not rewrite published history.

## Repository and deployment details (verified 2026-12-15)

| Item                           | Verified state                                                                                                                                                |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Workspace                      | `C:\Users\Taylith\workspaces\localgrow-alt`                                                                                                                   |
| Remote                         | `https://github.com/luxraye/experimental.git`                                                                                                                 |
| Repository visibility          | Private                                                                                                                                                       |
| Branch                         | `auth-user-roles` (tracking `origin/auth-user-roles`)                                                                                                         |
| Latest activation commit       | `a9af6f0 Activate production account and aggregate workflows`                                                                                                 |
| Previous pushed baseline       | `42f2fed Soften onboarding access check state` (historical)                                                                                                   |
| Previous commits               | `6dd8061 Show active demo stage evidence`; `fd25f9d Use email and password for LocalGrow sign-in`; `ce24b24 Prepare LocalGrow experimental Vercel deployment` |
| Vercel project                 | `luxrayes-projects/localgrow-alt`                                                                                                                             |
| Production alias               | <https://localgrow-alt.vercel.app>                                                                                                                            |
| Last inspected deployment      | <https://localgrow-bjflz8abj-luxrayes-projects.vercel.app>                                                                                                    |
| Last verified deployment state | Ready; `dpl_HYzBC8EzesyeCLHqrZycgAJq1RGd`, aliased to <https://localgrow-alt.vercel.app>                                                                      |
| Local environment files        | `.env.local` is present; its contents were not read or copied                                                                                                 |

`vite.config.ts` selects Nitro's `vercel` preset. The package `deploy` script uses `vercel deploy --prod`; `deploy:cloudflare` and `preview` are still Cloudflare/Wrangler-specific and do not verify Vercel compatibility.

## Product purpose and non-negotiable boundaries

LocalGrow coordinates horticultural readiness, supply, buyer requirements, and agricultural data hand-offs. Current source does not bundle user-facing farmer or partner records. Preserve these distinctions in code and copy:

- Readiness is advisory and buyer-specific; it is not certification.
- Do not add synthetic farmer records, baseline metrics, lab results, or partner sample rows to user-facing views. Stock photos are still illustrative and must be captioned accordingly.
- The app does not take ownership of produce, process payments, provide logistics, or claim a live WhatsApp/USSD integration.
- There is no live Statistics Botswana, NARDI, BAITS, buyer, or payment-system integration. References to these organizations do not imply endorsement or agreement.
- Partner data must not be used until source ownership, sharing permissions, schema, permitted output grain, and retention are agreed.
- Do not connect farmer-level identities to partner aggregates without a reviewed identity crosswalk and approved source fields.
- The linked Supabase project is production and was explicitly authorized for the additive account/data migration. Do not use it for exploratory account tests or sample imports; create a separate staging project for those tasks.

## Current application architecture

**Stack:** TanStack Start and Router, React 19, TypeScript, Vite 8, Nitro, Tailwind CSS v4, shadcn/Radix UI, Lucide, Supabase, Drizzle scaffolding, and Vercel deployment.

Important locations:

- `src/routes/` contains file-based routes; `src/routeTree.gen.ts` is generated by TanStack Router tooling.
- `src/components/lg/Shell.tsx` provides the shared role-based workspace shell, navigation, account control, and admin access check.
- `src/data/` contains domain schemas, pipeline contracts, and calculations; user-facing synthetic records have been removed.
- `src/lib/dashboard-roles.ts` defines the account role set, workspace routing, and path ownership checks.
- `src/lib/user-profiles.functions.ts` contains authenticated role lookup and admin-only account/role operations.
- `src/lib/pipeline/` contains CSV table repair, cleaning, and pipeline orchestration.
- `src/lib/switchboard.functions.ts` contains server-side switchboard operations.
- `supabase/migrations/20261212120000_switchboard_pipeline.sql` defines the switchboard schema and policies. The migration was applied to the linked production project according to `history.md` and current project docs.
- `supabase/migrations/20261215120000_user_profiles_and_roles.sql` adds the account profile table, role backfill/trigger, RLS policy, and role-management RPC; it is applied to the authorized production project.
- `public/images/` contains locally bundled stock-photo derivatives; preserve `docs/IMAGE-CREDITS.md` attribution and the disclaimer that photos are illustrative.

### Key routes and behavior

| Route                                               | Current purpose / important caveat                                                                                                                                |
| --------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/`                                                 | Public product landing page with Demo, Switchboard, Sign in, and a “Request a pilot conversation” contact section.                                                |
| `/demo`                                             | Public workflow explanation without sample rows; its pilot CTA links to `/#pilot-contact`.                                                                        |
| `/login`                                            | Email/password and Google sign-in; email/password public sign-up creates farmer accounts only.                                                                    |
| `/switchboard`                                      | Bounded CSV import, mapping, validation, staging, review, approval/rejection, and aggregate output workflows. Server actions require authenticated roles and RLS. |
| `/segments`                                         | Buyer standards and readiness by segment; keep this task-oriented app content.                                                                                    |
| `docs/partner/statistics-botswana-questionnaire.md` | Separate 15-question partner discussion handout; it is not an application route or submission form.                                                               |
| `docs/pitch/field-notes.md`                         | Internal pitch notes moved out of the app shell; claims remain unverified without supporting sources.                                                             |
| `/admin/onboard`                                    | Protected placeholder with an empty state; farmer intake/API persistence is not connected.                                                                        |
| `/farmer`, `/buyer`, `/officer`, `/marketplace`     | Protected role workspaces with honest empty states until verified records are connected.                                                                          |
| `/institution`                                      | Protected aggregate observations and production summaries; farmer identities are not exposed in these outputs.                                                    |
| `/production`                                       | Protected aggregate board showing approved crop/month summaries; empty until production-cycle CSV records are approved.                                           |
| `/admin`                                            | Protected user listing, role assignment, and non-farmer invitations for administrators.                                                                           |

## Recent completed work

### Authentication

- Commit `fd25f9d` replaced the magic-link/OTP flow with `supabase.auth.signInWithPassword`.
- The current source adds email/password sign-up/sign-in and Google OAuth. Public email/password sign-up creates farmer accounts only; Google accounts receive the farmer default from the auth-user trigger.
- Every account has one dashboard role. An administrator assigns other roles through `/admin`; role lookup and updates are server functions backed by the new RPC.
- Workspace pages verify both session and role. `/` and `/demo` remain public. Client-side localStorage role switching has been removed.
- Existing Supabase Auth users were preserved and backfilled by the applied migration; verification found one Auth user, one profile, and one admin.
- Password sign-in itself does not need a redirect URL. Google OAuth requires its callback and exact app origins to be configured in Supabase. Email confirmation is a project setting, not changed by app code.
- Production email/password and Google sign-in are enabled, public signup is enabled, and email confirmation is required. The production Site URL and app redirect URLs are configured for `https://localgrow-alt.vercel.app`.
- The four Supabase values used by the app are `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_URL`, and `SUPABASE_PUBLISHABLE_KEY`. Never add a service-role key to client code or expose credentials.
- `docs/ACCESS.md` describes role mappings, bootstrap guidance, provider settings, and rollback. The app forwards the signed-in user's token for server operations and relies on row-level security.
- `supabase/migrations/20261215120000_user_profiles_and_roles.sql` and `supabase/migrations/20261215130000_production_board.sql` are applied to production under the user's authorization. Use a separate staging project for further exploratory migration/auth/import testing.

### Demo walkthrough

- The previous demo showed synthetic Statistics and production fixtures, but the current source removes those rows and data previews. `/demo` now explains stages without sample records or upload/partner connection.
- Messy CSV fixtures used by parser/pipeline tests are stored under `src/lib/pipeline/fixtures/`, not the public folder or user-facing routes.
- `public/samples/` contains only blank CSV templates. No personal data or credentials should be put into fixtures.
- Do not assume the deployed Vercel site has this change: the last recorded deployment predates the account and mock-data-removal implementation.

### Farmer-onboarding access check

- Commit `42f2fed` makes the transient admin/operator access check less alarming.
- In `src/components/lg/Shell.tsx`, the checking state keeps the requested page title, displays a reduced-motion-aware spinner with “Setting up your tools…”, and announces the state with `role="status"` / `aria-busy`.
- Signed-out, denied, retry, and error behavior is unchanged.
- Verification passed: `npm run typecheck`, targeted ESLint on `Shell.tsx`, `npm test` (28 tests), and `npm run build`.
- Vercel production deployment from this commit was inspected as Ready. The browser canvas used for `/admin/onboard` was signed out, so the transient spinner state was not directly observed on the production account; the deployed signed-out fallback loaded.

### Latest source and production activation

This update supersedes earlier statements in this handover that the profile migration, provider setup, invitations, production board, or Vercel deployment were pending.

- Role policy: farmer-only public sign-up; one role per account; admins assign other roles. All workspace paths require an authenticated session and matching assigned role. `/` and `/demo` remain public.
- Institution accounts see approved aggregate observations and production summaries. The `/production` board exposes crop/month aggregates only; farmer identities are not returned in those views.
- Auth: email/password and Google are enabled in production. Public signup is enabled and email confirmation is required. The Site URL and app redirect URLs are configured for the production origin.
- Admins can update roles and invite non-farmer accounts. `supabase/functions/admin-provision-user/index.ts` independently validates the caller token and admin role. The deployed function returned HTTP 204 for allowed-origin preflight and HTTP 401 without a user token. No invitation was sent.
- Both `20261215120000_user_profiles_and_roles.sql` and `20261215130000_production_board.sql` are applied to production. The existing Auth user was preserved and backfilled as admin; verification found one Auth user, one profile, and one admin.
- No real CSV has been imported. Approved records may feed the aggregate institution and production views; farmer-level outputs remain unavailable until verified individual records and appropriate mappings exist.
- User-facing fixture data and baseline metrics are removed. `src/lib/pipeline/fixtures/` holds test-only CSVs; `public/samples/` contains blank templates. Land/history calculations require complete dated source records.
- `npm run typecheck`, targeted ESLint, `npm test` (24 tests), and `npm run build` passed. These checks do not prove authenticated browser flows or output correctness with real source data.

## Product-surface boundary implementation

The plan was approved in plan mode. Its key decisions and current implementation state are:

### User decisions already confirmed

1. **Field notes:** remove the Field notes control from desktop and mobile app navigation. Preserve the narrative notes in internal pitch documentation, not in the app.
2. **National metrics (superseded):** an earlier plan retained four institution-view baseline figures, but the later user decision removed all seeded baseline metrics from user-facing views. Do not restore them.
3. **Buyer segments:** retain Buyer segments in the role-based app.
4. **Questionnaire:** replace the public questionnaire page with a shareable Markdown handout under `docs/partner/`. Remove the `/partner-discovery` app route and public links.
5. **Public navigation:** set the public demo navigation to **Demo → Switchboard → Sign in**. Remove the questionnaire from both homepage and demo entry points.
6. **Pilot contact:** use `giftjrnakedi@gmail.com` and `+267 76891059` for a public “Request a pilot conversation” path.

### Implemented changes

- Moved the current 15 questions, explanations, and safety guidance to `docs/partner/statistics-botswana-questionnaire.md`; deleted the interactive `src/routes/partner-discovery.tsx` route and its stale copy under `public/documents/`.
- Moved the existing `ECOSYSTEM_INSIGHTS` narratives from `src/data/phl.ts` to `docs/pitch/field-notes.md`, with a clear internal/unverified caveat. Removed the desktop and mobile Field notes triggers and unused component.
- The earlier implementation preserved four `NATIONAL_IMPACT_BASELINE` values; the later data-removal decision removed them. No baseline metrics are shown in the current source.
- Changed public home and demo nav to Demo → Switchboard → Sign in. Removed public questionnaire links and changed the contact path to “Request a pilot conversation.”
- Added the homepage contact section with `mailto:giftjrnakedi@gmail.com` and `tel:+26776891059`. The demo CTA links to `/#pilot-contact`.
- Kept Buyer segments unchanged. Updated the relevant README, project Bible, deployment guide, roadmap, design surface brief, and chronological history addendum.
- Build regenerated `src/routeTree.gen.ts` without the removed questionnaire route.

### Verification so far

- `npm run build` — passed; regenerated the route tree for the Vercel preset.
- `npm run typecheck` — passed.
- Targeted ESLint on changed app/generated route files — passed.
- `npm test` — all 28 tests passed.
- Historical local DOM checks covered the three-link navigation, CTA, contact links, removed questionnaire route, institution metrics, Buyer segments, and absence of Field notes/questionnaire links. The institution metrics were later removed by the user-directed synthetic-data cleanup.
- The desktop home/contact rendered at a 1280×720 browser-canvas viewport without horizontal overflow. A requested screenshot timed out. A dedicated mobile viewport was not available in the browser canvas; mobile media-query rules were inspected but not visually verified.
- The Impeccable design hook surfaced file-wide font-size token findings in `src/styles.css`. This change only renames the pilot CTA selectors there, so unrelated typography was left unchanged and those findings remain separate follow-up work.
- No commit or push was made. Do not deploy the worktree until mobile behavior is verified and the user wants it published.

### Primary implementation files

- `src/components/lg/Shell.tsx`
- `src/components/lg/EcosystemInsights.tsx` (deleted after confirming no remaining usages)
- `src/data/phl.ts`
- `src/routes/institution.index.tsx`
- `src/routes/partner-discovery.tsx` (deleted; generated route tree no longer registers the route)
- `src/routes/index.tsx`
- `src/routes/demo.tsx`
- `src/styles.css`
- generated `src/routeTree.gen.ts`
- `docs/partner/statistics-botswana-questionnaire.md`
- `docs/pitch/field-notes.md`
- `public/documents/statistics-botswana-discovery-questionnaire.md` (deleted stale public copy)
- `README.md`, `bible.md`, `roadmap.md`, `history.md`, `docs/DEMO-DEPLOYMENT.md`, `docs/PITCH-STATISTICS-BOTSWANA.md`, `.impeccable/surfaces/src-routes-demo-tsx.md`, and this `handover.md`

### Contact note

The approved pilot contact details are `giftjrnakedi@gmail.com` and `+267 76891059`. The current in-app footer still contains `+267 74 000 111` and `*123*45#`; these were not confirmed as the pilot contact details and should not be used for the new CTA. Whether those separate in-app support/channel values should be changed was not decided; leave them alone unless the user asks.

## Broader data-switchboard pilot: status and prerequisites

The original plan in the session `plan.md` remains the long-term direction. The immediate surface-boundary amendment above does not replace it.

- **Data contracts:** implemented for two bounded sample schemas: aggregate Statistics observations and LocalGrow production cycles.
- **CSV pipeline:** initial workflow repairs tables, cleans values, maps fields, validates rows, stages/reviews imports, and supports approval/rejection. It is not a general connector framework.
- **Persistent switchboard:** Supabase schema/policies/RPC support exists and the migration is recorded as applied to the linked project. Separate staging and end-to-end authorization verification are still needed.
- **Downstream calculations:** approved aggregates can feed select institutional and production views. Farmer readiness, land, PHL, and matching calculations are not recalculated from imports because a reviewed identity crosswalk and agreed source fields are missing.
- **Partner contract:** no verified source schema, agreement, data-sharing terms, identifiers, permitted output grain, update cadence, or API connection is present.
- **Operational readiness:** route-level access review, environment separation, monitoring, backup/restore, retention, incident response, and rollback remain outstanding before real partner data.

## Important historical context from `history.md`

Read [`history.md`](history.md) for the full chronology and source inventory. The following context is especially relevant:

- The user is Gift, the developer for the LocalGrow group. Statistics Botswana is a prospective partner; the user's reports of readiness/opportunity are not a signed agreement or live integration.
- A detailed private report, `C:\Users\Taylith\workspaces\Agrimart\LocalGrow Master Report.md`, was created from the WhatsApp archive, still images, and sampled video frames. Voice notes and video audio were skipped; the archive and media were not uploaded. That report is outside this repository.
- `localgrow-final.zip` was extracted into `C:\Users\Taylith\workspaces\localgrow-alt`, dependencies were installed, and a private GitHub repository named `experimental` was created.
- The local archive included `.env.example`. `.env.local` is present in the current folder; its contents were not read or copied into documentation.
- The user intended to test two deployments using the same Supabase project initially, with only one version eventually remaining live. Treat the shared database as production-risk, not a safe test database.
- Earlier Supabase redirect discussions concerned the removed magic-link flow. Standard password sign-in does not need those redirect URLs.

## Validation and known tooling caveats

Latest checks completed for the account/data source update:

```text
npm run typecheck
npx eslint <changed TypeScript files>
npm test          # 24 tests passed
npm run build     # Vercel-targeted Nitro build succeeded
```

The deployed invitation endpoint also returned 204 for an allowed-origin preflight and 401 for a request without a user token. This does not verify a signed-in admin invitation or authenticated browser route.

Other useful commands:

```powershell
Set-Location -LiteralPath 'C:\Users\Taylith\workspaces\localgrow-alt'
npm ci
npm run dev
npm run typecheck
npx eslint <changed-files>
npm test
npm run build
vercel ls
vercel inspect <deployment-url>
```

Known caveats:

- Repository-wide `npm run lint` / `npm run check` previously stalled or reported formatting issues in many untouched files. Use targeted ESLint for changed files; do not mass-format unrelated code as part of the approved plan.
- Earlier browser-canvas screenshot capture attempts timed out. DOM text, element state, and rendered geometry were used where possible.
- The last browser canvas reading `/admin/onboard` was signed out and showed the sign-in fallback, so it could not verify the transient authenticated role-check state.
- `npm run preview` is a Cloudflare/Wrangler preview, not a Vercel preview. Use `npm run build` and inspect the Vercel deployment for deployment verification.
- Dependency audits in older history reported advisories. Re-run before acting on them; do not assume the old findings are current or upgrade dependencies as an unrelated side effect.

## Current browser canvases

These are convenience panels in the current app session, not durable project resources:

- `localgrow-demo-interaction` — production `/demo`, used to verify the current stage stepper.
- `localgrow-alt-auth-check` — production `/login`.
- `localgrow-onboard-check` — production `/admin/onboard`; this browser session is signed out.
- `localgrow-copy-check` — older local URL `http://127.0.0.1:4177/switchboard?next=%2Fadmin`; do not assume its server is still running.

## Continuation checklist for the next agent

1. Read this handover, [`history.md`](history.md), [`AGENTS.md`](AGENTS.md), [`docs/ACCESS.md`](docs/ACCESS.md), and [`roadmap.md`](roadmap.md); older history snapshots may predate the production activation described above.
2. Verify authenticated admin pages and role changes only with an authorized admin session. No test invitation has been sent; do not send one without a selected recipient.
3. Use a separate Supabase staging project for exploratory auth, permissions, and CSV lifecycle tests. Production already has the additive migrations and should not receive sample data.
4. When a real CSV and source permissions are provided, verify the existing aggregate or production-cycle contract, stage/review/approve it, and confirm output provenance. Do not infer partner authorization.
5. Farmer readiness, land/PHL/matching calculations, AI onboarding, partner connectors, monitoring, retention, and backup/restore remain outstanding; do not imply they are live.
6. Report anything that cannot be verified. Do not claim partner access, real-data correctness, or authenticated loading behavior without evidence.

## Farmer onboarding implementation continuation

The current worktree now contains an implementation for the farmer registry and admin onboarding flow, but it is not deployed and its database migration has not been applied.

- `supabase/migrations/20261215210000_farmer_onboarding_and_supply_links.sql` adds the farmer registry, profile persistence/listing, admin status and account-link RPCs, an active-ID RPC, and database checks for supply references during staging and approval. Role guards reject null roles; numeric comparisons occur only after the values pass validation.
- `/admin/onboard` now supports manual create/edit, CSV preview/import, archive/reactivate, and explicit link/unlink of verified accounts. CSV uploads do not create Auth accounts. The stable LocalGrow farmer ID is the primary join key; email is only a unique verified-match suggestion.
- The farmer home page shows the signed-in user's linked active profile, or a clear unlinked state. Admins can link/unlink accounts; extension officers can create/edit profiles but cannot change status or account links.
- The Switchboard loads active farmer IDs for operators/admins, holds unknown IDs in the client validation, checks them again server-side while staging, and relies on migration triggers to reject an inactive or unknown reference at stage/approval.
- The onboarding CSV contract is documented in `docs/ACCESS.md`. The reserved `DEMO-LG` CSVs remain flow-check examples only.
- Current local validation: TypeScript typecheck passes and all 31 tests pass, including parser validation and unknown-farmer-ID holding. No Supabase migration was applied, no deployment was made, and no end-to-end database test was run.

Before any database test, provision a separate staging Supabase project and configure the application against it. Do not apply this migration or import the `DEMO-LG` files to the production project. Re-run typecheck, focused lint, tests, and build after any follow-up edits; the migration still needs execution against staging before the full lifecycle can be verified.
