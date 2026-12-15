---
version: 1
slug: "src-routes-demo-tsx"
primary_target: "src/routes/demo.tsx"
related_targets: ["src/routes/index.tsx"]
---

## Scope and mode

- Scope: public read-only switchboard walkthrough at `/demo`, with pilot contact details on the public landing page.
- Mode: Persuade for the public explanation, with an Operate-style evidence panel inside the walkthrough.

## User task

Visitors understand the proposed receive → map → check → preview workflow without confusing a mock batch with evidence, then can request a pilot conversation.

## Proof

- Visitors can select a pipeline stage and read what it would do; no source rows or output records are loaded.
- The walkthrough makes clear that upload, approval, and partner connection are not part of this public demo.
- The copy and UI retain the no-upload, no-approval, no-live-connection, and no-institutional-endorsement boundaries.
- The partner questionnaire is a separate handout, not an application route or public-navigation item.

## Constraints

- Do not add sample records or synthetic metrics; align the public navigation to Demo, Switchboard, and Sign in.
- The walkthrough must work without Supabase and must not imply a live Statistics Botswana connector or data sharing.
- The separate questionnaire handout is a discussion guide; do not request credentials or personal data.
- Stock photography is illustrative and must not imply a LocalGrow farmer, Botswana location, partner evidence, or live supply.
- Preserve stage semantics, 2px keyboard focus, and reduced-motion behavior; do not restore source switching or row previews.

## Chosen direction

Use the shared Field Signal public system: pale blue-white canvas (`#f7fafd`), white surfaces, dark ink (`#181c1e`), cobalt actions, restrained green (`#006e2d`, `#d7f4df`), clear status colors, Georgia display headings, local system sans body, mono for concise metadata, and rounded surfaces/controls.

`/demo` intentionally keeps a deep-blue hero and pipeline/photo panel as a high-contrast switchboard moment. The selected pipeline stage uses bright green for immediate contrast and is also exposed with check, text, and `aria-pressed`/`aria-current` state. Below the hero, operational evidence stays text/data-forward rather than becoming a feature-card landing.

Pilot contact uses the same public typography, cobalt actions, pale surfaces, and selective stock panel. The separate handout is not a public application page. Dark mode follows the coordinated navy/pale-blue/green variant.

## Memorable moment

The hero pipeline makes the proposed source-to-output route legible while the absence of sample records keeps the distinction between workflow design and verified data unmistakable.
