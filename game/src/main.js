// main.js — Twin Pictures: the game itself.
// Two near-identical pictures side by side; click (or steer the crosshair and
// press Enter) wherever they differ. Found differences get a gold ring on both
// panels, the counter ticks down, and each find names what changed. Four
// picture-book scenes rise in difficulty, then Remix shuffles subsets forever.
'use strict';
const cv = document.getElementById('game');
const ctx = cv.getContext('2d');
const W = 1280, H = 720;
const PANEL = { y: 106, w: 590, h: 500, lx: 28, rx: 662 };
const params = new URLSearchParams(location.search);
const SHOT = params.get('shot');

const S = {
  screen: 'menu', sceneIdx: 0, remix: false, round: 0,
  active: [], found: new Set(), score: 0, totalScore: 0, streak: 0, bestStreak: 0,
  mistakes: 0, hintsLeft: 3, timeLeft: 0, timeTotal: 0, paused: false,
  particles: [], floaters: [], rings: [], misses: [], hintPulse: null,
  cursor: { panel: 0, x: 295, y: 250, show: false }, mouse: { x: -99, y: -99 },
  message: '', messageT: 0, shake: 0, finishedAt: 0, stars: 0, lastTickSec: -1,
  done: new Set(), t: 0,
};

function scene() { return SCENES[S.sceneIdx]; }
function remaining() { return S.active.length - S.found.size; }

function startScene(idx, remix) {
  S.sceneIdx = idx; S.remix = !!remix; S.screen = 'play'; S.paused = false;
  const sc = scene();
  let diffs = sc.diffs.slice();
  if (remix) { // a shuffled subset, a little tighter on time each round
    diffs = diffs.sort(() => Math.random() - 0.5).slice(0, 6 + Math.min(4, S.round));
  }
  S.active = diffs; S.found = new Set(); S.streak = 0; S.mistakes = 0; S.hintsLeft = 3;
  S.timeTotal = S.timeLeft = Math.max(75, sc.time - (remix ? S.round * 12 : 0));
  S.particles = []; S.floaters = []; S.rings = []; S.misses = []; S.hintPulse = null;
  S.message = `${sc.name} — find ${diffs.length} differences!`; S.messageT = 3.2;
  S.lastTickSec = -1;
}

function panelAt(mx, my) {
  if (my < PANEL.y || my > PANEL.y + PANEL.h) return null;
  if (mx >= PANEL.lx && mx <= PANEL.lx + PANEL.w) return { panel: 0, x: mx - PANEL.lx, y: my - PANEL.y };
  if (mx >= PANEL.rx && mx <= PANEL.rx + PANEL.w) return { panel: 1, x: mx - PANEL.rx, y: my - PANEL.y };
  return null;
}

function burst(px, py, col) {
  for (let i = 0; i < 26; i++) {
    const a = Math.random() * Math.PI * 2, v = 40 + Math.random() * 150;
    S.particles.push({ x: px, y: py, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, life: 0.9, col, r: 2 + Math.random() * 3.4 });
  }
}

function guess(panel, x, y) {
  if (S.screen !== 'play' || S.paused) return;
  Snd.unlock();
  const hit = S.active.find(d => !S.found.has(d.id) && Math.hypot(d.x - x, d.y - y) <= d.r);
  const px = (panel ? PANEL.rx : PANEL.lx) + x, py = PANEL.y + y;
  if (hit) {
    S.found.add(hit.id); S.streak++; S.bestStreak = Math.max(S.bestStreak, S.streak);
    const gained = 100 + S.streak * 25 + Math.round(S.timeLeft);
    S.score += gained;
    S.rings.push({ d: hit, t: 0 });
    burst(PANEL.lx + hit.x, PANEL.y + hit.y, '#ffd968');
    burst(PANEL.rx + hit.x, PANEL.y + hit.y, '#7ee8c7');
    S.floaters.push({ x: px, y: py - 14, text: `+${gained}`, t: 0, col: '#ffe98a' });
    S.message = `Found it — ${hit.what}!`; S.messageT = 2.6;
    Snd.find(S.streak);
    if (remaining() === 0) finishScene(true);
  } else {
    const already = S.active.find(d => S.found.has(d.id) && Math.hypot(d.x - x, d.y - y) <= d.r);
    if (already) { S.message = 'That one is already ringed.'; S.messageT = 1.6; return; }
    S.mistakes++; S.streak = 0; S.shake = 0.35;
    S.timeLeft = Math.max(0, S.timeLeft - 5);
    S.misses.push({ panel, x, y, t: 0 });
    S.floaters.push({ x: px, y: py - 12, text: '-5s', t: 0, col: '#ff9a8a' });
    S.message = 'No difference there — five seconds gone.'; S.messageT = 2;
    Snd.miss();
    if (S.timeLeft <= 0) finishScene(false);
  }
}

function useHint() {
  if (S.screen !== 'play' || S.paused || S.hintsLeft <= 0 || remaining() === 0) return;
  const left = S.active.filter(d => !S.found.has(d.id));
  const d = left[Math.floor(Math.random() * left.length)];
  S.hintsLeft--; S.score = Math.max(0, S.score - 150); S.streak = 0;
  // the hint pulses a generous quadrant, never the exact spot
  S.hintPulse = { x: d.x + (Math.random() * 90 - 45), y: d.y + (Math.random() * 90 - 45), t: 0 };
  S.message = 'A hint shimmers over one difference…'; S.messageT = 2.4;
  Snd.hint();
}

function finishScene(won) {
  S.screen = won ? 'complete' : 'timeout';
  S.finishedAt = S.t;
  if (won) {
    const timeBonus = Math.round(S.timeLeft) * 10;
    S.score += timeBonus;
    S.stars = S.mistakes === 0 && S.hintsLeft === 3 ? 3 : (S.mistakes <= 3 ? 2 : 1);
    S.done.add(scene().id);
    S.message = `Picture complete! Time bonus +${timeBonus}.`;
    Snd.complete();
    for (let i = 0; i < 5; i++) burst(200 + i * 220, 240 + (i % 2) * 120, ['#ffd968', '#7ee8c7', '#ff9ecb', '#8ec9ff', '#ffb84d'][i]);
  } else {
    S.stars = 0; S.message = 'Time up — the unfound differences are ringed in red.';
    Snd.timeout();
  }
}

function nextScene() {
  S.totalScore += S.score; S.score = 0;
  if (S.remix || S.sceneIdx >= SCENES.length - 1) {
    S.round++; startScene(Math.floor(Math.random() * SCENES.length), true);
  } else startScene(S.sceneIdx + 1, false);
}

// ---------- drawing ----------
function rr(x, y, w, h, r, col) { P.rrect(ctx, x, y, w, h, r, col); }
function txt(str, x, y, size, col, align, weight) { P.text(ctx, str, x, y, size, col, align, weight); }

function drawPanel(panel) {
  const x0 = panel ? PANEL.rx : PANEL.lx;
  ctx.save();
  rr(x0 - 7, PANEL.y - 7, PANEL.w + 14, PANEL.h + 14, 18, '#2b2135');
  ctx.beginPath(); ctx.roundRect(x0, PANEL.y, PANEL.w, PANEL.h, 12); ctx.clip();
  ctx.translate(x0, PANEL.y);
  const activeIds = new Set(S.active.map(d => d.id));
  scene().paint(ctx, id => panel === 1 && activeIds.has(id));
  // hint shimmer
  if (S.hintPulse) {
    const hp = S.hintPulse, pulse = 0.5 + 0.5 * Math.sin(S.t * 6);
    const g = ctx.createRadialGradient(hp.x, hp.y, 4, hp.x, hp.y, 95);
    g.addColorStop(0, `rgba(255,233,138,${0.34 + pulse * 0.22})`); g.addColorStop(1, 'rgba(255,233,138,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(hp.x, hp.y, 95, 0, 7); ctx.fill();
    P.ring(ctx, hp.x, hp.y, 58 + pulse * 16, 'rgba(255,233,138,.8)', 3);
  }
  // found rings on both panels
  for (const d of S.active) {
    if (S.found.has(d.id)) {
      P.ring(ctx, d.x, d.y, d.r * 0.78, 'rgba(0,0,0,.35)', 7);
      P.ring(ctx, d.x, d.y, d.r * 0.78, '#ffd23e', 4);
      P.circle(ctx, d.x + d.r * 0.55, d.y - d.r * 0.55, 11, '#2e9e6b');
      txt('✓', d.x + d.r * 0.55, d.y - d.r * 0.55 + 1, 14, '#fff');
    } else if (S.screen === 'timeout') {
      P.ring(ctx, d.x, d.y, d.r * 0.78, '#ff5a4e', 4);
    }
  }
  for (const r of S.rings) {
    const k = r.t / 0.55;
    if (k < 1) P.ring(ctx, r.d.x, r.d.y, r.d.r * (0.78 + k * 0.9), `rgba(255,210,62,${1 - k})`, 5);
  }
  for (const m of S.misses) {
    if (m.panel !== panel) continue;
    const a = Math.max(0, 1 - m.t / 0.8);
    ctx.strokeStyle = `rgba(255,90,78,${a})`; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(m.x - 13, m.y - 13); ctx.lineTo(m.x + 13, m.y + 13);
    ctx.moveTo(m.x + 13, m.y - 13); ctx.lineTo(m.x - 13, m.y + 13);
    ctx.stroke();
  }
  ctx.restore();
  rr(x0 + 12, PANEL.y + 10, 104, 26, 13, 'rgba(43,33,53,.78)');
  txt(panel ? 'PICTURE B' : 'PICTURE A', x0 + 64, PANEL.y + 24, 14, '#ffe98a', 'center', 800);
  // keyboard crosshair
  if (S.cursor.show && S.cursor.panel === panel && S.screen === 'play') {
    const cx = x0 + S.cursor.x, cy = PANEL.y + S.cursor.y;
    P.ring(ctx, cx, cy, 24, 'rgba(0,0,0,.4)', 6); P.ring(ctx, cx, cy, 24, '#fff', 3);
    P.line(ctx, cx - 34, cy, cx - 14, cy, '#fff', 3); P.line(ctx, cx + 14, cy, cx + 34, cy, '#fff', 3);
    P.line(ctx, cx, cy - 34, cx, cy - 14, '#fff', 3); P.line(ctx, cx, cy + 14, cx, cy + 34, '#fff', 3);
    P.circle(ctx, cx, cy, 3, '#ffd23e');
  }
}

function drawHeader() {
  const sc = scene();
  txt('TWIN PICTURES', 28, 34, 30, '#ffe98a', 'left', 900);
  txt(S.remix ? `Remix round ${S.round} · ${sc.name}` : `${sc.name} — ${sc.place}`, 28, 66, 17, '#d9c8f2', 'left', 600);
  // counter: the heart of the game, big and centre
  const found = S.found.size, total = S.active.length;
  rr(452, 12, 376, 72, 16, '#2b2135');
  txt(`${found} of ${total} found`, 640, 38, 30, '#ffffff', 'center', 900);
  txt(remaining() === 1 ? '1 difference to go!' : `${remaining()} differences to go`, 640, 68, 17, '#7ee8c7', 'center', 700);
  // timer + score right
  const secs = Math.max(0, Math.ceil(S.timeLeft));
  const mm = Math.floor(secs / 60), ss = String(secs % 60).padStart(2, '0');
  const low = S.timeLeft <= 20 && S.screen === 'play';
  txt(`${mm}:${ss}`, 1150, 34, 34, low ? (Math.sin(S.t * 8) > 0 ? '#ff5a4e' : '#ffb0a8') : '#ffffff', 'center', 900);
  rr(1052, 56, 196, 13, 6, 'rgba(255,255,255,.16)');
  const frac = S.timeTotal ? Math.max(0, S.timeLeft / S.timeTotal) : 0;
  if (frac > 0) rr(1052, 56, 196 * frac, 13, 6, low ? '#ff5a4e' : '#7ee8c7');
  txt(`Score ${S.totalScore + S.score}${S.streak >= 2 ? `  ·  streak ×${S.streak} 🔥` : ''}`, 1150, 86, 17, '#ffe98a', 'center', 800);
}

function drawFooter() {
  rr(28, 622, 1224, 82, 16, '#241b30');
  if (S.messageT > 0 && S.message) txt(S.message, 640, 646, 21, '#ffe98a', 'center', 800);
  else txt('Click a difference in either picture — or steer with arrow keys and press Enter.', 640, 646, 19, '#d9c8f2', 'center', 600);
  // found chips name what changed; empty slots show how many hide
  const chips = S.active;
  const cw = Math.min(122, 1060 / Math.max(1, chips.length));
  chips.forEach((d, i) => {
    const x = 640 + (i - (chips.length - 1) / 2) * cw;
    const got = S.found.has(d.id);
    rr(x - cw / 2 + 4, 664, cw - 8, 30, 15, got ? '#2e9e6b' : 'rgba(255,255,255,.1)');
    txt(got ? '✓ found' : '? ? ?', x, 680, 15, got ? '#ffffff' : 'rgba(255,255,255,.45)', 'center', 700);
  });
  txt(`Hints ${'✦'.repeat(S.hintsLeft)}${'·'.repeat(3 - S.hintsLeft)} (H)`, 52, 646, 16, '#8ec9ff', 'left', 700);
  txt('P pause · M sound · Esc menu', 1228, 646, 15, 'rgba(217,200,242,.75)', 'right', 600);
}

function drawPlay() {
  P.grad(ctx, 0, 0, W, H, [[0, '#3a2a52'], [1, '#241b30']]);
  ctx.save();
  if (S.shake > 0) ctx.translate((Math.random() - 0.5) * 10 * S.shake * 3, (Math.random() - 0.5) * 8 * S.shake * 3);
  drawHeader();
  drawPanel(0); drawPanel(1);
  // centre divider badge
  P.circle(ctx, 640, 356, 27, '#ffd23e'); P.ring(ctx, 640, 356, 27, '#2b2135', 4);
  txt('≠', 640, 358, 34, '#2b2135', 'center', 900);
  drawFooter();
  ctx.restore();
  for (const p of S.particles) { ctx.globalAlpha = Math.max(0, p.life); P.circle(ctx, p.x, p.y, p.r, p.col); }
  ctx.globalAlpha = 1;
  for (const f of S.floaters) txt(f.text, f.x, f.y - f.t * 46, 24, f.col, 'center', 900);
  if (S.paused) {
    ctx.fillStyle = 'rgba(20,14,30,.72)'; ctx.fillRect(0, 0, W, H);
    txt('Paused', 640, 330, 54, '#fff', 'center', 900);
    txt('Press P to keep hunting', 640, 382, 22, '#d9c8f2');
  }
  if (S.screen === 'complete' || S.screen === 'timeout') drawEndCard();
}

function drawEndCard() {
  const won = S.screen === 'complete';
  ctx.fillStyle = 'rgba(20,14,30,.55)'; ctx.fillRect(0, 0, W, H);
  rr(390, 196, 500, 330, 24, '#fff8ec');
  txt(won ? 'Picture complete!' : 'Time up!', 640, 248, 42, '#2b2135', 'center', 900);
  if (won) for (let i = 0; i < 3; i++) P.star(ctx, 580 + i * 60, 306, 26, i < S.stars ? '#f2c14e' : '#ddd2c0');
  else txt(`${S.found.size} of ${S.active.length} found — the rest are ringed in red`, 640, 306, 19, '#6b5a7a');
  txt(`${scene().name} · score ${S.totalScore + S.score} · best streak ×${S.bestStreak}`, 640, 356, 19, '#6b5a7a');
  txt(won ? 'Every difference spotted. Sharp eyes!' : 'Study the red rings, then try again.', 640, 388, 18, '#6b5a7a');
  rr(470, 424, 340, 62, 31, won ? '#2e9e6b' : '#e86a4e');
  txt(won ? (S.remix || S.sceneIdx >= 3 ? 'Next remix picture →' : 'Next picture →') : 'Try this picture again', 640, 456, 23, '#fff', 'center', 900);
  txt('Enter ↵', 640, 506, 15, '#9a8aa8');
}

function drawMenu() {
  P.grad(ctx, 0, 0, W, H, [[0, '#3a2a52'], [0.6, '#2c2142'], [1, '#241b30']]);
  for (let i = 0; i < 40; i++) {
    const x = (i * 173) % W, y = (i * 97) % 300;
    P.star(ctx, x, y, 3 + (i % 3), 'rgba(255,240,200,.5)');
  }
  txt('TWIN PICTURES', 640, 84, 64, '#ffe98a', 'center', 900);
  txt('Spot the difference — two pictures, a handful of sneaky changes', 640, 132, 23, '#d9c8f2', 'center', 600);
  txt('Click wherever the pictures disagree. Wrong guesses cost 5 seconds. Hints shimmer, streaks pay.', 640, 164, 18, 'rgba(217,200,242,.85)');
  SCENES.forEach((sc, i) => {
    const x = 64 + i * 298, y = 206, w = 272, h = 330;
    const hover = S.mouse.x > x && S.mouse.x < x + w && S.mouse.y > y && S.mouse.y < y + h;
    rr(x, y, w, h, 20, hover ? '#4a3870' : '#352850');
    ctx.save();
    ctx.beginPath(); ctx.roundRect(x + 12, y + 12, w - 24, 210, 12); ctx.clip();
    ctx.translate(x + 12, y + 12); ctx.scale((w - 24) / 590, 210 / 500);
    sc.paint(ctx, () => false);
    ctx.restore();
    txt(`${i + 1}. ${sc.name}`, x + w / 2, y + 252, 24, '#fff', 'center', 900);
    txt(`${sc.diffs.length} differences · ${Math.floor(sc.time / 60)}:${String(sc.time % 60).padStart(2, '0')}`, x + w / 2, y + 284, 17, '#7ee8c7', 'center', 700);
    if (S.done.has(sc.id)) { P.circle(ctx, x + w - 30, y + 34, 17, '#2e9e6b'); txt('✓', x + w - 30, y + 35, 19, '#fff'); }
  });
  rr(470, 572, 340, 60, 30, '#ffd23e');
  txt('Start hunting →', 640, 603, 25, '#2b2135', 'center', 900);
  txt('Mouse or keyboard: arrows steer the crosshair, Enter marks, H hints, P pauses', 640, 668, 17, 'rgba(217,200,242,.8)');
  if (S.totalScore > 0) txt(`Total score ${S.totalScore}`, 640, 694, 17, '#ffe98a', 'center', 800);
}

// ---------- update / input ----------
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (!SHOT) S.t += dt;
  if (S.screen === 'play' && !S.paused && !SHOT) {
    S.timeLeft -= dt;
    const sec = Math.ceil(S.timeLeft);
    if (sec <= 10 && sec > 0 && sec !== S.lastTickSec) { S.lastTickSec = sec; Snd.tick(); }
    if (S.timeLeft <= 0) { S.timeLeft = 0; finishScene(false); }
  }
  if (S.messageT > 0) S.messageT -= dt;
  if (S.shake > 0) S.shake -= dt;
  for (const p of S.particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt; p.life -= dt; }
  S.particles = S.particles.filter(p => p.life > 0);
  for (const f of S.floaters) f.t += dt;
  S.floaters = S.floaters.filter(f => f.t < 1.2);
  for (const r of S.rings) r.t += dt;
  S.rings = S.rings.filter(r => r.t < 0.6);
  for (const m of S.misses) m.t += dt;
  S.misses = S.misses.filter(m => m.t < 0.85);
  if (S.hintPulse) { S.hintPulse.t += dt; if (S.hintPulse.t > 3.2 && !SHOT) S.hintPulse = null; }
  if (S.screen === 'menu') drawMenu(); else drawPlay();
  requestAnimationFrame(frame);
}

function toGame(e) {
  const r = cv.getBoundingClientRect();
  return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height };
}
cv.addEventListener('mousemove', e => { S.mouse = toGame(e); });
cv.addEventListener('click', e => {
  const { x, y } = toGame(e); Snd.unlock();
  if (S.screen === 'menu') {
    for (let i = 0; i < 4; i++) {
      const cx = 64 + i * 298;
      if (x > cx && x < cx + 272 && y > 206 && y < 536) { Snd.click(); startScene(i, false); return; }
    }
    if (x > 470 && x < 810 && y > 572 && y < 632) { Snd.click(); startScene(0, false); }
    return;
  }
  if (S.screen === 'complete' || S.screen === 'timeout') {
    if (x > 470 && x < 810 && y > 424 && y < 486) { Snd.click(); S.screen === 'complete' ? nextScene() : startScene(S.sceneIdx, S.remix); }
    return;
  }
  const hit = panelAt(x, y);
  if (hit) { S.cursor = { panel: hit.panel, x: hit.x, y: hit.y, show: false }; guess(hit.panel, hit.x, hit.y); }
});
window.addEventListener('keydown', e => {
  const k = e.key;
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(k)) e.preventDefault();
  Snd.unlock();
  if (S.screen === 'menu') {
    if (k === 'Enter' || k === ' ') startScene(0, false);
    if (['1', '2', '3', '4'].includes(k)) startScene(Number(k) - 1, false);
    return;
  }
  if (S.screen === 'complete' || S.screen === 'timeout') {
    if (k === 'Enter' || k === ' ') S.screen === 'complete' ? nextScene() : startScene(S.sceneIdx, S.remix);
    if (k === 'Escape') S.screen = 'menu';
    return;
  }
  const step = e.shiftKey ? 42 : 16;
  const cur = S.cursor;
  if (k === 'ArrowLeft' || k === 'a') { cur.show = true; cur.x = Math.max(8, cur.x - step); }
  else if (k === 'ArrowRight' || k === 'd') { cur.show = true; cur.x = Math.min(PANEL.w - 8, cur.x + step); }
  else if (k === 'ArrowUp' || k === 'w') { cur.show = true; cur.y = Math.max(8, cur.y - step); }
  else if (k === 'ArrowDown' || k === 's') { cur.show = true; cur.y = Math.min(PANEL.h - 8, cur.y + step); }
  else if (k === 'Tab') { e.preventDefault(); cur.show = true; cur.panel = 1 - cur.panel; }
  else if (k === 'Enter' || k === ' ') guess(cur.panel, cur.x, cur.y);
  else if (k === 'h' || k === 'H') useHint();
  else if (k === 'p' || k === 'P') S.paused = !S.paused;
  else if (k === 'm' || k === 'M') { S.message = Snd.toggleMute() ? 'Sound off' : 'Sound on'; S.messageT = 1.4; }
  else if (k === 'r' || k === 'R') startScene(S.sceneIdx, S.remix);
  else if (k === 'Escape') S.screen = 'menu';
});

// ---------- screenshot staging (?shot=…) and boot ----------
function stageShot(name) {
  S.t = 12.4;
  if (name === 'menu') { S.done = new Set(['harbor', 'market']); S.totalScore = 4820; S.screen = 'menu'; return; }
  const idx = { harbor: 0, market: 1, alpine: 2, oasis: 3 }[name] ?? 0;
  startScene(idx, false);
  const preFound = { harbor: ['sail', 'cloud', 'barrel'], market: ['moon', 'cat', 'fruit', 'sign'], alpine: ['snowman', 'sled'], oasis: ['tent', 'saddle', 'flower'] }[name] || [];
  for (const id of preFound) S.found.add(id);
  S.score = 1250 + preFound.length * 180; S.streak = preFound.length; S.bestStreak = preFound.length;
  S.timeLeft = scene().time * 0.62;
  const lastFound = S.active.find(d => d.id === preFound[preFound.length - 1]);
  if (lastFound) {
    S.message = `Found it — ${lastFound.what}!`; S.messageT = 99;
    S.rings.push({ d: lastFound, t: 0.18 });
    burst(PANEL.lx + lastFound.x, PANEL.y + lastFound.y, '#ffd968');
    burst(PANEL.rx + lastFound.x, PANEL.y + lastFound.y, '#7ee8c7');
    for (const p of S.particles) p.life = 0.85;
  }
  if (name === 'alpine') { // show the hint shimmer at work
    const d = S.active.find(d2 => d2.id === 'lights');
    S.hintPulse = { x: d.x + 26, y: d.y - 18, t: 0.6 }; S.hintsLeft = 2;
  }
  S.cursor = { panel: 1, x: 420, y: 300, show: name === 'oasis' };
}
if (SHOT) stageShot(SHOT);
window.__game = { S, startScene, guess, useHint, nextScene, SCENES };
requestAnimationFrame(frame);
