// Mirror Gardens — six hand-drawn scenes. Every scene is drawn twice from the
// same code; the right-hand picture applies that level's differences. A
// difference is a small, named change (a colour, a missing object, a moved
// detail) with a click radius, so the game logic never needs pixel diffing.
// Coordinates live in a 560x420 logical picture and scale to any panel size.

export const W = 560;
export const H = 420;

const TAU = Math.PI * 2;

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
function circle(ctx, x, y, r, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = fill; ctx.fill();
}
function ellipse(ctx, x, y, rx, ry, fill, rot = 0) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, TAU); ctx.fillStyle = fill; ctx.fill();
}
function poly(ctx, pts, fill) {
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
}
function line(ctx, x1, y1, x2, y2, stroke, width = 2) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.lineCap = 'round'; ctx.stroke();
}
function sky(ctx, stops) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  stops.forEach(([at, colour]) => g.addColorStop(at, colour));
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
function cloud(ctx, x, y, s, fill) {
  ctx.fillStyle = fill;
  [[0, 0, 30], [26, -8, 24], [52, 0, 28], [26, 8, 26]].forEach(([dx, dy, r]) => {
    ctx.beginPath(); ctx.arc(x + dx * s, y + dy * s, r * s, 0, TAU); ctx.fill();
  });
}
function bird(ctx, x, y, s, stroke) {
  ctx.beginPath();
  ctx.moveTo(x - 10 * s, y); ctx.quadraticCurveTo(x - 3 * s, y - 7 * s, x, y);
  ctx.quadraticCurveTo(x + 3 * s, y - 7 * s, x + 10 * s, y);
  ctx.strokeStyle = stroke; ctx.lineWidth = 2.2 * s; ctx.lineCap = 'round'; ctx.stroke();
}
function tree(ctx, x, y, s, trunk, leaf, leaf2) {
  poly(ctx, [[x - 5 * s, y], [x + 5 * s, y], [x + 2.5 * s, y - 46 * s], [x - 2.5 * s, y - 46 * s]], trunk);
  line(ctx, x, y - 34 * s, x - 20 * s, y - 56 * s, trunk, 5 * s);
  line(ctx, x, y - 40 * s, x + 22 * s, y - 62 * s, trunk, 5 * s);
  [[0, -78, 34], [-28, -60, 25], [28, -62, 26], [-8, -96, 24], [14, -92, 22]].forEach(([dx, dy, r], i) =>
    circle(ctx, x + dx * s, y + dy * s, r * s, i % 2 ? leaf2 : leaf));
}
function flower(ctx, x, y, s, petal, centre = '#ffd166') {
  for (let i = 0; i < 5; i += 1) {
    const a = (i / 5) * TAU - Math.PI / 2;
    ellipse(ctx, x + Math.cos(a) * 6 * s, y + Math.sin(a) * 6 * s, 5.5 * s, 4 * s, petal, a);
  }
  circle(ctx, x, y, 3.4 * s, centre);
}
function lantern(ctx, x, y, s, body, glow = true) {
  if (glow) {
    const g = ctx.createRadialGradient(x, y, 2, x, y, 42 * s);
    g.addColorStop(0, 'rgba(255,196,86,.55)'); g.addColorStop(1, 'rgba(255,196,86,0)');
    ctx.fillStyle = g; ctx.fillRect(x - 44 * s, y - 44 * s, 88 * s, 88 * s);
  }
  ellipse(ctx, x, y, 15 * s, 19 * s, body);
  ctx.strokeStyle = 'rgba(90,40,20,.45)'; ctx.lineWidth = 1.4 * s;
  [-9, -4.5, 0, 4.5, 9].forEach((dx) => {
    ctx.beginPath(); ctx.ellipse(x, y, Math.max(2, 15 - Math.abs(dx)) * s, 19 * s, 0, 0, TAU); ctx.stroke();
  });
  rr(ctx, x - 7 * s, y - 23 * s, 14 * s, 5 * s, 2 * s); ctx.fillStyle = '#5b3a29'; ctx.fill();
  rr(ctx, x - 7 * s, y + 18 * s, 14 * s, 5 * s, 2 * s); ctx.fill();
  line(ctx, x, y + 23 * s, x, y + 34 * s, '#e9c46a', 2.4 * s);
  circle(ctx, x, y + 37 * s, 3 * s, '#e76f51');
}
function cat(ctx, x, y, s, fur, patch) {
  ellipse(ctx, x, y, 22 * s, 13 * s, fur);                       // body
  circle(ctx, x + 20 * s, y - 12 * s, 12 * s, fur);              // head
  poly(ctx, [[x + 11 * s, y - 20 * s], [x + 15 * s, y - 32 * s], [x + 19 * s, y - 21 * s]], fur);
  poly(ctx, [[x + 22 * s, y - 22 * s], [x + 28 * s, y - 32 * s], [x + 30 * s, y - 19 * s]], fur);
  ctx.beginPath();                                              // tail
  ctx.moveTo(x - 20 * s, y - 4 * s);
  ctx.quadraticCurveTo(x - 38 * s, y - 20 * s, x - 30 * s, y - 34 * s);
  ctx.strokeStyle = fur; ctx.lineWidth = 6 * s; ctx.lineCap = 'round'; ctx.stroke();
  if (patch) ellipse(ctx, x - 4 * s, y - 5 * s, 9 * s, 7 * s, patch);
  circle(ctx, x + 16 * s, y - 13 * s, 1.8 * s, '#263238');
  circle(ctx, x + 25 * s, y - 13 * s, 1.8 * s, '#263238');
  poly(ctx, [[x + 19 * s, y - 8 * s], [x + 23 * s, y - 8 * s], [x + 21 * s, y - 5 * s]], '#e5989b');
  line(ctx, x - 8 * s, y + 11 * s, x - 8 * s, y + 18 * s, fur, 6 * s);
  line(ctx, x + 12 * s, y + 11 * s, x + 12 * s, y + 18 * s, fur, 6 * s);
}
function house(ctx, x, y, s, wall, roof, door, windowLit = '#ffe6a7') {
  rr(ctx, x, y, 120 * s, 86 * s, 4 * s); ctx.fillStyle = wall; ctx.fill();
  poly(ctx, [[x - 14 * s, y + 4 * s], [x + 60 * s, y - 52 * s], [x + 134 * s, y + 4 * s]], roof);
  rr(ctx, x + 48 * s, y + 34 * s, 26 * s, 52 * s, 10 * s); ctx.fillStyle = door; ctx.fill();
  circle(ctx, x + 68 * s, y + 62 * s, 2.6 * s, '#ffd166');
  [[x + 14 * s, y + 22 * s], [x + 86 * s, y + 22 * s]].forEach(([wx, wy]) => {
    rr(ctx, wx, wy, 22 * s, 26 * s, 3 * s); ctx.fillStyle = windowLit; ctx.fill();
    ctx.strokeStyle = 'rgba(70,45,30,.6)'; ctx.lineWidth = 2 * s; ctx.stroke();
    line(ctx, wx + 11 * s, wy, wx + 11 * s, wy + 26 * s, 'rgba(70,45,30,.6)', 1.6 * s);
    line(ctx, wx, wy + 13 * s, wx + 22 * s, wy + 13 * s, 'rgba(70,45,30,.6)', 1.6 * s);
  });
  rr(ctx, x + 88 * s, y - 44 * s, 16 * s, 34 * s, 2 * s); ctx.fillStyle = '#9c6644'; ctx.fill();
}
function star(ctx, x, y, r, fill) {
  ctx.beginPath();
  for (let i = 0; i < 10; i += 1) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rad = i % 2 ? r * 0.45 : r;
    const px = x + Math.cos(a) * rad; const py = y + Math.sin(a) * rad;
    if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py);
  }
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
}
function flagString(ctx, x1, y1, x2, y2, sag, colours, skip = -1) {
  ctx.beginPath(); ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag, x2, y2);
  ctx.strokeStyle = 'rgba(60,40,30,.65)'; ctx.lineWidth = 2; ctx.stroke();
  const n = 9;
  for (let i = 0; i < n; i += 1) {
    if (i === skip) continue;
    const t = (i + 0.5) / n;
    const x = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * ((x1 + x2) / 2) + t * t * x2;
    const y = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * (Math.max(y1, y2) + sag) + t * t * y2;
    poly(ctx, [[x - 11, y], [x + 11, y], [x, y + 24]], colours[i % colours.length]);
  }
}

// ---------------------------------------------------------------- scenes ---
// `changed(id)` is true on the right-hand picture for each difference id.

function drawGarden(ctx, changed) {
  sky(ctx, [[0, '#2b3a67'], [0.55, '#7f6aa8'], [0.8, '#e5989b'], [1, '#f4c99b']]);
  // moon (diff: crescent flips / star appears)
  circle(ctx, 478, 62, 30, '#f7ead1');
  circle(ctx, changed('moon') ? 462 : 492, 52, 26, '#3c4470');
  star(ctx, 70, 52, 7, '#ffe9a8'); star(ctx, 150, 34, 5, '#ffe9a8');
  if (changed('star')) star(ctx, 330, 46, 8, '#fff3b0');
  star(ctx, 250, 70, 5, '#ffe9a8'); star(ctx, 410, 30, 5, '#ffe9a8');
  cloud(ctx, 60, 96, 0.8, 'rgba(240,220,230,.75)');
  cloud(ctx, 330, 104, 0.65, 'rgba(240,220,230,.6)');
  // distant hills + pagoda silhouette
  poly(ctx, [[0, 250], [120, 180], [260, 240], [400, 175], [560, 245], [560, 420], [0, 420]], '#4a5d7e');
  poly(ctx, [[0, 300], [160, 238], [340, 292], [560, 240], [560, 420], [0, 420]], '#39506b');
  const px = 452;
  ctx.fillStyle = '#2e4059';
  ctx.fillRect(px, 150, 34, 92);
  [[-16, 150, 66], [-10, 182, 54], [-5, 212, 44]].forEach(([dx, y, w]) =>
    poly(ctx, [[px + dx, y], [px + 17, y - 20], [px + dx + w, y]], '#24344c'));
  rr(ctx, px + 12, 196, 11, 15, 2); ctx.fillStyle = changed('pagoda-window') ? '#33475f' : '#ffd166'; ctx.fill();
  // ground + pond
  ctx.fillStyle = '#2f5d50'; ctx.fillRect(0, 302, W, 118);
  ellipse(ctx, 268, 368, 205, 46, '#3d7ea6');
  ellipse(ctx, 268, 362, 190, 40, '#4b93b8');
  ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 2;
  [[150, 356, 34], [330, 380, 44], [240, 392, 26]].forEach(([x, y, r]) => {
    ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.22, 0, 0, TAU); ctx.stroke();
  });
  // lily pads + koi
  [[170, 352], [392, 366], [300, 388]].forEach(([x, y]) => {
    ellipse(ctx, x, y, 20, 8, '#4c956c');
    poly(ctx, [[x, y], [x + 20, y - 4], [x + 18, y + 5]], '#4b93b8');
  });
  flower(ctx, 392, 360, 0.9, '#f4a7c3');
  const koi = (x, y, s, body, flip) => {
    ellipse(ctx, x, y, 17 * s, 6.5 * s, body);
    poly(ctx, [[x - flip * 16 * s, y], [x - flip * 27 * s, y - 7 * s], [x - flip * 27 * s, y + 7 * s]], body);
    circle(ctx, x + flip * 11 * s, y - 2 * s, 1.8 * s, '#263238');
  };
  koi(215, 374, 1, '#f4845f', 1);
  koi(340, 352, 0.85, changed('koi') ? '#f2cc8f' : '#f7ede2', -1);
  if (!changed('koi2')) koi(128, 386, 0.75, '#e76f51', 1);
  // bridge
  ctx.strokeStyle = '#b5654d'; ctx.lineWidth = 13; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(268, 392, 118, Math.PI * 1.14, Math.PI * 1.86); ctx.stroke();
  ctx.strokeStyle = '#8d4a38'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(268, 374, 118, Math.PI * 1.16, Math.PI * 1.84); ctx.stroke();
  for (let i = 0; i <= 6; i += 1) {
    const a = Math.PI * (1.16 + i * 0.113);
    line(ctx, 268 + Math.cos(a) * 118, 386 + Math.sin(a) * 118, 268 + Math.cos(a) * 118, 368 + Math.sin(a) * 118, '#8d4a38', 4);
  }
  // trees, lanterns, cat, flowers
  tree(ctx, 66, 330, 1.15, '#4a3527', '#2e6e5e', '#3c8a72');
  tree(ctx, 512, 338, 0.95, '#4a3527', '#2e6e5e', '#3c8a72');
  line(ctx, 118, 250, 118, 272, '#3a2c22', 3);
  lantern(ctx, 118, 292, 1, changed('lantern') ? '#7fb5b5' : '#f4845f');
  line(ctx, 430, 258, 430, 278, '#3a2c22', 3);
  lantern(ctx, 430, 298, 0.9, '#f2cc8f');
  cat(ctx, 92, 392, 0.95, '#f7ede2', changed('cat-patch') ? null : '#e5989b');
  [[36, 352, '#f4a7c3'], [150, 330, '#ffd166'], [470, 404, '#f4a7c3'], [520, 372, '#cdb4db'], [210, 414, '#ffd166']]
    .forEach(([x, y, c]) => flower(ctx, x, y, 0.95, c));
  if (!changed('flower')) flower(ctx, 486, 344, 1.05, '#ff8fa3');
  bird(ctx, 205, 118, 1, '#2e4059'); bird(ctx, 242, 132, 0.8, '#2e4059');
  if (changed('bird')) bird(ctx, 286, 112, 0.9, '#2e4059');
}

function drawHarbour(ctx, changed) {
  sky(ctx, [[0, '#8ecae6'], [0.6, '#cdeac0'], [1, '#fef9c3']]);
  circle(ctx, 82, 70, 34, '#ffd60a'); circle(ctx, 82, 70, 44, 'rgba(255,214,10,.25)');
  cloud(ctx, 210, 62, 0.9, '#ffffff'); cloud(ctx, 420, 96, 0.75, '#ffffff');
  if (!changed('cloud')) cloud(ctx, 330, 40, 0.55, '#ffffff');
  bird(ctx, 300, 120, 1, '#355070'); bird(ctx, 338, 104, 0.8, '#355070');
  // sea
  ctx.fillStyle = '#219ebc'; ctx.fillRect(0, 252, W, 168);
  ctx.fillStyle = '#1b8fb0'; ctx.fillRect(0, 252, W, 26);
  ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 2.4;
  for (let i = 0; i < 14; i += 1) {
    const x = 24 + (i * 83) % 520; const y = 286 + ((i * 37) % 112);
    ctx.beginPath(); ctx.arc(x, y, 13, Math.PI * 1.08, Math.PI * 1.62); ctx.stroke();
  }
  // lighthouse rock
  poly(ctx, [[448, 420], [470, 300], [528, 288], [560, 330], [560, 420]], '#6c757d');
  poly(ctx, [[470, 300], [528, 288], [544, 318], [486, 330]], '#868e96');
  const lx = 496;
  poly(ctx, [[lx - 20, 292], [lx - 14, 168], [lx + 14, 168], [lx + 20, 292]], '#f8f9fa');
  poly(ctx, [[lx - 18.4, 256], [lx - 16.6, 222], [lx + 16.6, 222], [lx + 18.4, 256]], '#e63946');
  poly(ctx, [[lx - 15.4, 196], [lx - 14.6, 176], [lx + 14.6, 176], [lx + 15.4, 196]], '#e63946');
  rr(ctx, lx - 15, 146, 30, 24, 3); ctx.fillStyle = changed('lamp') ? '#495057' : '#ffd60a'; ctx.fill();
  poly(ctx, [[lx - 20, 148], [lx, 122], [lx + 20, 148]], '#343a40');
  rr(ctx, lx - 7, 262, 14, 30, 6); ctx.fillStyle = '#343a40'; ctx.fill();
  // harbour houses
  house(ctx, 26, 176, 0.82, '#ffe5d9', '#e76f51', '#2a9d8f');
  house(ctx, 152, 190, 0.72, '#e0fbfc', changed('roof') ? '#457b9d' : '#f4a261', '#e63946');
  ctx.fillStyle = '#bc6c25'; ctx.fillRect(0, 262, 300, 16);
  for (let x = 8; x < 300; x += 26) line(ctx, x, 262, x, 278, '#9c5a1e', 3);
  // boats
  const boat = (x, y, s, hull, sail) => {
    poly(ctx, [[x - 44 * s, y], [x + 44 * s, y], [x + 30 * s, y + 22 * s], [x - 30 * s, y + 22 * s]], hull);
    line(ctx, x, y, x, y - 74 * s, '#6f4e37', 4 * s);
    poly(ctx, [[x + 3 * s, y - 72 * s], [x + 3 * s, y - 8 * s], [x + 38 * s, y - 8 * s]], sail);
    poly(ctx, [[x - 3 * s, y - 64 * s], [x - 3 * s, y - 8 * s], [x - 30 * s, y - 8 * s]], '#ffffff');
  };
  boat(150, 330, 1, '#e63946', changed('sail') ? '#ffd166' : '#ffffff');
  boat(330, 372, 0.8, '#2a9d8f', '#f4a261');
  if (!changed('boat')) boat(430, 322, 0.55, '#457b9d', '#ffffff');
  // buoy, crates, gull, flag
  circle(ctx, 262, 402, 13, '#e63946');
  poly(ctx, [[249, 402], [275, 402], [268, 388], [256, 388]], '#ffffff');
  if (changed('buoy')) star(ctx, 262, 402, 7, '#ffd60a');
  [[36, 288], [70, 288], [53, 262]].forEach(([x, y]) => {
    rr(ctx, x, y, 30, 26, 3); ctx.fillStyle = '#dda15e'; ctx.fill();
    ctx.strokeStyle = '#bc6c25'; ctx.lineWidth = 2.4; ctx.stroke();
    line(ctx, x, y, x + 30, y + 26, '#bc6c25', 2); line(ctx, x + 30, y, x, y + 26, '#bc6c25', 2);
  });
  const gull = (x, y, s) => {
    ellipse(ctx, x, y, 16 * s, 9 * s, '#ffffff');
    circle(ctx, x + 14 * s, y - 8 * s, 7 * s, '#ffffff');
    poly(ctx, [[x + 20 * s, y - 9 * s], [x + 31 * s, y - 6 * s], [x + 20 * s, y - 4 * s]], '#f4a261');
    circle(ctx, x + 15 * s, y - 9 * s, 1.6 * s, '#263238');
    ellipse(ctx, x - 2 * s, y - 2 * s, 10 * s, 5 * s, '#ced4da', -0.3);
    line(ctx, x - 3 * s, y + 8 * s, x - 3 * s, y + 17 * s, '#f4a261', 2.4 * s);
    line(ctx, x + 5 * s, y + 8 * s, x + 5 * s, y + 17 * s, '#f4a261', 2.4 * s);
  };
  gull(118, 246, 1);
  if (changed('gull')) gull(196, 250, 0.8);
  line(ctx, 250, 262, 250, 196, '#6f4e37', 4);
  poly(ctx, [[250, 196], [282, 205], [250, 216]], changed('flag') ? '#2a9d8f' : '#e63946');
  cat(ctx, 228, 404, 0.8, '#495057', null);
}

function drawTeaHouse(ctx, changed) {
  // warm interior wall + floor
  sky(ctx, [[0, '#f6e3c5'], [0.72, '#eed9b7'], [1, '#e3c493']]);
  ctx.fillStyle = '#b07d4f'; ctx.fillRect(0, 332, W, 88);
  for (let x = -40; x < W; x += 72) line(ctx, x, 420, x + 60, 332, 'rgba(90,55,25,.35)', 3);
  line(ctx, 0, 332, W, 332, '#8d5a33', 5);
  // round window with garden view
  circle(ctx, 150, 138, 88, '#8d5a33'); circle(ctx, 150, 138, 78, '#bfe3dd');
  ctx.save(); ctx.beginPath(); ctx.arc(150, 138, 78, 0, TAU); ctx.clip();
  circle(ctx, 196, 92, 20, '#ffd166');
  poly(ctx, [[60, 216], [120, 150], [190, 200], [240, 160], [240, 216]], '#7fb069');
  tree(ctx, 104, 214, 0.72, '#5b3a29', '#588157', '#74a57f');
  bird(ctx, 168, 104, 0.9, '#355070');
  if (changed('window-bird')) bird(ctx, 128, 84, 0.75, '#355070');
  ctx.restore();
  line(ctx, 150, 60, 150, 216, '#8d5a33', 5); line(ctx, 72, 138, 228, 138, '#8d5a33', 5);
  // shelves with jars and books
  const shelf = (y) => { rr(ctx, 330, y, 196, 10, 3); ctx.fillStyle = '#8d5a33'; ctx.fill(); };
  shelf(118); shelf(196);
  const jar = (x, y, s, body, lid) => {
    rr(ctx, x - 15 * s, y - 34 * s, 30 * s, 34 * s, 8 * s); ctx.fillStyle = body; ctx.fill();
    rr(ctx, x - 11 * s, y - 42 * s, 22 * s, 9 * s, 3 * s); ctx.fillStyle = lid; ctx.fill();
    ellipse(ctx, x - 5 * s, y - 20 * s, 4 * s, 9 * s, 'rgba(255,255,255,.45)');
  };
  jar(362, 118, 1, '#e76f51', '#5b3a29');
  jar(408, 118, 0.85, changed('jar') ? '#2a9d8f' : '#e9c46a', '#5b3a29');
  jar(450, 118, 1.05, '#457b9d', '#5b3a29');
  if (!changed('jar2')) jar(496, 118, 0.8, '#f4a7c3', '#5b3a29');
  const bookCols = ['#bc4749', '#386641', '#1d3557', '#f4a261', '#6a4c93', '#2a9d8f'];
  bookCols.forEach((c, i) => {
    const tilt = i === 5 && changed('book') ? 0.28 : 0;
    ctx.save(); ctx.translate(348 + i * 24, 196); ctx.rotate(tilt);
    rr(ctx, -9, -52, 18, 52, 2); ctx.fillStyle = c; ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.fillRect(-9, -44, 18, 4);
    ctx.restore();
  });
  // hanging lamp
  line(ctx, 282, 0, 282, 52, '#5b3a29', 3);
  poly(ctx, [[248, 92], [282, 50], [316, 92]], changed('lamp') ? '#386641' : '#bc4749');
  circle(ctx, 282, 98, 9, '#ffe6a7');
  const g = ctx.createRadialGradient(282, 100, 4, 282, 100, 90);
  g.addColorStop(0, 'rgba(255,214,140,.5)'); g.addColorStop(1, 'rgba(255,214,140,0)');
  ctx.fillStyle = g; ctx.fillRect(192, 10, 180, 180);
  // table, teapot, cups, cake
  ellipse(ctx, 282, 356, 168, 26, 'rgba(90,55,25,.25)');
  rr(ctx, 132, 300, 300, 18, 8); ctx.fillStyle = '#8d5a33'; ctx.fill();
  [[160, 318], [392, 318]].forEach(([x, y]) => { rr(ctx, x, y, 16, 58, 4); ctx.fillStyle = '#74482a'; ctx.fill(); });
  // teapot
  ellipse(ctx, 238, 278, 42, 30, '#2a9d8f');
  ellipse(ctx, 238, 254, 20, 9, '#21867a'); circle(ctx, 238, 246, 6, '#e9c46a');
  poly(ctx, [[272, 264], [306, 244], [300, 262], [276, 282]], '#2a9d8f');
  ctx.beginPath(); ctx.arc(198, 276, 20, Math.PI * 0.55, Math.PI * 1.5);
  ctx.strokeStyle = '#21867a'; ctx.lineWidth = 8; ctx.stroke();
  flower(ctx, 238, 280, 1, '#f7ede2', '#e76f51');
  ctx.strokeStyle = 'rgba(120,120,120,.55)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  [228, 248].forEach((x, i) => {
    ctx.beginPath(); ctx.moveTo(x, 232);
    ctx.bezierCurveTo(x - 8, 216, x + 8, 208, x, 192 - i * 8); ctx.stroke();
  });
  const cup = (x, tea) => {
    poly(ctx, [[x - 20, 282], [x + 20, 282], [x + 14, 302], [x - 14, 302]], '#f7ede2');
    ellipse(ctx, x, 282, 20, 5, tea);
    ctx.beginPath(); ctx.arc(x + 24, 292, 8, -1.2, 1.2); ctx.strokeStyle = '#e5d5c0'; ctx.lineWidth = 4; ctx.stroke();
  };
  cup(150, '#bc6c25'); cup(336, changed('tea') ? '#7fb069' : '#bc6c25');
  // cake stand
  line(ctx, 398, 300, 398, 272, '#adb5bd', 5);
  ellipse(ctx, 398, 270, 40, 8, '#ced4da');
  rr(ctx, 368, 238, 60, 30, 6); ctx.fillStyle = '#f4a7c3'; ctx.fill();
  rr(ctx, 368, 238, 60, 10, 5); ctx.fillStyle = '#fff0f3'; ctx.fill();
  circle(ctx, 382, 234, 7, '#e63946'); circle(ctx, 402, 232, 7, '#e63946');
  if (!changed('cherry')) circle(ctx, 418, 236, 7, '#e63946');
  // plant + cat on cushion + picture
  rr(ctx, 478, 318, 52, 44, 6); ctx.fillStyle = '#bc4749'; ctx.fill();
  [[504, 318, -0.7], [504, 318, -0.25], [504, 318, 0.25], [504, 318, 0.7], [504, 318, 0]].forEach(([x, y, a]) => {
    ctx.save(); ctx.translate(x, y); ctx.rotate(a);
    ellipse(ctx, 0, -34, 9, 36, '#588157'); ctx.restore();
  });
  ellipse(ctx, 84, 384, 58, 18, changed('cushion') ? '#457b9d' : '#e76f51');
  cat(ctx, 84, 366, 0.95, '#f4a261', '#bc6c25');
  rr(ctx, 452, 226, 74, 56, 4); ctx.fillStyle = '#5b3a29'; ctx.fill();
  rr(ctx, 458, 232, 62, 44, 3); ctx.fillStyle = '#cdeac0'; ctx.fill();
  poly(ctx, [[458, 276], [486, 244], [504, 262], [520, 248], [520, 276]], '#588157');
  circle(ctx, 472, 244, 7, changed('picture-sun') ? '#f4a261' : '#ffd60a');
}

function drawFestival(ctx, changed) {
  sky(ctx, [[0, '#1d3557'], [0.65, '#3d5a80'], [1, '#7f6aa8']]);
  star(ctx, 60, 44, 6, '#ffe9a8'); star(ctx, 180, 30, 5, '#ffe9a8');
  star(ctx, 470, 40, 6, '#ffe9a8'); star(ctx, 380, 76, 4, '#ffe9a8');
  circle(ctx, 516, 118, 24, '#f7ead1'); circle(ctx, 528, 110, 21, '#2c4a73');
  // ferris wheel
  const fx = 128; const fy = 196; const fr = 104;
  ctx.strokeStyle = 'rgba(247,237,226,.85)'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(fx, fy, fr, 0, TAU); ctx.stroke();
  ctx.beginPath(); ctx.arc(fx, fy, fr * 0.62, 0, TAU); ctx.lineWidth = 3; ctx.stroke();
  const cabinCols = ['#e63946', '#ffd166', '#2a9d8f', '#f4a261', '#cdb4db', '#90e0ef', '#f4a7c3', '#a7c957'];
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * TAU + 0.4;
    const x = fx + Math.cos(a) * fr; const y = fy + Math.sin(a) * fr;
    line(ctx, fx, fy, x, y, 'rgba(247,237,226,.6)', 3);
    if (!(i === 7 && changed('cabin'))) {
      rr(ctx, x - 15, y - 4, 30, 24, 8);
      ctx.fillStyle = i === 5 && changed('cabin-colour') ? '#ffffff' : cabinCols[i]; ctx.fill();
      rr(ctx, x - 9, y + 1, 18, 10, 3); ctx.fillStyle = '#ffe6a7'; ctx.fill();
    }
  }
  circle(ctx, fx, fy, 12, '#ffd166');
  line(ctx, fx, fy, fx - 58, 356, '#f7ede2', 7); line(ctx, fx, fy, fx + 58, 356, '#f7ede2', 7);
  // stalls
  const stall = (x, awning, sign) => {
    rr(ctx, x, 262, 128, 96, 4); ctx.fillStyle = '#f7ede2'; ctx.fill();
    for (let i = 0; i < 6; i += 1) {
      poly(ctx, [[x - 8 + i * 24, 262], [x + 16 + i * 24, 262], [x + 8 + i * 24, 230], [x + i * 24, 230]],
        i % 2 ? '#f7ede2' : awning);
    }
    rr(ctx, x + 10, 300, 108, 14, 4); ctx.fillStyle = '#8d5a33'; ctx.fill();
    if (sign) star(ctx, x + 64, 282, 13, '#ffd166');
  };
  stall(292, '#e63946', true);
  stall(436, changed('awning') ? '#2a9d8f' : '#457b9d', false);
  // prizes / jars on counters
  [[316, '#e76f51'], [344, '#ffd166'], [372, '#2a9d8f']].forEach(([x, c]) => {
    circle(ctx, x, 288, 13, c); circle(ctx, x - 8, 276, 6, c); circle(ctx, x + 8, 276, 6, c);
    circle(ctx, x - 4, 286, 2, '#263238'); circle(ctx, x + 4, 286, 2, '#263238');
  });
  if (!changed('prize')) { circle(ctx, 400, 288, 13, '#cdb4db'); circle(ctx, 392, 276, 6, '#cdb4db'); circle(ctx, 408, 276, 6, '#cdb4db'); }
  [[462, '#f4a7c3'], [494, '#90e0ef'], [526, '#ffd166']].forEach(([x, c]) => {
    rr(ctx, x - 11, 272, 22, 28, 6); ctx.fillStyle = c; ctx.fill();
    circle(ctx, x, 286, 5, 'rgba(255,255,255,.7)');
  });
  // ground, bunting, lanterns, balloons
  ctx.fillStyle = '#274156'; ctx.fillRect(0, 356, W, 64);
  flagString(ctx, 8, 66, 300, 40, 44, ['#e63946', '#ffd166', '#2a9d8f', '#f4a261'], changed('bunting') ? 4 : -1);
  flagString(ctx, 300, 40, 552, 74, 40, ['#cdb4db', '#90e0ef', '#f4a7c3', '#ffd166']);
  lantern(ctx, 262, 150, 0.85, '#f4845f');
  lantern(ctx, 330, 128, 0.75, changed('lantern') ? '#90e0ef' : '#f2cc8f');
  const balloon = (x, y, c) => {
    ellipse(ctx, x, y, 20, 25, c);
    poly(ctx, [[x - 4, y + 24], [x + 4, y + 24], [x, y + 32]], c);
    ctx.beginPath(); ctx.moveTo(x, y + 32); ctx.quadraticCurveTo(x + 8, y + 58, x - 2, y + 84);
    ctx.strokeStyle = 'rgba(247,237,226,.8)'; ctx.lineWidth = 2; ctx.stroke();
    ellipse(ctx, x - 7, y - 9, 5, 9, 'rgba(255,255,255,.55)', -0.4);
  };
  balloon(238, 252, '#e63946');
  balloon(272, 232, changed('balloon') ? '#2a9d8f' : '#ffd166');
  if (!changed('balloon2')) balloon(214, 228, '#90e0ef');
  cat(ctx, 356, 392, 0.85, '#f7ede2', '#495057');
  [[60, 398], [150, 408], [470, 402], [528, 386]].forEach(([x, y]) => flower(ctx, x, y, 0.85, '#f4a7c3'));
}

function drawVillage(ctx, changed) {
  sky(ctx, [[0, '#a8dadc'], [0.55, '#f1fa8c'], [0.78, '#ffd6a5'], [1, '#ffb4a2']]);
  circle(ctx, 470, 84, 36, '#ffb703'); circle(ctx, 470, 84, 50, 'rgba(255,183,3,.28)');
  cloud(ctx, 70, 66, 0.85, '#ffffff'); cloud(ctx, 270, 46, 0.65, '#ffffff');
  // snow mountains
  const mountain = (x, w, h, snow) => {
    poly(ctx, [[x, 300], [x + w / 2, 300 - h], [x + w, 300]], '#6d8ea0');
    poly(ctx, [[x + w / 2 - 30, 300 - h + 44], [x + w / 2, 300 - h], [x + w / 2 + 30, 300 - h + 44],
      [x + w / 2 + 12, 300 - h + 34], [x + w / 2, 300 - h + 48], [x + w / 2 - 14, 300 - h + 34]], snow);
  };
  mountain(-30, 300, 196, '#ffffff');
  mountain(210, 330, 226, changed('snow') ? '#ffe5ec' : '#ffffff');
  mountain(420, 240, 168, '#ffffff');
  // meadow + river path
  ctx.fillStyle = '#74a57f'; ctx.fillRect(0, 292, W, 128);
  poly(ctx, [[0, 420], [190, 420], [300, 332], [356, 332], [330, 420], [560, 420], [560, 392], [420, 356], [560, 340], [560, 292], [0, 292], [0, 356], [120, 372]], '#7fb069');
  ctx.beginPath(); ctx.moveTo(238, 420); ctx.bezierCurveTo(280, 372, 300, 356, 330, 330);
  ctx.strokeStyle = '#e9d8a6'; ctx.lineWidth = 30; ctx.lineCap = 'round'; ctx.stroke();
  house(ctx, 52, 236, 0.95, '#fff3e2', '#bc4749', changed('door') ? '#386641' : '#6a4c93');
  house(ctx, 368, 248, 0.8, '#e0fbfc', '#386641', '#bc4749', changed('window') ? '#495057' : '#ffe6a7');
  // windmill
  const wx = 300;
  poly(ctx, [[wx - 26, 330], [wx - 16, 218], [wx + 16, 218], [wx + 26, 330]], '#e9d8a6');
  poly(ctx, [[wx - 24, 222], [wx, 192], [wx + 24, 222]], '#bc4749');
  rr(ctx, wx - 9, 292, 18, 38, 8); ctx.fillStyle = '#6f4e37'; ctx.fill();
  const bladeAngle = changed('windmill') ? 0.78 : 0.2;
  for (let i = 0; i < 4; i += 1) {
    const a = bladeAngle + (i * Math.PI) / 2;
    ctx.save(); ctx.translate(wx, 210); ctx.rotate(a);
    poly(ctx, [[0, 0], [12, -58], [26, -58], [8, 0]], '#f7ede2');
    ctx.strokeStyle = '#bc6c25'; ctx.lineWidth = 2.4; ctx.stroke();
    ctx.restore();
  }
  circle(ctx, wx, 210, 8, '#bc6c25');
  // pines, sheep, fence, flowers
  const pine = (x, y, s) => {
    ctx.fillStyle = '#5b3a29'; ctx.fillRect(x - 4 * s, y - 22 * s, 8 * s, 22 * s);
    [[0, -92, 30], [0, -66, 38], [0, -38, 46]].forEach(([dx, dy, w]) =>
      poly(ctx, [[x + dx * s - w * s / 2, y + dy * s + 30 * s], [x + dx * s, y + dy * s], [x + dx * s + w * s / 2, y + dy * s + 30 * s]], '#386641'));
  };
  pine(216, 348, 1); pine(512, 360, 1.15); pine(34, 392, 0.9);
  if (!changed('pine')) pine(452, 338, 0.8);
  const sheep = (x, y, s, wool) => {
    [[-16, 0, 15], [0, -8, 18], [16, 0, 15], [0, 4, 17]].forEach(([dx, dy, r]) => circle(ctx, x + dx * s, y + dy * s, r * s, wool));
    ellipse(ctx, x + 28 * s, y - 2 * s, 10 * s, 8 * s, '#495057');
    circle(ctx, x + 31 * s, y - 4 * s, 1.8 * s, '#ffffff');
    line(ctx, x - 12 * s, y + 14 * s, x - 12 * s, y + 28 * s, '#495057', 4 * s);
    line(ctx, x + 12 * s, y + 14 * s, x + 12 * s, y + 28 * s, '#495057', 4 * s);
  };
  sheep(120, 382, 1, '#ffffff');
  sheep(478, 398, 0.85, changed('sheep') ? '#343a40' : '#ffffff');
  if (changed('sheep2')) sheep(196, 404, 0.7, '#ffffff');
  for (let x = 330; x <= 430; x += 25) {
    rr(ctx, x, 352, 7, 34, 3); ctx.fillStyle = '#9c6644'; ctx.fill();
  }
  line(ctx, 326, 362, 440, 362, '#9c6644', 5); line(ctx, 326, 376, 440, 376, '#9c6644', 5);
  [[70, 410, '#f4a7c3'], [250, 398, '#ffd166'], [400, 412, '#ffffff'], [530, 404, '#ffd166']]
    .forEach(([x, y, c]) => flower(ctx, x, y, 0.9, c));
  bird(ctx, 150, 96, 1, '#355070');
  if (!changed('bird')) bird(ctx, 190, 112, 0.8, '#355070');
}

function drawAquarium(ctx, changed) {
  sky(ctx, [[0, '#073b4c'], [0.6, '#118ab2'], [1, '#06d6a0']]);
  // light rays
  ctx.fillStyle = 'rgba(255,255,220,.10)';
  [[60, 130], [220, 310], [400, 480]].forEach(([x1, x2]) =>
    poly(ctx, [[x1, 0], [x2, 0], [x2 - 70, 420], [x1 - 90, 420]], 'rgba(255,255,220,.09)'));
  // bubbles
  const bubble = (x, y, r) => {
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU);
    ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 2; ctx.stroke();
    circle(ctx, x - r * 0.35, y - r * 0.35, r * 0.22, 'rgba(255,255,255,.8)');
  };
  [[90, 90, 9], [112, 62, 6], [430, 120, 11], [458, 84, 7], [300, 70, 6]].forEach(([x, y, r]) => bubble(x, y, r));
  if (changed('bubbles')) { bubble(180, 120, 8); bubble(202, 92, 5); }
  // sand + coral + seaweed
  poly(ctx, [[0, 420], [0, 372], [140, 352], [320, 376], [470, 356], [560, 380], [560, 420]], '#e9d8a6');
  const coral = (x, y, s, c) => {
    ctx.strokeStyle = c; ctx.lineCap = 'round';
    [[0, -58, 9], [-24, -40, 7], [24, -44, 7], [-38, -22, 6], [38, -24, 6]].forEach(([dx, dy, w]) => {
      ctx.beginPath(); ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + dx * s * 0.4, y + dy * s * 0.6, x + dx * s, y + dy * s);
      ctx.lineWidth = w * s; ctx.stroke();
      circle(ctx, x + dx * s, y + dy * s, w * s * 0.62, c);
    });
  };
  coral(86, 392, 1, '#ef476f');
  coral(486, 396, 1.1, changed('coral') ? '#ffd166' : '#f78c6b');
  const weed = (x, h, c) => {
    ctx.beginPath(); ctx.moveTo(x, 404);
    ctx.bezierCurveTo(x - 16, 404 - h * 0.35, x + 16, 404 - h * 0.65, x - 4, 404 - h);
    ctx.strokeStyle = c; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.stroke();
  };
  weed(160, 120, '#2a9d8f'); weed(186, 92, '#40916c'); weed(398, 110, '#2a9d8f');
  if (!changed('weed')) weed(424, 82, '#40916c');
  star(ctx, 250, 398, 17, '#f4a261'); circle(ctx, 250, 398, 4, '#e76f51');
  ellipse(ctx, 330, 402, 22, 12, '#f4a7c3');
  ctx.strokeStyle = '#d97b9c'; ctx.lineWidth = 2.4;
  [-12, -5, 2, 9].forEach((dx) => { ctx.beginPath(); ctx.moveTo(330 + dx, 392); ctx.lineTo(330 + dx * 1.4, 410); ctx.stroke(); });
  // turtle
  const tx = 392; const ty = 128;
  ellipse(ctx, tx, ty, 62, 40, '#40916c');
  ellipse(ctx, tx, ty - 4, 50, 32, '#74c69d');
  [[-24, -12], [0, -20], [24, -12], [-14, 8], [14, 8]].forEach(([dx, dy]) =>
    poly(ctx, [[tx + dx - 13, ty + dy], [tx + dx - 6, ty + dy - 11], [tx + dx + 7, ty + dy - 11],
      [tx + dx + 13, ty + dy], [tx + dx + 6, ty + dy + 11], [tx + dx - 7, ty + dy + 11]], '#40916c'));
  circle(ctx, tx + 72, ty - 8, 17, '#74c69d');
  circle(ctx, tx + 78, ty - 12, 3, '#073b4c');
  ellipse(ctx, tx - 42, ty + 36, 24, 10, '#40916c', 0.6);
  ellipse(ctx, tx + 40, ty + 38, 24, 10, '#40916c', -0.5);
  if (changed('turtle-hat')) {
    poly(ctx, [[tx + 52, ty - 22], [tx + 72, ty - 52], [tx + 92, ty - 22]], '#ef476f');
    circle(ctx, tx + 72, ty - 54, 7, '#ffd166');
  }
  // fish
  const fish = (x, y, s, body, stripe, flip = 1) => {
    ellipse(ctx, x, y, 30 * s, 17 * s, body);
    poly(ctx, [[x - flip * 26 * s, y], [x - flip * 46 * s, y - 16 * s], [x - flip * 46 * s, y + 16 * s]], body);
    if (stripe) {
      ctx.save(); ctx.beginPath(); ctx.ellipse(x, y, 30 * s, 17 * s, 0, 0, TAU); ctx.clip();
      ctx.fillStyle = stripe;
      ctx.fillRect(x - 6 * s, y - 18 * s, 10 * s, 36 * s);
      ctx.fillRect(x + flip * 14 * s, y - 18 * s, 7 * s, 36 * s);
      ctx.restore();
    }
    poly(ctx, [[x - 2 * s, y - 14 * s], [x + 12 * s, y - 26 * s], [x + 16 * s, y - 12 * s]], body);
    circle(ctx, x + flip * 19 * s, y - 4 * s, 3.2 * s, '#073b4c');
    circle(ctx, x + flip * 20 * s, y - 5 * s, 1.2 * s, '#ffffff');
  };
  fish(150, 170, 1.15, '#ffd166', '#ef476f');
  fish(262, 238, 0.95, changed('fish') ? '#cdb4db' : '#4cc9f0', '#ffffff', -1);
  fish(118, 282, 0.8, '#f78c6b', '#ffffff');
  if (!changed('fish2')) fish(468, 262, 0.85, '#ef476f', '#ffd166', -1);
  fish(330, 318, 0.7, '#90e0ef', null);
  // jellyfish
  const jelly = (x, y, s, c) => {
    ctx.beginPath(); ctx.arc(x, y, 26 * s, Math.PI, 0); ctx.closePath();
    ctx.fillStyle = c; ctx.fill();
    ctx.strokeStyle = c; ctx.lineWidth = 4 * s; ctx.lineCap = 'round';
    [-16, -6, 4, 14].forEach((dx) => {
      ctx.beginPath(); ctx.moveTo(x + dx * s, y + 2 * s);
      ctx.bezierCurveTo(x + (dx - 8) * s, y + 24 * s, x + (dx + 8) * s, y + 38 * s, x + dx * s, y + 58 * s);
      ctx.stroke();
    });
    circle(ctx, x - 8 * s, y - 10 * s, 2.6 * s, '#073b4c');
    circle(ctx, x + 8 * s, y - 10 * s, 2.6 * s, '#073b4c');
  };
  jelly(512, 196, 0.9, 'rgba(244,167,195,.9)');
  if (changed('jelly')) jelly(62, 216, 0.75, 'rgba(205,180,219,.9)');
  // treasure chest
  rr(ctx, 196, 356, 76, 44, 6); ctx.fillStyle = '#8d5a33'; ctx.fill();
  ctx.beginPath(); ctx.arc(234, 358, 38, Math.PI, 0); ctx.closePath(); ctx.fillStyle = '#a9713f'; ctx.fill();
  ctx.fillStyle = '#5b3a29'; ctx.fillRect(226, 322, 16, 78);
  rr(ctx, 224, 352, 20, 24, 4); ctx.fillStyle = '#ffd166'; ctx.fill();
  circle(ctx, 234, 362, 4, '#8d5a33');
  if (changed('coins')) {
    circle(ctx, 188, 398, 9, '#ffd166'); circle(ctx, 282, 400, 9, '#ffd166'); circle(ctx, 268, 390, 8, '#f4a261');
  }
}

export const LEVELS = [
  {
    id: 'garden', name: 'Lantern Garden', place: 'Dusk by the koi pond',
    time: 150, draw: drawGarden,
    diffs: [
      { id: 'moon', x: 478, y: 62, r: 40, label: 'The crescent moon turns' },
      { id: 'star', x: 330, y: 46, r: 26, label: 'A new star appears' },
      { id: 'pagoda-window', x: 474, y: 204, r: 28, label: 'The pagoda window goes dark' },
      { id: 'lantern', x: 118, y: 292, r: 36, label: 'A lantern changes colour' },
      { id: 'koi', x: 340, y: 352, r: 34, label: 'A koi turns golden' },
      { id: 'koi2', x: 128, y: 386, r: 32, label: 'A koi swims away' },
      { id: 'cat-patch', x: 92, y: 388, r: 38, label: 'The cat loses its patch' },
      { id: 'flower', x: 486, y: 344, r: 28, label: 'A pink flower vanishes' },
      { id: 'bird', x: 286, y: 112, r: 30, label: 'A third bird joins' },
    ],
  },
  {
    id: 'harbour', name: 'Sunny Harbour', place: 'Boats, gulls and a lighthouse',
    time: 150, draw: drawHarbour,
    diffs: [
      { id: 'cloud', x: 356, y: 44, r: 40, label: 'A small cloud drifts off' },
      { id: 'lamp', x: 496, y: 158, r: 34, label: 'The lighthouse lamp goes out' },
      { id: 'roof', x: 196, y: 168, r: 44, label: 'A roof turns blue' },
      { id: 'sail', x: 168, y: 292, r: 44, label: 'A sail turns gold' },
      { id: 'boat', x: 430, y: 318, r: 42, label: 'The little boat sails away' },
      { id: 'buoy', x: 262, y: 400, r: 30, label: 'A star paints the buoy' },
      { id: 'gull', x: 196, y: 248, r: 36, label: 'A second gull lands' },
      { id: 'flag', x: 266, y: 206, r: 32, label: 'The harbour flag turns green' },
    ],
  },
  {
    id: 'teahouse', name: 'The Tea House', place: 'Steam, cake and a sleepy cat',
    time: 140, draw: drawTeaHouse,
    diffs: [
      { id: 'window-bird', x: 128, y: 84, r: 30, label: 'Another bird crosses the window' },
      { id: 'jar', x: 408, y: 96, r: 32, label: 'A tea jar turns green' },
      { id: 'jar2', x: 496, y: 96, r: 30, label: 'The pink jar is taken away' },
      { id: 'book', x: 468, y: 170, r: 36, label: 'A book leans over' },
      { id: 'lamp', x: 282, y: 74, r: 42, label: 'The lamp shade turns green' },
      { id: 'tea', x: 336, y: 290, r: 32, label: 'One tea turns green' },
      { id: 'cherry', x: 418, y: 236, r: 26, label: 'A cherry is eaten' },
      { id: 'cushion', x: 84, y: 384, r: 44, label: 'The cat cushion turns blue' },
      { id: 'picture-sun', x: 472, y: 244, r: 26, label: 'The painted sun ripens' },
    ],
  },
  {
    id: 'festival', name: 'Night Festival', place: 'Ferris wheel and prize stalls',
    time: 140, draw: drawFestival,
    diffs: [
      { id: 'cabin', x: 224, y: 161, r: 38, label: 'A ferris cabin is missing' },
      { id: 'cabin-colour', x: 89, y: 104, r: 38, label: 'A cabin turns white' },
      { id: 'awning', x: 500, y: 246, r: 52, label: 'A stall awning turns green' },
      { id: 'prize', x: 400, y: 286, r: 30, label: 'A plush prize is won' },
      { id: 'bunting', x: 154, y: 78, r: 36, label: 'A bunting flag is missing' },
      { id: 'lantern', x: 330, y: 128, r: 34, label: 'A lantern turns blue' },
      { id: 'balloon', x: 272, y: 232, r: 36, label: 'A balloon turns green' },
      { id: 'balloon2', x: 214, y: 228, r: 36, label: 'A balloon floats away' },
    ],
  },
  {
    id: 'village', name: 'Mountain Village', place: 'Windmill, sheep and snowcaps',
    time: 130, draw: drawVillage,
    diffs: [
      { id: 'snow', x: 375, y: 96, r: 48, label: 'The snowcap blushes pink' },
      { id: 'door', x: 111, y: 306, r: 36, label: 'A door turns green' },
      { id: 'window', x: 414, y: 276, r: 52, label: 'The windows go dark' },
      { id: 'windmill', x: 300, y: 210, r: 62, label: 'The windmill blades turn' },
      { id: 'pine', x: 452, y: 306, r: 40, label: 'A pine tree is felled' },
      { id: 'sheep', x: 478, y: 396, r: 42, label: 'A sheep turns black' },
      { id: 'sheep2', x: 196, y: 402, r: 38, label: 'A lamb joins the meadow' },
      { id: 'bird', x: 190, y: 112, r: 30, label: 'A bird flies off' },
    ],
  },
  {
    id: 'aquarium', name: 'Deep Reef', place: 'Turtle, jellyfish and treasure',
    time: 130, draw: drawAquarium,
    diffs: [
      { id: 'bubbles', x: 191, y: 106, r: 36, label: 'New bubbles rise' },
      { id: 'coral', x: 486, y: 356, r: 48, label: 'The coral turns gold' },
      { id: 'weed', x: 424, y: 362, r: 40, label: 'A seaweed frond is missing' },
      { id: 'turtle-hat', x: 464, y: 92, r: 40, label: 'The turtle wears a party hat' },
      { id: 'fish', x: 262, y: 238, r: 48, label: 'A fish turns purple' },
      { id: 'fish2', x: 468, y: 262, r: 44, label: 'A pink fish swims off' },
      { id: 'jelly', x: 62, y: 232, r: 42, label: 'A jellyfish drifts in' },
      { id: 'coins', x: 234, y: 396, r: 52, label: 'Gold coins spill out' },
    ],
  },
];
