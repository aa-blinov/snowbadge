// Canvas drawing for the badge scene. Pure with respect to its inputs:
// the same (scene, snow, intensity, time) always paints the same frame,
// which is what makes the exported PNG a faithful still of the live page.

export const GLOBE_SIZE = 480;
const CX = 240;
const CY = 238;
const R = 168;
const GROUND_Y = 372;

function triangle(ctx, x, y, w, h, fill) {
  ctx.beginPath();
  ctx.moveTo(x, y - h);
  ctx.lineTo(x - w / 2, y);
  ctx.lineTo(x + w / 2, y);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

function pine(ctx, x, baseY, s, tones) {
  ctx.fillStyle = '#6d4c2f';
  ctx.fillRect(x - 5 * s, baseY - 14 * s, 10 * s, 16 * s);
  triangle(ctx, x, baseY - 8 * s, 92 * s, 52 * s, tones[0]);
  triangle(ctx, x, baseY - 42 * s, 72 * s, 48 * s, tones[1]);
  triangle(ctx, x, baseY - 72 * s, 50 * s, 44 * s, tones[2]);
}

function star(ctx, x, y, size, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#b8bb26';
  ctx.beginPath();
  for (let i = 0; i < 8; i += 1) {
    const r = i % 2 === 0 ? size : size * 0.38;
    const a = (i * Math.PI) / 4 - Math.PI / 2;
    const px = x + Math.cos(a) * r;
    const py = y + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function ground(ctx) {
  ctx.beginPath();
  ctx.ellipse(CX, GROUND_Y + 14, 152, 30, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(251, 241, 199, 0.96)';
  ctx.fill();
}

function pineScene(ctx, intensity, timeSec) {
  pine(ctx, 158, GROUND_Y + 4, 0.62, ['#3f5a44', '#4c6b52', '#5b7d62']);
  pine(ctx, 322, GROUND_Y + 4, 0.62, ['#3f5a44', '#4c6b52', '#5b7d62']);
  pine(ctx, CX, GROUND_Y + 8, 1, ['#33513c', '#41664b', '#51785a']);
  const twinkle = 0.55 + 0.45 * Math.sin(timeSec * 2.2);
  star(ctx, CX, GROUND_Y - 122, 13 + intensity * 3, Math.min(1, twinkle + intensity * 0.5));
}

function cabinScene(ctx, intensity, timeSec) {
  // Smoke puffs rise with time and swell with the level.
  for (let i = 0; i < 3; i += 1) {
    const rise = ((timeSec * 14 + i * 18) % 54);
    ctx.beginPath();
    ctx.arc(292, 196 - rise, 6 + rise * 0.22 + intensity * 2, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(235, 219, 178, ${0.5 - rise * 0.008})`;
    ctx.fill();
  }
  ctx.fillStyle = '#8a5a3b';
  ctx.fillRect(182, 272, 116, 82);
  ctx.fillStyle = '#5d4030';
  ctx.fillRect(278, 218, 16, 34);
  ctx.beginPath();
  ctx.moveTo(164, 274);
  ctx.lineTo(240, 210);
  ctx.lineTo(316, 274);
  ctx.closePath();
  ctx.fillStyle = '#45403a';
  ctx.fill();
  ctx.strokeStyle = 'rgba(251, 241, 199, 0.95)';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(170, 270);
  ctx.lineTo(240, 214);
  ctx.lineTo(310, 270);
  ctx.stroke();
  ctx.fillStyle = '#4a3421';
  ctx.fillRect(228, 312, 24, 42);
  ctx.save();
  ctx.shadowColor = 'rgba(254, 204, 92, 0.9)';
  ctx.shadowBlur = 10 + intensity * 36;
  ctx.fillStyle = '#fecc5c';
  ctx.fillRect(196, 292, 24, 22);
  ctx.restore();
  ctx.fillStyle = '#3c3836';
  ctx.fillRect(206, 292, 3, 22);
  ctx.fillRect(196, 302, 24, 3);
  pine(ctx, 158, GROUND_Y + 6, 0.55, ['#3f5a44', '#4c6b52', '#5b7d62']);
}

function snowmanScene(ctx, intensity, timeSec) {
  // One shared bob offset for the whole figure: parts that drift apart
  // from each other read as broken, however small the gap.
  const by = Math.sin(timeSec * 2.4) * (1 + intensity * 4);
  const white = '#fbf1c7';
  const baseY = GROUND_Y - 4 + by;
  const midY = baseY - 64;
  const headY = baseY - 118;
  const neckY = headY + 23;
  ctx.fillStyle = white;
  ctx.beginPath();
  ctx.arc(CX, baseY - 38, 41, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(CX, midY, 31, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(CX, headY, 23, 0, Math.PI * 2);
  ctx.fill();
  // Stick arms, rooted inside the middle ball so they cannot detach.
  ctx.strokeStyle = '#6d4c2f';
  ctx.lineWidth = 3.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(CX - 20, midY + 2);
  ctx.lineTo(CX - 56, midY - 18);
  ctx.moveTo(CX - 47, midY - 12);
  ctx.lineTo(CX - 54, midY - 24);
  ctx.moveTo(CX - 48, midY - 13);
  ctx.lineTo(CX - 60, midY - 15);
  ctx.moveTo(CX + 20, midY + 2);
  ctx.lineTo(CX + 56, midY - 18);
  ctx.moveTo(CX + 47, midY - 12);
  ctx.lineTo(CX + 54, midY - 24);
  ctx.moveTo(CX + 48, midY - 13);
  ctx.lineTo(CX + 60, midY - 15);
  ctx.stroke();
  // Scarf: a filled band at the neck seam (a stroked ring leaves a hole
  // at the seam that reads as a mouth), clear of the face, plus a red
  // tail hanging on the chest, clear of the buttons.
  ctx.fillStyle = '#fb4934';
  ctx.beginPath();
  ctx.ellipse(CX, neckY, 20, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.translate(CX + 16, neckY + 4);
  ctx.rotate(0.15);
  ctx.fillStyle = '#fb4934';
  ctx.beginPath();
  ctx.roundRect(-5, 0, 11, 24, 5);
  ctx.fill();
  ctx.restore();
  // Coal eyes high on the head, carrot between them and the scarf,
  // buttons down the middle ball below the tail.
  ctx.fillStyle = '#3c3836';
  for (const dx of [-7, 7]) {
    ctx.beginPath();
    ctx.arc(CX + dx, headY - 6, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const dy of [10, 22]) {
    ctx.beginPath();
    ctx.arc(CX, midY + dy, 2.8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.beginPath();
  ctx.moveTo(CX + 13, headY - 3);
  ctx.lineTo(CX + 36, headY + 2);
  ctx.lineTo(CX + 13, headY + 7);
  ctx.closePath();
  ctx.fillStyle = '#fe8019';
  ctx.fill();
}

function drawSnow(ctx, flakes, from, to) {
  ctx.fillStyle = '#ffffff';
  for (let i = from; i < to && i < flakes.length; i += 1) {
    const f = flakes[i];
    ctx.globalAlpha = f.alpha;
    ctx.beginPath();
    ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

export function drawGlobe(ctx, { scene = 'pine', snow = [], intensity = 0, timeSec = 0 } = {}) {
  const level = Math.min(1, Math.max(0, intensity));
  ctx.clearRect(0, 0, GLOBE_SIZE, GLOBE_SIZE);
  ctx.save();
  ctx.translate(Math.sin(timeSec * 26) * level * 1.6, 0);

  // Wooden base the dome sits in.
  ctx.beginPath();
  ctx.moveTo(152, 390);
  ctx.lineTo(328, 390);
  ctx.lineTo(352, 452);
  ctx.lineTo(128, 452);
  ctx.closePath();
  const wood = ctx.createLinearGradient(0, 390, 0, 452);
  wood.addColorStop(0, '#8a5a3b');
  wood.addColorStop(1, '#5d3d24');
  ctx.fillStyle = wood;
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(CX, 390, 92, 12, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(251, 241, 199, 0.9)';
  ctx.fill();
  ctx.fillStyle = 'rgba(254, 204, 92, 0.85)';
  ctx.beginPath();
  ctx.roundRect(CX - 34, 414, 68, 20, 6);
  ctx.fill();

  // Everything inside the glass dome, clipped to it.
  ctx.save();
  ctx.beginPath();
  ctx.arc(CX, CY, R, 0, Math.PI * 2);
  ctx.clip();
  const sky = ctx.createRadialGradient(CX, CY - 80, 40, CX, CY, R);
  sky.addColorStop(0, 'rgba(69, 92, 124, 0.34)');
  sky.addColorStop(1, 'rgba(69, 92, 124, 0.06)');
  ctx.fillStyle = sky;
  ctx.fillRect(CX - R, CY - R, R * 2, R * 2);

  const halfway = Math.ceil(snow.length / 2);
  drawSnow(ctx, snow, 0, halfway);
  ground(ctx);
  if (scene === 'cabin') cabinScene(ctx, level, timeSec);
  else if (scene === 'snowman') snowmanScene(ctx, level, timeSec);
  else pineScene(ctx, level, timeSec);
  drawSnow(ctx, snow, halfway, snow.length);

  ctx.restore();

  // Glass edge, highlight, and the level-driven rim glow.
  ctx.beginPath();
  ctx.arc(CX, CY, R, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.42)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(CX - 62, CY - 88, 34, 16, -0.6, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(CX, CY, R + 6, 0, Math.PI * 2);
  ctx.strokeStyle = `rgba(254, 128, 25, ${0.12 + level * 0.6})`;
  ctx.lineWidth = 2 + level * 4;
  ctx.stroke();

  ctx.restore();
}
