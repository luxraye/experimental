# Vercel deployment

## Current status

- The `localgrow-alt` project is deployed to production at <https://localgrow-alt.vercel.app>. The current code is built with Nitro's Vercel preset.
- Sign-in uses email and password for accounts already provisioned in Supabase Auth; it does not create accounts. Password sign-in does not require an Auth redirect URL. Redirect allowlists are only needed if email confirmation, password recovery, or another email-based flow is enabled.
- Optional: set `ANTHROPIC_API_KEY` in Vercel to enable AI farmer onboarding (photo, PDF or CSV). Without it, that feature reports it isn't configured.
- Without signing in, `/switchboard` offers a browser-only sandbox for the data pipeline. It uploads nothing.
- The `localgrow-alt` experimental checkout pins Nitro to its `vercel` preset. Its `deploy` script uses the linked Vercel project; `deploy:cloudflare` and `preview` remain Cloudflare-specific and do not validate Vercel.
- The archive contains `.env.example`, not the actual `.env` values. Configure the required Supabase variables separately in the Vercel project; never commit production credentials or copy them from another project without explicit authorization.
- The public `/demo` walkthrough uses synthetic examples and does not require Supabase. The Statistics Botswana discovery questionnaire is a separate Markdown handout at `docs/partner/statistics-botswana-questionnaire.md`, not an application route or submission form.

## Before using the deployment with real data

1. Keep the public preview synthetic. The `/switchboard` server operations use Supabase authentication and RLS, but other operational views are not proven to have complete server-side authorization; do not expose personal or partner data through them.
2. Create a separate Supabase staging project before testing imports. The currently linked Supabase project is marked production; do not use it for exploratory or sensitive pilot data.
3. Verify operator/admin permissions, partner-viewer aggregate-only access, CSV staging, invalid-row review, duplicate imports, approval, rejection, and output provenance in staging.

## Environment variables

Configure these values in the appropriate Vercel environments without committing them:

| Variable                        | Where it is read | Purpose                                                                 |
| ------------------------------- | ---------------- | ----------------------------------------------------------------------- |
| `VITE_SUPABASE_URL`             | Build/client     | Supabase project URL; included in the browser build.                    |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Build/client     | Supabase publishable key; intended for browser use with RLS.            |
| `SUPABASE_URL`                  | Server runtime   | Supabase URL used by switchboard server functions.                      |
| `SUPABASE_PUBLISHABLE_KEY`      | Server runtime   | Publishable key used with the signed-in user's access token.            |
| `ANTHROPIC_API_KEY`             | Server runtime   | Optional. Enables AI farmer onboarding. `AI_MODEL` overrides the model. |

The `NEXT_PUBLIC_SUPABASE_*` names previously supplied are not read by this app. Do not add a Supabase service-role key: switchboard functions forward the signed-in user's token and rely on database row-level policies. Keep production and preview values assigned to their intended environments.

## Supabase Auth and administrator checks

1. Password sign-in does not require the Supabase Site URL or redirect allowlist. If email confirmation, password recovery, or another email-based flow is enabled, set the Site URL and allow only the exact production origin and required callback paths. Add an exact preview URL only if that flow is needed there; avoid broad redirect patterns.
2. The user reports that an admin account was created and elevated. Verify email/password sign-in and the returned switchboard role against the configured project; do not store credentials or personal account details in the repository.
3. Use staging to verify operator/admin permissions, partner-viewer aggregate-only access, CSV staging, invalid-row review, duplicate imports, approval, rejection, and output provenance.

## Deployment and smoke-test checklist

- Build and deploy through the linked Vercel project (`npm run build`, then `npm run deploy`) or its Git integration.
- Verify Supabase email/password authentication and role behavior on the deployed host. Auth redirect URLs are only needed if email confirmation, password recovery, or another email-based flow is enabled.
- Verify `/demo` works without Supabase and remains clearly synthetic. The partner discovery handout is in `docs/partner/` and is not served as an application route.
- Verify `/switchboard` requires sign-in and each server action enforces the intended role.
- Test unauthorized access to operational views and endpoints before sharing the application broadly.
- Keep imported data synthetic until the partner contract, sharing permissions, permitted outputs, and retention rules are agreed.
- Before a live pilot, establish environment separation, monitoring, backup/restore, retention/deletion, incident response, and a safe rollback.

## Local checks

```sh
npm ci
npm run check   # typecheck, lint, tests
npm run build
```

`npm run preview` runs the generated Cloudflare Worker locally through Wrangler. It can help check the separate Cloudflare target but does not validate deployment compatibility with Vercel.
