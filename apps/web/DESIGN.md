---
name: Diaphane
description: Tech made readable. Graphite night paper for the developer's workspace, Lait paper for what the client reads, and the mark's two lights (eau, pousse) as the only hues.
version: 2026-12-13 — "Papier de nuit" (graphite). Replaces Encre / Lait v2 (2026-09-04).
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
  eau: "#AAEEFF"               # developer / technical side
  pousse: "#AFF9C2"            # client side: approved, published, success
  eau-veil: "rgba(170, 238, 255, 0.08)"
  eau-line: "rgba(170, 238, 255, 0.30)"
  pousse-veil: "rgba(175, 249, 194, 0.08)"
  pousse-line: "rgba(175, 249, 194, 0.30)"
  machine: "#9EC4D8"           # small monospace only
  machine-dim: "#2B3A42"       # decorative monospace, aria-hidden only
  ring: "rgba(170, 238, 255, 0.75)"
  action: "#F0EFEB"            # primary button: paper
  on-action: "#1D1D1F"         # primary button text: ink
  action-hover: "#FFFFFF"
  action-active: "#E2E0DA"
  action-secondary: "#9EC4D8"
  success: "#AFF9C2"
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
  lait-eau: "#1D6A8F"          # the lights go deep on paper
  lait-pousse: "#1E7448"
  lait-action: "#1D1D1F"
  lait-on-action: "#F0EFEB"
  lait-warning: "#8A5E0E"
  lait-danger: "#B4443A"
  # ---------- MARK ----------
  emblem-top: "#AAEEFF"        # Lait: falls back to ink
  emblem-bottom: "#AFF9C2"     # Lait: falls back to ink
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

> **Current direction: "papier de nuit" (graphite), since 2026-12-12.** A dark graphite studio
> with paper grain, near-black blocks, paper-coloured text, and two lights taken from the mark:
> **eau** (blue, developer side) and **pousse** (green, client side).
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
- **The two lights** come from the mark. **Eau** (`#AAEEFF`) marks what comes from the tech
  side: sources, the machine, links, focus. **Pousse** (`#AFF9C2`) marks what reaches the
  client: approved, published, success.

The client never sees the graphite. The developer sees both: in the workspace, what the client
will read appears as a Lait paper sheet. That sheet is the door (§ 7).

## 2. The rules

1. **Two lights, used as touches.** Eau and pousse are the only hues. They appear as a dot, a
   short line, a band, a small label, a focus ring; never as a large fill or a background.
   Eau = developer / technical. Pousse = client / approved. Never swap them.
2. **The diptych lives only in the mark.** The two-colour treatment (eau above, pousse below)
   belongs to the logo. Never a two-colour button, never an eau-to-pousse gradient, never a
   split fill. The single exception is the brand button's thin border (§ 6), which is a ring,
   not a fill.
3. **Blocks are darker than the ground.** Big blocks (hub, product previews, steps, closing
   band, cards) are cut into the page in `block` `#0D0D0E`, near-black, never pure black.
   Lighter surfaces (`surface-1/2/3`) are for small UI only: fields, hover, menus, tooltips.
4. **Spectral is only the voice.** Page titles, document titles and bodies: what is read, never
   what is operated. Buttons, fields, labels, tables, badges: Plex Sans. Weight 300 only above 40 px.
5. **Mono only for machine output.** Monospace marks what the machine counts, dates or produces.
   Controls are never mono. The client never sees mono: under `data-reader="client"` the mono
   font falls back to Plex Sans.
6. **Concentric radii.** A rounded element inside a rounded container follows it (§ 5).
7. **Content is true.** Landing previews show what the app really does. No invented metrics,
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
| `eau` | #AAEEFF | Developer side: sources, machine, links, focus, step labels |
| `pousse` | #AFF9C2 | Client side: approved, published, success |
| `eau-veil` / `eau-line` | eau 8 % / 30 % | Very light tint, thin line |
| `pousse-veil` / `pousse-line` | pousse 8 % / 30 % | Same, client side |
| `machine` | #9EC4D8 | Small monospace only (provenance, refs) |
| `machine-dim` | #2B3A42 | Decorative monospace, `aria-hidden` only |
| `ring` | eau 75 % | Focus ring, 2 px, offset 2 px |
| `overlay` | block 66 % | Veil under a dialog |

### Lait tokens (`data-theme="lait"`)

| Token | Value | Role |
|---|---|---|
| `ground` | #F0EFEB | The paper |
| `block` | #E6E4DF | Inset areas |
| `surface-1` / `-2` / `-3` | #F7F6F3 / #FFFFFF / #FFFFFF | Sheets, cards, fields |
| `text` / `-2` / `-3` | #1D1D1F / #4E4C48 / #65635E | Ink; `text-3` for metadata only |
| `eau` / `pousse` | #1D6A8F / #1E7448 | The lights go deep on paper to stay readable |
| `action` / `on-action` | #1D1D1F / #F0EFEB | The rare client button (download, print) |
| `ring` | deep eau 60 % | Focus |

Lait has a faint dark grain, no light grain and no studio light.
Use Lait for: the client reading view, the door card in the workspace, and the landing's paper
sheets (product previews of what the client reads).

### States

Same meaning in both themes. Text + light background, never a coloured border, never on a button.
In product previews, a state is a 6 px dot and a word (`StateLabel`), not a tinted pill.

| State | Graphite | Lait | Use |
|---|---|---|---|
| Success / published | pousse on 10 % | #1E7448 on 10 % | Published, connected, approved |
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
behind an object) is allowed once per screen. No animated light, no glow except `bloom`
(primary button hover), no glow on the brand button.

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
| Primary (`default`) | paper `action` / ink `on-action` | white + `bloom` | `action-active` | `ring` 2 px offset 2 px | 38 % opacity |
| Secondary / outline | `surface-2`, `hairline` border, `text` | `surface-3`, `hairline-strong` | `surface-3` | same | same |
| Brand | near-black `#101214`, `eau` text, eau/pousse ring | ring turns and brightens | — | same | same |
| Ghost | transparent, `text-2` | `surface-1`, `text` | `surface-2` | same | same |
| Destructive | transparent, `hairline`, `danger` | `danger-bg` | `danger-bg` | same | same |

One primary action per view. The primary button is one colour: paper with ink. Never a
two-colour or gradient fill.

**Brand button.** Only for the few actions that matter most (join the beta). Near-black
`#101214`, `eau` text, and a 1 px border drawn as a conic gradient where eau and pousse alternate
at low, close opacities (20 to 30 %). Still at rest; on hover or keyboard focus it turns every
3 s and the whole ring brightens (× 2.6) (`brand-border` utility). The ring stays evenly lit, so
the motion reads as a shimmer, never a bright spot on a dark ring. Static under reduced motion. No glow.

**Padding follows the text (rule, 2026-12-12, after Ariakit).** Each text button sets only its
vertical padding, in em, per size (`--py`: xs 0.3125em, sm 0.5625em, md 0.6875em, lg 1em). The
sides are derived: `--px: calc(var(--py) + (1lh - 1cap) / 2)`. A leading or trailing icon sits
in a `1lh` square with `margin-inline-start` (or `-end`) `calc(var(--py) - var(--px))`, so the
gap to the edge equals `--py`. A transparent border keeps all variants the same height.
Icon-only buttons stay fixed squares. Do not pass `h-*` or `px-*` to a button: change its size.

### Field

`surface-1`, `hairline-strong` border, radius `md`, `ui-body` text, `text-3` placeholder.
Focus: `ring` (eau). Error: `danger` border, `ui-meta` message in `danger`. Label: Plex Sans,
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
In previews: `StateLabel`, a 6 px dot (eau = developer board, pousse = client, warning = waits on
the developer) and the word.

### Navigation

- **App:** near-black bar (`bg-block/90`), hairline below, 56 px, emblem + "Diaphane" in `ui-title`.
- **Landing:** floating near-black block inset from the edges, radius `2xl`, hairline border,
  emblem left, anchors centred, the two ways in on the right (brand button for the beta).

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

### Eau and pousse touches on the landing

Small markers carry the side: step labels, eyebrow dots, short lines above titles, FAQ group
labels, the open chevron, the closing badge. Eau for what the developer does, pousse for what
the client gets. Keep them small and rare so the page stays mostly monochrome graphite.

## 8. The mark

"Rai traverse": a square box with a D-shaped window and a horizontal ray crossing it from side
to side; the D and the ray are cut-outs (the ground shows through). The ray splits the box in
two halves: **eau above, pousse below**, same lightness. This diptych is the only place the two
lights touch each other. On Lait, both halves fall back to ink (one colour). Component:
`shared/components/emblem.tsx`, tokens `--emblem-top` / `--emblem-bottom`.

## 9. The two shells

### Workspace (Graphite)

Nav § 6. Content max 1120 px, padding 24 px (48 px from 1024 px). Page header: breadcrumb in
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
| Eau and pousse as small touches, eau = developer, pousse = client | Large eau/pousse fills, or swapping their meaning |
| The diptych in the mark only | Two-colour buttons, eau-to-pousse gradients |
| One primary action per view, paper + ink | Coloured primary buttons, glows on buttons |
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
