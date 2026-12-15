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

Visitors understand how synthetic agricultural source records could be mapped, checked, routed, and consumed, then can request a pilot conversation.

## Proof

- Visitors can change between synthetic source datasets and isolate each pipeline stage.
- The walkthrough shows the local contract mapping, held-row reason, and local output preview.
- The copy and UI retain the no-upload, no-approval, no-live-connection, and no-institutional-endorsement boundaries.
- The partner questionnaire is a separate handout, not an application route or public-navigation item.

## Constraints

- Keep every example explicitly synthetic and align the public navigation to Demo, Switchboard, and Sign in.
- The walkthrough must work without Supabase and must not imply a live Statistics Botswana connector or data sharing.
- The separate questionnaire handout is a discussion guide; do not request credentials or personal data.
- Stock photography is illustrative and must not imply a LocalGrow farmer, Botswana location, partner evidence, or live supply.
- Preserve stage semantics, source switching, 2px keyboard focus, and reduced-motion behavior.

## Chosen direction

Use the shared Field Signal public system: pale blue-white canvas (`#f7fafd`), white surfaces, dark ink (`#181c1e`), cobalt actions, restrained green (`#006e2d`, `#d7f4df`), clear status colors, Georgia display headings, local system sans body, mono for concise metadata, and rounded surfaces/controls.

`/demo` intentionally keeps a deep-blue hero and pipeline/photo panel as a high-contrast switchboard moment. The selected pipeline stage uses bright green for immediate contrast and is also exposed with check, text, and `aria-pressed`/`aria-current` state. Below the hero, operational evidence stays text/data-forward rather than becoming a feature-card landing.

Pilot contact uses the same public typography, cobalt actions, pale surfaces, and selective stock panel. The separate handout is not a public application page. Dark mode follows the coordinated navy/pale-blue/green variant.

## Memorable moment

A visibly held row remains visible with its reason while valid rows continue to a clearly labeled local output preview. The hero pipeline makes the source-to-output route immediately legible without presenting it as a live feed.
