<script>
  import { Badge, Button, SegmentedControl, SelectField, Slider, Toaster, toast } from '@monos/ui';
  import { Check, Copy, Download, Mic, Moon, Play, Square, Sun } from 'lucide-svelte';
  import { onDestroy, onMount } from 'svelte';
  import { GLOBE_SIZE, drawGlobe } from './lib/globe.js';
  import { createSnow, stepSnow, visibleCount } from './lib/snow.js';
  import { SONGS, computeRMS, smoothLevel, songById, toIntensity } from './lib/audio.js';

  const MODE_KEY = 'snowbadge:mode';
  const SNOW_TOTAL = 220;

  let mode = typeof document !== 'undefined' ? document.documentElement.getAttribute('data-mode') || 'dark' : 'dark';
  let canvasEl = null;
  let rafId = null;
  let lastTs = 0;
  let startTs = 0;

  // Audio graph. The analyser is deliberately never wired to the output:
  // only the test tone reaches the speakers, the microphone path ends at
  // the analyser so a live mic cannot feed back through the page.
  let audioCtx = null;
  let analyser = null;
  let micStream = null;
  let micSource = null;
  let toneTimer = null;
  let toneGain = null;
  let toneNodes = [];
  let sourceKind = null; // null | 'mic' | 'tone'
  let level = 0; // smoothed 0..1 intensity driving the scene
  const timeData = new Float32Array(2048);

  let scene = 'pine';
  let sensitivity = 1;
  let snowfall = 70; // percent of the full field
  let exportSize = '480';
  let copiedMd = false;
  let songId = 'jingle-bells';
  const songOptions = SONGS.map((song) => ({ value: song.id, label: song.title }));

  const sceneOptions = [
    { value: 'pine', label: 'Pine' },
    { value: 'cabin', label: 'Cabin' },
    { value: 'snowman', label: 'Snowman' },
  ];
  const sizeOptions = [
    { value: '240', label: '240px' },
    { value: '480', label: '480px' },
  ];

  let snow = createSnow(SNOW_TOTAL, GLOBE_SIZE, GLOBE_SIZE);

  $: statusTone = sourceKind === 'mic' ? 'accent' : sourceKind === 'tone' ? 'success' : 'neutral';
  $: statusLabel = sourceKind === 'mic' ? 'Microphone live' : sourceKind === 'tone' ? 'Test tone playing' : 'Idle, gentle snow';

  function ensureContext() {
    if (!audioCtx) {
      audioCtx = new AudioContext();
      analyser = audioCtx.createAnalyser();
      analyser.fftSize = 2048;
    }
    if (audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
  }

  function stopAudio() {
    if (toneTimer) {
      clearInterval(toneTimer);
      toneTimer = null;
    }
    for (const node of toneNodes) {
      try {
        node.disconnect();
      } catch {
        // Already stopped.
      }
    }
    toneNodes = [];
    if (toneGain) {
      toneGain.disconnect();
      toneGain = null;
    }
    if (micSource) {
      micSource.disconnect();
      micSource = null;
    }
    if (micStream) {
      for (const track of micStream.getTracks()) track.stop();
      micStream = null;
    }
    sourceKind = null;
  }

  async function startMic() {
    stopAudio();
    const ctx = ensureContext();
    try {
      micStream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
      });
    } catch {
      toast({ title: 'Microphone unavailable', description: 'Permission denied or no input device. The test tone works without one.', tone: 'danger', duration: 4000 });
      return;
    }
    micSource = ctx.createMediaStreamSource(micStream);
    micSource.connect(analyser);
    sourceKind = 'mic';
  }

  function playToneNote(freq, startAt, durSec) {
    if (!freq) return;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'triangle';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, startAt);
    gain.gain.exponentialRampToValueAtTime(0.22, startAt + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, startAt + Math.max(0.08, durSec * 0.95));
    osc.connect(gain);
    gain.connect(analyser);
    gain.connect(toneGain);
    osc.start(startAt);
    osc.stop(startAt + durSec + 0.05);
    toneNodes.push(osc, gain);
    if (toneNodes.length > 240) toneNodes.splice(0, 80);
  }

  function startTone() {
    stopAudio();
    const ctx = ensureContext();
    toneGain = ctx.createGain();
    toneGain.gain.value = 0.9;
    toneGain.connect(ctx.destination);
    const song = songById(songId);
    const beatSec = 60 / song.bpm;
    let index = 0;
    let nextAt = ctx.currentTime + 0.08;
    const schedule = () => {
      while (nextAt < ctx.currentTime + 0.35) {
        const [freq, beats] = song.notes[index % song.notes.length];
        playToneNote(freq, nextAt, beats * beatSec);
        nextAt += beats * beatSec;
        index += 1;
      }
    };
    schedule();
    toneTimer = setInterval(schedule, 120);
    sourceKind = 'tone';
  }

  // Switching songs mid-play restarts the tone from the top of the new
  // melody instead of splicing it into the middle of the old one.
  function onSongChange() {
    if (sourceKind !== 'tone') return;
    stopAudio();
    startTone();
  }

  function readLevel(dtSec) {
    let target = 0;
    if (analyser && sourceKind) {
      analyser.getFloatTimeDomainData(timeData);
      target = toIntensity(computeRMS(timeData), sensitivity);
    }
    level = smoothLevel(level, target, dtSec);
  }

  function frame(ts) {
    rafId = requestAnimationFrame(frame);
    if (!canvasEl) return;
    if (!lastTs) {
      lastTs = ts;
      startTs = ts;
    }
    const dtMs = ts - lastTs;
    lastTs = ts;
    const dtSec = Math.min(dtMs, 100) / 1000;
    readLevel(dtSec);
    stepSnow(snow, dtMs, level, GLOBE_SIZE, GLOBE_SIZE, (ts - startTs) / 1000);
    const ctx = canvasEl.getContext('2d');
    ctx.setTransform(canvasEl.width / GLOBE_SIZE, 0, 0, canvasEl.width / GLOBE_SIZE, 0, 0);
    drawGlobe(ctx, {
      scene,
      snow: snow.slice(0, visibleCount(SNOW_TOTAL, snowfall / 100)),
      intensity: level,
      timeSec: (ts - startTs) / 1000,
    });
  }

  onMount(() => {
    rafId = requestAnimationFrame(frame);
  });

  onDestroy(() => {
    if (rafId) cancelAnimationFrame(rafId);
    stopAudio();
    if (audioCtx) audioCtx.close().catch(() => {});
  });

  function downloadPng() {
    const size = Number(exportSize);
    const offscreen = document.createElement('canvas');
    offscreen.width = size;
    offscreen.height = size;
    const ctx = offscreen.getContext('2d');
    ctx.setTransform(size / GLOBE_SIZE, 0, 0, size / GLOBE_SIZE, 0, 0);
    drawGlobe(ctx, {
      scene,
      snow: snow.slice(0, visibleCount(SNOW_TOTAL, snowfall / 100)),
      intensity: level,
      timeSec: performance.now() / 1000,
    });
    offscreen.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'snowbadge.png';
      link.click();
      URL.revokeObjectURL(url);
      toast({ title: `Downloaded snowbadge.png (${size}px)`, duration: 1800 });
    }, 'image/png');
  }

  async function copyMarkdown() {
    const text = `<p align="center">\n  <img src="snowbadge.png" width="${exportSize}" alt="Animated snow globe badge" />\n</p>`;
    let ok = false;
    try {
      await navigator.clipboard.writeText(text);
      ok = true;
    } catch {
      const area = document.createElement('textarea');
      area.value = text;
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.append(area);
      area.select();
      try {
        ok = document.execCommand('copy');
      } catch {
        ok = false;
      }
      area.remove();
    }
    copiedMd = ok;
    if (ok) setTimeout(() => (copiedMd = false), 1800);
    toast(ok ? { title: 'Markdown snippet copied', duration: 1800 } : { title: 'Clipboard blocked', tone: 'danger', duration: 2000 });
  }

  function toggleMode() {
    mode = mode === 'light' ? 'dark' : 'light';
    const root = document.documentElement;
    root.classList.add('theme-switching');
    root.setAttribute('data-mode', mode);
    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('theme-switching')));
    try {
      localStorage.setItem(MODE_KEY, mode);
    } catch {
      // Ignore storage errors
    }
  }
</script>

<div class="flex min-h-screen flex-col bg-canvas font-mono text-ink">
  <header class="border-b border-line bg-canvas px-3 py-2.5 sm:px-5">
    <div class="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
      <div class="flex min-w-0 items-center gap-2.5">
        <span class="text-sm font-semibold sm:text-base">snowbadge</span>
        <span class="hidden text-xs text-ink-faint md:inline">| Animated Globe Badge (Audio-Reactive)</span>
      </div>
      <Button variant="secondary" size="sm" class="px-2" on:click={toggleMode} aria-label="Toggle color mode" title="Toggle light / dark">
        {#if mode === 'light'}
          <Moon class="h-3.5 w-3.5" />
        {:else}
          <Sun class="h-3.5 w-3.5" />
        {/if}
      </Button>
    </div>
  </header>

  <main class="mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 gap-4 px-3 py-4 sm:px-5 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
    <section class="rounded-ui border border-line bg-surface p-4 sm:p-5" aria-label="Snow globe preview">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h1 class="text-xs font-semibold uppercase tracking-wider">Your badge, live</h1>
        <Badge tone={statusTone} dot>{statusLabel}</Badge>
      </div>
      <div class="mt-3 flex justify-center rounded-ui bg-canvas p-4">
        <canvas bind:this={canvasEl} width="720" height="720" class="h-auto w-full max-w-[520px]" aria-label="Animated snow globe. Snowfall speeds up and the globe glows with the audio level."></canvas>
      </div>
      <div class="mt-4">
        <div class="flex items-center justify-between text-xs text-ink-soft tabular-nums">
          <span>Audio level</span>
          <span>{Math.round(level * 100)}%</span>
        </div>
        <div class="mt-1.5 h-2.5 overflow-hidden rounded-full border border-line bg-canvas" role="meter" aria-label="Audio level" aria-valuemin="0" aria-valuemax="100" aria-valuenow={Math.round(level * 100)}>
          <div class="h-full bg-warning transition-[width] duration-75" style="width: {level * 100}%;"></div>
        </div>
      </div>
    </section>

    <aside class="space-y-4">
      <section class="rounded-ui border border-line bg-surface p-4" aria-label="Audio source">
        <h2 class="text-xs font-semibold uppercase tracking-wider">Sound source</h2>
        <p class="mt-2 text-xs leading-relaxed text-ink-faint">
          Sing, clap or play music near the mic, or use the built-in test tone when no microphone is connected.
          Audio is analyzed locally in your browser and never uploaded or recorded.
        </p>
        <div class="mt-3">
          <SelectField label="Test-tone song" variant="boxed" size="sm" options={songOptions} bind:value={songId} on:change={onSongChange} />
        </div>
        <div class="mt-3 flex gap-2">
          <Button variant="primary" size="sm" class="flex-1" on:click={startMic} disabled={sourceKind === 'mic'}>
            <Mic class="h-3.5 w-3.5" />
            <span>Use microphone</span>
          </Button>
          <Button variant="secondary" size="sm" class="flex-1" on:click={startTone} disabled={sourceKind === 'tone'}>
            <Play class="h-3.5 w-3.5" />
            <span>Play test tone</span>
          </Button>
        </div>
        <Button variant="danger" size="sm" full class="mt-2" on:click={stopAudio} disabled={!sourceKind}>
          <Square class="h-3.5 w-3.5" />
          <span>Stop</span>
        </Button>
        <div class="mt-4 space-y-3">
          <Slider label="Sensitivity" bind:value={sensitivity} min={0.2} max={3} step={0.1} format={(v) => `${v.toFixed(1)}x`} />
          <Slider label="Snowfall" bind:value={snowfall} min={0} max={100} step={5} format={(v) => `${v}%`} />
        </div>
      </section>

      <section class="rounded-ui border border-line bg-surface p-4" aria-label="Scene">
        <h2 class="text-xs font-semibold uppercase tracking-wider">Scene</h2>
        <div class="mt-2.5">
          <SegmentedControl options={sceneOptions} bind:value={scene} label="Globe scene" size="sm" full />
        </div>
      </section>

      <section class="rounded-ui border border-line bg-surface p-4" aria-label="Export for README">
        <h2 class="text-xs font-semibold uppercase tracking-wider">Export for your README</h2>
        <p class="mt-2 text-xs leading-relaxed text-ink-faint">
          Download a transparent PNG frame at the size you want to ship, then paste the markdown snippet.
          The PNG is a still of the live globe; the animation itself runs here and in any page that embeds the canvas.
        </p>
        <div class="mt-3 flex items-center gap-2">
          <SegmentedControl options={sizeOptions} bind:value={exportSize} label="Export size" size="sm" />
          <Button variant="primary" size="sm" class="flex-1" on:click={downloadPng}>
            <Download class="h-3.5 w-3.5" />
            <span>Download PNG</span>
          </Button>
        </div>
        <Button variant="secondary" size="sm" full class="mt-2" on:click={copyMarkdown}>
          {#if copiedMd}
            <Check class="h-3.5 w-3.5" />
          {:else}
            <Copy class="h-3.5 w-3.5" />
          {/if}
          <span>{copiedMd ? 'Copied' : 'Copy markdown'}</span>
        </Button>
      </section>
    </aside>
  </main>

  <footer class="px-5 pb-4 text-center text-xs text-ink-faint">
    Snow, scene and glow are drawn on Canvas every frame from the smoothed audio level. No audio leaves this page.
  </footer>

  <Toaster position="bottom-right" />
</div>
