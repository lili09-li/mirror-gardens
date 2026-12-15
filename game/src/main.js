// Mirror Gardens — game flow: six picture pairs, a countdown, combo scoring,
// hints, a magnifier lens, wrong-click penalties, stars and a level map.
// The pictures themselves live in scenes.js; sound in audio.js.

import { LEVELS, W, H } from './scenes.js';
import { sound } from './audio.js';

const $ = (id) => document.getElementById(id);
const panels = [$('panel-left'), $('panel-right')];
const ctxs = panels.map((c) => c.getContext('2d'));
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 7);

const state = {
  screen: 'title',          // title | levels | playing | paused | clear | over | complete
  levelIndex: 0,
  found: new Set(),
  score: 0,
  combo: 0,
  bestCombo: 0,
  mistakes: 0,
  hintsLeft: 3,
  hintsUsed: 0,
  timeLeft: 0,
  hintPulse: null,          // {id, until}
  wrongMarks: [],           // {x, y, panel, until}
  ring: { x: W / 2, y: H / 2, panel: 1, visible: false },
  lens: false,
  pointer: null,            // {x, y, panel}
  lastTickSecond: -1,
  startedAt: 0,
};

const progress = loadProgress();
function loadProgress() {
  try {
    const raw = JSON.parse(localStorage.getItem('mirror-gardens') || '{}');
    return { unlocked: raw.unlocked ?? 1, stars: raw.stars ?? {}, best: raw.best ?? {} };
  } catch { return { unlocked: 1, stars: {}, best: {} }; }
}
function saveProgress() {
  try { localStorage.setItem('mirror-gardens', JSON.stringify(progress)); } catch { /* private mode */ }
}

const level = () => LEVELS[state.levelIndex];
const remaining = () => level().diffs.filter((d) => !state.found.has(d.id));
const fmtTime = (s) => `${Math.floor(Math.max(0, s) / 60)}:${String(Math.ceil(Math.max(0, s)) % 60).padStart(2, '0')}`;

// ------------------------------------------------------------- rendering ---
function drawPanel(panel) {
  const ctx = ctxs[panel];
  const changed = (id) => panel === 1 && level().diffs.some((d) => d.id === id);
  ctx.clearRect(0, 0, W, H);
  level().draw(ctx, changed);

  const now = performance.now();
  // found markers: gold ring + tick on both pictures
  for (const d of level().diffs) {
    if (!state.found.has(d.id)) continue;
    ctx.beginPath(); ctx.arc(d.x, d.y, Math.min(d.r, 34), 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 6; ctx.stroke();
    ctx.strokeStyle = '#e9a13b'; ctx.lineWidth = 3.4; ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(d.x - 9, d.y + 1); ctx.lineTo(d.x - 3, d.y + 8); ctx.lineTo(d.x + 11, d.y - 9);
    ctx.strokeStyle = '#0d5c55'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
  }
  // hint pulse
  if (state.hintPulse && now < state.hintPulse.until) {
    const d = level().diffs.find((x) => x.id === state.hintPulse.id);
    if (d) {
      const t = (now % 900) / 900;
      ctx.beginPath(); ctx.arc(d.x, d.y, 30 + t * 38, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(231,111,81,${0.95 - t * 0.65})`; ctx.lineWidth = 5; ctx.stroke();
      ctx.beginPath(); ctx.arc(d.x, d.y, 30, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 7; ctx.stroke();
      ctx.strokeStyle = '#e76f51'; ctx.lineWidth = 3.6; ctx.stroke();
      ctx.beginPath(); ctx.arc(d.x, d.y, 10, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(231,111,81,.9)'; ctx.fill();
    }
  }
  // wrong-click crosses
  state.wrongMarks = state.wrongMarks.filter((m) => now < m.until);
  for (const m of state.wrongMarks) {
    if (m.panel !== panel) continue;
    const a = Math.min(1, (m.until - now) / 350);
    ctx.strokeStyle = `rgba(201,42,58,${a})`; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(m.x - 12, m.y - 12); ctx.lineTo(m.x + 12, m.y + 12);
    ctx.moveTo(m.x + 12, m.y - 12); ctx.lineTo(m.x - 12, m.y + 12);
    ctx.stroke();
  }
  // keyboard ring
  if (state.ring.visible && state.ring.panel === panel && state.screen === 'playing') {
    ctx.beginPath(); ctx.arc(state.ring.x, state.ring.y, 26, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.lineWidth = 6; ctx.stroke();
    ctx.strokeStyle = '#147d74'; ctx.lineWidth = 3; ctx.stroke();
    ctx.beginPath(); ctx.arc(state.ring.x, state.ring.y, 3.5, 0, Math.PI * 2);
    ctx.fillStyle = '#147d74'; ctx.fill();
  }
  // magnifier lens: re-draw the scene enlarged inside a clipped circle
  if (state.lens && state.pointer && state.pointer.panel === panel && state.screen === 'playing') {
    const { x, y } = state.pointer;
    const R = 86; const zoom = 2.1;
    ctx.save();
    ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2); ctx.clip();
    ctx.translate(x, y); ctx.scale(zoom, zoom); ctx.translate(-x, -y);
    level().draw(ctx, changed);
    ctx.restore();
    ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2);
    ctx.strokeStyle = '#22303c'; ctx.lineWidth = 6; ctx.stroke();
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2.4; ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + R * 0.72, y + R * 0.72); ctx.lineTo(x + R * 1.12, y + R * 1.12);
    ctx.strokeStyle = '#22303c'; ctx.lineWidth = 13; ctx.lineCap = 'round'; ctx.stroke();
  }
}
function draw() { drawPanel(0); drawPanel(1); }

// ------------------------------------------------------------------- HUD ---
let toastTimer = 0;
function toast(text) {
  const el = $('toast');
  el.textContent = text;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
}
function floater(panel, x, y, text, bad = false) {
  const stage = $('stage').getBoundingClientRect();
  const rect = panels[panel].getBoundingClientRect();
  const el = document.createElement('span');
  el.className = `floater${bad ? ' bad' : ''}`;
  el.textContent = text;
  el.style.left = `${rect.left - stage.left + (x / W) * rect.width}px`;
  el.style.top = `${rect.top - stage.top + (y / H) * rect.height}px`;
  $('floaters').appendChild(el);
  setTimeout(() => el.remove(), 1100);
}
function updateHud() {
  $('level-label').textContent = `Level ${state.levelIndex + 1} · ${level().name}`;
  $('hud-time').textContent = fmtTime(state.timeLeft);
  const frac = Math.max(0, Math.min(1, state.timeLeft / level().time));
  const fill = $('timebar-fill');
  fill.style.width = `${frac * 100}%`;
  fill.classList.toggle('low', state.timeLeft <= 30);
  $('hud-found').textContent = state.found.size;
  $('hud-total').textContent = level().diffs.length;
  $('hud-remain').textContent = remaining().length;
  $('hud-score').textContent = state.score.toLocaleString();
  $('hud-combo').textContent = state.combo >= 2 ? `×${state.combo} combo` : '';
  $('hint-count').textContent = `×${state.hintsLeft}`;
  $('btn-hint').disabled = state.hintsLeft <= 0 || state.screen !== 'playing';
  const dots = $('found-dots');
  if (dots.childElementCount !== level().diffs.length) {
    dots.innerHTML = level().diffs.map(() => '<i></i>').join('');
  }
  [...dots.children].forEach((dot, i) => dot.classList.toggle('on', i < state.found.size));
}

// -------------------------------------------------------------- overlays ---
function showOverlay(html) {
  $('overlay-body').innerHTML = html;
  $('overlay').classList.remove('hidden');
}
function hideOverlay() { $('overlay').classList.add('hidden'); }

function titleScreen() {
  state.screen = 'title';
  showOverlay(`
    <p class="eyebrow">A spot-the-difference garden</p>
    <h2 id="overlay-title">Mirror Gardens</h2>
    <p>Two pictures hang side by side — almost twins. Somewhere between them
    a lantern changed colour, a cat lost its patch, a turtle found a party hat.
    Find <b>every difference</b> before the light runs out.</p>
    <div class="rules">
      <div class="rule"><b>6 scenes</b>garden, harbour, tea house, festival, village, reef</div>
      <div class="rule"><b>−5 seconds</b>for every wrong click — look before you tap</div>
      <div class="rule"><b>3 hints</b>and a magnifier lens when your eyes give up</div>
    </div>
    <div class="actions">
      <button class="primary" id="ov-play" type="button">Start Level 1</button>
      <button id="ov-levels" type="button">Level map</button>
    </div>
    <p>Mouse, touch, or arrow keys + Enter. Fast finds build a combo.</p>`);
  $('ov-play').onclick = () => { sound.unlock(); sound.click(); startLevel(0); };
  $('ov-levels').onclick = () => { sound.unlock(); levelMap(); };
  updateHud();
}

function levelMap() {
  state.screen = 'levels';
  const nodes = LEVELS.map((lv, i) => {
    const locked = i >= progress.unlocked;
    const stars = progress.stars[lv.id] || 0;
    const starRow = '★★★'.split('').map((s, j) => (j < stars ? s : '☆')).join('');
    return `<button class="level-node${stars ? ' done' : ''}${locked ? ' locked' : ''}"
      data-level="${i}" type="button" ${locked ? 'disabled' : ''}>
      <span class="num">${locked ? '🔒' : i + 1}</span>
      <b>${lv.name}</b><span>${lv.place}</span>
      <span>${lv.diffs.length} differences · ${fmtTime(lv.time)}</span>
      <span class="node-stars">${starRow}</span></button>`;
  }).join('');
  const totalStars = Object.values(progress.stars).reduce((a, b) => a + b, 0);
  showOverlay(`
    <p class="eyebrow">Level map</p>
    <h2 id="overlay-title">Choose a picture pair</h2>
    <p>${totalStars} of ${LEVELS.length * 3} stars gathered. Clearing a scene unlocks the next.</p>
    <div class="level-grid">${nodes}</div>
    <div class="actions"><button id="ov-back" type="button">Back</button></div>`);
  document.querySelectorAll('.level-node').forEach((node) => {
    node.onclick = () => { sound.unlock(); sound.click(); startLevel(Number(node.dataset.level)); };
  });
  $('ov-back').onclick = () => titleScreen();
}

// ------------------------------------------------------------ level flow ---
function startLevel(index) {
  state.levelIndex = index;
  state.found = new Set();
  state.score = 0;
  state.combo = 0;
  state.bestCombo = 0;
  state.mistakes = 0;
  state.hintsLeft = 3;
  state.hintsUsed = 0;
  state.timeLeft = level().time;
  state.hintPulse = null;
  state.wrongMarks = [];
  state.ring = { x: W / 2, y: H / 2, panel: 1, visible: false };
  state.screen = 'playing';
  state.startedAt = performance.now();
  state.lastTickSecond = -1;
  hideOverlay();
  $('message').textContent = `${level().place} — ${level().diffs.length} differences are hiding. Click one in either picture.`;
  updateHud();
  draw();
}

function starsFor() {
  let stars = 1;
  if (state.mistakes <= 3 && state.hintsUsed <= 1) stars = 2;
  if (state.mistakes === 0 && state.hintsUsed === 0 && state.timeLeft >= level().time * 0.25) stars = 3;
  return stars;
}

function levelClear() {
  state.screen = 'clear';
  const timeBonus = Math.round(state.timeLeft) * 10;
  state.score += timeBonus;
  const stars = starsFor();
  const lv = level();
  progress.stars[lv.id] = Math.max(progress.stars[lv.id] || 0, stars);
  progress.best[lv.id] = Math.max(progress.best[lv.id] || 0, state.score);
  progress.unlocked = Math.max(progress.unlocked, Math.min(LEVELS.length, state.levelIndex + 2));
  saveProgress();
  sound.win();
  updateHud();
  const last = state.levelIndex === LEVELS.length - 1;
  const list = lv.diffs.map((d) => `<li>${d.label}</li>`).join('');
  showOverlay(`
    <p class="eyebrow">${lv.name} complete</p>
    <h2 id="overlay-title">Every difference found!</h2>
    <div class="stars">${[1, 2, 3].map((i) => `<span class="${i <= stars ? 'on' : ''}">★</span>`).join('')}</div>
    <p class="score-line">${state.score.toLocaleString()} pts
      <span class="dim">· time bonus +${timeBonus} · best combo ×${Math.max(1, state.bestCombo)}
      · ${state.mistakes} wrong · ${state.hintsUsed} hints</span></p>
    <ul class="found-list">${list}</ul>
    <div class="actions">
      ${last
        ? '<button class="primary" id="ov-next" type="button">See the whole garden</button>'
        : `<button class="primary" id="ov-next" type="button">Next: ${LEVELS[state.levelIndex + 1].name}</button>`}
      <button id="ov-replay" type="button">Replay</button>
      <button id="ov-map" type="button">Level map</button>
    </div>`);
  $('ov-next').onclick = () => { sound.click(); if (last) completeScreen(); else startLevel(state.levelIndex + 1); };
  $('ov-replay').onclick = () => { sound.click(); startLevel(state.levelIndex); };
  $('ov-map').onclick = () => levelMap();
}

function levelOver() {
  state.screen = 'over';
  sound.lose();
  const missed = remaining();
  const list = level().diffs.map((d) =>
    `<li class="${state.found.has(d.id) ? '' : 'missed'}">${d.label}${state.found.has(d.id) ? '' : ' — still hiding'}</li>`).join('');
  showOverlay(`
    <p class="eyebrow">${level().name}</p>
    <h2 id="overlay-title">The light ran out</h2>
    <p>You found <b>${state.found.size} of ${level().diffs.length}</b> differences.
    ${missed.length === 1 ? 'One was' : `${missed.length} were`} still hiding — the rings now show where.</p>
    <p class="score-line">${state.score.toLocaleString()} pts <span class="dim">· ${state.mistakes} wrong clicks</span></p>
    <ul class="found-list">${list}</ul>
    <div class="actions">
      <button class="primary" id="ov-retry" type="button">Try again</button>
      <button id="ov-map" type="button">Level map</button>
    </div>`);
  // reveal the missed ones as rings so the player learns the scene
  for (const d of missed) state.found.add(d.id);
  draw();
  $('ov-retry').onclick = () => { sound.click(); startLevel(state.levelIndex); };
  $('ov-map').onclick = () => levelMap();
  updateHud();
}

function completeScreen() {
  state.screen = 'complete';
  const totalStars = Object.values(progress.stars).reduce((a, b) => a + b, 0);
  const totalBest = Object.values(progress.best).reduce((a, b) => a + b, 0);
  showOverlay(`
    <p class="eyebrow">All six scenes cleared</p>
    <h2 id="overlay-title">Keeper of the Mirror Gardens</h2>
    <div class="stars"><span class="on">★</span><span class="on">★</span><span class="on">★</span></div>
    <p>No lantern, koi, sheep or jellyfish can hide from you now.</p>
    <p class="score-line">${totalStars} / ${LEVELS.length * 3} stars
      <span class="dim">· best scores totalling ${totalBest.toLocaleString()} pts</span></p>
    <div class="actions">
      <button class="primary" id="ov-map" type="button">Replay a scene</button>
      <button id="ov-title" type="button">Title</button>
    </div>`);
  $('ov-map').onclick = () => levelMap();
  $('ov-title').onclick = () => titleScreen();
}

function pauseScreen() {
  if (state.screen !== 'playing') return;
  state.screen = 'paused';
  showOverlay(`
    <p class="eyebrow">${level().name}</p>
    <h2 id="overlay-title">Paused</h2>
    <p>${remaining().length} differences still hiding · ${fmtTime(state.timeLeft)} on the clock ·
    ${state.score.toLocaleString()} pts.</p>
    <div class="actions">
      <button class="primary" id="ov-resume" type="button">Keep looking</button>
      <button id="ov-restart" type="button">Restart level</button>
      <button id="ov-map" type="button">Level map</button>
    </div>`);
  $('ov-resume').onclick = () => { state.screen = 'playing'; hideOverlay(); updateHud(); };
  $('ov-restart').onclick = () => startLevel(state.levelIndex);
  $('ov-map').onclick = () => levelMap();
  updateHud();
}

// ----------------------------------------------------------------- input ---
function mark(panel, x, y) {
  if (state.screen !== 'playing') return;
  sound.unlock();
  const hit = remaining()
    .map((d) => ({ d, dist: Math.hypot(d.x - x, d.y - y) }))
    .filter(({ d, dist }) => dist <= d.r)
    .sort((a, b) => a.dist - b.dist)[0];
  if (hit) {
    const d = hit.d;
    state.found.add(d.id);
    state.combo += 1;
    state.bestCombo = Math.max(state.bestCombo, state.combo);
    const points = 100 + (state.combo - 1) * 25;
    state.score += points;
    if (state.hintPulse?.id === d.id) state.hintPulse = null;
    sound.found(state.combo);
    floater(panel, d.x, d.y, `+${points}`);
    toast(`Found: ${d.label.toLowerCase()} — ${remaining().length} to go`);
    $('message').textContent = remaining().length
      ? `${d.label}. ${remaining().length} still hiding.`
      : 'That was the last one!';
    draw();
    updateHud();
    if (remaining().length === 0) setTimeout(levelClear, 650);
  } else {
    state.combo = 0;
    state.mistakes += 1;
    state.score = Math.max(0, state.score - 50);
    state.timeLeft = Math.max(0, state.timeLeft - 5);
    state.wrongMarks.push({ x, y, panel, until: performance.now() + 900 });
    sound.wrong();
    floater(panel, x, y, '−5s', true);
    const wrap = panels[panel].parentElement;
    wrap.classList.remove('shake'); void wrap.offsetWidth; wrap.classList.add('shake');
    $('message').textContent = 'Nothing differs there — −5 seconds. Compare the same spot in both pictures.';
    draw();
    updateHud();
    if (state.timeLeft <= 0) levelOver();
  }
}

function panelPoint(event, panel) {
  const rect = panels[panel].getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * W,
    y: ((event.clientY - rect.top) / rect.height) * H,
  };
}
panels.forEach((canvas, panel) => {
  canvas.addEventListener('pointerdown', (event) => {
    const p = panelPoint(event, panel);
    state.ring = { ...p, panel, visible: false };
    mark(panel, p.x, p.y);
  });
  canvas.addEventListener('pointermove', (event) => {
    const p = panelPoint(event, panel);
    state.pointer = { ...p, panel };
    if (state.lens) draw();
  });
  canvas.addEventListener('pointerleave', () => {
    state.pointer = null;
    if (state.lens) draw();
  });
});

function useHint() {
  if (state.screen !== 'playing' || state.hintsLeft <= 0) return;
  const left = remaining();
  if (!left.length) return;
  // deterministic-ish pick so a seed replays the same hint order
  const pick = left[(seed + state.hintsUsed * 3 + state.found.size) % left.length];
  state.hintsLeft -= 1;
  state.hintsUsed += 1;
  state.combo = 0;
  state.score = Math.max(0, state.score - 150);
  state.hintPulse = { id: pick.id, until: performance.now() + 3200 };
  sound.unlock(); sound.hint();
  toast('Hint: watch the pulsing ring');
  $('message').textContent = 'A hint ring pulses on both pictures — click inside it.';
  draw();
  updateHud();
}

function toggleLens() {
  state.lens = !state.lens;
  $('btn-lens').setAttribute('aria-pressed', String(state.lens));
  toast(state.lens ? 'Magnifier on — move over a picture' : 'Magnifier off');
  draw();
}

$('btn-hint').onclick = useHint;
$('btn-lens').onclick = () => { sound.unlock(); toggleLens(); };
$('btn-restart').onclick = () => { sound.unlock(); sound.click(); startLevel(state.levelIndex); };
$('btn-pause').onclick = () => { sound.unlock(); pauseScreen(); };
$('btn-levels').onclick = () => { sound.unlock(); levelMap(); };
$('btn-sound').onclick = () => {
  sound.unlock();
  const muted = sound.toggle();
  $('btn-sound').setAttribute('aria-pressed', String(muted));
  $('btn-sound').textContent = muted ? 'Muted' : 'Sound';
  if (!muted) sound.click();
};

document.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'm') { $('btn-sound').click(); return; }
  if (state.screen === 'playing') {
    const step = event.shiftKey ? 42 : 18;
    const ring = state.ring;
    if (key.startsWith('arrow')) {
      event.preventDefault();
      ring.visible = true;
      if (key === 'arrowleft') ring.x -= step;
      if (key === 'arrowright') ring.x += step;
      if (key === 'arrowup') ring.y -= step;
      if (key === 'arrowdown') ring.y += step;
      ring.x = Math.max(0, Math.min(W, ring.x));
      ring.y = Math.max(0, Math.min(H, ring.y));
      draw();
    } else if (key === 'tab') {
      event.preventDefault();
      ring.visible = true;
      ring.panel = ring.panel === 0 ? 1 : 0;
      draw();
    } else if (key === 'enter' || key === ' ') {
      event.preventDefault();
      ring.visible = true;
      mark(ring.panel, ring.x, ring.y);
    } else if (key === 'h') useHint();
    else if (key === 'z') toggleLens();
    else if (key === 'p' || key === 'escape') pauseScreen();
    else if (key === 'r') startLevel(state.levelIndex);
    else if (key === 'l') levelMap();
  } else if (key === 'p' || key === 'escape') {
    if (state.screen === 'paused') { state.screen = 'playing'; hideOverlay(); updateHud(); }
  }
});

// ------------------------------------------------------------------ loop ---
let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - lastFrame) / 1000);
  lastFrame = now;
  if (state.screen === 'playing') {
    state.timeLeft = Math.max(0, state.timeLeft - dt);
    const whole = Math.ceil(state.timeLeft);
    if (whole !== state.lastTickSecond) {
      state.lastTickSecond = whole;
      if (whole <= 10 && whole > 0) sound.tick();
      updateHud();
    }
    if (state.hintPulse || state.wrongMarks.length) draw();
    if (state.timeLeft <= 0 && remaining().length > 0) levelOver();
  }
  requestAnimationFrame(frame);
}

// ------------------------------------------------------- screenshot modes ---
// ?shot=cover|hint|levels|clear stages a real mid-game moment for screenshots/.
function stageShot(name) {
  if (name === 'levels') {
    progress.unlocked = LEVELS.length;
    progress.stars = { garden: 3, harbour: 2, teahouse: 3 };
    startLevel(2);
    levelMap();
  } else if (name === 'clear') {
    startLevel(0);
    level().diffs.forEach((d) => state.found.add(d.id));
    state.score = 1250; state.bestCombo = 5; state.mistakes = 1; state.timeLeft = 74;
    draw(); updateHud(); levelClear();
  } else if (name === 'hint') {
    startLevel(5);
    ['turtle-hat', 'fish', 'jelly'].forEach((id) => state.found.add(id));
    state.score = 375; state.combo = 3; state.timeLeft = 96;
    state.hintPulse = { id: 'coral', until: performance.now() + 60000 };
    $('message').textContent = 'A hint ring pulses on both pictures — click inside it.';
    draw(); updateHud();
  } else { // cover: garden mid-game, three found, six still hiding
    startLevel(0);
    ['lantern', 'koi', 'cat-patch'].forEach((id) => state.found.add(id));
    state.score = 375; state.combo = 3; state.timeLeft = 118;
    $('message').textContent = 'A lantern changes colour. 6 still hiding.';
    draw(); updateHud();
  }
  window.__shotReady = true;
}

const shot = params.get('shot');
if (shot) stageShot(shot);
else {
  startLevel(0);
  titleScreen();
  draw();
}
requestAnimationFrame(frame);
window.__mirrorGardens = { state, startLevel, mark, useHint, LEVELS };
