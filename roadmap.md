# LocalGrow delivery roadmap

**Last updated:** 2026-12-15

This is the current delivery status for the deployed synthetic preview and a future partner pilot. Status is based on the code and project records, plus the user's latest updates. The user reports that an admin account has been created and elevated; sign-in and role behavior have not been independently verified. The `localgrow-alt` project is deployed on Vercel at <https://localgrow-alt.vercel.app>.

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
| Publish the shareable preview              | **Deployed**                    | `/demo` is public and synthetic at <https://localgrow-alt.vercel.app/demo>. Vercel build and production deployment have been verified.                                                                                   |
| Move research out of product surfaces      | **Implemented; mobile review pending** | Field notes are removed from app navigation and retained as internal pitch notes; the partner questionnaire is a Markdown handout, not an app route. Public nav and pilot contact are updated. Desktop behavior is checked; mobile layout still needs a dedicated viewport review. |
| Agree the partner integration contract     | **Not complete**                | The questionnaire is a discovery handout only. Statistics Botswana has not confirmed a dataset, schema, identifiers, permissions, or permitted outputs.                                                                  |

## Next steps

1. Complete a dedicated mobile viewport review of the public home and demo navigation/contact layouts. Desktop behavior, contact links, questionnaire-route removal, handout content, and field-note placement have already been checked.
2. Keep the public preview limited to synthetic routes until access to operational routes and their data has been reviewed. Do not treat navigation or a client-side role as authorization.
3. Create a separate Supabase staging project before testing import workflows or handling anything beyond synthetic data. The currently linked project is marked production.
4. Verify operator/admin permissions, partner-viewer aggregate-only access, CSV staging, invalid-row review, duplicate imports, approval/rejection, and output provenance in staging.
5. Agree a versioned partner data contract, sample, sharing basis, identifiers, quality rules, retention, and permitted outputs before importing partner data. The Markdown discovery guide is at `docs/partner/statistics-botswana-questionnaire.md`.
6. Only after partner requirements are agreed, design a reviewed identity crosswalk and define how approved aggregates may affect individual farmer calculations.
7. Before a live pilot, establish monitoring, backup/restore, retention/deletion, incident response, and rollback procedures; review AI-onboarding privacy and consent before using real farmer documents.

## Scope boundary

The deployed shareable preview demonstrates the public synthetic walkthrough. The partner questionnaire is a separate handout and does not collect or transmit responses. The site is not a production-backed farmer, buyer, or Statistics Botswana platform; the public walkthrough does not connect to partner data.

## Update 2026-12-15

- Cleaning stage added in front of validation (layout repair, value standardisation, row-level change log, held-for-review). Complete for the two existing dataset shapes.
- Platform feed: published statistics render beside LocalGrow farmers on the institution and production views; accepted production cycles appear on the production board. **Partial**: readiness, land, post-harvest-loss and matching are still not recalculated from imports.
- Vercel production deployment: verified at `https://localgrow-alt.vercel.app`; current project is `luxrayes-projects/localgrow-alt`.
- Public product surfaces: removed Field notes from workspace navigation and moved its narrative to `docs/pitch/field-notes.md`; moved the 15-question Statistics Botswana discussion guide to `docs/partner/statistics-botswana-questionnaire.md`; removed the interactive questionnaire route and public links; added pilot contact links.
- National baseline figures remain in the institution view with the shared BETP / NDP 12 reference and “not measured LocalGrow outcomes” caveat alongside each figure. No per-figure citations are available.
- Next: verify product-surface behavior at desktop/mobile sizes; lock the Statistics schema against real partner files; persist sandbox publishes server-side; recalculate demand/supply views from approved batches.
