---
name: Diaphane
description: Tech made readable. Graphite night paper for the developer's workspace, Lait paper for what the client reads, Cobalt as the brand colour and Brume as its pale companion.
version: 2026-12-14 — "Papier de nuit" (graphite) with the Cobalt brand ("d à bandes"). Replaces the eau / pousse lights (2026-12-12) and Encre / Lait v2 (2026-09-04).
brand-kit: the brand kit's BRAND.md (2026-12-14) is the reference for the mark, the palette and the three rules below.
source-of-truth: apps/web/app/globals.css (tokens). This file explains the rules; if a value here and globals.css disagree, globals.css wins and this file must be fixed.
colors:
  # ---------- GRAPHITE (developer workspace, default theme, :root) ----------
  ground: "#161617"            # page ground, with paper grain + studio light
  block: "#0D0D0E"             # big blocks cut into the page, darker than the ground
  surface-1: "#2A2A2D"         # small UI: fields, hover rows
  surface-2: "#323235"         # popovers, secondary buttons, hover
  surface-3: "#3C3C40"         # active selection, tooltips
  hairline: "rgba(240, 239, 235, 0.10)"
  hairline-strong: "rgba(240, 239, 235, 0.18)"
  text: "#F0EFEB"
  text-2: "#B4B2AC"
  text-3: "#8C8A85"
  text-disabled: "rgba(240, 239, 235, 0.38)"
  # ---------- BRAND (identical in both themes) ----------
  cobalt: "#1944F4"            # brand fills, primary button, icon, top of the d on light grounds
  cobalt-2: "#2A52F5"          # tonal bands on a Cobalt ground, decor only
  brume: "#D7E1FB"             # pale blue: tech text on dark, "Technique" tags, selection tint
  anthracite: "#161617"        # = ground; the ink of the logo
  lait: "#F0EFEB"              # = Lait ground; text and the mark on dark
  # ---------- GRAPHITE, continued ----------
  tech: "#D7E1FB"              # technical side: links, focus, step labels (Brume)
  tech-veil: "rgba(215, 225, 251, 0.08)"
  tech-line: "rgba(215, 225, 251, 0.30)"
  client: "#F0EFEB"            # client side's dot on dark (Lait)
  machine: "#D7E1FB"           # small monospace only
  machine-dim: "#3D3F45"       # decorative monospace, aria-hidden only
  ring: "rgba(215, 225, 251, 0.75)"
  action: "#1944F4"            # primary button: Cobalt
  on-action: "#F0EFEB"         # primary button label: Lait
  action-hover: "#3358F6"
  action-active: "#1236C8"
  action-secondary: "#D7E1FB"
  selection-bg: "rgba(215, 225, 251, 0.10)"
  selection-mark: "#D7E1FB"
  success: "#AFF9C2"           # the old pousse green, kept as a status colour only
  warning: "#F2D29B"
  danger: "#F2A3A0"
  overlay: "rgba(13, 13, 14, 0.66)"
  # ---------- LAIT (client reading surface, [data-theme="lait"]) ----------
  lait-ground: "#F0EFEB"       # the paper
  lait-block: "#E6E4DF"
  lait-surface-1: "#F7F6F3"
  lait-surface-2: "#FFFFFF"
  lait-text: "#1D1D1F"         # ink
  lait-text-2: "#4E4C48"
  lait-text-3: "#65635E"
  lait-tech: "#1944F4"         # Cobalt on paper, 5.75:1
  lait-client: "#1944F4"
  lait-action: "#1944F4"
  lait-on-action: "#F0EFEB"
  lait-selection-bg: "#D7E1FB" # always with a Cobalt cue (rule 3)
  lait-selection-mark: "#1944F4"
  lait-warning: "#8A5E0E"
  lait-danger: "#B4443A"
  # ---------- MARK ----------
  emblem-top: "#F0EFEB"        # Graphite: Lait, one colour · Lait theme: Cobalt
  emblem-bottom: "#F0EFEB"     # Graphite: Lait, one colour · Lait theme: Anthracite #161617
typography:
  voice: "Spectral 300 / 400 (+ italic) — what is read: display, page titles, documents"
  ui: "IBM Plex Sans 400 / 500 — what is operated: buttons, nav, fields, labels, cards"
  machine: "IBM Plex Mono 400 — what the machine produces: dates, counters, refs. Never client side"
rounded:
  sm: "0.375rem"
  md: "0.5rem"
  lg: "0.625rem"
  pane: "1rem"
  full: "9999px"
motion:
  fast: "160ms cubic-bezier(0.2, 0, 0, 1)"
  enter: "220ms cubic-bezier(0.2, 0, 0, 1)"
---

# Diaphane — visual system

> **Current direction: "papier de nuit" (graphite), since 2026-12-12, with the Cobalt brand since
> 2026-12-14.** A dark graphite studio with paper grain, near-black blocks, paper-coloured text,
> a lowercase **d cut into bands** as the mark, **Cobalt** `#1944F4` as the brand colour and
> **Brume** `#D7E1FB` as its pale companion. The eau / pousse lights are retired (pousse survives
> only as the success colour).
> **App themes (2026-12-15).** The connected app no longer splits developer (Graphite) and client
> (Lait): everyone gets one theme, **Lait by default**, with **Graphite as the dark mode** (light, dark
> or system, from the account menu; next-themes on `<html data-theme>`). The light app shell has no
> grain. The developer's mirror of the client view is a hairline frame, not a second sheet. Landing
> sections keep their own `data-theme` and never follow the choice. No offset "block" shadows behind
> cards.
> The earlier "Encre / Lait v2" direction (navy ink ground, amber light, no hue accent, glass nav)
> is **retired**; see § 11. If you read "Encre" in a code comment, it is the old name of the
> dark theme: read it as Graphite.
>
> Tokens live in `app/globals.css`. Palette board: https://claude.ai/artifact/UfWLfoiLzLESJWC6PXe1Bf

## 1. The idea

Diaphane sits between the tech and the client. The visual system says that literally.

- **Graphite** is the developer's side: the workspace where sources are connected, text is
  written, and the developer decides what gets published. A warm graphite paper, dark, textured,
  like a studio at night. It is the default theme (`:root`).
- **Lait** is the client's side: published documents, read-only. The same paper, but light
  (`#F0EFEB`) with ink text (`#1D1D1F`). It is `data-theme="lait"`.
- **Cobalt** (`#1944F4`) is the brand: the primary button, brand fills, the icon, the top of the
  d. **Brume** (`#D7E1FB`) is its pale companion: technical text on dark, "Technique" tags,
  selection tints. The mark carries the idea: on light grounds the d is **Cobalt above (the
  technique), Anthracite below (what the client reads)**.

The client never sees the graphite. The developer sees both: in the workspace, what the client
will read appears as a Lait paper sheet. That sheet is the door (§ 7).

## 2. The rules

1. **The two-colour d only on light grounds.** On Cobalt or Anthracite, the d goes one colour,
   Lait. The Cobalt / Anthracite diptych lives only in the mark: never a two-colour button, a
   gradient or a split fill.
2. **Cobalt never on Anthracite** as text, a line, an icon or the mark (2.7:1). On dark grounds
   Cobalt is a **fill** only (primary button, pill, band), carrying Lait text. Technical text,
   links, focus and step labels on dark use `tech` (Brume).
3. **Brume never alone on Lait** (1.1:1). Always with a Cobalt cue: a 3 px Cobalt left border,
   Cobalt text, or a Cobalt outline.
4. **Pousse green is only a status.** It survives as `success` (published, connected,
   approved), never as a brand colour or a side marker.
5. **Blocks are darker than the ground.** Big blocks (hub, product previews, steps, closing
   band, cards) are cut into the page in `block` `#0D0D0E`, near-black, never pure black.
   Lighter surfaces (`surface-1/2/3`) are for small UI only: fields, hover, menus, tooltips.
6. **Spectral is only the voice.** Page titles, document titles and bodies: what is read, never
   what is operated. Buttons, fields, labels, tables, badges: Plex Sans. Weight 300 only above 40 px.
7. **Mono only for machine output.** Monospace marks what the machine counts, dates or produces.
   Controls are never mono. The client never sees mono: under `data-reader="client"` the mono
   font falls back to Plex Sans.
8. **Concentric radii.** A rounded element inside a rounded container follows it (§ 5).
9. **Content is true.** Landing previews show what the app really does. No invented metrics,
   no fake client logos, no new sections unless asked.

## 3. Colour

### Ground and texture

- **Ground:** `#161617`, a warm graphite.
- **Paper grain** (after a-mate.tech): two SVG `feTurbulence` fibres tiled at 220 px on the body
  (`--grain-light`, `--grain-deep`):
  - a light fibre, `baseFrequency 0.9`, alpha **0.13**;
  - a black fibre, `baseFrequency 0.75`, alpha **0.9**.
  The black fibre gives texture without lifting the graphite to mid grey (a strong light grain
  on a dark ground turns it grey; tried and rejected).
- **Studio light:** one soft radial light falling from the top of the page (`--studio`,
  `rgba(240,239,235,0.06)`), static.
- Wrappers that paint their own background use the `paper-ground` utility.

### Graphite tokens

| Token | Value | Role |
|---|---|---|
| `ground` | #161617 | Page ground, with grain and studio light |
| `block` | #0D0D0E | Big blocks and cards (`--card`), darker than the ground |
| `surface-1` | #2A2A2D | Fields, hovered rows, muted areas |
| `surface-2` | #323235 | Popovers, secondary buttons, hover |
| `surface-3` | #3C3C40 | Active selection, tooltips |
| `hairline` / `-strong` | paper 10 % / 18 % | Separators / field and hover borders |
| `text` | #F0EFEB | Titles, body, control text. The paper becomes the ink |
| `text-2` | #B4B2AC | Secondary text, descriptions, nav links |
| `text-3` | #8C8A85 | Metadata, dates, placeholders |
| `tech` | #D7E1FB (Brume) | Technical side: sources, links, focus, step labels, accent icons |
| `tech-veil` / `tech-line` | Brume 8 % / 30 % | Very light tint, thin line |
| `client` | #F0EFEB (Lait) | Client side's dot on dark (a Cobalt dot would break rule 2) |
| `action` / `on-action` | #1944F4 / #F0EFEB | Primary button: Cobalt fill, Lait label (5.75:1) |
| `action-hover` / `-active` | #3358F6 / #1236C8 | Primary button states (4.72:1 / 7.64:1) |
| `selection-bg` / `-mark` | Brume 10 % / Brume | Current item: veil + 3 px left mark, Lait text |
| `machine` | #D7E1FB | Small monospace only (provenance, refs) |
| `machine-dim` | #3D3F45 | Decorative monospace, `aria-hidden` only |
| `ring` | Brume 75 % | Focus ring, 2 px, offset 2 px |

Brand constants, identical in both themes: `cobalt` #1944F4, `cobalt-2` #2A52F5 (bands on a
Cobalt ground), `brume` #D7E1FB, `anthracite` #161617, `lait` #F0EFEB. Forbidden pairs: Cobalt on
Anthracite (2.73), Cobalt on `block` (2.94), Brume on Lait (1.14).
| `overlay` | block 66 % | Veil under a dialog |

### Lait tokens (`data-theme="lait"`)

| Token | Value | Role |
|---|---|---|
| `ground` | #F0EFEB | The paper |
| `block` | #E6E4DF | Inset areas |
| `surface-1` / `-2` / `-3` | #F7F6F3 / #FFFFFF / #FFFFFF | Sheets, cards, fields |
| `text` / `-2` / `-3` | #1D1D1F / #4E4C48 / #65635E | Ink; `text-3` for metadata only |
| `tech` / `client` | #1944F4 | Cobalt on paper (5.75:1): links, labels, the client dot |
| `action` / `on-action` | #1944F4 / #F0EFEB | Same primary as Graphite: Cobalt fill, Lait label |
| `selection-bg` / `-fg` / `-mark` | #D7E1FB / #1944F4 / #1944F4 | Brume with a Cobalt cue, never Brume alone |
| `ring` | Cobalt 60 % | Focus |

Lait has a faint dark grain, no light grain and no studio light.
Use Lait for: the client reading view, the door card in the workspace, and the landing's paper
sheets (product previews of what the client reads).

### States

Same meaning in both themes. Text + light background, never a coloured border, never on a button.
In product previews, a state is a 6 px dot and a word (`StateLabel`), not a tinted pill.

| State | Graphite | Lait | Use |
|---|---|---|---|
| Success / published | #AFF9C2 on 10 % | #1E7448 on 10 % | Published, connected, approved |
| Warning | #F2D29B on 10 % | #8A5E0E on 10 % | Out of sync, waits on the developer |
| Danger | #F2A3A0 on 10 % | #B4443A on 10 % | Failed connection, destructive action |
| Neutral / to review | `text-3` on `surface-2` | `text-3` on `surface-1` | Not configured, to start, to review |

Progress bars have no colour: `hairline` track, `text` fill.

## 4. Typography

Three voices, three families, loaded with `next/font/google` and exposed as `--font-voice`,
`--font-ui`, `--font-machine` (Tailwind `font-serif`, `font-sans`, `font-mono`; sans is the default).

| Role | Family | Where |
|---|---|---|
| **Voice** | Spectral 300 / 400 / 400 italic | What is read: landing display, page titles, document titles and bodies |
| **Interface** | IBM Plex Sans 400 / 500 | What is operated: nav, buttons, fields, labels, cards, badges, tables |
| **Machine** | IBM Plex Mono 400 | What the machine produces: commits, paths, ids, dates, counters. Workspace only |

### Scale

| Style | Family / weight | Size / line height | Use |
|---|---|---|---|
| `voice-display` | Spectral 300 | clamp 38–58 px / 1.04 | Landing only |
| `voice-page` | Spectral 400 | 30 / 1.15 | Page title in the app |
| `voice-doc-title` | Spectral 400 | 26 / 1.2 | Document title, editor and client view |
| `voice-doc-body` | Spectral 400 | 17 / 1.6, measure 68ch | Document body |
| `ui-section` | Plex Sans 500 | 17 / 1.3 | Section titles |
| `ui-title` | Plex Sans 500 | 16 / 1.3 | Card and row titles |
| `ui-body` | Plex Sans 400 | 15 / 1.5 | Interface text |
| `ui-control` | Plex Sans 500 | 14 / 1 | Buttons, tabs, nav links |
| `marketing-action` | Plex Sans 500 | 14 / 1 | Landing CTAs |
| `ui-meta` | Plex Mono 400 | 12 / 1.45 | Dates, counters, percentages, field help |
| `ui-badge` | Plex Mono 400 | 11.5 / 1.45 | Status badges |
| `ui-eyebrow` | Plex Mono 400 | 12.5 / 1.45 | Label above a title, in `machine` |
| `ui-caption` | Plex Sans 400 | 12 / 1.4 | Minimum size, rare |
| `machine` | Plex Mono 400 | 13 / 1.6 | Provenance, refs |

Sizes are in rem, never px, so the page scales on large screens (§ 5).

### Don'ts

No uppercase labels. No positive letter-spacing. No weight above 500 in Plex or 400 in Spectral
in the app. No monospace on the client side, and no monospace on a control.

## 5. Shape, elevation, light, motion

**Radii.** `sm` 6 px for badges and tooltips, `md` 8 px for controls and fields, `lg` 10 px for
cards and toasts, `pane` 16 px for floating layers. `full` only for avatars and status dots.

**Concentric radii (rule, 2026-12-12, after Ariakit, @ariakitjs).** When a rounded element sits
inside a rounded container: `inner = outer − padding − border`. A 12 px card with 4 px padding
holds an 8 px child; a 12 px container with a 1 px border and 9 px padding holds a 2 px child.
When the subtraction reaches 0 or less, the inner radius does not drop to 0: it takes about half
the outer radius. When the edges are far apart (gap of at least twice the outer radius), the
child keeps its own radius from the scale. Applied to dropdown and select items
(8 − 1 − 4 = 3 px) and to the hero mechanism (5, 3 and 2 px). Apply it to every new nested component.

**Elevation.** By darkness and hairline, not by shadow, on Graphite: big blocks go *down*
(`block`), small UI goes up (`surface-1/2/3`). A clickable card on hover: hairline-strong,
nothing else. On Lait, a shadow exists only under a floating layer.

**Floating layers.** Dialogs, side panels and the command palette use the `pane` utility:
paper 5 % fill, paper 14 % line, inset top highlight, `backdrop-filter: blur(22px) saturate(1.1)`,
radius `pane`. One per screen. Navigation bars are **not** glass: they are near-black blocks
(`bg-block/90` with a light `backdrop-blur-sm`), because refracting glass doubled the text
scrolling under it.

**Light.** One static studio light at the top of the page. `light-behind` (one radial source
behind an object) is allowed once per screen. No animated light, no glow on any button.

**The removal test.** For any effect: remove it; the composition must still hold. If not,
redo the composition, not the effect.

**Large screens.** Everything is sized in rem. Above 1280 px the root font size grows from
16 px to 24 px at 2320 px, capped at 25 px (`globals.css`).

**Motion.** `fast` 160 ms for hover, focus, state change. `enter` 220 ms for dialogs (opacity +
8 px translate). `prefers-reduced-motion` everywhere. No breathing, no pulsing; status dots are fixed.

## 6. Components

The stack is shadcn on Tailwind; these are overrides of shadcn primitives, not new components.

### Button

| Variant | Rest | Hover | Active | Focus | Disabled |
|---|---|---|---|---|---|
| Primary (`default`) | Cobalt `action` / Lait `on-action` | `action-hover` | `action-active` | `ring` 2 px offset 2 px | 38 % opacity |
| Secondary / outline | `surface-2`, `hairline` border, `text` | `surface-3`, `hairline-strong` | `surface-3` | same | same |
| Ghost | transparent, `text-2` | `surface-1`, `text` | `surface-2` | same | same |
| Destructive | transparent, `hairline`, `danger` | `danger-bg` | `danger-bg` | same | same |

One primary action per view. The primary button is one colour in both themes: Cobalt with a
Lait label. Never a two-colour or gradient fill, never a glow. The former "brand" button (an
eau / pousse ring) and the primary hover glow (`bloom`) were removed on 2026-12-14; a special
button comes back only if a need shows up.

**Padding follows the text (rule, 2026-12-12, after Ariakit).** Each text button sets only its
vertical padding, in em, per size (`--py`: xs 0.3125em, sm 0.5625em, md 0.6875em, lg 1em). The
sides are derived: `--px: calc(var(--py) + (1lh - 1cap) / 2)`. A leading or trailing icon sits
in a `1lh` square with `margin-inline-start` (or `-end`) `calc(var(--py) - var(--px))`, so the
gap to the edge equals `--py`. A transparent border keeps all variants the same height.
Icon-only buttons stay fixed squares. Do not pass `h-*` or `px-*` to a button: change its size.

### Field

`surface-1`, `hairline-strong` border, radius `md`, `ui-body` text, `text-3` placeholder.
Focus: `ring` (Brume on Graphite, Cobalt on Lait). Error: `danger` border, `ui-meta` message in `danger`. Label: Plex Sans,
`text-2`, never uppercase.

### Card

`block` background (`--card`), `hairline` border, radius `lg`, padding 20 / 24 px, no shadow,
no glass. Clickable: `hairline-strong` on hover, `ring` on focus, the whole card is the link.
No icon-in-a-square decoration. On Lait, cards are light sheets (`surface-1`).

### Dialog and side panel

`overlay` veil, `pane` content, 480 px (dialog) or 420 px (panel), padding 28 / 32 px. Title
`ui-section`, body `ui-body`, actions on the right. Focus trapped, `Esc` closes, focus returns
to the trigger.

### Status

Badge: `ui-meta` 500, padding 2 / 8 px, radius `sm`, text + light background (§ 3), no border.
In previews: `StateLabel`, a 6 px dot (`tech` = developer board, `client` = client, warning =
waits on the developer) and the word. The client dot is Lait on dark and Cobalt on paper.

**Tags (validated pair, not built yet).** Radius full, Plex Sans 500, 12 px, never mono on the
client side. "Technique": Brume pill, Cobalt text. "Pour vous": Cobalt pill, Lait text.

### Navigation

- **App:** near-black bar (`bg-block/90`), hairline below, 56 px, `DiaphaneLogo format="compact"`
  20 px high.
- **Landing:** floating near-black block inset from the edges, radius `2xl`, hairline border,
  compact logo left, anchors centred, the two ways in on the right (primary button for the beta).

### Toast, tooltip, tabs, empty state

Toast: `surface-2`, `hairline-strong`, radius `lg`. Tooltip: `surface-3`, radius `sm`,
`ui-caption`. Tabs: `ui-control`, active `text` with a 1 px underline, inactive `text-2`.
Empty state: `ui-title`, one sentence in `text-2`, one primary action, no light behind.

## 7. Signature patterns

### The door

What the client will read, shown inside the workspace: a Lait sheet (`data-theme="lait"`) on
the graphite. Paper ground, ink text, radius `lg`, no border, no shadow; the contrast is enough.
Title in `voice-doc-title`, a short excerpt in `voice-doc-body`, one metadata line, and
"See as the client". Used by the current task card and the landing previews.

### Source behind, translation in front

In the editor: on the left, the written content in `voice-doc-body`; on the right, a 240 px
provenance column in `machine` (commits, Notion pages, board cards this block comes from).
Discreet at rest, `text-2` on hover or focus. Below 900 px, the column folds under the block with
a counter ("3 sources"). On publish the column disappears: in Lait it becomes a Plex Sans
sentence ("Updated from 14 changes this week").

### The landing (2026-12-14)

The landing is on **Lait** paper (`data-theme="lait"` on `<main>`, flat, no grain), ink text.
Three grounds sit on it:
- **The hero** is a **Cobalt band from edge to edge** (`data-theme="cobalt"`), running up under
  the floating nav and filling the whole first screen (`min-h-svh`), like the brand banner (no light ground shows above or beside it): the promise
  on the left in Lait (Spectral display), the subhead in Brume, the beta badge and reassurance in
  mono Brume, a Lait field and a Lait button with a Cobalt label. On the right, from `lg`, the band
  motif in Cobalt 2 and a large Brume d cut by the edge (`aria-hidden`); never behind the text.
- **The product's mechanism** (`HeroFlow`) sits just under the hero, in a rounded **Graphite** block
  (`data-theme="graphite"`), seen after the first scroll. The nav and the product previews
  (`ai-preview`, `document-preview`) are Graphite too: they show the developer's side.
- **The closing band** is a Cobalt band from edge to edge, content centred, answering the hero.

The landing nav is an opaque `block` (no transparency over the Cobalt, which would tint it navy).

The `cobalt` theme exists for these two marketing blocks only; the app ground stays Graphite.

### Side touches on the landing

Small markers carry the side: step labels, eyebrow dots, short lines above titles, FAQ group
labels, the open chevron, the closing badge. `tech` (Brume) for what the developer does,
`client` (Lait) for what the client gets. Keep them small and rare so the page stays mostly
monochrome graphite; the only saturated colour on the dark page is the Cobalt fill of the
primary button.

### The band motif (from the brand kit, not built yet)

The rule of the mark extended into columns, always one colour and quiet: the band separator in
Cobalt between sections of a client document, the empty state (Surface bands on Anthracite) and
the loading bar (Surface bands filled in Cobalt). Never behind body text, never animated except
the loading bar. Generator: the kit's `bands.ts`.

## 8. The mark

"D à bandes": a sphere of horizontal bands, split on its vertical axis with the bands offset by
one step from one half to the other, fitted to a lowercase d. The word « iaphane » is Manrope
Medium, outlined (never set in a live font; Manrope is not loaded). Component:
`shared/components/diaphane-mark.tsx`: `DiaphaneLogo` (`standard`, from 120 px wide; `compact`,
from 72 px) and `DiaphaneMark` (`complet` from 32 px high, `petit` from 16 px). Never redraw or
edit the paths. Colours come from `--emblem-top` / `--emblem-bottom`: Lait / Lait on Graphite
(rule 1), Cobalt / Anthracite on Lait. Clear space: the height of the d bowl on every side.

Icons: `app/favicon.ico`, `app/icon.svg` (a Cobalt rounded square with a Lait petit d),
`app/apple-icon.png`, and `public/icon-192.png`, `icon-512.png`, `icon-maskable-512.png` listed in
`app/manifest.ts`.

## 9. The two shells

### Workspace (Graphite)

Nav § 6. Content max 92.5rem on every page, padding 24 px (48 px from 1024 px); pages cap their own content aligned left, never centred, so the way back (BackLink) and the title sit at the same place everywhere. Page header: breadcrumb in
`ui-meta` `text-3`, title `voice-page`, primary action on the right. Sections separated by a
hairline and 40 px. Card grid 1 → 2 → 3 columns, gap 20 px.

### Client reading (Lait)

`data-theme="lait"` and `data-reader="client"`. No app nav. Header: project name `ui-title`,
"Documents published by {first name}" and "Updated on …" in `text-3`. Reading column 68ch,
titles `voice-doc-title`, body `voice-doc-body`. Footer "Published with Diaphane" in `ui-caption`.
No monospace, no button except download / print.

## 10. Do / Don't

| Do | Don't |
|---|---|
| Graphite ground with grain, near-black blocks | Navy or blue-tinted grounds, pure black |
| Cobalt as a fill on dark, `tech` (Brume) for text and lines | Cobalt text, lines, icons or the mark on Anthracite |
| The two-colour d on light grounds only, Lait on dark | The two-colour d on Anthracite or Cobalt, Brume alone on Lait |
| One primary action per view, Cobalt + Lait | Two-colour or gradient buttons, glows on buttons |
| Glass on floating layers only, once per screen | Glass on navs, cards, fields, toasts |
| Spectral for page titles and documents | Spectral in a button, label or table |
| Mono for machine output, in the workspace | Mono on controls or on the client side |
| Concentric radii | A child radius that ignores its container |
| Sizes in rem | Fixed px sizes that do not scale |
| True content in previews | Invented metrics, fake logos, sections nobody asked for |
| The removal test before any effect | Strengthening an effect to save a composition |

## 11. Archive: Encre / Lait v2 (retired)

Kept for history only. Do not design from it. The full text is in git history
(`git log -- apps/web/DESIGN.md`, before 2026-12-13).

From 2026-09-04 to 2026-12-12 the dark theme was called **Encre**: a navy ink ground `#09101C`
with blue-tinted surfaces (`#121A28` / `#1A2333` / `#232D3E`), blue-white text `#E8EDF4`, a
single warm amber light `rgba(255,226,196,.17)`, a rule of "no hue accent", a glass landing nav,
and a cold-white Lait (`#EDF0F3`, ink `#12202F`).

What replaced what:

| Retired (Encre / Lait v2) | Current (Graphite / Lait) |
|---|---|
| Navy ground `#09101C` | Graphite `#161617` with paper grain |
| Surfaces lighter than ground for cards | Cards and big blocks darker than ground (`#0D0D0E`) |
| Text `#E8EDF4` / `#A8B4C6` / `#7A8699` | `#F0EFEB` / `#B4B2AC` / `#8C8A85` |
| "No hue accent" | Eau `#AAEEFF` and pousse `#AFF9C2` as touches |
| Machine blue `#8FB0D8` | Machine `#9EC4D8` |
| Amber light and amber bloom | Neutral studio light, paper bloom |
| Glass landing nav | Near-black block nav |
| Cold-white Lait `#EDF0F3` / ink `#12202F` | Paper Lait `#F0EFEB` / ink `#1D1D1F` |
| Status: `#8BD4A5` / `#F0B35A` / `#F07A6B` | pousse / `#F2D29B` / `#F2A3A0` |

The material token names in code no longer carry an `encre-` prefix (`--ground`, `--surface-1`,
`--text`…). Two code comments still say "Encre" (`app/[locale]/(protected)/layout.tsx`,
`features/current-task/components/current-task-card.tsx`); they mean the Graphite theme.
