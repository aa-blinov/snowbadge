---
name: SnowBadge
description: Visual system for the SnowBadge animated globe badge, built on the @monos/ui kit with the gruvbox theme in light and dark modes.
colors:
  canvas: "#282828"
  surface: "#3c3836"
  ink: "#ebdbb2"
  ink-soft: "#b1a491"
  line: "#504945"
  accent: "#83a598"
  danger: "#fb4934"
typography:
  body:
    fontFamily: "\"Medeo Mono\", ui-monospace, SFMono-Regular, monospace"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.6
  title:
    fontFamily: "\"Medeo Mono\", ui-monospace, SFMono-Regular, monospace"
    fontSize: "32px"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.02em"
rounded:
  md: "8px"
spacing:
  sm: "8px"
  md: "16px"
---

# Design system: SnowBadge

## Overview

**Creative North Star: "A fireplace in a snow globe"**

SnowBadge is a one-globe page built entirely from the owner's `@monos/ui` kit, in the gruvbox theme, dark by default with a persisted light mode, like its sibling projects. The kit owns the chrome: warm surfaces, one radius (8px, `rounded-ui`), semantic tokens, monospace type, uppercase micro-labels. The globe itself is the only illustration on the page, drawn on Canvas every frame, and it is also the loudest thing in it. Everything else stays quiet so the snow gets the attention.

Key characteristics:

- Built from kit components: Button, SegmentedControl, Slider, Badge and Toaster.
- Bordered `bg-surface` panels on the `bg-canvas` ground; the stage well behind the globe drops back to `bg-canvas`.
- The scene palette lives in `src/lib/globe.js` (pine greens, cabin browns, warm window amber) and is warmed by the audio level: rim glow, window light and star size all follow intensity.
- Flat chrome, glowing picture: the only glow in the product is emitted by the scene itself, driven by sound.

## Colors

The kit's gruvbox tokens carry the panel values (frontmatter shows the dark set). The scene keeps its own small palette, listed below, because it is a picture, not chrome.

### Semantic tokens

- **Canvas** (`#282828` dark): the page ground and the well behind the globe.
- **Surface** (`#3c3836` dark): panels.
- **Ink scale** (`#ebdbb2`, `#b1a491` dark): text, soft text, faint hints.
- **Line** (`#504945` dark): every 1px border.
- **Warning** (kit token): the audio level meter fill and the rim glow hue family, warm orange.
- **Success and accent** (kit tokens): source status badges only (test tone playing, microphone live).

### Scene palette

Pine greens (`#33513c` to `#5b7d62`), cabin browns (`#8a5a3b`, `#5d4030`), roof slate (`#45403a`), snow cream (`#fbf1c7`), window amber (`#fecc5c`), carrot orange (`#fe8019`), scarf red (`#fb4934`). The night sky inside the dome is a translucent slate radial, so the exported PNG keeps a transparent background outside the glass and base.

### Named rules

**The kit rule.** If a control exists in `@monos/ui`, SnowBadge uses it instead of hand-rolling a lookalike. Custom drawing stays inside the globe, which is product, not chrome.

**The ground rule.** The globe sits on a `bg-canvas` well inside its panel; the export stays transparent so it can land on any README background.

## Typography

**Display Font:** Medeo Mono (the kit's monospace), bold for the wordmark
**Body Font:** Medeo Mono, ui-monospace fallback stack from the kit preset

Hierarchy, real values:

- **Wordmark:** 16-18px semibold — `snowbadge` plus a faint descriptor.
- **Panel heading:** 12px semibold uppercase, tracked — Sound source, Scene, Export for your README.
- **Body and controls:** kit sizes via components (sm 12px, md 14px), tabular numbers for the level readout and slider values.
- **Level readout:** 12px tabular next to the meter, announced as a meter role with a numeric value.

## Layout

Two columns on wide screens: the stage panel (globe canvas centered on its well, level meter underneath) taking the flexible width, and a 360px control column (sound source, scene, export) beside it. Below the large breakpoint everything stacks to one column: stage first, then controls. The canvas is square and scales to the panel width (max 520px display, 720px backing store); nothing on the page scrolls horizontally at any width.

## Elevation & Depth

Flat chrome, per the kit: no shadows on panels or controls. Inside the picture, depth is painted: back snow layer behind the scene, front snow layer in front, glass highlight top-left, and scene glow (window, star, rim) that grows with the audio level. The base shadow is a painted ellipse, not a CSS shadow.

## Shapes

One radius strategy, the kit's: `rounded-ui` (8px) on panels and controls. Inside the picture: a perfect dome circle, a trapezoidal wooden base with an elliptical rim, triangular pines, round snowman. No pills in the chrome; the level meter is a full-radius bar because meters are bars.

## Components

### Buttons

Kit `Button`, `size="sm"`: primary for Use microphone and Download PNG, secondary for Play test tone and Copy markdown, danger for Stop. A source button for the already-running source is disabled, so the three states (idle, mic, tone) read at a glance. Successful copies flip the label to "Copied" and fire a kit toast.

### Controls

Kit components throughout: `Slider` for sensitivity (0.2x to 3x) and snowfall (0 to 100 percent), `SegmentedControl` for scene (Pine, Cabin, Snowman) and export size (240px, 480px), `Badge` for the source status beside the stage heading. The level meter is a thin custom bar because it updates every frame and needs a numeric meter role.

### Globe canvas

The one hand-built piece: a Canvas drawing the dome scene every animation frame from pure inputs (scene, snow positions, intensity, time). It carries an aria-label describing the reaction; the meter next to it carries the number. Scenes swap instantly, with no transition, because a globe that crossfades feels broken.

## Do's and Don'ts

### Do:

- **Do** reach for a kit component first; hand-rolled controls need a reason the kit cannot cover.
- **Do** keep the reaction in the picture (snow speed, glow, shake) and the numbers in text (meter percent, status badge).
- **Do** keep the stage well subordinate so the globe is the only bright object on the page.

### Don't:

- **Don't** introduce a second visual system beside the kit tokens; custom CSS and canvas colors stay inside the globe.
- **Don't** color the level meter red or green; it is warm warning orange at any level, because loud is the point, not an alarm.
- **Don't** add CSS shadows or gradients to the chrome; glow belongs to the scene and follows the audio.
- **Don't** autoplay sound or animation state at page load; the globe drifts gently idle until the user asks for sound.
