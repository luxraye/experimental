# Vercel deployment

## Current status

- The prior `localgrow-alt` version is recorded as deployed at <https://localgrow-alt.vercel.app>. The account and data-removal changes in the current source have not been deployed.
- The current source implements email/password and Google sign-in, plus farmer-only public email/password sign-up. The additive role migration and provider configuration are not applied to Supabase.
- AI-assisted farmer intake is not connected in the current UI. Do not send real farmer documents or configure a live intake flow until privacy, consent, retention, and authorization are reviewed.
- `/switchboard` requires an authenticated role. The current source has no browser-only publishing sandbox.
- The `localgrow-alt` experimental checkout pins Nitro to its `vercel` preset. Its `deploy` script uses the linked Vercel project; `deploy:cloudflare` and `preview` remain Cloudflare-specific and do not validate Vercel.
- The archive contains `.env.example`, not the actual `.env` values. Configure the required Supabase variables separately in the Vercel project; never commit production credentials or copy them from another project without explicit authorization.
- The public `/demo` workflow explanation does not load sample records and does not require Supabase. The Statistics Botswana discovery questionnaire is a separate Markdown handout at `docs/partner/statistics-botswana-questionnaire.md`, not an application route or submission form.

## Before using the deployment with real data

1. Keep user-facing records empty until verified sources are connected. Do not treat blank templates or test-only fixtures as partner evidence.
2. Create a separate Supabase staging project before applying the profile/role migration or testing imports. The linked project is marked production; do not use it for exploratory account or data tests.
3. Verify the migration, existing-user backfill, email/password and Google flows, farmer-only signup, role restrictions, operator/admin permissions, partner-viewer aggregate-only access, CSV lifecycle, and output provenance in staging.

## Environment variables

Configure these values in the appropriate Vercel environments without committing them:

| Variable                        | Where it is read | Purpose                                                                 |
| ------------------------------- | ---------------- | ----------------------------------------------------------------------- |
| `VITE_SUPABASE_URL`             | Build/client     | Supabase project URL; included in the browser build.                    |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Build/client     | Supabase publishable key; intended for browser use with RLS.            |
| `SUPABASE_URL`                  | Server runtime   | Supabase URL used by switchboard server functions.                      |
| `SUPABASE_PUBLISHABLE_KEY`      | Server runtime   | Publishable key used with the signed-in user's access token.            |

The `NEXT_PUBLIC_SUPABASE_*` names previously supplied are not read by this app. Do not add a Supabase service-role key: switchboard functions forward the signed-in user's token and rely on database row-level policies. Keep production and preview values assigned to their intended environments.

## Supabase Auth and administrator checks

1. Email/password sign-in does not require a redirect URL. Google OAuth must be enabled in the target Supabase project with the exact app origin and `/login` callback allowlisted. Disable email confirmation only if that remains the chosen account policy; this project setting is not controlled by app code.
2. Apply `supabase/migrations/20261215120000_user_profiles_and_roles.sql` only to a non-production staging project after checking its existing switchboard schema. The migration preserves Auth users but adds app profiles and role mappings.
3. Bootstrap the first admin only after the staging migration. Verify role routing and switchboard permissions without sharing credentials or personal account details.

## Deployment and smoke-test checklist

- Deploy only after the user authorizes publication and target environment is confirmed. `npm run build` alone does not publish.
- Verify Supabase email/password and Google authentication and role behavior on a staging deployment first.
- Verify `/demo` works without Supabase and does not load sample records. The partner discovery handout is in `docs/partner/` and is not served as an application route.
- Verify `/switchboard` requires sign-in and each server action enforces the intended role.
- Test unauthorized access to operational views and endpoints before sharing the application broadly.
- Keep imported data out of user-facing output until the partner contract, sharing permissions, permitted outputs, and retention rules are agreed.
- Before a live pilot, establish environment separation, monitoring, backup/restore, retention/deletion, incident response, and a safe rollback.

## Local checks

```sh
npm ci
npm run check   # typecheck, lint, tests
npm run build
```

`npm run preview` runs the generated Cloudflare Worker locally through Wrangler. It can help check the separate Cloudflare target but does not validate deployment compatibility with Vercel.
