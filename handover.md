# LocalGrow Alt Handover

**Prepared:** 2026-12-15
**Project root:** `C:\Users\Taylith\workspaces\localgrow-alt`
**GitHub repository:** `luxraye/experimental` (private)
**Branch / HEAD:** `main` / `42f2fed3702dfce565db29ea662778b221da3023`
**Production site:** <https://localgrow-alt.vercel.app>

## Executive handoff

LocalGrow Alt is a deployed, synthetic-data prototype with a public product landing page and demo, role-oriented app screens, email/password sign-in, and a bounded CSV data-switchboard workflow. It is not a live Statistics Botswana integration, not a production-backed farmer platform, and not a certifier, marketplace, produce owner, or payment processor.

The latest pushed baseline is commit `42f2fed3702dfce565db29ea662778b221da3023` on `main`; its Vercel deployment was Ready and aliased to `https://localgrow-alt.vercel.app`. The approved product-surface plan has been implemented in the current worktree and is awaiting mobile-specific layout verification and deployment. The changes are uncommitted; the production site remains on the pushed baseline.

`handover.md` was created as a project-root handoff and may itself be untracked. Preserve it and any other user changes. Do not commit or push unless asked.

## Read this before relying on older project notes

- [`history.md`](history.md) is the detailed historical record this handover extends. It captures the original Lovable project, product direction, Supabase work, Field Signal visual redesign, and prior validation. Its snapshot predates the alternate repository and its deployment.
- [`README.md`](README.md), [`roadmap.md`](roadmap.md), [`bible.md`](bible.md), and [`docs/DEMO-DEPLOYMENT.md`](docs/DEMO-DEPLOYMENT.md) contain architecture, product constraints, and current deployment notes. [`history.md`](history.md) remains chronological and includes older snapshots that predate `localgrow-alt`.
- The prior plan was drafted in the Copilot session state at `C:\Users\Taylith\.copilot\session-state\40dd3d6f-044e-431e-81fa-63e6be3b4c1d\plan.md`. It preserves the broader data-switchboard pilot roadmap and adds the approved product-surface amendment. This handover reproduces the amendment so it remains usable outside that session.
- [`AGENTS.md`](AGENTS.md) is the repository instruction file. The project is connected to Lovable: avoid force-pushing, rebasing, amending, or squashing published history. It also requires shared, browser-safe data for land calculations and illustrative pilot records, and shared sources for PHL, officer-verification, harvest-window, and policy metrics.

## Current repository and deployment state

| Item                           | Verified state                                                                                                                                                |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Workspace                      | `C:\Users\Taylith\workspaces\localgrow-alt`                                                                                                                   |
| Remote                         | `https://github.com/luxraye/experimental.git`                                                                                                                 |
| Repository visibility          | Private                                                                                                                                                       |
| Branch                         | `main`                                                                                                                                                        |
| Latest pushed baseline         | `42f2fed Soften onboarding access check state`                                                                                                                |
| Previous commits               | `6dd8061 Show active demo stage evidence`; `fd25f9d Use email and password for LocalGrow sign-in`; `ce24b24 Prepare LocalGrow experimental Vercel deployment` |
| Vercel project                 | `luxrayes-projects/localgrow-alt`                                                                                                                             |
| Production alias               | <https://localgrow-alt.vercel.app>                                                                                                                            |
| Last inspected deployment      | <https://localgrow-4l0e9p9ow-luxrayes-projects.vercel.app>                                                                                                    |
| Last verified deployment state | Ready; this is the pushed baseline before the current surface-boundary edits                                                                                  |
| Local `.env`                   | Absent in this checkout; no secret values were read or copied into this document                                                                              |

`vite.config.ts` selects Nitro's `vercel` preset. The package `deploy` script uses `vercel deploy --prod`; `deploy:cloudflare` and `preview` are still Cloudflare/Wrangler-specific and do not verify Vercel compatibility.

## Product purpose and non-negotiable boundaries

LocalGrow coordinates horticultural readiness, supply, buyer requirements, and agricultural data hand-offs. Preserve these distinctions in code and copy:

- Readiness is advisory and buyer-specific; it is not certification.
- Illustrative farmer records, seeded national metrics, stock photos, example lab results, and sample partner data are not measured LocalGrow outcomes or verified partner evidence.
- The app does not take ownership of produce, process payments, provide logistics, or claim a live WhatsApp/USSD integration.
- There is no live Statistics Botswana, NARDI, BAITS, buyer, or payment-system integration. References to these organizations do not imply endorsement or agreement.
- Partner data must not be used until source ownership, sharing permissions, schema, permitted output grain, and retention are agreed.
- Do not connect farmer-level identities to partner aggregates without a reviewed identity crosswalk and approved source fields.
- The linked Supabase project is marked production. The user asked to reuse the same Supabase project for initial deployment/testing, with only one LocalGrow version expected to remain up eventually. Do not run exploratory or sensitive imports against it; create a separate staging project first.

## Current application architecture

**Stack:** TanStack Start and Router, React 19, TypeScript, Vite 8, Nitro, Tailwind CSS v4, shadcn/Radix UI, Lucide, Supabase, Drizzle scaffolding, and Vercel deployment.

Important locations:

- `src/routes/` contains file-based routes; `src/routeTree.gen.ts` is generated by TanStack Router tooling.
- `src/components/lg/Shell.tsx` provides the shared role-based workspace shell, navigation, account control, and admin access check.
- `src/data/` contains browser-safe demo and illustrative data, schemas, and calculations.
- `src/lib/pipeline/` contains CSV table repair, cleaning, and pipeline orchestration.
- `src/lib/switchboard.functions.ts` contains server-side switchboard operations.
- `supabase/migrations/20261212120000_switchboard_pipeline.sql` defines the switchboard schema and policies. The migration was applied to the linked production project according to `history.md` and current project docs.
- `public/images/` contains locally bundled stock-photo derivatives; preserve `docs/IMAGE-CREDITS.md` attribution and the disclaimer that photos are illustrative.

### Key routes and behavior

| Route                                                                                    | Current purpose / important caveat                                                                                                                                                              |
| ---------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/`                                                                                      | Public product landing page with Demo, Switchboard, Sign in, and a “Request a pilot conversation” contact section.                                                                              |
| `/demo`                                                                                  | Public, synthetic, local-only switchboard walkthrough. Its hero stepper displays Receive, Map, Check, and Preview evidence in place; its pilot CTA links to `/#pilot-contact`.                  |
| `/login`                                                                                 | Email/password sign-in for an account already provisioned in Supabase; self-service registration is disabled.                                                                                   |
| `/switchboard`                                                                           | Bounded CSV import, mapping, validation, staging, review, approval/rejection, and aggregate output workflows. Server actions require authenticated roles and RLS.                               |
| `/segments`                                                                              | Buyer standards and readiness by segment; keep this task-oriented app content.                                                                                                                  |
| `docs/partner/statistics-botswana-questionnaire.md`                                      | Separate 15-question partner discussion handout; it is not an application route or submission form.                                                                                             |
| `docs/pitch/field-notes.md`                                                              | Internal pitch notes moved out of the app shell; claims remain unverified without supporting sources.                                                                                           |
| `/admin/onboard`                                                                         | Operator/admin farmer onboarding interface with AI-assisted document parsing when configured. Its state is not durable across refreshes and must not be represented as production-grade intake. |
| `/farmer`, `/buyer`, `/officer`, `/institution`, `/production`, `/marketplace`, `/admin` | Role-oriented screens; many records and interactions remain illustrative or local/in-memory.                                                                                                    |

## Recent completed work

### Authentication

- Commit `fd25f9d` replaced the magic-link/OTP flow with `supabase.auth.signInWithPassword`.
- There is no self-service sign-up; accounts must already exist in Supabase Auth.
- Password sign-in does not require an Auth redirect URL. Redirect allowlists matter only for email confirmation, password recovery, or other email-based flows.
- The user reports that the admin account is provisioned/elevated. This was not verified by signing in with the user's credentials.
- The four Supabase values used by the app are `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_URL`, and `SUPABASE_PUBLISHABLE_KEY`. Never add a service-role key to client code or expose credentials.
- `docs/ACCESS.md` describes operator/admin/partner-viewer role provisioning. The app forwards the signed-in user's token for switchboard operations and relies on row-level security.

### Demo walkthrough

- Commit `6dd8061` added an in-hero stage evidence panel, synchronized with the walkthrough stepper.
- Previous stages show completion markers; the active stage is exposed with `aria-current="step"`.
- Check previews show ready and held rows with reasons; output previews include valid rows only.
- `getDemoStagePreview()` in `src/data/demo.ts` handles both Statistics observations and LocalGrow production sample datasets.
- A focused test in `src/data/demo.test.ts` ensures a held row is shown at Check and omitted from Preview.
- Local and deployed browser checks exercised all four stages and both sample datasets. The live `/demo` stepper was verified on the production alias.

### Farmer-onboarding access check

- Commit `42f2fed` makes the transient admin/operator access check less alarming.
- In `src/components/lg/Shell.tsx`, the checking state keeps the requested page title, displays a reduced-motion-aware spinner with “Setting up your tools…”, and announces the state with `role="status"` / `aria-busy`.
- Signed-out, denied, retry, and error behavior is unchanged.
- Verification passed: `npm run typecheck`, targeted ESLint on `Shell.tsx`, `npm test` (28 tests), and `npm run build`.
- Vercel production deployment from this commit was inspected as Ready. The browser canvas used for `/admin/onboard` was signed out, so the transient spinner state was not directly observed on the production account; the deployed signed-out fallback loaded.

## Product-surface boundary implementation

The plan was approved in plan mode. Its key decisions and current implementation state are:

### User decisions already confirmed

1. **Field notes:** remove the Field notes control from desktop and mobile app navigation. Preserve the narrative notes in internal pitch documentation, not in the app.
2. **National metrics:** keep the four current institution-view baseline figures with the existing BETP / NDP 12 reference context and the caveat that they are not measured LocalGrow outcomes. No per-metric citations were found; do not invent or imply stronger sourcing.
3. **Buyer segments:** retain Buyer segments in the role-based app.
4. **Questionnaire:** replace the public questionnaire page with a shareable Markdown handout under `docs/partner/`. Remove the `/partner-discovery` app route and public links.
5. **Public navigation:** set the public demo navigation to **Demo → Switchboard → Sign in**. Remove the questionnaire from both homepage and demo entry points.
6. **Pilot contact:** use `giftjrnakedi@gmail.com` and `+267 76891059` for a public “Request a pilot conversation” path.

### Implemented changes

- Moved the current 15 questions, explanations, and safety guidance to `docs/partner/statistics-botswana-questionnaire.md`; deleted the interactive `src/routes/partner-discovery.tsx` route and its stale copy under `public/documents/`.
- Moved the existing `ECOSYSTEM_INSIGHTS` narratives from `src/data/phl.ts` to `docs/pitch/field-notes.md`, with a clear internal/unverified caveat. Removed the desktop and mobile Field notes triggers and unused component.
- Preserved all four `NATIONAL_IMPACT_BASELINE` values and placed the shared BETP / NDP 12 reference and “not measured LocalGrow outcomes” note with each institution-view metric. No per-metric citations were invented.
- Changed public home and demo nav to Demo → Switchboard → Sign in. Removed public questionnaire links and changed the contact path to “Request a pilot conversation.”
- Added the homepage contact section with `mailto:giftjrnakedi@gmail.com` and `tel:+26776891059`. The demo CTA links to `/#pilot-contact`.
- Kept Buyer segments unchanged. Updated the relevant README, project Bible, deployment guide, roadmap, design surface brief, and chronological history addendum.
- Build regenerated `src/routeTree.gen.ts` without the removed questionnaire route.

### Verification so far

- `npm run build` — passed; regenerated the route tree for the Vercel preset.
- `npm run typecheck` — passed.
- Targeted ESLint on changed app/generated route files — passed.
- `npm test` — all 28 tests passed.
- Local DOM browser checks: home and demo show the new three-link navigation; the demo CTA resolves to `/#pilot-contact`; home contact anchors have the requested `mailto:` and `tel:` values; `/partner-discovery` returns HTTP 404; the institution view displays the note next to all four metrics; Buyer segments remains in the workspace nav; source scan shows no Field notes or questionnaire links left in `src`.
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
- The local archive included `.env.example`, not real environment values. Supabase values were configured separately in Vercel; this checkout currently has no `.env`.
- The user intended to test two deployments using the same Supabase project initially, with only one version eventually remaining live. Treat the shared database as production-risk, not a safe test database.
- Earlier Supabase redirect discussions concerned the removed magic-link flow. Standard password sign-in does not need those redirect URLs.

## Validation and known tooling caveats

Successful checks recorded for the current relevant changes:

```text
npm run typecheck
npx eslint src/components/lg/Shell.tsx
npm test          # 28 tests passed
npm run build     # Vercel-targeted Nitro build succeeded
```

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

1. Read this file, [`AGENTS.md`](AGENTS.md), and the relevant product rules in [`bible.md`](bible.md).
2. Check `git status` before editing; preserve the handover and all existing uncommitted changes.
3. Complete mobile viewport checks for the public home and demo nav/contact layout, then rerun the production build if edits are required.
4. Do not commit, push, or deploy unless the user asks. Never rewrite published history; this repository is connected to Lovable.
5. Report anything that cannot be verified. Do not claim partner access, admin behavior, real-data correctness, or authenticated loading behavior without evidence.
