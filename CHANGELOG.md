# Changelog

All notable changes to SnowBadge. Versions are ordered newest first.

## [Unreleased]

### Added

- Test-tone song selector with four public-domain holiday melodies: Jingle Bells, V lesu rodilas yolochka, Silent Night and We Wish You a Merry Christmas. Switching songs while the tone plays restarts it from the top of the new melody.

## 0.1.0 (2026-12-12)

### Added

- Animated Canvas snow globe badge with a seeded snowfall simulation: flakes fall, sway and wrap, with back and front layers around the scene.
- Audio reaction from two sources into one smoothed level: microphone input via getUserMedia and WebAudio analyser, or a built-in synthesized test-tone melody that needs no permission and no microphone.
- Scene intensity follows the level: snowfall speed and turbulence, glass rim glow, a subtle shake on loud hits, twinkling star, cabin window glow and chimney smoke.
- Three scenes (pine forest, cozy cabin, snowman) switchable live, plus sensitivity and snowfall density sliders and a live level meter with source status.
- README export: transparent PNG at 240px or 480px rendered from the same scene inputs as the live canvas, and a one-click markdown snippet.
- Unit tests for the snow simulation, level smoothing and melody. Built on the house `@monos/ui` kit with light/dark themes, GitHub Pages deployment, and the house-standard repository layout from day one.
