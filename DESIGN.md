---
name: "LocalGrow — Field Signal"
description: "A calm, Stitch-inspired agricultural data relay made legible through routes, provenance, review, and restrained field imagery."
colors:
  canvas: "#f7fafd"
  surface: "#ffffff"
  ink: "#181c1e"
  muted-ink: "#444653"
  cobalt: "#00288e"
  cobalt-hover: "#1e40af"
  green: "#006e2d"
  green-soft: "#d7f4df"
  amber: "#8a4b00"
  amber-soft: "#fff0d6"
  red: "#ba1a1a"
  red-soft: "#ffdad6"
  orange: "#872d00"
  border: "#d5deeb"
  deep-blue: "#10234a"
  signal-green: "#7cf994"
  signal-green-ink: "#003914"
  green-border: "#b5ddc1"
  green-soft-alt: "#d4f4dc"
  green-highlight: "#a0ffad"
  surface-blue: "#e3eaf7"
  surface-blue-mid: "#e8eef5"
  surface-blue-low: "#eaf0f9"
  surface-blue-bright: "#edf2fb"
  surface-blue-cool: "#e8edf7"
  surface-blue-alt: "#e4e9f8"
  surface-blue-outline: "#d8deee"
  surface-grey: "#dfe5ec"
  border-mid: "#c2ccdb"
  dark-canvas: "#121827"
  dark-surface: "#192338"
  dark-ink: "#edf1f8"
  dark-sidebar: "#0f1726"
  dark-cobalt: "#9ab2ff"
typography:
  display:
    fontFamily: 'Georgia, "Times New Roman", serif'
    fontSize: "clamp(3rem, 6vw, 5.7rem)"
    fontWeight: 500
    lineHeight: 0.99
    letterSpacing: "-0.065em"
  headline:
    fontFamily: 'Georgia, "Times New Roman", serif'
    fontSize: "clamp(1.9rem, 3vw, 3rem)"
    fontWeight: 500
    lineHeight: 1.08
    letterSpacing: "-0.035em"
  body:
    fontFamily: "ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
  label:
    fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"
    fontSize: "0.62rem"
    fontWeight: 700
    letterSpacing: "0.07em"
rounded:
  control: "0.75rem"
  sm: "0.5rem"
  md: "0.75rem"
  lg: "1rem"
  xl: "1.2rem"
  image: "1.25rem"
  pill: "999px"
spacing:
  compact: "0.55rem"
  section: "1.5rem"
  page-gutter: "clamp(1rem, 3.5vw, 3.5rem)"
components:
  button-signal:
    backgroundColor: "{colors.cobalt}"
    textColor: "{colors.surface}"
    rounded: "{rounded.pill}"
    padding: "0.7rem 0.95rem"
    height: "2.75rem"
  button-primary:
    backgroundColor: "{colors.cobalt}"
    textColor: "{colors.surface}"
    rounded: "{rounded.pill}"
    padding: "0.7rem 0.95rem"
    height: "2.75rem"
  workspace-sidebar:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
  route-marker:
    backgroundColor: "{colors.green}"
    textColor: "{colors.surface}"
    width: "0.48rem"
    height: "0.48rem"
---

# Design System: LocalGrow — Field Signal

## Overview

**Creative North Star: "Field Signal"**

LocalGrow is a calm agricultural dispatch desk joined to a data-routing console. Records read as traceable consignments: sources, mappings, checks, approvals, and destinations stay visible, while uncertainty and provenance remain explicit.

The shared world uses a pale blue-white canvas (`#f7fafd`), white cards and workspace rail, dark readable ink (`#181c1e`), cobalt primary actions (`#00288e`), and restrained green status (`#006e2d`, `#d7f4df`). Georgia provides editorial display character; the local system sans stack keeps operational copy dependable; mono is reserved for concise metadata and route labels. Rounded surfaces and controls add approachability without reducing data clarity.

**Official Brand Assets:** Use the supplied LocalGrow lockup (`/images/brand/localgrow-lockup.png`) on spacious light surfaces and the wordmark-only asset (`/images/brand/localgrow-wordmark.png`) in compact placements. The inverse assets retain a legible wordmark and green identity on dark surfaces. Do not redraw the leaf mark or substitute the former “FIELD SIGNAL / DATA RELAY” label. These assets define the logo treatment; the Field Signal product-interface palette and typography remain unchanged.

**Key Characteristics:**

- White, lightly bordered cards on a pale blue-white canvas.
- Cobalt actions and links, restrained green status and selection, and clear red/amber/grey states.
- Compact, scannable workspace controls with Georgia page headings.
- Selective local agricultural photography with captions that identify it as illustrative stock.
- Dark mode as a coordinated navy/pale-blue/green variant, not an unrelated inversion.
- Synthetic data, advisory readiness, and unconfirmed integrations stay explicit.

## Colors

The palette is light, readable, and evidence-led.

### Primary

- **Cobalt** (`#00288e`): Primary actions, links, focus accents, and key data emphasis.
- **Leaf green** (`#006e2d`): Positive status, active markers, and successful or ready states.
- **Pale green** (`#d7f4df`): Quiet green surfaces, selected accents, and soft status fills.

### Secondary

- **Amber** (`#8a4b00` / `#fff0d6`): Review or caution; never imply approval.
- **Red** (`#ba1a1a` / `#ffdad6`): Failure, rejection, or a held record.
- **Orange earth** (`#872d00`): Documentary and institutional review cues where used.
- **Grey**: Neutral metadata and quiet unavailable states.

### Neutral

- **Canvas** (`#f7fafd`): App and public page background.
- **Surface** (`#ffffff`): Cards, panels, and the white workspace rail.
- **Ink** (`#181c1e`): Primary text.
- **Muted ink** (`#444653`): Supporting text and secondary labels.
- **Border** (`#d5deeb`): Dividers and quiet structure.

Dark mode uses a navy canvas (`#121827`), navy cards (`#192338`), pale foregrounds (`#edf1f8`), pale-blue primary links (`#9ab2ff`), and the bright green signal (`#7cf994`). Preserve the same semantic meanings and contrast relationships rather than recoloring decorative surfaces independently.

Supporting colors are deliberately tonal: the switchboard hero uses deep blue (`#10234a`) with bright green selection (`#7cf994`); pale-blue surfaces range from `#e3eaf7` to `#edf2fb`; light green details use `#b5ddc1`, `#d4f4dc`, and `#a0ffad`. Keep these subordinate to the primary palette.

### Named Rules

**The Evidence Is Not Decoration Rule.** Photography is contextual stock imagery, not evidence of a LocalGrow farmer, Botswana location, verified supply, partner activity, or live feed. Keep captions and synthetic-data notices visible.

## Typography

**Display Font:** Georgia (with Times New Roman and serif fallbacks)  
**Body Font:** System sans-serif stack  
**Label/Mono Font:** UI monospace stack

**Character:** Georgia gives public and workspace headings editorial warmth. The system sans stack keeps dense operational information quick to scan. Monospaced uppercase labels are concise metadata, not decorative prose.

### Hierarchy

- **Display** (500, `clamp(3rem, 6vw, 5.7rem)`, 0.99 line-height): Public landing and feature-hero statements.
- **Headline** (500, `clamp(1.9rem, 3vw, 3rem)`, 1.08 line-height): Workspace and public page titles.
- **Body** (system sans-serif, 0.92rem in page introductions, 1.65 line-height): Explanations and operational instructions; keep prose to readable line lengths.
- **Label** (700, 0.62rem, 0.07em tracking, uppercase): Source, batch, status, and workspace metadata.

### Named Rules

**The Route Label Rule.** Reserve uppercase mono labels for short metadata and route states; use normal sentence case for instructions and explanations.

## Layout

The authenticated workspace uses a 16.25rem fixed navigation rail from 1024px upward and a fluid content column. Below 1024px, the rail becomes a compact white top bar with horizontally scrollable role navigation. The work area uses a 96rem maximum on wide views and collapses its visual intro into one column at 760px.

Public home and switchboard compositions use wide, asymmetric desktop layouts. At 900px, the home route stage grid is reorganized; at 760px, public heroes and informational grids stack and role galleries reduce columns; at 480px, actions become full-width and navigation labels compact. Use 1.5rem as the common section interval and 0.55rem for compact control gaps.

The `/demo` switchboard is an intentional exception: it retains a deep-blue hero and pipeline/photo panel, with a bright green selected stage for contrast. Operational and data views remain text/data-forward rather than adopting the hero treatment.

## Elevation & Depth

Depth is mostly structural: pale canvas versus white surfaces, thin borders, selective shadows, photo overlays, and active markers. Cards use restrained low shadows; avoid floating dashboard tiles or ornamental stacks. Image captions sit on a high-contrast plate or dark overlay so illustrative status stays legible.

### Shadow Vocabulary

- **Soft card** (`0 2px 6px rgb(22 34 52 / 7%), 0 10px 24px -16px rgb(22 34 52 / 22%)`): Separate a card from the canvas without making it float.
- **Lift**: Higher emphasis only for local overlays or elevated surfaces.
- **Image overlay**: Maintain contrast for route labels over photography.

### Named Rules

**The Flat-By-Default Rule.** Borders and tonal surfaces establish hierarchy; shadows are a quiet aid, not the primary structure.

## Shapes

Use `0.5rem` to `1rem` radii for controls and cards, `1.2rem` to `1.25rem` for featured image panels, and pill shapes for primary actions, compact role labels, and selected states. Keep status and workspace elements restrained rather than pill-heavy. Compact stage markers can remain square; never let shape replace state or copy.

## Components

- **Signal button:** Cobalt fill with white text for the primary action; use the green signal for selection and status. Maintain strong contrast and a 2.75rem minimum height.
- **Primary button:** Cobalt fill with white text for ordinary in-product actions.
- **Workspace rail:** Persistent white navigation at desktop; active links use pale-blue-green emphasis and a green marker.
- **Workspace header:** A quiet context bar on white with the role and synthetic/operational status.
- **Photo panel:** Full-bleed local WebP crop with a visible, high-contrast caption identifying illustrative stock imagery.
- **Pipeline stage:** Numbered or checked selectable gate connected by a route line; selection is exposed semantically and visually.
- **Card surface:** White fill, thin border, rounded corners, and minimal shadow. Use cards for genuinely grouped information, not every section.

## Interaction and Accessibility

- Visible keyboard focus uses a 2px outline with a 3px offset; form fields use ring color plus a 3px tonal focus halo.
- Preserve `aria-pressed`, `aria-current`, navigation labels, status live regions, button disabled states, and visible anchor targets.
- Do not convey state by color alone: pair green, amber, red, grey, and blue cues with text or explicit icons.
- Respect `prefers-reduced-motion`; keep motion short and avoid essential information moving or fading.
- Navigation is sticky or fixed only where it supports orientation. The 1024px rail breakpoint and 760px/480px public breakpoints must remain grounded in the actual CSS and content behavior.

## Do's and Don'ts

- **Do** make source, transformation, review, approval, and output states legible.
- **Do** distinguish synthetic, illustrative, source-reported, and approved information.
- **Do** use the official LocalGrow lockup and tagline, switching to the wordmark-only asset where the full tagline would be too small to read.
- **Do** use Georgia for display text, the local sans stack for body copy, and mono only for compact metadata.
- **Do** extend Field Signal across public and workspace surfaces while retaining the `/demo` deep-blue hero exception.
- **Don't** claim a live Statistics Botswana connector, institutional endorsement, approval, or data sharing.
- **Don't** treat an illustrative photo, seeded record, or advisory readiness status as evidence.
- **Don't** reintroduce a Lovable-era look, pill-heavy page scaffolds, generic green-card layouts, or remote font dependencies.
- **Don't** recreate the LocalGrow logo with generic network or crop icons.
