# SnowBadge

A miniature snow globe badge for READMEs that listens: sing, clap or play music near your microphone and the snowfall, glass glow and scene lights react to the volume. No microphone connected? A built-in test tone does the job instead.

[![License](https://img.shields.io/badge/license-MIT-green)](LICENSE)
[![Live site](https://img.shields.io/badge/live_site-GitHub_Pages-blue)](https://aa-blinov.github.io/snowbadge/)

---

## Quick start

Hosted version: <https://aa-blinov.github.io/snowbadge/> — nothing to install. Press **Play test tone** for an instant demo, or **Use microphone** and make some noise. Audio is analyzed locally in your browser; nothing is recorded or uploaded.

From a clean machine, with Node 20 or newer:

```bash
npm install
npm run dev
```

Then open the local URL Vite prints (usually http://localhost:5173). The production build is `npm run build` into `dist/`, and `npm run preview` serves that build locally.

## What it does

- **Reacts to real sound.** The microphone feeds a Web Audio analyser; the smoothed RMS level drives snowfall speed and turbulence, a rim glow around the glass, a gentle shake on loud hits, and scene details such as the cabin window light and chimney smoke.
- **Synthetic test tone included.** Four holiday melodies synthesized with WebAudio (triangle-wave bells through the same analyser): pick Jingle Bells, «В лесу родилась ёлочка», Silent Night or We Wish You a Merry Christmas, so the badge dances with no mic connected and no permission prompt needed.
- **Three scenes.** Pine forest with a twinkling star, cozy cabin with a lit window and rising smoke, and a snowman with carrot nose and scarf. Switchable live.
- **Tune the reaction.** Sensitivity scales how much volume matters; snowfall density scales how many flakes are on stage. Both are sliders and apply immediately.
- **Export for your README.** Download a transparent PNG frame at 240px or 480px, and copy a markdown snippet that embeds it. The exported PNG is a still of the live globe (the animation itself runs on this page and in any page that draws the same canvas scene).
- **Light and dark themes.** Built from the house `@monos/ui` kit (gruvbox theme), remembered across visits.

## Screenshots

| Live globe |
| :---: |
| ![SnowBadge snow globe with pine trees, idle gentle snow](docs/screenshots/main.png) |

## Configuration

| Option | Default | What it does |
| --- | --- | --- |
| Sound source | Idle (gentle snow) | Microphone input, or the built-in test tone melody. Stop returns to idle. |
| Sensitivity | 1.0x (0.2x to 3x) | Multiplier on the measured RMS before it becomes scene intensity. |
| Snowfall | 70% | Share of the 220-flake field currently visible. |
| Scene | Pine | Pine forest, cabin, or snowman inside the dome. |
| Export size | 480px | PNG export at 240px or 480px with a transparent background. |

## How it works

Everything that can be computed without a browser lives in `src/lib/` and is unit tested under plain Node. `snow.js` is a seeded snowfall simulation (deterministic flakes, level-boosted fall speed and sway, wrap-around). `audio.js` is the level math: RMS from analyser samples, asymmetric smoothing (fast attack, slow release, so the globe settles instead of strobing), sensitivity mapping, and the test-tone melody table. `globe.js` draws one frame from pure inputs (scene, snow positions, intensity, time), which is what makes the exported PNG a faithful still of the live animation. `src/App.svelte` owns the browser side: the AudioContext graph (microphone into analyser only, never to the speakers; test tone into analyser and speakers), the requestAnimationFrame loop, and the `@monos/ui` controls.

## Development

```bash
npm ci              # bootstrap, from the committed lockfile
npm test            # unit tests for snow, level math and the melody
npm run check       # svelte-check over the Svelte sources
npm run build       # production build into dist/
npm run dev         # local development server
```

Before opening a pull request, also run the house-standard check from the `golden-repo` checkout (see `AGENTS.md`). CI runs the tests, the check and the build on every push and pull request; GitHub Pages deploys `dist/` from `main`.

## License

[MIT](LICENSE), © Alexander Blinov.
