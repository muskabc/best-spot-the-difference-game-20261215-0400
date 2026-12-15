// main.js — The Twinlight Gallery: a spot-the-difference game.
//
// Six pairs of paintings hang in a quiet gallery. Each twin hides a handful
// of changes; find them all before your mistakes run out. Click either
// picture (or steer the reticle with the keyboard), spend hints wisely,
// and hold the brass lens up to anything suspicious.
//
// The pictures themselves are painted once into off-screen canvases by
// scenes.js; this file owns the game around them: state, scoring, the
// gallery wall, effects, input and the deterministic ?shot= poses used
// for screenshots.

import { Painter, PANEL_W, PANEL_H } from './paint.js';
import { SCENES } from './scenes.js';
import { GalleryAudio } from './audio.js';

const W = 1600;
const H = 1000;
const PANELS = [
  { x: 36, y: 168 },
  { x: 824, y: 168 },
];
const MAX_MISTAKES = 6;
const MAX_HINTS = 3;

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = W;
canvas.height = H;
const statusEl = document.getElementById('status');

const audio = new GalleryAudio();
const params = new URLSearchParams(location.search);
const shot = params.get('shot'); // deterministic screenshot poses, or null

// ------------------------------------------------------------------ state
const game = {
  screen: 'menu', // menu | playing | paused | won | lost
  sceneIndex: 0,
  found: new Set(),
  foundAt: new Map(), // diff id -> timestamp, for the ring animation
  mistakes: 0,
  hintsLeft: MAX_HINTS,
  hintId: null,
  hintUntil: 0,
  score: 0,
  streak: 0,
  bestStreak: 0,
  elapsed: 0, // seconds in this picture
  message: '',
  mouse: { x: -100, y: -100, down: false },
  reticle: { panel: 0, x: PANEL_W / 2, y: PANEL_H / 2, visible: false },
  lensOn: false,
  lensHeld: false, // right mouse button held
  misses: [], // {panel, x, y, until}
  floaters: [], // {panel, x, y, text, born}
  sparks: [], // {panel, x, y, vx, vy, born, colour}
  shakeUntil: 0,
  winBonus: 0,
  starsEarned: 0,
  buttons: [], // rebuilt every frame: {x, y, w, h, action, label}
  progress: loadProgress(),
};

function loadProgress() {
  try {
    const raw = localStorage.getItem('twinlight-progress');
    if (raw) return JSON.parse(raw);
  } catch { /* private mode: progress simply does not persist */ }
  return { stars: {}, best: {} };
}

function saveProgress() {
  try {
    localStorage.setItem('twinlight-progress', JSON.stringify(game.progress));
  } catch { /* see above */ }
}

function scene() {
  return SCENES[game.sceneIndex];
}

function remaining() {
  return scene().diffs.length - game.found.size;
}

// ------------------------------------------------------- painting the twins
const pictureCache = new Map();

function picture(sceneIndex, variant) {
  const key = `${sceneIndex}:${variant}`;
  if (!pictureCache.has(key)) {
    const sc = SCENES[sceneIndex];
    const c = document.createElement('canvas');
    c.width = PANEL_W;
    c.height = PANEL_H;
    const g = c.getContext('2d');
    g.save();
    g.beginPath();
    g.rect(0, 0, PANEL_W, PANEL_H);
    g.clip();
    sc.draw(new Painter(g, variant, sc.seed));
    g.restore();
    pictureCache.set(key, c);
  }
  return pictureCache.get(key);
}

// ------------------------------------------------------------------- flow
function startScene(index) {
  game.sceneIndex = index;
  game.screen = 'playing';
  game.found = new Set();
  game.foundAt = new Map();
  game.mistakes = 0;
  game.hintsLeft = MAX_HINTS;
  game.hintId = null;
  game.score = 0;
  game.streak = 0;
  game.bestStreak = 0;
  game.elapsed = 0;
  game.misses = [];
  game.floaters = [];
  game.sparks = [];
  game.winBonus = 0;
  game.reticle = { panel: 0, x: PANEL_W / 2, y: PANEL_H / 2, visible: false };
  game.message = `${scene().title} — ${scene().diffs.length} differences hide in the twin. Click either picture.`;
  announce(game.message);
  audio.stopPad();
}

function toMenu() {
  game.screen = 'menu';
  game.message = '';
  audio.startPad();
}

function finishPicture() {
  const heartsLeft = MAX_MISTAKES - game.mistakes;
  game.winBonus = heartsLeft * 100 + Math.max(0, 420 - Math.floor(game.elapsed)) * 2;
  game.score += game.winBonus;
  const hintsUsed = MAX_HINTS - game.hintsLeft;
  game.starsEarned = game.mistakes <= 1 && hintsUsed <= 1 ? 3 : game.mistakes <= 3 ? 2 : 1;
  const id = scene().id;
  game.progress.stars[id] = Math.max(game.progress.stars[id] || 0, game.starsEarned);
  game.progress.best[id] = Math.max(game.progress.best[id] || 0, game.score);
  saveProgress();
  game.screen = 'won';
  audio.win();
  announce(`Picture complete. Score ${game.score}.`);
}

function markAt(panel, x, y) {
  if (game.screen !== 'playing') return;
  const now = nowMs();
  // nearest unfound difference whose circle covers the point
  let best = null;
  let bestDist = Infinity;
  for (const d of scene().diffs) {
    if (game.found.has(d.id)) continue;
    const dist = Math.hypot(x - d.x, y - d.y);
    if (dist <= d.r && dist < bestDist) {
      best = d;
      bestDist = dist;
    }
  }
  // clicking an already-found ring is not a mistake
  if (!best) {
    for (const d of scene().diffs) {
      if (game.found.has(d.id) && Math.hypot(x - d.x, y - d.y) <= d.r) {
        game.message = `Already found: ${d.label.toLowerCase()}. ${remaining()} to go.`;
        return;
      }
    }
  }
  if (best) {
    game.found.add(best.id);
    game.foundAt.set(best.id, now);
    if (game.hintId === best.id) game.hintId = null;
    game.streak += 1;
    game.bestStreak = Math.max(game.bestStreak, game.streak);
    const points = 100 + (game.streak - 1) * 30;
    game.score += points;
    game.floaters.push({ panel, x: best.x, y: best.y - 30, text: `+${points}`, born: now });
    burst(panel, best.x, best.y);
    audio.found(game.streak - 1);
    if (remaining() === 0) {
      game.message = `Found: ${best.label}. That was the last one!`;
      finishPicture();
    } else {
      game.message = `Found: ${best.label}. ${remaining()} still hiding.`;
    }
    announce(game.message);
  } else {
    game.mistakes += 1;
    game.streak = 0;
    game.score = Math.max(0, game.score - 75);
    game.elapsed += 10; // ten-second penalty, shown in the clock
    game.misses.push({ panel, x, y, until: now + 900 });
    game.shakeUntil = now + 320;
    audio.missed();
    if (game.mistakes >= MAX_MISTAKES) {
      game.screen = 'lost';
      audio.lose();
      game.message = 'Too many wrong guesses — the gallery lights dim.';
    } else {
      game.message = `Nothing there. +10s, and ${MAX_MISTAKES - game.mistakes} mistakes left.`;
    }
    announce(game.message);
  }
}

function burst(panel, x, y) {
  const now = nowMs();
  const colours = ['#ffd98a', '#7fe0c3', '#ef7fa8', '#fff3d8'];
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI * 2 + Math.random() * 0.3;
    const speed = 60 + Math.random() * 150;
    game.sparks.push({
      panel, x, y,
      vx: Math.cos(a) * speed,
      vy: Math.sin(a) * speed - 40,
      born: now,
      colour: colours[i % colours.length],
    });
  }
}

function useHint() {
  if (game.screen !== 'playing' || game.hintsLeft <= 0) return;
  const left = scene().diffs.filter((d) => !game.found.has(d.id));
  if (!left.length) return;
  const pick = left[Math.floor(Math.random() * left.length)];
  game.hintsLeft -= 1;
  game.hintId = pick.id;
  game.hintUntil = nowMs() + 2600;
  game.score = Math.max(0, game.score - 150);
  game.message = 'The curator taps the glass near one of them… (−150)';
  audio.hint();
  announce('Hint shown.');
}

function announce(text) {
  statusEl.textContent = text;
}

// In shot mode the clock is frozen so screenshots are identical every run.
function nowMs() {
  return shot ? 60000 : performance.now();
}

function fmtTime(seconds) {
  const s = Math.floor(seconds);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

// ------------------------------------------------------------------ input
function fitCanvas() {
  const scale = Math.min(innerWidth / W, innerHeight / H);
  canvas.style.width = `${Math.floor(W * scale)}px`;
  canvas.style.height = `${Math.floor(H * scale)}px`;
  canvas.style.left = `${Math.floor((innerWidth - W * scale) / 2)}px`;
  canvas.style.top = `${Math.floor((innerHeight - H * scale) / 2)}px`;
  canvas.style.position = 'fixed';
}
addEventListener('resize', fitCanvas);
fitCanvas();

function toGame(ev) {
  const r = canvas.getBoundingClientRect();
  return {
    x: ((ev.clientX - r.left) / r.width) * W,
    y: ((ev.clientY - r.top) / r.height) * H,
  };
}

function panelAt(x, y) {
  for (let i = 0; i < 2; i++) {
    const p = PANELS[i];
    if (x >= p.x && x <= p.x + PANEL_W && y >= p.y && y <= p.y + PANEL_H) {
      return { panel: i, x: x - p.x, y: y - p.y };
    }
  }
  return null;
}

canvas.addEventListener('pointermove', (ev) => {
  const pos = toGame(ev);
  game.mouse.x = pos.x;
  game.mouse.y = pos.y;
});

canvas.addEventListener('pointerdown', (ev) => {
  audio.wake();
  const pos = toGame(ev);
  game.mouse.x = pos.x;
  game.mouse.y = pos.y;
  if (ev.button === 2) {
    game.lensHeld = true;
    return;
  }
  // buttons first, pictures second
  for (const b of game.buttons) {
    if (pos.x >= b.x && pos.x <= b.x + b.w && pos.y >= b.y && pos.y <= b.y + b.h) {
      audio.click();
      b.action();
      return;
    }
  }
  const hit = panelAt(pos.x, pos.y);
  if (hit && game.screen === 'playing') {
    game.reticle.visible = false;
    markAt(hit.panel, hit.x, hit.y);
  }
});

addEventListener('pointerup', () => {
  game.lensHeld = false;
});
canvas.addEventListener('contextmenu', (ev) => ev.preventDefault());

addEventListener('keydown', (ev) => {
  audio.wake();
  const key = ev.key;
  const lower = key.toLowerCase();
  if (game.screen === 'menu') {
    const n = parseInt(key, 10);
    if (n >= 1 && n <= SCENES.length) startScene(n - 1);
    if (lower === 'm') audio.toggleMute();
    return;
  }
  if (game.screen === 'won' || game.screen === 'lost') {
    if (key === 'Enter' || key === ' ') {
      if (game.screen === 'won' && game.sceneIndex < SCENES.length - 1) startScene(game.sceneIndex + 1);
      else startScene(game.sceneIndex);
    }
    if (key === 'Escape') toMenu();
    return;
  }
  // playing or paused
  if (lower === 'p' || key === 'Escape') {
    if (game.screen === 'playing' && key === 'Escape' && ev.shiftKey) toMenu();
    else game.screen = game.screen === 'paused' ? 'playing' : 'paused';
    return;
  }
  if (game.screen !== 'playing') return;
  const step = ev.shiftKey ? 52 : 20;
  const r = game.reticle;
  const moves = {
    ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step],
    a: [-step, 0], d: [step, 0], w: [0, -step], s: [0, step],
  };
  if (moves[key] || moves[lower]) {
    const [dx, dy] = moves[key] || moves[lower];
    r.x = Math.max(8, Math.min(PANEL_W - 8, r.x + dx));
    r.y = Math.max(8, Math.min(PANEL_H - 8, r.y + dy));
    r.visible = true;
    ev.preventDefault();
  } else if (key === 'Enter' || key === ' ') {
    r.visible = true;
    markAt(r.panel, r.x, r.y);
    ev.preventDefault();
  } else if (key === 'Tab' || lower === 'q') {
    r.panel = 1 - r.panel;
    r.visible = true;
    ev.preventDefault();
  } else if (lower === 'h') {
    useHint();
  } else if (lower === 'l' || lower === 'v') {
    game.lensOn = !game.lensOn;
  } else if (lower === 'r') {
    startScene(game.sceneIndex);
  } else if (lower === 'm') {
    audio.toggleMute();
  } else {
    const n = parseInt(key, 10);
    if (n >= 1 && n <= SCENES.length) startScene(n - 1);
  }
});

// ------------------------------------------------------------- UI drawing
function rr(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(str, x, y, size, fill, align = 'center', weight = 700, font = 'Georgia, serif') {
  ctx.fillStyle = fill;
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function button(x, y, w, h, label, action, opts = {}) {
  const hover = game.mouse.x >= x && game.mouse.x <= x + w && game.mouse.y >= y && game.mouse.y <= y + h;
  rr(x, y, w, h, h / 2);
  ctx.fillStyle = opts.primary ? (hover ? '#e8a35c' : '#d98a4a') : hover ? 'rgba(255,240,214,0.24)' : 'rgba(255,240,214,0.12)';
  ctx.fill();
  ctx.strokeStyle = opts.primary ? '#f2c98a' : 'rgba(255,226,180,0.45)';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(label, x + w / 2, y + h / 2 + 1, opts.size || 21, opts.primary ? '#33231a' : '#f7ecd2', 'center', 700, 'Verdana, sans-serif');
  if (!opts.disabled) game.buttons.push({ x, y, w, h, action, label });
}

function drawWall() {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#241a38');
  g.addColorStop(0.72, '#2e2147');
  g.addColorStop(1, '#1a1228');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  // faint damask dots on the gallery wall
  ctx.fillStyle = 'rgba(255,226,180,0.05)';
  for (let y = 34; y < H - 60; y += 54) {
    for (let x = 34 + ((y / 54) % 2) * 27; x < W; x += 54) {
      ctx.beginPath();
      ctx.arc(x, y, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // picture lights glow from above
  for (const cx of [406, 1194]) {
    const glow = ctx.createRadialGradient(cx, 120, 40, cx, 120, 560);
    glow.addColorStop(0, 'rgba(255,214,150,0.20)');
    glow.addColorStop(1, 'rgba(255,214,150,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(cx - 560, 0, 1120, 760);
  }
  // skirting board and floor
  ctx.fillStyle = '#171021';
  ctx.fillRect(0, H - 46, W, 46);
  ctx.fillStyle = 'rgba(255,226,180,0.16)';
  ctx.fillRect(0, H - 48, W, 3);
}

function drawFrame(panelIndex, shakeX) {
  const p = PANELS[panelIndex];
  const sc = scene();
  const x = p.x - 16 + shakeX;
  const y = p.y - 16;
  const w = PANEL_W + 32;
  const h = PANEL_H + 32;
  // drop shadow, gilt frame, cream mat
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  rr(x + 8, y + 14, w, h, 10);
  ctx.fill();
  rr(x, y, w, h, 10);
  ctx.fillStyle = sc.frame;
  ctx.fill();
  rr(x + 5, y + 5, w - 10, h - 10, 8);
  ctx.strokeStyle = 'rgba(242,201,138,0.85)';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#f7ecd2';
  ctx.fillRect(p.x - 7 + shakeX, p.y - 7, PANEL_W + 14, PANEL_H + 14);
  ctx.drawImage(picture(game.sceneIndex, panelIndex), p.x + shakeX, p.y);
  // a whisper of glass glare
  const glare = ctx.createLinearGradient(p.x + shakeX, p.y, p.x + shakeX + 420, p.y + PANEL_H);
  glare.addColorStop(0, 'rgba(255,255,255,0.07)');
  glare.addColorStop(0.35, 'rgba(255,255,255,0)');
  ctx.fillStyle = glare;
  ctx.fillRect(p.x + shakeX, p.y, PANEL_W, PANEL_H);
}

function drawMarkers(panelIndex, shakeX) {
  const p = PANELS[panelIndex];
  const now = nowMs();
  for (const d of scene().diffs) {
    if (!game.found.has(d.id)) continue;
    const age = now - (game.foundAt.get(d.id) || 0);
    const pop = age < 450 ? 1 + 0.45 * (1 - age / 450) : 1;
    const r = Math.min(42, Math.max(26, d.r * 0.75)) * pop;
    const x = p.x + shakeX + d.x;
    const y = p.y + d.y;
    ctx.beginPath();
    ctx.arc(x, y, r + 5, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(20,40,36,0.55)';
    ctx.lineWidth = 9;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.strokeStyle = '#2ee6a8';
    ctx.lineWidth = 5;
    ctx.stroke();
    // tick badge
    const bx = x + r * 0.72;
    const by = y - r * 0.72;
    ctx.beginPath();
    ctx.arc(bx, by, 15, 0, Math.PI * 2);
    ctx.fillStyle = '#2ee6a8';
    ctx.fill();
    ctx.strokeStyle = '#123b30';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    text('✓', bx, by + 1, 19, '#123b30', 'center', 800, 'Verdana, sans-serif');
  }
  // hint pulse on both pictures
  if (game.hintId && now < game.hintUntil) {
    const d = scene().diffs.find((v) => v.id === game.hintId);
    if (d) {
      const pulse = 1 + 0.16 * Math.sin(now / 160);
      const x = p.x + shakeX + d.x;
      const y = p.y + d.y;
      ctx.beginPath();
      ctx.arc(x, y, 64 * pulse, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,217,138,0.95)';
      ctx.lineWidth = 5;
      ctx.setLineDash([14, 10]);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.arc(x, y, 64 * pulse + 12, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,217,138,0.35)';
      ctx.lineWidth = 3;
      ctx.stroke();
    }
  }
  // wrong-guess crosses
  for (const m of game.misses) {
    if (m.panel !== panelIndex || now > m.until) continue;
    const a = Math.min(1, (m.until - now) / 350);
    const x = p.x + shakeX + m.x;
    const y = p.y + m.y;
    ctx.strokeStyle = `rgba(255,84,84,${a})`;
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 17, y - 17);
    ctx.lineTo(x + 17, y + 17);
    ctx.moveTo(x + 17, y - 17);
    ctx.lineTo(x - 17, y + 17);
    ctx.stroke();
  }
  // sparks and floating points
  for (const s of game.sparks) {
    if (s.panel !== panelIndex) continue;
    const t = (now - s.born) / 1000;
    if (t > 0.85) continue;
    ctx.globalAlpha = 1 - t / 0.85;
    ctx.fillStyle = s.colour;
    ctx.beginPath();
    ctx.arc(p.x + shakeX + s.x + s.vx * t, p.y + s.y + s.vy * t + 190 * t * t, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  for (const f of game.floaters) {
    if (f.panel !== panelIndex) continue;
    const t = (now - f.born) / 1000;
    if (t > 1.15) continue;
    ctx.globalAlpha = 1 - Math.max(0, t - 0.6) / 0.55;
    text(f.text, p.x + shakeX + f.x, p.y + f.y - t * 56, 34, '#ffd98a', 'center', 800, 'Verdana, sans-serif');
    ctx.globalAlpha = 1;
  }
}

function drawLens() {
  const active = game.lensOn || game.lensHeld;
  if (!active || game.screen !== 'playing') return;
  let focus = null;
  const hit = panelAt(game.mouse.x, game.mouse.y);
  if (hit) focus = hit;
  else if (game.reticle.visible) focus = { panel: game.reticle.panel, x: game.reticle.x, y: game.reticle.y };
  if (!focus) return;
  const p = PANELS[focus.panel];
  const cx = p.x + focus.x;
  const cy = p.y + focus.y;
  const R = 118;
  const zoom = 2.0;
  const src = (R * 2) / zoom;
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.clip();
  ctx.drawImage(
    picture(game.sceneIndex, focus.panel),
    focus.x - src / 2, focus.y - src / 2, src, src,
    cx - R, cy - R, R * 2, R * 2,
  );
  ctx.restore();
  // brass rim and handle
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.strokeStyle = '#c9a24e';
  ctx.lineWidth = 9;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, R + 6, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(90,64,20,0.8)';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.strokeStyle = '#8a5f42';
  ctx.lineWidth = 15;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx + R * 0.72, cy + R * 0.72);
  ctx.lineTo(cx + R * 1.18, cy + R * 1.18);
  ctx.stroke();
  text('2×', cx + R - 26, cy - R + 24, 22, '#ffe9a3', 'center', 800, 'Verdana, sans-serif');
}

function drawReticle() {
  const r = game.reticle;
  if (!r.visible || game.screen !== 'playing') return;
  const p = PANELS[r.panel];
  const x = p.x + r.x;
  const y = p.y + r.y;
  ctx.strokeStyle = '#ffd98a';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(x, y, 30, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  for (const [dx, dy] of [[-46, 0], [46, 0], [0, -46], [0, 46]]) {
    ctx.moveTo(x + dx * 0.72, y + dy * 0.72);
    ctx.lineTo(x + dx, y + dy);
  }
  ctx.stroke();
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath();
  ctx.arc(x, y, 4, 0, Math.PI * 2);
  ctx.fill();
}

function drawHearts(x, y) {
  for (let i = 0; i < MAX_MISTAKES; i++) {
    const hx = x + i * 34;
    const alive = i < MAX_MISTAKES - game.mistakes;
    ctx.save();
    ctx.translate(hx, y);
    ctx.beginPath();
    ctx.moveTo(0, 11);
    ctx.bezierCurveTo(-19, -2, -9, -16, 0, -6);
    ctx.bezierCurveTo(9, -16, 19, -2, 0, 11);
    ctx.fillStyle = alive ? '#ef5a7a' : 'rgba(247,236,210,0.18)';
    ctx.fill();
    ctx.restore();
  }
}

function drawHud() {
  const sc = scene();
  // title block, left
  text('THE TWINLIGHT GALLERY', 40, 40, 25, '#f2c98a', 'left', 700);
  text(`${game.sceneIndex + 1} · ${sc.title}`, 40, 82, 40, '#f7ecd2', 'left', 700);
  text(sc.sub, 40, 120, 20, 'rgba(247,236,210,0.72)', 'left', 400, 'Verdana, sans-serif');
  // remaining counter, centre — the number the whole game is about
  const left = remaining();
  rr(618, 22, 364, 104, 52);
  ctx.fillStyle = 'rgba(20,14,36,0.72)';
  ctx.fill();
  ctx.strokeStyle = '#f2c98a';
  ctx.lineWidth = 3;
  ctx.stroke();
  text(`${left}`, 700, 66, 68, left === 0 ? '#2ee6a8' : '#ffd98a', 'center', 800, 'Verdana, sans-serif');
  text(left === 1 ? 'DIFFERENCE' : 'DIFFERENCES', 786, 52, 21, '#f7ecd2', 'left', 800, 'Verdana, sans-serif');
  text('LEFT TO FIND', 786, 82, 21, '#f7ecd2', 'left', 800, 'Verdana, sans-serif');
  // found dots under the counter
  const total = sc.diffs.length;
  for (let i = 0; i < total; i++) {
    const dx = 800 - (total - 1) * 17 + i * 34;
    ctx.beginPath();
    ctx.arc(dx, 140, 10, 0, Math.PI * 2);
    ctx.fillStyle = i < game.found.size ? '#2ee6a8' : 'rgba(247,236,210,0.22)';
    ctx.fill();
    if (i < game.found.size) text('✓', dx, 141, 13, '#123b30', 'center', 800, 'Verdana, sans-serif');
  }
  // clock, score, streak, hearts, right
  text(`⏱ ${fmtTime(game.elapsed)}`, 1560, 42, 32, '#f7ecd2', 'right', 700, 'Verdana, sans-serif');
  text(`Score ${game.score}`, 1560, 84, 28, '#ffd98a', 'right', 700, 'Verdana, sans-serif');
  if (game.streak >= 2) {
    text(`🔥 streak ×${game.streak}`, 1560, 120, 22, '#f2a541', 'right', 700, 'Verdana, sans-serif');
  }
  drawHearts(1120, 116);
  text('mistakes left', 1120 - 16, 116, 17, 'rgba(247,236,210,0.65)', 'right', 400, 'Verdana, sans-serif');
}

function drawBottomBar() {
  // message plaque
  rr(36, 848, 1004, 58, 29);
  ctx.fillStyle = 'rgba(20,14,36,0.72)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(242,201,138,0.5)';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(game.message, 66, 878, 23, '#f7ecd2', 'left', 400, 'Verdana, sans-serif');
  // controls
  button(1064, 848, 168, 58, `💡 Hint ×${game.hintsLeft}`, useHint, { size: 22 });
  button(1246, 848, 138, 58, game.lensOn ? '🔍 Lens on' : '🔍 Lens', () => { game.lensOn = !game.lensOn; }, { size: 22 });
  button(1398, 848, 76, 58, '⏸', () => { if (game.screen === 'playing') game.screen = 'paused'; }, { size: 24 });
  button(1488, 848, 76, 58, audio.muted ? '🔇' : '🔊', () => audio.toggleMute(), { size: 24 });
  text(
    'Click either picture · Arrows + Enter mark · Q switch picture · H hint · L lens (or hold right mouse) · P pause · R restart · 1–6 pictures',
    800, 942, 19, 'rgba(247,236,210,0.62)', 'center', 400, 'Verdana, sans-serif',
  );
}

function drawStars(cx, cy, earned, size = 34, gap = 84) {
  for (let i = 0; i < 3; i++) {
    const x = cx + (i - 1) * gap;
    ctx.save();
    ctx.translate(x, cy);
    ctx.beginPath();
    for (let k = 0; k < 10; k++) {
      const a = -Math.PI / 2 + (k * Math.PI) / 5;
      const r = k % 2 ? size * 0.45 : size;
      if (k === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fillStyle = i < earned ? '#f2c14e' : 'rgba(247,236,210,0.20)';
    ctx.fill();
    ctx.strokeStyle = i < earned ? '#b8862b' : 'rgba(247,236,210,0.35)';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.restore();
  }
}

function drawOverlayCard(title, lines) {
  ctx.fillStyle = 'rgba(16,10,28,0.62)';
  ctx.fillRect(0, 0, W, H);
  rr(430, 238, 740, 524, 26);
  ctx.fillStyle = '#2e2147';
  ctx.fill();
  ctx.strokeStyle = '#f2c98a';
  ctx.lineWidth = 4;
  ctx.stroke();
  rr(446, 254, 708, 492, 20);
  ctx.strokeStyle = 'rgba(242,201,138,0.4)';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(title, 800, 322, 54, '#f7ecd2');
  lines.forEach((line, i) => {
    text(line, 800, 452 + i * 44, 27, 'rgba(247,236,210,0.92)', 'center', 400, 'Verdana, sans-serif');
  });
}

function drawWon() {
  drawOverlayCard('✦ Picture Complete ✦', [
    `${scene().title} — all ${scene().diffs.length} differences found`,
    `Time ${fmtTime(game.elapsed)}   ·   Mistakes ${game.mistakes}   ·   Best streak ×${game.bestStreak}`,
    `Completion bonus +${game.winBonus}`,
    `Final score  ${game.score}`,
  ]);
  drawStars(800, 392, game.starsEarned, 36, 92);
  if (game.sceneIndex < SCENES.length - 1) {
    button(560, 656, 230, 64, 'Next picture →', () => startScene(game.sceneIndex + 1), { primary: true, size: 24 });
  } else {
    button(560, 656, 230, 64, '↻ Play again', () => startScene(game.sceneIndex), { primary: true, size: 24 });
  }
  button(812, 656, 230, 64, 'Gallery', toMenu, { size: 24 });
}

function drawLost() {
  drawOverlayCard('The Lights Dim…', [
    `You found ${game.found.size} of ${scene().diffs.length} differences`,
    `in ${scene().title} before the mistakes ran out.`,
    'The twin keeps its secrets — this time.',
  ]);
  button(560, 656, 230, 64, '↻ Try again', () => startScene(game.sceneIndex), { primary: true, size: 24 });
  button(812, 656, 230, 64, 'Gallery', toMenu, { size: 24 });
}

function drawPaused() {
  ctx.fillStyle = 'rgba(16,10,28,0.66)';
  ctx.fillRect(0, 0, W, H);
  text('Paused', 800, 420, 72, '#f7ecd2');
  text('The paintings wait patiently.', 800, 486, 26, 'rgba(247,236,210,0.8)', 'center', 400, 'Verdana, sans-serif');
  button(600, 540, 190, 62, '▶ Resume', () => { game.screen = 'playing'; }, { primary: true, size: 24 });
  button(812, 540, 190, 62, 'Gallery', toMenu, { size: 24 });
}

function drawMenu() {
  text('✦ THE TWINLIGHT GALLERY ✦', 800, 74, 62, '#f7ecd2');
  text('Six pairs of paintings. Every twin hides a few quiet changes — find them all.', 800, 128, 25, 'rgba(247,236,210,0.85)', 'center', 400, 'Verdana, sans-serif');
  const totalStars = SCENES.reduce((sum, s) => sum + (game.progress.stars[s.id] || 0), 0);
  text(`★ ${totalStars} / ${SCENES.length * 3} stars collected`, 800, 168, 23, '#ffd98a', 'center', 700, 'Verdana, sans-serif');
  const cardW = 472;
  const cardH = 316;
  SCENES.forEach((sc, i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const x = 64 + col * (cardW + 28);
    const y = 204 + row * (cardH + 26);
    const hover = game.mouse.x >= x && game.mouse.x <= x + cardW && game.mouse.y >= y && game.mouse.y <= y + cardH;
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    rr(x + 6, y + 10, cardW, cardH, 16);
    ctx.fill();
    rr(x, y, cardW, cardH, 16);
    ctx.fillStyle = hover ? '#3a2a5c' : '#2e2147';
    ctx.fill();
    ctx.strokeStyle = hover ? '#ffd98a' : 'rgba(242,201,138,0.55)';
    ctx.lineWidth = hover ? 4 : 2.5;
    ctx.stroke();
    // preview: the original picture, cropped to the card
    ctx.save();
    rr(x + 14, y + 14, cardW - 28, 196, 10);
    ctx.clip();
    const img = picture(i, 0);
    const scale = (cardW - 28) / PANEL_W;
    ctx.drawImage(img, x + 14, y + 14 - (PANEL_H * scale - 196) / 2, cardW - 28, PANEL_H * scale);
    ctx.restore();
    rr(x + 14, y + 14, cardW - 28, 196, 10);
    ctx.strokeStyle = sc.frame;
    ctx.lineWidth = 6;
    ctx.stroke();
    const titleSize = sc.title.length > 21 ? 24 : 29;
    text(`${i + 1}. ${sc.title}`, x + 24, y + 238, titleSize, '#f7ecd2', 'left');
    text(`${sc.diffs.length} differences`, x + cardW - 24, y + 238, 20, '#ffd98a', 'right', 700, 'Verdana, sans-serif');
    text(sc.sub, x + 24, y + 270, 18, 'rgba(247,236,210,0.72)', 'left', 400, 'Verdana, sans-serif');
    const stars = game.progress.stars[sc.id] || 0;
    drawStars(x + cardW - 78, y + 298, stars, 14, 36);
    if (game.progress.best[sc.id]) {
      text(`best ${game.progress.best[sc.id]}`, x + 24, y + 298, 17, 'rgba(255,217,138,0.8)', 'left', 400, 'Verdana, sans-serif');
    }
    game.buttons.push({ x, y, w: cardW, h: cardH, action: () => startScene(i), label: sc.title });
  });
  text(
    'Click a painting (or press 1–6) · In a picture: click either twin, or Arrows + Enter · H hint · L lens · P pause',
    800, 936, 21, 'rgba(247,236,210,0.7)', 'center', 400, 'Verdana, sans-serif',
  );
  button(1468, 36, 92, 54, audio.muted ? '🔇' : '🔊', () => audio.toggleMute(), { size: 24 });
}

// --------------------------------------------------------------- main loop
let lastFrame = performance.now();

function frame() {
  const nowReal = performance.now();
  const dt = Math.min(0.1, (nowReal - lastFrame) / 1000);
  lastFrame = nowReal;
  if (game.screen === 'playing' && !shot) game.elapsed += dt;
  // prune finished effects
  const now = nowMs();
  game.misses = game.misses.filter((m) => now <= m.until);
  game.floaters = game.floaters.filter((f) => now - f.born < 1200);
  game.sparks = game.sparks.filter((s) => now - s.born < 900);

  game.buttons = [];
  drawWall();
  if (game.screen === 'menu') {
    drawMenu();
  } else {
    const shakeX = now < game.shakeUntil ? Math.sin(now / 18) * 7 : 0;
    drawHud();
    drawFrame(0, shakeX);
    drawFrame(1, shakeX);
    drawMarkers(0, shakeX);
    drawMarkers(1, shakeX);
    // little brass plaques under each frame
    text('THE ORIGINAL', PANELS[0].x + PANEL_W / 2, 830, 17, 'rgba(242,201,138,0.85)', 'center', 700, 'Verdana, sans-serif');
    text('THE TWIN', PANELS[1].x + PANEL_W / 2, 830, 17, 'rgba(242,201,138,0.85)', 'center', 700, 'Verdana, sans-serif');
    drawBottomBar();
    drawReticle();
    drawLens();
    if (game.screen === 'paused') drawPaused();
    if (game.screen === 'won') drawWon();
    if (game.screen === 'lost') drawLost();
  }
  requestAnimationFrame(frame);
}

// ------------------------------------------------- screenshot poses (?shot=)
// Each pose is a real game state, set up deterministically: same found set,
// same clock, same score every time the page loads with that query.
function applyShotPose() {
  if (!shot) return;
  const poses = {
    cover: () => posePlaying(0, 4, { elapsed: 74, score: 1450, streak: 3, mistakes: 1, hintsLeft: 2 }),
    market: () => posePlaying(2, 3, { elapsed: 96, score: 980, streak: 2, mistakes: 0, hintsLeft: 2, hint: true, lens: true }),
    greenhouse: () => posePlaying(1, 3, { elapsed: 88, score: 1120, streak: 2, mistakes: 0, hintsLeft: 3 }),
    cabin: () => posePlaying(3, 3, { elapsed: 102, score: 1040, streak: 3, mistakes: 1, hintsLeft: 2 }),
    bakery: () => posePlaying(5, 3, { elapsed: 79, score: 1180, streak: 2, mistakes: 0, hintsLeft: 2 }),
    library: () => posePlaying(4, 5, { elapsed: 131, score: 1760, streak: 4, mistakes: 1, hintsLeft: 1 }),
    gallery: () => {
      game.screen = 'menu';
      game.progress = {
        stars: { harbour: 3, greenhouse: 2, market: 3, cabin: 1 },
        best: { harbour: 2210, greenhouse: 1540, market: 1980, cabin: 1210 },
      };
      game.mouse = { x: -100, y: -100, down: false };
    },
    win: () => {
      posePlaying(5, SCENES[5].diffs.length, { elapsed: 168, score: 2140, streak: 5, mistakes: 1, hintsLeft: 2 });
      game.bestStreak = 5;
      game.winBonus = 5 * 100 + Math.max(0, 420 - 168) * 2;
      game.score += game.winBonus;
      game.starsEarned = 3;
      game.screen = 'won';
    },
  };
  (poses[shot] || poses.cover)();
}

function posePlaying(sceneIndex, foundCount, opts) {
  startScene(sceneIndex);
  const diffs = scene().diffs;
  for (let i = 0; i < foundCount; i++) {
    game.found.add(diffs[i].id);
    game.foundAt.set(diffs[i].id, 0); // rings settled, no pop mid-shot
  }
  game.elapsed = opts.elapsed;
  game.score = opts.score;
  game.streak = opts.streak;
  game.bestStreak = opts.streak;
  game.mistakes = opts.mistakes;
  game.hintsLeft = opts.hintsLeft;
  const last = diffs[foundCount - 1];
  game.message = last
    ? `Found: ${last.label}. ${remaining()} still hiding.`
    : game.message;
  if (opts.hint) {
    const next = diffs[foundCount];
    game.hintId = next.id;
    game.hintUntil = nowMs() + 60000;
    game.message = 'The curator taps the glass near one of them… (−150)';
  }
  if (opts.lens) {
    game.lensOn = true;
    // park the lens over the right picture's noodle stall
    game.mouse.x = PANELS[1].x + 540;
    game.mouse.y = PANELS[1].y + 400;
  } else {
    game.mouse.x = -100;
    game.mouse.y = -100;
  }
}

applyShotPose();
requestAnimationFrame(frame);
