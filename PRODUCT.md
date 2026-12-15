# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

The primary operational user is the LocalGrow team member who prepares and reviews agricultural data. Gift is the group's developer. The shareable preview should help LocalGrow teammates and Statistics Botswana reviewers understand how source datasets could be mapped, checked, routed, and consumed. Farmers, buyers, extension officers, and institutions are represented in the existing LocalGrow application.

## Product Purpose

LocalGrow coordinates Botswana horticulture supply and buyer demand by making readiness requirements visible and connecting farmers with relevant support and markets. The data switchboard is intended to receive multiple agricultural data inputs, normalize and validate them, retain provenance, and publish authorized outputs that can feed consistent product calculations.

Success for the next demo means a teammate or Statistics Botswana reviewer can understand the proposed workflow without confusing examples for evidence. The public demo is descriptive and contains no sample records. Public farmer sign-up creates a farmer account; role-protected workspaces are routed using the assigned account role.

## Positioning

LocalGrow coordinates farmers, buyers, and institutions; it does not take ownership of produce, certify compliance, or process payments. The switchboard is a governed mapping and routing layer for agricultural information, not a claim that a Statistics Botswana integration already exists.

## Operating Context

The current application is a web platform with role-specific, protected workspaces and a limited CSV-first switchboard workflow. Email/password and Google authentication, farmer-only public sign-up, role lookup, workspace routing, and administrator role assignment are implemented in application code. The additive profile/role migration has not been applied: the linked Supabase project is marked production, and existing Auth users must remain untouched. Existing readiness, land, post-harvest-loss, and matching views have no user-facing records and are not recalculated from imported data.

The user selected Vercel for hosting. The project is recorded as deployed at `https://localgrow-alt.vercel.app`; this continuation has not deployed its auth and data-removal changes. The linked Supabase project is marked production. Do not apply the new migration, change provider settings, or deploy these changes without the required user authorization. Keep imports and approvals behind authenticated server-side role checks.

## Capabilities and Constraints

- The initial switchboard implementation supports two bounded CSV shapes: aggregate Statistics Botswana observations and LocalGrow production cycles. The Statistics Botswana schema is an example, not a confirmed partner contract.
- CSV/manual import is the initial connector; a live Statistics Botswana API is not assumed.
- The official partner schema, sharing terms, identifiers, geography/time grain, update cadence, and accepted output definitions are not yet known.
- Partner outputs must not expose farmer-level personal data without an approved basis.
- Do not bundle synthetic records or fabricated baseline figures in user-facing routes. The public demo explains the workflow without loading data.
- Data contracts and calculation logic may remain available for future real-data integration; derived impact metrics require verified source records and dated baselines.
- The linked Supabase project is marked production; create a separate staging project before import-flow testing or handling sensitive data.
- Vercel runtime/build configuration, deployment credentials, Auth redirects for the deployed domain, monitoring, backups, retention, and operational procedures remain to be configured.
- The intended handoff includes a structured discovery questionnaire for Statistics Botswana about its data lifecycle and integration requirements.

## Brand Commitments

Use the supplied official LocalGrow wordmark, with the exact tagline “Guaranteed Markets. Consistent Supply.” in spacious placements and the wordmark-only asset where compact. Do not substitute the former FIELD SIGNAL / DATA RELAY label or recreate the logo mark with interface icons. Preserve the Botswana horticulture framing and advisory voice; keep the distinction between coordination, certification, and transactions explicit. Stock photography is illustrative only and must never be presented as a LocalGrow farmer, Botswana location, partner evidence, or live supply.

## Evidence on Hand

- Working project: `C:\Users\Taylith\workspaces\localgrow-alt`
- Product activity context and earlier source history are documented in `history.md`.
- The prior Vercel deployment is recorded at `https://localgrow-alt.vercel.app`; current local auth and data-removal changes are not deployed.
- No confirmed Statistics Botswana dataset, API documentation, data-sharing agreement, endorsement, or partner performance figures are available.
- No confirmed Statistics Botswana dataset, API documentation, data-sharing agreement, endorsement, or partner performance figures are available.

## Product Principles

1. Make each input, transformation, approval, and output traceable.
2. Keep unapproved or identifiable data out of partner-facing views.
3. Treat validation failures as actionable review items, never silent drops.
4. Separate measured, source-reported, estimated, and illustrative information.
5. Design for interoperable exchange without claiming integrations that are not connected.
