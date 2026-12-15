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

## 4. What works today (live demo, ~5 minutes)

1. Open `/switchboard`, choose _Statistics Botswana aggregate observations_, **Load sample** (a deliberately messy table: title rows, footnote marks, `..` for missing, thousands separators, a wide year layout, a typo'd value).
2. Show the **cleaning report**: layout fixes, grouped value fixes with before/after and source row, and the warnings that need a person.
3. Point to the **held row**: an implausible value is not published; it waits for review.
4. **Publish** (sandbox) then open `/institution`: the _Statistics Botswana context_ panel now shows district figures beside LocalGrow's own farmers, with source and import date.
5. Repeat with the production sheet: bags are held (not weights), unknown farmer IDs are flagged, near-duplicates are caught, accepted cycles appear on the production board.
6. Signed-in operators use the same screen to stage a batch to the database; an operator approves it; only approved batches feed outputs.

Verified in this build: 27 automated tests including the messy sample files; browser run of the full flow.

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
- Existing readiness, land, post-harvest-loss and matching screens still use **illustrative data**; only the partner-context panels and the production board read imported records.
- No signed data-sharing agreement or paid pilot is evidenced yet; fulfilment economics and willingness to pay are untested (our own 30/60/90 plan says so).
- Sandbox mode stores results in the browser only. Signed-in mode requires a provisioned Supabase account and the appropriate operator role (`docs/ACCESS.md`). Password sign-in does not require redirect URLs; configure them only for email confirmation, password recovery, or another email-based flow.
- Figures quoted in earlier decks (land utilisation, farm counts, import bill) are **unverified** and should be checked against Statistics Botswana's own releases before they appear in anything external.

## 8. Suggested ask

A 30-day pilot on **one dataset** (e.g. horticulture production and holdings by district), agreed schema, one reviewer on each side, and a written review of what the pipeline changed, so the cleaning rules become a shared, auditable standard.
