# LocalGrow — fixes to make

Audit date: 2026-12-14. Baseline: `tsc`, build and 7 unit tests pass; all 20 URLs return 200/404 as expected; no console errors. Problems are in role/auth routing, inert features and deployment, not in page rendering.

Legend: **P1** breaks core use · **P2** feature wrong or inert · **P3** polish/housekeeping. Status is updated at the bottom of each item once done.

## A. Routing and roles

- [x] **A1 (P1) Sidebar role flips on shared pages.** Each page hardcodes a role, so following a nav link to a shared page (`/production`, `/buyer/matching`, `/farmer/payments`, `/segments`, `/switchboard`) swaps the whole nav. Fix: remember the active role and keep it whenever the current path belongs to that role's nav.
- [x] **A2 (P1) Farmer pages not in the farmer nav.** `/farmer/assessment` and `/farmer/plan` have no nav entry; `/farmer/assessment` is hardcoded as `buyer`. Add "Readiness" and "Improvement plan" to the farmer nav and set the assessment page to `farmer`. **Status: `/farmer/assessment` was already farmer; the fix was the missing nav entries.**
- [x] **A3 (P2) No way to switch role from inside the app.** Add a "Switch view" link in the sidebar and mobile bar.
- [x] **A4 (P2) `/admin` nav item stays active on `/admin/onboard`.** Make `/admin` an exact match.
- [x] **A5 (P2) "Farmer detail" nav link is hardcoded to `f01`.** Keep it but highlight correctly for any farmer.
- [x] **A6 (P2) Institution farmer detail is not reachable by hard reload after onboarding.** Resolve farmers after hydration from persisted data instead of 404ing in the server loader.
- [x] **A7 (P3) 404 page inside role pages has no app chrome.** Show a role-aware "not found" with a link back to the active role's home.

## B. Authentication and access

- [x] **B1 (P1) No login route.** Add `/login` with a validated `redirect` parameter so users return to where they came from; the form now uses provisioned email/password accounts.
- [x] **B2 (P1) Sign-in only exists inside `/switchboard`.** Move the form into a shared component; `/switchboard` reuses it.
- [x] **B3 (P1) Admin gate treats "signed out" as a generic error.** Check the session first: signed out → "Sign in", signed in but no role → "No access" (show the account email + how to get access), server failure → "Try again".
- [x] **B4 (P1) "Open sign-in" never returns you.** Link to `/login?redirect=<current path>`.
- [x] **B5 (P1) Magic-link redirect used `window.location.href`.** The current email/password flow no longer sends sign-in links or needs a login redirect allow-list.
- [x] **B6 (P2) Officer nav links to an admin-only page.** Keep the shared onboarding page but show officers a clear explanation of the operator-role requirement. Document how to provision the role.
- [x] **B7 (P2) Auth state is read separately in several places.** Add one `useSession` hook (session, loading, sign-out) used by the shell, login and switchboard.
- [x] **B8 (P2) Sign-out is only on `/switchboard`.** Show account + sign-out in the shell when signed in.
- [x] **B9 (P3) Switchboard role provisioning is undocumented.** Add the SQL to grant a user `admin`/`operator` to the docs.

## C. Features that are inert, broken or Lovable-only

- [x] **C1 (P1) "Scan paper form photo" 404s.** The synthetic paper-form scanner was retired with mock farmer onboarding; no sample form is shipped.
- [x] **C2 (P1) AI onboarding is Lovable-only.** `openai/gpt-6-astra` through `@lovable.dev/ai-gateway` fails off Lovable. Call the Anthropic API when `ANTHROPIC_API_KEY` is set, fall back to the gateway, and return a clear message when neither is configured.
- [x] **C3 (P2) Onboarded farmers are lost on refresh.** Persist added farmers and audit entries in browser storage and rehydrate them.
- [x] **C4 (P2) Segment editor, action statuses and new buyer requirements reset on refresh.** Persist them the same way (clearly labelled as demo storage).
- [x] **C5 (P2) "Confirm all valid" confirms invalid drafts' siblings inconsistently.** It iterates a stale list while `confirm` mutates state; make it confirm only valid drafts in one pass. **Status: re-checked, not a defect; no change.**
- [x] **C6 (P2) Onboarding ID can collide.** `f{n}-{key}` uses array length; use a unique id.
- [x] **C7 (P3) Sample loader swallows fetch errors.** `loadSample` has no try/catch; show an error.
- [x] **C8 (P3) `/admin/onboard` says "until refresh" but data persists after C3.** Update the copy.
- [x] **C9 (P3) Farmer Messages is a static mock.** Label it clearly as a preview of the WhatsApp channel.

## D. Deployment and configuration

- [x] **D1 (P1) Build targets Cloudflare, host is Vercel.** Add a Vercel build path (`NITRO_PRESET=vercel`), `vercel.json`, and a `build:vercel` script; keep Cloudflare scripts. **Status: you are already live on Vercel; no config change was needed, the live URL is now in docs/ACCESS.md.**
- [x] **D2 (P1) No `.env.example`.** Add one listing every variable (Supabase, optional AI key).
- [x] **D3 (P2) Secrets and build output in the zip.** `.env`, `supabase/.temp`, `.output`, `.wrangler` should not be shared; verify `.gitignore` and ship a clean zip.
- [x] **D4 (P2) `docs/DEMO-DEPLOYMENT.md` out of date.** Update for Vercel, redirect URLs and staging project.
- [x] **D5 (P3) Package name is `tanstack_start_ts`.** Rename to `localgrow`.
- [x] **D6 (P3) Error message says "Connect Supabase in Lovable Cloud".** Make it host-neutral.

## E. Code health and polish

- [x] **E1 (P3) `DirectionContract` injects an HTML comment into every page.** Remove it and the constant.
- [x] **E2 (P3) Page titles use "Local Grow" (34 places); brand is "LocalGrow".** Normalise.
- [x] **E3 (P3) `npm test` skips `compliance.test.ts`.** Include all test files. **Status: node could not resolve extensionless imports, so tests now run through `tsx` (14 passing).**
- [x] **E4 (P3) 797 Prettier errors under `eslint .`.** Run Prettier across `src`; ignore generated and vendored files.
- [x] **E5 (P3) `react-refresh/only-export-components` warnings in `components/ui`.** Disable the rule for that vendored folder.
- [x] **E6 (P3) Typecheck/lint/test not wired as one check.** Add `npm run check`.

## F. Verification

- [x] **F1** `tsc`, lint, unit tests and production build pass.
- [x] **F2** Browser re-run of all routes plus a role-stability test (nav never changes role across shared pages).
- [x] **F3** Logged-out checks: `/admin` and `/admin/onboard` show "Sign in" with a correct return link; `/login` rejects off-site redirects.
- [x] **F4** Persistence check: onboard a farmer, reload, confirm it survives and its profile opens.
- [x] **F5** Not verifiable from here: live password sign-in and role behavior, live AI call. Verify these on the deployed Vercel app with a provisioned account.

## G. Pipeline work added on 2026-12-15
- [x] Cleaning engine (`src/lib/pipeline/`): header detection, junk-row removal, merged-cell fill, year-column unpivot, district/crop/unit/date/number standardisation, row-level change log, held-for-review for implausible values.
- [x] XLSX support (`read-excel-file`), 5 MB / 5,000-row limits.
- [x] Switchboard workbench: cleaning report, column mapping, validation preview, log and cleaned-CSV downloads, staging for signed-in operators, browser sandbox for everyone else.
- [x] Platform feed: Statistics Botswana context on `/institution` and `/production`; accepted production cycles join the production board.
- [x] Pitch brief: `docs/PITCH-STATISTICS-BOTSWANA.md`.
- [ ] Still open (new work, not fixes): lock schema to real partner files; persist sandbox publishes server-side; recalculate readiness/land/PHL/matching from approved batches; live test of signed-in staging (needs your credentials).
