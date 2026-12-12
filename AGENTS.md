# AGENTS.md — agent context for `snowbadge`

SnowBadge is a miniature animated snow-globe badge for READMEs: a Canvas scene (pine forest, cabin or snowman) whose snowfall, glow and shake react smoothly to microphone or WebAudio volume. A built-in synthesized test tone demos the reaction when no microphone is connected. Export is a transparent PNG plus a markdown snippet.

## Run / build / test

```bash
npm ci                            # install from the committed lockfile (Node >= 20)
npm run dev                       # Vite dev server
npm test                          # node tests/snowbadge.test.mjs
npm run check                     # svelte-check over src/**/*.svelte
npm run build                     # production build into dist/
npm run preview                   # serve the production build locally
python ../golden-repo/scripts/housecheck.py --strict .   # house standard check
```

On this machine the sibling `golden-repo` directory is empty and the standard lives in `../_ref/golden-repo`, so the local command is `python ../_ref/golden-repo/scripts/housecheck.py --strict .`. In CI the pinned `house-style` workflow runs the same checker from `aa-blinov/golden-repo`.

## Where things live

| Path | What it is |
| --- | --- |
| `src/lib/snow.js` | Pure seeded snowfall simulation: flake field, integration step, density clamp. No DOM. |
| `src/lib/audio.js` | Pure level math: RMS, asymmetric smoothing, sensitivity mapping, test-tone songbook (four public-domain holiday melodies as note tables). No DOM. |
| `src/lib/globe.js` | Pure-with-inputs Canvas drawing: dome, base, three scenes, snow layers, level glow. One function, `drawGlobe`. |
| `src/App.svelte` | The browser side: AudioContext graph (mic and test tone), animation loop, `@monos/ui` controls, PNG export, theme toggle. |
| `src/app.css` | Kit styles import plus Tailwind directives and the theme-switch guard. |
| `src/main.js` | Mounts `App.svelte`. Nothing else. |
| `tests/snowbadge.test.mjs` | Plain-Node unit tests for snow, level math and the melody. |

## Commands

- `npm run dev` starts the Vite dev server.
- `npm test` runs the unit tests directly with Node, no bundling.
- `npm run check` runs `svelte-check`.
- `npm run build` produces the production bundle in `dist/` for GitHub Pages.

## Traps

- **The microphone must never reach the speakers.** In `App.svelte` the analyser is deliberately left unconnected to the destination; only the test tone gets a gain node to the output. Wiring the mic through would feed back through the user's speakers.
- **Smoothing is asymmetric on purpose.** Attack is fast (hits land), release is slow (the globe settles). Making both fast strobes; making both slow feels drunk. The constants are pinned by tests.
- **The test tone must stay permission-free.** It synthesizes through the same analyser as the mic, so it works with no device and no prompt. Do not gate it behind getUserMedia or a muted-by-default master gain that nobody can raise.
- **AudioContext starts on a gesture.** Browsers suspend it until a click; both start buttons call `ensureContext()` inside their handlers. Creating the context at module scope would leave it suspended forever.
- **Export re-renders, it does not screenshot.** `downloadPng` draws the same `drawGlobe` inputs onto an offscreen canvas at the chosen size. If a visual change bypasses `drawGlobe`, the PNG will silently diverge from the live badge.
- **`@monos/ui` comes from GitHub**, as in `pixel-font-lab`: `"@monos/ui": "github:aa-blinov/monos-ui"`. `npm ci` fetches it in CI without credentials (the sibling projects prove the workflow), but a local npm configured with `allow-git: none` refuses git dependencies; install with `npm install --allow-git all` there.
- **Reach for a kit component before hand-rolling.** Custom markup stays for the canvas, the level meter bar and the ticks; a second lookalike slider next to the kit one is a defect.

## Style / safety rails

- **Comments explain *why*, never *what*.**
- **No emojis**, in any file. The house style bans them and the checker fails the build.
- **Audio stays in the browser.** No recording, no upload, no network with sample data. The mic track stops when the user presses Stop or leaves.
- **Keep `src/lib/` DOM-free** (globe.js takes a context, it never queries one) so `npm test` runs under plain Node.
