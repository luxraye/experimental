# LocalGrow delivery roadmap

**Last updated:** 2026-12-15

This roadmap distinguishes the previously deployed preview from the current local source state. The latest source implements account roles and removes user-facing synthetic records, but these changes have not been deployed. The linked Supabase project is marked production; the new profile/role migration and provider configuration are not applied.

## Current task status

| Workstream                                 | Status                          | Evidence and remaining work                                                                                                                                                                                              |
| ------------------------------------------ | ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Define switchboard data contracts          | **Complete**                    | Versioned contracts, field mappings, normalization, validation, row keys, and aggregate summaries exist for two CSV dataset shapes.                                                                                      |
| Create persistent governed storage         | **Partially complete**          | The switchboard schema is recorded as applied to the production-linked project. The additive user-profile/role migration is not applied; staging and end-to-end policy verification remain.                            |
| Implement ingestion and cleaning           | **Partially complete**          | Code supports the bounded CSV mapping, cleaning, validation, staging, and review flow. No partner feed or preloaded dataset is connected; end-to-end database behavior is unverified for the new role model.             |
| Centralize derived calculations            | **Not complete**                | Schemas and calculation contracts remain, but farmer readiness, land, post-harvest-loss, and matching metrics are not sourced from connected records. Land activation requires dated baseline records.                  |
| Expose trusted Statistics Botswana outputs | **Not complete**                | There is no confirmed partner schema, sample, sharing agreement, live connector, or partner-approved output. The public demo no longer loads synthetic examples.                                                      |
| Build the switchboard console              | **Initial version implemented** | `/switchboard` contains the CSV import/review workflow. The new profile/role migration is unapplied, so do not claim new role-aware database flows are end-to-end verified.                                           |
| Implement account access and roles         | **Code implemented; not verified** | Email/password and Google auth, farmer-only public sign-up, role routing, guarded workspaces, and admin role management are implemented. The migration and provider settings remain unapplied/unverified.             |
| Harden pilot operations                    | **Not complete**                | Route-level access review, environment separation, monitoring, backup/restore, retention, incident response, and rollback procedures are outstanding.                                                                    |
| Validate end-to-end pilot flows            | **Not verified**                | Focused data-contract tests exist. The admin sign-in, role boundaries, import lifecycle, and partner-viewer behavior have not been confirmed end to end.                                                                 |
| Publish the shareable preview              | **Prior version deployed**      | `https://localgrow-alt.vercel.app` is the recorded Vercel deployment. It predates the current auth and synthetic-data-removal changes; do not assume it matches this source state.                                      |
| Move research out of product surfaces      | **Implemented; mobile review pending** | Field notes are removed from app navigation and retained as internal pitch notes; the partner questionnaire is a Markdown handout, not an app route. Public nav and pilot contact are updated. Desktop behavior is checked; mobile layout still needs a dedicated viewport review. |
| Agree the partner integration contract     | **Not complete**                | The questionnaire is a discovery handout only. Statistics Botswana has not confirmed a dataset, schema, identifiers, permissions, or permitted outputs.                                                                  |

## Next steps

1. Create a separate Supabase staging project before applying the profile/role migration or testing auth and imports. The linked project is marked production.
2. Verify migration compatibility against the existing switchboard schema, then test email/password and Google sign-up/sign-in, preserving all existing Auth users. Configure providers and redirects only in staging.
3. Verify farmer-only public sign-up, role assignment, workspace guards, admin role changes, self-demotion protection, switchboard permissions, and row-level policies in staging.
4. Inspect the prior deployment against the source changes only after the user authorizes a deploy; do not assume the deployed Vercel site no longer serves older synthetic data.
5. Agree a versioned partner data contract, non-sensitive source sample, sharing basis, identifiers, quality rules, retention, and permitted outputs before importing partner data.
6. Only after partner requirements are agreed, design a reviewed identity crosswalk and define how approved aggregates may affect individual farmer calculations.
7. Before a live pilot, establish monitoring, backup/restore, retention/deletion, incident response, and rollback procedures; review AI-onboarding privacy and consent before using real farmer documents.

## Scope boundary

The current source provides a public workflow explanation without sample records. The recorded Vercel deployment predates the current source changes and may still show older synthetic content. The partner questionnaire is a separate handout and does not collect or transmit responses. There is no live Statistics Botswana connection or production-backed farmer/buyer dataset.

## Update 2026-12-15

- Cleaning stage added in front of validation (layout repair, value standardisation, row-level change log, held-for-review). Complete for the two existing dataset shapes.
- Platform feed: published statistics render beside LocalGrow farmers on the institution and production views; accepted production cycles appear on the production board. **Partial**: readiness, land, post-harvest-loss and matching are still not recalculated from imports.
- Vercel production deployment: verified at `https://localgrow-alt.vercel.app`; current project is `luxrayes-projects/localgrow-alt`.
- Public product surfaces: removed Field notes from workspace navigation and moved its narrative to `docs/pitch/field-notes.md`; moved the 15-question Statistics Botswana discussion guide to `docs/partner/statistics-botswana-questionnaire.md`; removed the interactive questionnaire route and public links; added pilot contact links.
- The previous institution-view baseline figures were removed with the later decision to remove synthetic user-facing claims; they are not current metrics.
- Next: verify product-surface behavior at desktop/mobile sizes; lock the Statistics schema against real partner files; persist sandbox publishes server-side; recalculate demand/supply views from approved batches.

## Account and data-surface update

- Added email/password and Google sign-in, farmer-only public email/password sign-up, server-side role lookup, workspace authorization, and administrator role assignment. Existing Supabase Auth users are preserved; the profile/role migration is additive.
- The new migration and provider configuration have not been applied to the linked production project. No migration, production setting, or deployment was changed.
- Removed seeded user-facing records and demo fixtures. Pipeline test CSVs are private to the test suite; public CSV files are blank templates. Domain schemas and calculations remain available for future connected data.
- Land activation, averages for empty portfolios, and history-dependent metrics now remain unavailable until real records and complete dated baselines are supplied.
- Latest source checks: `npm run typecheck`, targeted ESLint, `npm test` (24 tests), and `npm run build` passed. These checks do not verify Supabase integration or signed-in browser flows.
