# Architecture

SnowBadge splits into a pure simulation and drawing layer that Node can test, and a thin browser shell that owns the microphone, the speakers and the animation clock. The line between them is the level: one smoothed number in the range 0 to 1.

## The simulation

`snow.js` owns the weather. `createSnow` lays a fixed field of flakes from a seeded generator, so every load starts from the same sky and the tests can assert exact behavior. `stepSnow` integrates positions: fall speed grows with intensity, sideways sway grows faster, and flakes wrap at the bottom with a fresh x from a cheap recurrence. The density slider only chooses how many of the field are drawn (`visibleCount`); simulating the full field always costs the same and keeps the visible subset stable when density changes.

`audio.js` owns the signal math. `computeRMS` reduces analyser samples to a level, `toIntensity` applies the sensitivity knob, and `smoothLevel` smooths asymmetrically (about 60ms attack, 450ms release by default): hits register immediately, silence decays gently, and the globe never strobes. The test-tone songbook lives here too, as data: four public-domain holiday melodies (Jingle Bells, the yolochka song, Silent Night, We Wish You a Merry Christmas) as frequency and beat tables verified against published letter-note sources, looped by the shell. Switching songs mid-play restarts the tone from the top of the new melody.

## The drawing

`globe.js` exports one function, `drawGlobe(ctx, inputs)`, where inputs are the scene id, the snow array slice, the intensity and the time. Everything downstream of those inputs is deterministic, which buys two things: the exported PNG is a faithful still of the live animation rather than a screenshot taken at canvas convenience, and a frame can be reproduced in a test harness or a bug report by naming its inputs. The scene is drawn in a fixed 480 by 480 coordinate space; callers scale the transform for display density or export size.

Inside the dome the paint order is sky, back snow, ground, scene, front snow, then glass edge, highlight and the intensity-driven rim glow. The wooden base and plaque sit outside the clip so the badge reads as an object on a transparent background, which is what a README needs.

## The shell

`App.svelte` wires the browser parts. One AudioContext and one analyser serve both sources, with a deliberate asymmetry: the microphone connects only into the analyser (never to the destination, so it cannot play back through the speakers), while test-tone notes connect to the analyser and to a master gain leading to the output. Stopping disconnects the active source and stops mic tracks; leaving the page closes the context. The animation loop reads the analyser each frame, folds it through the pure level math, steps the snow, and paints. Controls are `@monos/ui` components (Button, Slider, SegmentedControl, Badge, Toaster) on the kit's Tailwind preset, the same stack as the sibling projects, and the export path re-renders `drawGlobe` offscreen at the chosen size instead of capturing the page canvas.

## Stack: Svelte plus the house kit

Svelte owns rendering and the kit owns the look, which keeps the framework out of the simulation: `src/lib/` stays plain dependency-free JavaScript that Node tests directly. Vite is only the dev server and bundler for `dist/`, which GitHub Pages deploys; the relative `base` keeps that bundle working under the `/snowbadge/` sub-path.
