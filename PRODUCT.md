# Product

<!-- impeccable:product-schema 1 -->

## Platform

Web. A single-page toy that runs entirely in the browser and is published on GitHub Pages. It uses the microphone only on explicit request, analyzes audio locally, and has no server, account, uploading or recording anywhere in the product.

## Users

Developers and maintainers decorating a README for the holidays, and anyone who wants a tiny festive demo to show in a call or a standup. The badge is meant to be looked at for ten seconds and smiled at, not operated for ten minutes.

## Product Purpose

SnowBadge generates a miniature animated snow globe that reacts smoothly to sound: snowfall, glass glow and scene lights follow the volume of a microphone or of the built-in test tone. Success is a small, charming badge a person can export into a README in under a minute, with a live page that shows it dancing before they ever press download.

## Positioning

Static holiday badges are pictures. Generic audio visualizers are dashboards. SnowBadge is the narrow thing between them: one recognizable snow globe, three hand-drawn scenes, and a reaction tuned by ear. What a neighbor cannot copy by accident is the restraint: no upload flow, no permission wall before the demo (the test tone works instantly), and the export is a transparent PNG that drops straight into markdown.

## Operating Context

The user opens the hosted page, presses Play test tone (or grants the microphone and makes some noise), picks a scene, adjusts sensitivity and snowfall until the globe feels right, then downloads the PNG and pastes the markdown snippet into their README. In a call, the same page is a ten-second icebreaker: play the tone, watch the snow shake loose.

## Capabilities and Constraints

Confirmed capabilities:

- Animated Canvas snow globe (480-unit scene rendered at 720 internally) with falling, swaying, wrapping snowflakes.
- Audio reaction from two sources: microphone via getUserMedia into an analyser, and a choice of four synthesized holiday melodies (test tone) through the same analyser.
- Smoothed level drives snowfall speed and turbulence, rim glow, a subtle shake, star twinkle, cabin window glow and smoke.
- Three scenes: pine forest, cabin, snowman.
- Sensitivity and snowfall density sliders; live audio level meter; source status badge.
- Transparent PNG export at 240px or 480px and a copyable markdown snippet for READMEs.
- Light/dark themes from the house kit, persisted locally.

Constraints that future work must preserve:

- Audio never leaves the page: no recording, no upload, no network calls with sample data. The microphone path must never connect to the speakers (feedback risk); only the test tone is audible.
- The demo must work with no microphone and no permission prompt: the test tone button is a first-class source, not a fallback link.
- The reaction must stay smooth: asymmetric smoothing (fast attack, slow release) is load-bearing for the feel, and the tests pin it.
- The export must stay a transparent PNG that drops into markdown as-is; no build step at the destination.

Explicitly not built, and not to be assumed: animated GIF or video export, importing custom images into the globe, microphone recording or playback, multiple globes, accounts, saved settings beyond the color mode, and any server component.

## Brand Commitments

The name SnowBadge, lowercase in the top bar (`snowbadge`) with the descriptor "Animated Globe Badge (Audio-Reactive)". The voice is plain and a little festive without tipping into kitsch: buttons say "Play test tone", not "Unwrap the magic". The wooden base and dome proportions in `src/lib/globe.js` are the recognizable shape; scenes come and go inside it.

## Evidence on Hand

Real and verifiable in this repository: the running badge page (`src/App.svelte` on `@monos/ui`), the pure snow/audio/globe modules and their unit tests (`tests/snowbadge.test.mjs`, 8 checks), the production build into `dist/`, the screenshot in `docs/screenshots/main.png`, and the deployed site at <https://aa-blinov.github.io/snowbadge/>.

Not on hand, and not to be invented: any claim that exported PNGs animate in a README (they are still frames; the animation lives on pages that draw the canvas), user counts, or testimonials. There is no telemetry in the product.

## Product Principles

1. **The demo is one click from load.** No permission wall, no setup: the test tone proves the concept before the microphone is ever considered.
2. **Smooth beats loud.** The level is always smoothed asymmetric; a globe that strobes on every drum hit is a bug, not energy.
3. **Privacy by wiring.** The microphone graph ends at the analyser. If a future feature needs audio out, it earns a separate, explicit path.
4. **Built on the house kit.** Controls and themes come from `@monos/ui`, so SnowBadge looks like the rest of the collection; the canvas scene stays hand-drawn because it is the product, not chrome.
5. **A badge, not a dashboard.** Three scenes, two sliders, one export. New knobs must retire old ones.

## Accessibility & Inclusion

The level meter exposes `role="meter"` with a numeric value, status is text plus badge (not color alone), all controls are native buttons and sliders with labels, the canvas carries an aria-label describing what it shows, and the animation respects the volume the user sets since intensity is user-controlled. Known limits, stated honestly: the scene is a visual animation with no textual equivalent beyond labels, sensitivity starts at a default and can be lowered to near-static, and the test tone is audible by design, so it is stoppable in one click and never autoplays.
