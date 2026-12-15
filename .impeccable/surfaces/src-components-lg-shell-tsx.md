---
version: 1
slug: "src-components-lg-shell-tsx"
primary_target: "src/components/lg/Shell.tsx"
related_targets:
  ["src/styles.css", "src/components/lg/Brand.tsx", "src/components/lg/PhotoPanel.tsx"]
---

## Scope and mode

- Scope: shared workspace shell across farmer, buyer, institutional, extension, marketplace, admin, and switchboard views.
- Mode: Operate.

## User task

LocalGrow operators and participating roles move between protected workspaces while retaining orientation, role context, and clear access/empty-data status.

## Proof

- Role-specific navigation remains visible: a fixed 16.25rem rail at 1024px and above, and a compact white top bar with horizontally scrollable role links below 1024px.
- A workbar, Georgia page heading, focused page area, and concise footer distinguish the current role and surface from marketing content.
- Status and navigation are textually and semantically explicit; active links, assigned workspace role, access errors, and empty states remain legible.

## Constraints

- Preserve existing routes, role destinations, copy, actions, and factual boundaries.
- Enforce least-privilege route access; partner-viewer/institution accounts must stay on aggregate partner surfaces.
- Do not imply real integrations, approvals, certification, payments, or verified farmer readiness.
- Do not add seeded user-facing records or fabricated baseline metrics.
- Keep operational views text/data-forward; do not add hero sections or decorative dashboard cards.
- Treat photos as contextual illustrative stock only, with visible captions.
- Preserve visible 2px keyboard focus, semantic link states, and reduced-motion behavior.

## Chosen direction

Field Signal is the app-wide shell direction: pale blue-white canvas (`#f7fafd`), white cards and rail, dark ink (`#181c1e`), cobalt actions (`#00288e`), restrained green status (`#006e2d` / `#d7f4df`), clear amber/red/grey states, Georgia display headings, local system sans body text, and mono only for concise metadata. Rounded controls and cards replace the former flat/stark treatment.

Dark mode is the coordinated navy/pale-blue/green variant. It keeps role navigation, borders, status, and focus contrast consistent rather than changing the shell's structure.

## Memorable moment

The persistent rail and compact workbar act like a calm dispatch console: role navigation is immediately recognizable, the green active marker makes location clear, and the current data view stays central rather than feeling like a marketing page.
