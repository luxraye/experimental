# LocalGrow delivery roadmap

**Last updated:** 2026-12-13

This is the current delivery status for a shareable synthetic preview and a future partner pilot. Status is based on the code and project records, plus the user's latest updates. The user reports that an admin account has been created and elevated; sign-in and role behavior have not been independently verified. Vercel is the selected hosting target; deployment has not been configured.

## Current task status

| Workstream                                 | Status                          | Evidence and remaining work                                                                                                                                                                                              |
| ------------------------------------------ | ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Define switchboard data contracts          | **Complete**                    | Versioned contracts, field mappings, normalization, validation, row keys, and aggregate summaries exist for two CSV dataset shapes.                                                                                      |
| Create persistent governed storage         | **Partially complete**          | The Supabase schema, role checks, RLS policies, and RPCs are implemented, and the migration is applied to the linked production project. A separate staging project and end-to-end policy verification are still needed. |
| Implement ingestion and cleaning           | **Partially complete**          | A bounded manual CSV workflow parses, maps, normalizes, validates, stages, deduplicates, and reviews rows, with approve/reject operations. It is not a general connector framework or live feed.                         |
| Centralize derived calculations            | **Not complete**                | Existing farmer readiness, land, post-harvest-loss, and matching calculations are not recalculated from approved switchboard imports. A reviewed identity crosswalk and agreed source fields are prerequisites.          |
| Expose trusted Statistics Botswana outputs | **Not complete**                | There is no confirmed partner schema, approved sample, sharing agreement, live connector, or partner-approved output. Current public examples are synthetic.                                                             |
| Build the switchboard console              | **Initial version implemented** | `/switchboard` supports the limited import/review workflow and authorized aggregate views. Role-based end-to-end validation and operational hardening remain.                                                            |
| Harden pilot operations                    | **Not complete**                | Route-level access review, environment separation, monitoring, backup/restore, retention, incident response, and rollback procedures are outstanding.                                                                    |
| Validate end-to-end pilot flows            | **Not verified**                | Focused data-contract tests exist. The admin sign-in, role boundaries, import lifecycle, and partner-viewer behavior have not been confirmed end to end.                                                                 |
| Publish the shareable preview              | **Not deployed**                | `/demo` and `/partner-discovery` are implemented with synthetic data, but there is no public URL. Vercel has been selected; its deployment/runtime configuration is pending.                                             |
| Agree the partner integration contract     | **Not complete**                | The questionnaire is a discovery aid only. Statistics Botswana has not confirmed a dataset, schema, identifiers, permissions, or permitted outputs.                                                                      |

## Next steps

1. Configure and verify a Vercel-compatible build/runtime for the current TanStack Start/Nitro app. The existing Vite setup defaults to Cloudflare, and `npm run deploy` uses Wrangler; neither currently deploys to Vercel.
2. Keep the public preview limited to synthetic routes until access to operational routes and their data has been reviewed. Do not treat navigation or a client-side role as authorization.
3. Create a separate Supabase staging project before testing import workflows or handling anything beyond synthetic data. The currently linked project is marked production.
4. Configure Vercel environment values using the names the app reads: `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY` at build time, and `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` at server runtime. Do not use a service-role key for switchboard operations or put secrets in client variables.
5. Configure Supabase Auth for the exact deployed HTTPS origin and callback. Verify the reported admin account can sign in and receives the expected role, then test least-privilege access and the complete CSV review/approval flow with synthetic data in staging.
6. Deploy and smoke-test the public synthetic preview on Vercel; record its URL and confirm public pages do not imply a live Statistics Botswana connection.
7. Agree a versioned partner data contract, sample, sharing basis, identifiers, quality rules, retention, and permitted outputs before importing partner data.
8. Only after partner requirements are agreed, design a reviewed identity crosswalk and define how approved aggregates may affect individual farmer calculations.
9. Before a live pilot, establish monitoring, backup/restore, retention/deletion, incident response, and rollback procedures; review AI-onboarding privacy and consent before using real farmer documents.

## Scope boundary

The current shareable preview can demonstrate the public synthetic walkthrough and questionnaire. It is not yet a production-backed farmer, buyer, or Statistics Botswana platform. The questionnaire keeps responses in the browser until export; the public walkthrough does not connect to partner data.

## Update 2026-12-15

- Cleaning stage added in front of validation (layout repair, value standardisation, row-level change log, held-for-review). Complete for the two existing dataset shapes.
- Platform feed: published statistics render beside LocalGrow farmers on the institution and production views; accepted production cycles appear on the production board. **Partial**: readiness, land, post-harvest-loss and matching are still not recalculated from imports.
- Next: lock the Statistics schema against real partner files; persist sandbox publishes server-side; recalculate demand/supply views from approved batches.
