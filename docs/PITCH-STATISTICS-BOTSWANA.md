# LocalGrow × Statistics Botswana — pitch brief

_Draft for the team. Facts about the project's history come from the team's own chat and documents (summarised in the master report) and are marked as claims where they are not independently verified._

## 1. One-line pitch

LocalGrow is a **data switchboard for Botswana horticulture**: it takes the files partners already produce, cleans and validates them with a visible audit trail, and routes the approved result to the farmers, buyers and institutions who can act on it.

## 2. How the idea evolved (and why the switchboard is the honest centre of it)

| Period  | What we thought we were building                                                                                                  | What we learned                                                                                                                                         |
| ------- | --------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Mar–Jun | AgriMart: planting and market-risk advice from open data (satellite, prices, WhatsApp/USSD)                                       | Several data sources needed access agreements we did not have                                                                                           |
| Jul     | Production-intelligence layer                                                                                                     | Farmers will not simply switch crops on advice; the real problem is that supply and demand find each other too late                                     |
| Sep–Oct | Buyer-specific market-readiness and coordination layer                                                                            | Readiness must be measured against a written buyer requirement, not a universal standard; physical fulfilment and willingness to pay are still unproven |
| Dec     | A platform that assesses local produce against buyer requirements, supports quality assurance, and informs value-chain investment | Institutional data partnership is the fastest route to something credible                                                                               |

The through-line: **every version failed or stalled at the same place, getting trustworthy data in a usable shape.** The switchboard is that missing layer, so it is what we now build first.

## 3. The switchboard analogy

A telephone switchboard does not make the calls. It connects the right line to the right line, and keeps a record. LocalGrow does not produce statistics, certify produce or take payment. It:

1. **Receives** whatever the partner sends (CSV or Excel, messy as it comes).
2. **Repairs the layout** (title rows, footnotes, merged cells, year-per-column tables).
3. **Cleans values** (district names, units, number and date formats) and logs every change.
4. **Validates** against a published schema and holds anything doubtful.
5. **Waits for a human** to approve a batch.
6. **Routes** approved records to the views that use them, with source and date attached.

## 4. Current prototype scope (not partner-connected)

- `/demo` is a public, read-only explanation of the receive → map → check → preview workflow. It does not load sample rows, accept uploads, or connect to a partner.
- `/switchboard` contains the CSV mapping, cleaning, validation, staging, and review workflow for two proposed data contracts. User-profile and role setup is implemented in application code, but the new migration has not been applied to the production-linked Supabase project.
- Farmer, buyer, institutional, production, readiness, land, PHL, and matching workspaces show empty states until verified records are connected.
- Automated tests cover the data contracts and pipeline transformations. They do not establish an end-to-end account, database, or partner-data flow.

## 5. What we need from Statistics Botswana

- **Two or three real sample files** (anonymised or already public) in the form they are actually released, so we can lock the schema to reality, not our guess.
- The **indicator list, units and geography codes** they want used, and release calendar.
- Their position on **licensing and attribution** for derived views.
- A named contact to confirm that our cleaning rules do not alter meaning (e.g. provisional vs revised flags, definitions that differ across periods).

## 6. Governance we can state today

- Aggregate statistics only; no personal data is requested from the partner.
- Raw files are never modified; every change is row-level logged and downloadable.
- Nothing is published until a human approves the batch; role-based access (operator / admin / partner viewer) with row-level security in the database.
- Every output carries source, as-of date, schema version and batch id.
- LocalGrow is not a marketplace, certifier or payment handler.

## 7. Honest limits (say these out loud)

- The Statistics schema is **our proposal**, not a confirmed partner contract.
- Readiness, land, post-harvest-loss and matching calculations have no user-facing records or verified source data connected.
- No signed data-sharing agreement or paid pilot is evidenced yet; fulfilment economics and willingness to pay are untested (our own 30/60/90 plan says so).
- Email/password and Google authentication are implemented in application code. Public email/password sign-up assigns the farmer role; other roles require an administrator. The profile/role migration and provider configuration remain unapplied on the production-linked Supabase project. See `docs/ACCESS.md`; do not test against production without explicit approval.
- Figures quoted in earlier decks (land utilisation, farm counts, import bill) are **unverified** and should be checked against Statistics Botswana's own releases before they appear in anything external.

## 8. Suggested ask

A 30-day pilot on **one dataset** (e.g. horticulture production and holdings by district), agreed schema, one reviewer on each side, and a written review of what the pipeline changed, so the cleaning rules become a shared, auditable standard.
