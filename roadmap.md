# LocalGrow delivery roadmap

**Last updated:** 2026-12-15

This roadmap distinguishes implemented features from partner/data operations that still need source material and verification. The production Supabase project has the authorized account/profile and aggregate production-board migrations applied. The production Vercel code deployment is tracked separately below; no real CSV data has been imported.

## Current task status

| Workstream                                 | Status                                 | Evidence and remaining work                                                                                                                                                                                                                                                        |
| ------------------------------------------ | -------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Define switchboard data contracts          | **Complete**                           | Versioned contracts, field mappings, normalization, validation, row keys, and aggregate summaries exist for two CSV dataset shapes.                                                                                                                                                |
| Create persistent governed storage         | **Partially complete**                 | Switchboard, user-profile/role, and aggregate production-board migrations are applied to the authorized production project. Separate staging and full end-to-end policy verification remain.                                                                                       |
| Implement ingestion and cleaning           | **Partially complete**                 | Code supports the bounded CSV mapping, cleaning, validation, staging, review, and approval flow. No partner feed or real CSV is connected; production outputs remain empty until an operator approves source records.                                                              |
| Centralize derived calculations            | **Not complete**                       | Schemas and calculation contracts remain, but farmer readiness, land, post-harvest-loss, and matching metrics are not sourced from connected records. Land activation requires dated baseline records.                                                                             |
| Expose trusted Statistics Botswana outputs | **Initial aggregate path implemented** | Approved aggregate observations and production summaries can flow to institution and production views. No real partner schema, sample, sharing agreement, live connector, or partner-approved output exists.                                                                       |
| Build the switchboard console              | **Initial version implemented**        | `/switchboard` supports CSV import/review/approval; approved aggregate outputs feed the institution and production board. Production schema is applied; real data and full end-to-end role coverage remain unverified.                                                             |
| Implement account access and roles         | **Implemented; production-backed**     | Email/password and Google, farmer-only public sign-up, role routing, admin role assignment, and non-farmer invitations are implemented. Production profiles/migrations and Auth settings are applied; no test invitation has been sent.                                            |
| Harden pilot operations                    | **Not complete**                       | Route-level access review, environment separation, monitoring, backup/restore, retention, incident response, and rollback procedures are outstanding.                                                                                                                              |
| Validate end-to-end pilot flows            | **Not verified**                       | Focused data-contract tests exist. The admin sign-in, role boundaries, import lifecycle, and partner-viewer behavior have not been confirmed end to end.                                                                                                                           |
| Publish the shareable preview              | **Current deployment status below**    | `https://localgrow-alt.vercel.app` is the production alias. Record the deployment ID and smoke-test results after deploying the current code.                                                                                                                                      |
| Move research out of product surfaces      | **Implemented; mobile review pending** | Field notes are removed from app navigation and retained as internal pitch notes; the partner questionnaire is a Markdown handout, not an app route. Public nav and pilot contact are updated. Desktop behavior is checked; mobile layout still needs a dedicated viewport review. |
| Agree the partner integration contract     | **Not complete**                       | The questionnaire is a discovery handout only. Statistics Botswana has not confirmed a dataset, schema, identifiers, permissions, or permitted outputs.                                                                                                                            |

## Next steps

1. Use a separate Supabase staging project for exploratory auth/import tests; production was used only for the user-authorized additive activation.
2. Verify authenticated admin role assignment and a real non-farmer invitation when an authorized recipient is available; no test invitation has been sent.
3. Before any real import, confirm source permission, schema, permitted output grain, and retention; then stage and review a supplied CSV and verify provenance through both aggregate views.
4. Do not connect aggregates to individual farmer calculations without a reviewed identity crosswalk and approved source fields.
5. Before a live partner pilot, establish monitoring, backup/restore, retention/deletion, incident response, and rollback procedures; review AI-onboarding privacy and consent before using real farmer documents.

## Scope boundary

The public workflow explanation contains no sample records. The partner questionnaire is a separate handout and does not collect or transmit responses. There is no live Statistics Botswana connection or production-backed farmer/buyer dataset. Approved aggregate CSV outputs are supported, but no real source file has been imported.

## Update 2026-12-15

- Cleaning stage added in front of validation (layout repair, value standardisation, row-level change log, held-for-review). Complete for the two existing dataset shapes.
- Platform feed: published statistics render beside LocalGrow farmers on the institution and production views; accepted production cycles appear on the production board. **Partial**: readiness, land, post-harvest-loss and matching are still not recalculated from imports.
- Vercel production deployment: verified at `https://localgrow-alt.vercel.app`; current project is `luxrayes-projects/localgrow-alt`.
- Public product surfaces: removed Field notes from workspace navigation and moved its narrative to `docs/pitch/field-notes.md`; moved the 15-question Statistics Botswana discussion guide to `docs/partner/statistics-botswana-questionnaire.md`; removed the interactive questionnaire route and public links; added pilot contact links.
- The previous institution-view baseline figures were removed with the later decision to remove synthetic user-facing claims; they are not current metrics.
- Next: verify product-surface behavior at desktop/mobile sizes; lock the Statistics schema against real partner files; persist sandbox publishes server-side; recalculate demand/supply views from approved batches.

## Account and data-surface update

- Added email/password and Google sign-in, farmer-only public email/password sign-up, server-side role lookup, workspace authorization, and administrator role assignment. Existing Supabase Auth users are preserved; the profile/role migration is additive.
- The user authorized additive production activation. The profile/role and aggregate production-board migrations are applied; the existing Auth account was preserved and backfilled as the administrator. Production email/password and Google are enabled, public signup is enabled, and email confirmation is required.
- Admins can invite non-farmer roles through the deployed `admin-provision-user` Edge Function. It verifies the bearer token and admin role in the handler; an allowed-origin preflight returned 204 and an unauthenticated request returned 401. No test invitation was sent.
- Removed seeded user-facing records and demo fixtures. Pipeline test CSVs are private to the test suite; public CSV files are blank templates. Domain schemas and calculations remain available for future connected data.
- Approved aggregate observations and production-cycle summaries can feed the institution and production views. No real CSV has been imported; farmer-level and other unconnected views remain empty.
- Land activation, averages for empty portfolios, and history-dependent metrics now remain unavailable until real records and complete dated baselines are supplied.
- Latest source checks: `npm run typecheck`, targeted ESLint, `npm test` (24 tests), and `npm run build` passed. The endpoint guard was smoke-tested; authenticated browser flows and a real invitation remain untested.
