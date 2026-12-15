# Vercel deployment

## Current status

- The production Supabase project has the additive user-profile and production-board migrations applied. The existing Auth user was preserved and verified as the current administrator.
- Production Auth has email/password and Google enabled, public sign-up enabled, and email confirmation required. The Site URL and app redirect URLs are configured for <https://localgrow-alt.vercel.app>.
- The current source supports email/password and Google sign-in, farmer-only public email/password sign-up, admin role assignment, and email invitations for other roles. The `admin-provision-user` Edge Function is deployed and verifies the caller's bearer token and admin role.
- The production board and institutional aggregate panel read approved CSV-backed data. No real CSV has been imported, so those views should remain empty until an operator stages and approves a source file.
- Current code is deployed to Vercel production as `dpl_HYzBC8EzesyeCLHqrZycgAJq1RGd` (Ready), with alias <https://localgrow-alt.vercel.app>. Landing, demo, login, admin, institution, and production URLs returned HTTP 200; feature bundles were checked for the admin invitation and aggregate board labels. Authenticated browser workflows were not verified.
- AI-assisted farmer intake is not connected in the current UI. Do not send real farmer documents or configure a live intake flow until privacy, consent, retention, and authorization are reviewed.
- `/switchboard` requires an authenticated role. The current source has no browser-only publishing sandbox.
- The `localgrow-alt` experimental checkout pins Nitro to its `vercel` preset. Its `deploy` script uses the linked Vercel project; `deploy:cloudflare` and `preview` remain Cloudflare-specific and do not validate Vercel.
- The archive contains `.env.example`, not the actual `.env` values. Configure the required Supabase variables separately in the Vercel project; never commit production credentials or copy them from another project without explicit authorization.
- The public `/demo` workflow explanation does not load sample records and does not require Supabase. The Statistics Botswana discovery questionnaire is a separate Markdown handout at `docs/partner/statistics-botswana-questionnaire.md`, not an application route or submission form.

## Before using the deployment with real data

1. Keep user-facing records empty until verified sources are connected. Do not treat blank templates or test-only fixtures as partner evidence.
2. Use a separate Supabase staging project for exploratory account/data testing. Production was used only for the user-authorized additive activation; do not use it for test accounts or sample imports.
3. Before any real import, confirm source permission, schema, permitted output grain, and retention. Verify approved outputs and source provenance; do not connect partner aggregates to individual farmer identities without a reviewed crosswalk.

## Environment variables

Configure these values in the appropriate Vercel environments without committing them:

| Variable                        | Where it is read | Purpose                                                      |
| ------------------------------- | ---------------- | ------------------------------------------------------------ |
| `VITE_SUPABASE_URL`             | Build/client     | Supabase project URL; included in the browser build.         |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Build/client     | Supabase publishable key; intended for browser use with RLS. |
| `SUPABASE_URL`                  | Server runtime   | Supabase URL used by switchboard server functions.           |
| `SUPABASE_PUBLISHABLE_KEY`      | Server runtime   | Publishable key used with the signed-in user's access token. |

The `NEXT_PUBLIC_SUPABASE_*` names previously supplied are not read by this app. Switchboard functions forward the signed-in user's token and rely on row-level policies. The invitation Edge Function uses Supabase's built-in server-side service role and independently validates the caller as an admin; no service-role key is stored in Vercel. Keep production and preview values assigned to their intended environments.

## Supabase Auth and administrator checks

1. Email/password sign-in does not require a redirect URL. Google OAuth requires the app origin and `/login` callback to be allowlisted. Production email confirmation is enabled.
2. Both profile/role and production-board migrations are applied to the authorized production project. For a separate environment, review the migrations against its schema and apply them there before testing.
3. Production has one existing Auth account backfilled as admin; it was preserved. Do not create test users in production. Bootstrap other environments only after their migration.

## Deployment and smoke-test checklist

- Deploy only after the user authorizes publication and target environment is confirmed. `npm run build` alone does not publish.
- Smoke-test the public landing/login and protected routes after deployment. Do not claim authenticated role flows were verified without an authenticated admin session.
- Verify the invitation function's allowed-origin preflight and unauthenticated denial; do not send a test invitation.
- Verify `/demo` works without Supabase and does not load sample records. The partner discovery handout is in `docs/partner/` and is not served as an application route.
- Verify `/switchboard` requires sign-in and each server action enforces the intended role.
- Test unauthorized access to operational views and endpoints before sharing the application broadly.
- Keep imported data out of user-facing output until source permissions, permitted outputs, and retention rules are agreed. No real CSV data is currently present.
- Before a live pilot, establish environment separation, monitoring, backup/restore, retention/deletion, incident response, and a safe rollback.

## Local checks

```sh
npm ci
npm run check   # typecheck, lint, tests
npm run build
```

`npm run preview` runs the generated Cloudflare Worker locally through Wrangler. It can help check the separate Cloudflare target but does not validate deployment compatibility with Vercel.
