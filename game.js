'use strict';
const $ = s => document.querySelector(s);
const cv = $('#c'), ctx = cv.getContext('2d');
const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const pick = a => a[Math.random() * a.length | 0];
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const mmss = t => `${t / 60 | 0}:${String(t % 60 | 0).padStart(2, '0')}`;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- numbers to tune ----------
const RUN = 600, MAX_ALIVE = 380, SLOTS = 4;
const xpNeed = l => Math.round(4 + l * 5 + l * l * .4);
const hpScale = m => 1 + m * .25 + m * m * .085;
const spawnRate = m => 1.5 + m * 1.05;
const FOES = {
  blob:   { r: 16, hp: 10, spd: 62, dmg: 7, xp: 1, splat: 0 },
  hand:   { r: 19, hp: 20, spd: 86, dmg: 9, xp: 2, splat: 1 },
  cat:    { r: 16, hp: 13, spd: 128, dmg: 7, xp: 2, splat: 2 },
  dash:   { r: 15, hp: 16, spd: 70, dmg: 11, xp: 2, splat: 3 },
  bot:    { r: 20, hp: 30, spd: 66, dmg: 8, xp: 4, splat: 4 },
  repost: { r: 20, hp: 34, spd: 72, dmg: 9, xp: 2, splat: 5 },
  mini:   { r: 11, hp: 12, spd: 112, dmg: 5, xp: 1, splat: 5 },
  teeth:  { r: 36, hp: 120, spd: 50, dmg: 18, xp: 12, splat: 1, heavy: .25 },
  mug:    { r: 18, hp: 1, spd: 0, dmg: 0, xp: 0, splat: 0, heavy: 0, prop: true },
  thumb:  { r: 62, hp: 1500, spd: 78, dmg: 22, xp: 60, splat: 3, heavy: 0, boss: 'SHOCKED THUMBNAIL FACE' },
  glove:  { r: 66, hp: 6500, spd: 70, dmg: 26, xp: 150, splat: 1, heavy: 0, boss: 'THE HAND WITH 13 FINGERS' },
  algo:   { r: 84, hp: 26000, spd: 66, dmg: 32, xp: 400, splat: 5, heavy: 0, boss: 'THE ALGORITHM' },
};
// [minute it starts, kind, weight]
const MIX = [[0, 'blob', 10], [.7, 'cat', 3], [1.5, 'hand', 5], [2.5, 'dash', 3], [3.5, 'bot', 2], [4.5, 'repost', 4], [5.5, 'teeth', .7], [7, 'hand', 6], [8, 'teeth', 1]];
const EVENTS = [
  [45, () => herd('cat', 14, 'CAT VIDEO')], [90, () => elite('blob')], [130, () => ring('blob', 36, 'SLOP WAVE')], [180, () => boss('thumb')],
  [230, () => herd('dash', 18, 'TOO MANY DASHES')], [270, () => elite('hand')], [310, () => ring('hand', 40, 'NICE HANDS')], [360, () => boss('glove')],
  [420, () => herd('cat', 40, 'CAT VIDEO PART 2')], [450, () => elite('repost')], [490, () => ring('teeth', 20, 'SMILE!')], [540, () => ring('repost', 44, 'REPOST REPOST REPOST')], [RUN, () => boss('algo')],
];
const QUOTES = ['Great question!', "Let's delve in!", "You're absolutely right!", 'In a fast-paced world...', "It's not a blob. It's a journey.", 'Hope this helps!', 'Like and subscribe!', 'A rich tapestry!', '100% real photo', 'As a large blob model...', 'Wait for the end!', 'Certainly!'];

const WEAPONS = {
  pen: { name: 'Red Pen', icon: 'pen', pair: 'sharp', evo: 'Final Draft', evoD: 'Red ink cuts a full circle around you.', d: ['Cuts the slop in front of you.', 'More damage.', 'Cuts behind you too.', 'Longer cut.', 'Faster and stronger.'] },
  del: { name: 'Delete Key', icon: 'key', pair: 'coffee', evo: 'Select All', evoD: 'A storm of keys. They fly through slop.', d: ['Throws a key at the nearest slop.', 'More damage.', 'Throws 2 keys.', 'Keys go through 1 more slop.', 'Throws 3 keys.'] },
  eraser: { name: 'Erasers', icon: 'eraser', pair: 'shoes', evo: 'Clean Slate', evoD: 'Two big rings of erasers.', d: ['2 erasers spin around you.', 'More damage.', '3 erasers.', '4 erasers.', '5 erasers.'] },
  filter: { name: 'Spam Filter', icon: 'filter', pair: 'paper', evo: 'Inbox Zero', evoD: 'Huge zone. Slop in it is slow.', d: ['A zone around you hurts slop.', 'Bigger zone.', 'More damage.', 'Bigger zone.', 'More damage.'] },
  fact: { name: 'Fact Check', icon: 'stamp', pair: 'magnet', evo: 'Debunked', evoD: 'It rains FAKE stamps.', d: ['A FAKE stamp smashes slop.', '2 stamps.', '3 stamps.', '4 stamps.', '5 stamps.'] },
  sciss: { name: 'Scissors', icon: 'scissors', pair: 'skin', evo: 'Final Cut', evoD: '7 giant scissors fly out and back.', d: ['They fly out and come back.', 'More damage.', '2 scissors.', 'More damage.', '3 scissors.'] },
};
const ITEMS = {
  sharp: { name: 'Sharpener', icon: 'sharp', d: '+12% damage.' },
  coffee: { name: 'Coffee', icon: 'coffee', d: 'Attack 8% faster.' },
  shoes: { name: 'Fast Shoes', icon: 'shoes', d: 'Walk 8% faster.' },
  paper: { name: 'Big Paper', icon: 'paper', d: 'Attacks are 10% bigger.' },
  magnet: { name: 'Magnet', icon: 'vacuum', d: 'Pull ink from farther away.' },
  skin: { name: 'Thick Skin', icon: 'skin', d: '+20 health. Hits hurt less.' },
};

// ---------- state ----------
let G = null, mode = 'title', view = { w: 1280, h: 720, s: 1 }, clock = 0, shake = 0;
const keys = {}, stick = { on: false, x: 0, y: 0, dx: 0, dy: 0 };
let best = {}; try { best = JSON.parse(localStorage.slopBest || '{}'); } catch {}

function newGame() {
  G = {
    t: 0, kills: 0, ev: 0, acc: 0, mugT: 6, won: false, pendingLv: 0, chests: [],
    p: { x: 0, y: 0, hp: 100, max: 100, fx: 1, fy: 0, face: 1, hurt: 0, lv: 1, xp: 0, moving: false, walk: 0 },
    w: { pen: { l: 1, t: .4 } }, i: {},
    foes: [], shots: [], bad: [], gems: [], loot: [], slashes: [], stamps: [], bits: [], texts: [], splats: [], grid: new Map(), spin: 0,
  };
}
const lvI = k => G.i[k] || 0;
const S = { // player stats from items
  dmg: () => 1 + .12 * lvI('sharp'), cd: () => 1 - .08 * lvI('coffee'), area: () => 1 + .1 * lvI('paper'),
  spd: () => 168 * (1 + .08 * lvI('shoes')), mag: () => 78 * (1 + .4 * lvI('magnet')), armor: () => lvI('skin'),
};

// ---------- spawning ----------
const edgeR = () => Math.hypot(view.w, view.h) / 2 + 50;
function spawn(k, x, y, o = {}) {
  const d = FOES[k], hp = d.hp * (d.boss || d.prop ? 1 : hpScale(G.t / 60)) * (o.hpx || 1);
  const e = { k, d, x, y, vx: 0, vy: 0, hp, max: hp, r: d.r * (o.size || 1), size: o.size || 1, elite: !!o.elite, flash: 0, bite: 0, a: rnd(TAU), t: rnd(1.5, 3), st: 0, orb: 0, spd: d.spd * rnd(.9, 1.1), dir: 1, slow: 0, n: 0 };
  G.foes.push(e); return e;
}
function around(k, a = rnd(TAU), o) { const R = edgeR(); return spawn(k, G.p.x + Math.cos(a) * R, G.p.y + Math.sin(a) * R, o); }
function herd(k, n, msg) { say(msg); const a = rnd(TAU); for (let i = 0; i < n; i++) { const e = around(k, a + rnd(-.25, .25)); e.x += Math.cos(a) * rnd(260); e.y += Math.sin(a) * rnd(260); } }
function ring(k, n, msg) { say(msg); for (let i = 0; i < n; i++) around(k, i * TAU / n); }
function elite(k) { say('SHINY SLOP! It has a chest.'); around(k, rnd(TAU), { size: 2.3, hpx: 14, elite: true }); }
function boss(k) { say(FOES[k].boss); Snd.play('boss'); around(k); }
function pickKind(m) {
  const L = MIX.filter(x => m >= x[0]); let s = L.reduce((a, x) => a + x[2], 0) * Math.random();
  for (const x of L) if ((s -= x[2]) <= 0) return x[1];
  return 'blob';
}

// ---------- damage ----------
function hit(e, dmg, ax, ay, push = 0) {
  if (e.hp <= 0) return;
  dmg *= S.dmg() * rnd(.9, 1.1); e.hp -= dmg; e.flash = .09;
  if (push) { const d = Math.hypot(e.x - ax, e.y - ay) || 1, q = push * (e.d.heavy ?? 1) * (e.elite ? .2 : 1); e.vx += (e.x - ax) / d * q; e.vy += (e.y - ay) / d * q; }
  if (!e.d.prop && G.texts.length < 70) G.texts.push({ x: e.x + rnd(-8, 8), y: e.y - e.r, s: String(Math.max(1, Math.round(dmg))), t: .5, big: dmg > 60 });
  if (e.hp <= 0) kill(e);
}
function kill(e) {
  const d = e.d;
  if (d.prop) { const q = Math.random(); drop(q < .55 ? 'sandwich' : q < .85 ? 'vacuum' : 'plug', e.x, e.y); Snd.play('pop'); return; }
  G.kills++; Snd.play('pop');
  if (G.splats.length > 220) G.splats.shift();
  G.splats.push({ x: e.x, y: e.y + e.r * .5, c: d.splat, s: e.r / 17, a: rnd(-.4, .4), t: 25 });
  for (let i = 0; i < 4 && G.bits.length < 300; i++) G.bits.push({ x: e.x, y: e.y, vx: rnd(-150, 150), vy: rnd(-190, 40), t: rnd(.25, .5), c: d.splat, r: rnd(3, 6) });
  if (d.xp) gem(e.x, e.y, d.xp * (e.elite ? 12 : 1));
  if (Math.random() < .025 && G.texts.length < 70) G.texts.push({ x: e.x, y: e.y - 20, s: pick(QUOTES), t: 1.6, quote: true });
  if (e.k === 'repost') for (const s of [-1, 1]) spawn('mini', e.x + s * 12, e.y);
  if (e.elite || d.boss) drop('chest', e.x, e.y, !!d.boss);
  else if (Math.random() < .004) drop('sandwich', e.x, e.y);
  if (d.boss) { boomFx(e.x, e.y); G.bad.length = 0; if (e.k === 'algo' && !G.won) { G.won = true; G.loot.pop(); setTimeout(() => endScreen(true), 0); } }
}
function boomFx() { shake = 14; Snd.play('boom'); }
function gem(x, y, v) {
  if (G.gems.length > 350) { const g = pick(G.gems); g.v += v; return; } // too many: join them
  G.gems.push({ x: x + rnd(-6, 6), y: y + rnd(-6, 6), v, go: 0 });
}
function drop(k, x, y, big) { G.loot.push({ k, x, y, big }); }
function hurt(n) {
  const p = G.p; if (p.hurt > 0 || mode !== 'play') return;
  p.hp -= Math.max(1, n - S.armor()); p.hurt = .16; shake = Math.max(shake, 5); Snd.play('hurt');
  if (p.hp <= 0) { p.hp = 0; endScreen(false); }
}

// ---------- grid lookups ----------
const CELL = 80, ck = (x, y) => (x + 5e4) * 1e5 + y + 5e4;
function buildGrid() {
  const m = G.grid; m.clear();
  for (const e of G.foes) { const k = ck(Math.floor(e.x / CELL), Math.floor(e.y / CELL)); const c = m.get(k); c ? c.push(e) : m.set(k, [e]); }
}
function near(x, y, r, fn) { // every live foe that touches the circle
  const R = r + 90, x1 = Math.floor((x + R) / CELL), y1 = Math.floor((y + R) / CELL);
  for (let i = Math.floor((x - R) / CELL); i <= x1; i++) for (let j = Math.floor((y - R) / CELL); j <= y1; j++) {
    const c = G.grid.get(ck(i, j)); if (!c) continue;
    for (const e of c) if (e.hp > 0) { const dx = e.x - x, dy = e.y - y, q = r + e.r; if (dx * dx + dy * dy < q * q && fn(e) === false) return; }
  }
}
const onScreen = (e, m = 0) => Math.abs(e.x - G.p.x) < view.w / 2 + m && Math.abs(e.y - G.p.y) < view.h / 2 + m;

// ---------- weapons ----------
const FIRE = {
  pen(l, evo) {
    const p = G.p, len = (evo ? 185 : 104 + (l >= 4 ? 36 : l * 6)) * S.area(), a0 = Math.atan2(p.fy, p.fx);
    const arcs = evo ? [[0, Math.PI]] : l >= 3 ? [[a0, .85], [a0 + Math.PI, .85]] : [[a0, .85]];
    for (const [a, h] of arcs) {
      G.slashes.push({ a, h, len, t: .2 });
      near(p.x, p.y, len, e => { let q = Math.abs(Math.atan2(e.y - p.y, e.x - p.x) - a) % TAU; if (q > Math.PI) q = TAU - q; if (q < h + .15) hit(e, evo ? 62 : 11 + l * 5, p.x, p.y, 190); });
    }
    Snd.play('pen'); return evo ? .7 : 1.15 - l * .06;
  },
  del(l, evo) {
    const p = G.p, n = evo ? 6 : l >= 5 ? 3 : l >= 3 ? 2 : 1;
    const T = G.foes.filter(e => !e.d.prop && e.hp > 0 && onScreen(e)).sort((a, b) => (a.x - p.x) ** 2 + (a.y - p.y) ** 2 - (b.x - p.x) ** 2 - (b.y - p.y) ** 2);
    if (!T.length) return .15;
    for (let i = 0; i < n; i++) {
      const e = T[Math.min(i, T.length - 1)], a = Math.atan2(e.y - p.y, e.x - p.x) + (i >= T.length ? (i - T.length + 1) * .2 : 0);
      G.shots.push({ k: 'key', x: p.x, y: p.y, vx: Math.cos(a) * 520, vy: Math.sin(a) * 520, r: 13 * S.area(), d: evo ? 36 : 9 + l * 4, n: evo ? 5 : l >= 4 ? 2 : 1, t: 1.3, hits: new Set(), a: 0 });
    }
    Snd.play('shoot'); return evo ? .32 : .85 - l * .05;
  },
  filter(l, evo) {
    const p = G.p; near(p.x, p.y, zone(l, evo), e => { hit(e, evo ? 17 : 2.5 + l * 1.7, p.x, p.y, 25); if (evo) e.slow = .5; });
    return .4;
  },
  fact(l, evo) {
    const T = G.foes.filter(e => !e.d.prop && e.hp > 0 && onScreen(e, -20)); if (!T.length) return .3;
    for (let i = 0; i < (evo ? 11 : l); i++) { const e = pick(T); G.stamps.push({ x: e.x, y: e.y, e, t: .32 + i * .07, r: 58 * S.area() * (evo ? 1.3 : 1), d: evo ? 85 : 22 + l * 7, done: false }); }
    return evo ? 1.2 : 2;
  },
  sciss(l, evo) {
    const p = G.p, n = evo ? 7 : l >= 5 ? 3 : l >= 3 ? 2 : 1, a0 = Math.atan2(p.fy, p.fx);
    for (let i = 0; i < n; i++) { const a = a0 + i * TAU / n; G.shots.push({ k: 'scissors', x: p.x, y: p.y, vx: Math.cos(a) * 470, vy: Math.sin(a) * 470, r: 24 * S.area() * (evo ? 1.7 : 1), d: evo ? 60 : 11 + l * 5, n: 1e9, t: 3, hits: new Set(), a, back: false }); }
    Snd.play('snip'); return evo ? 1.4 : 1.8;
  },
};
const zone = (l, evo) => (evo ? 175 : 74 + (l >= 2 ? 16 : 0) + (l >= 4 ? 20 : 0)) * S.area();
function eraserSpots(w) {
  const evo = w.l > 5, L = [], A = S.area();
  const rings = evo ? [[6, 95, 1], [9, 165, -1]] : [[[2, 2, 3, 4, 5][w.l - 1], 88, 1]];
  for (const [n, R, s] of rings) for (let i = 0; i < n; i++) { const a = G.spin * s + i * TAU / n; L.push([G.p.x + Math.cos(a) * R * A, G.p.y + Math.sin(a) * R * A, a]); }
  return L;
}

// ---------- one step (1/60 s) ----------
function step(dt) {
  const p = G.p, m = G.t / 60; G.t += dt; p.hurt -= dt;
  while (G.ev < EVENTS.length && G.t >= EVENTS[G.ev][0]) EVENTS[G.ev++][1]();
  // move the hero
  let [mx, my] = input(); const ml = Math.hypot(mx, my); p.moving = ml > .15;
  if (p.moving) { if (ml > 1) { mx /= ml; my /= ml; } p.x += mx * S.spd() * dt; p.y += my * S.spd() * dt; p.fx = mx; p.fy = my; if (Math.abs(mx) > .1) p.face = Math.sign(mx); p.walk += dt * 9; }
  // new slop
  G.acc += spawnRate(m) * (G.foes.some(e => e.d.boss) ? .55 : 1) * dt;
  while (G.acc > 1) { G.acc--; if (G.foes.length < MAX_ALIVE) around(pickKind(m)); }
  if ((G.mugT -= dt) < 0) { G.mugT = 17; if (G.foes.filter(e => e.d.prop).length < 4) around('mug'); }
  buildGrid();
  // slop thinks
  const R = edgeR();
  for (const e of G.foes) {
    if (e.hp <= 0) continue;
    let dx = p.x - e.x, dy = p.y - e.y, d = Math.hypot(dx, dy) || 1;
    if (d > R + 330) { if (e.d.prop) { e.hp = 0; continue; } const a = Math.atan2(dy, dx) + rnd(-.7, .7); e.x = p.x + Math.cos(a) * R; e.y = p.y + Math.sin(a) * R; continue; }
    e.flash -= dt; e.bite -= dt; e.slow -= dt; e.orb -= dt; e.a += dt * e.spd * .09;
    if (e.d.prop) continue;
    dx /= d; dy /= d; let v = e.spd * (e.slow > 0 ? .6 : 1);
    if (Math.abs(dx) > .15) e.dir = Math.sign(dx);
    e.t -= dt;
    if (e.k === 'dash' || e.k === 'thumb') { // wait, then charge
      if (e.st === 0 && e.t < 0 && d < 430) { e.st = 1; e.t = e.k === 'thumb' ? .7 : .45; e.cx = dx; e.cy = dy; }
      else if (e.st === 1) { v = 0; if (e.t < 0) { e.st = 2; e.t = e.k === 'thumb' ? .95 : .75; } }
      else if (e.st === 2) { v = e.k === 'thumb' ? 470 : 360; dx = e.cx; dy = e.cy; if (e.t < 0) { e.st = 0; e.t = rnd(1.6, 2.8); } }
    } else if (e.k === 'bot') {
      if (d < 270) v = d < 200 ? -v * .6 : 0;
      if (e.t < 0 && d < 420) { e.t = 2.8; shootAt(e, Math.atan2(dy, dx), 185, e.d.dmg + 3); }
    } else if (e.k === 'glove' && e.t < 0) {
      e.t = 2.1; const o = rnd(TAU); for (let i = 0; i < 13; i++) shootAt(e, o + i * TAU / 13, 175, 14);
    } else if (e.k === 'algo' && e.t < 0) {
      e.n++; const wild = e.hp < e.max / 2;
      if (e.n % 45 === 0) { say('FEED ME ENGAGEMENT'); for (let i = 0; i < 12; i++) spawn('bot', e.x + Math.cos(i) * 130, e.y + Math.sin(i) * 130); }
      for (let i = 0; i < (wild ? 5 : 3); i++) shootAt(e, e.n * .23 + i * TAU / (wild ? 5 : 3), 170, 15);
      e.t = .22;
    }
    // push apart so they do not stack
    let sx = 0, sy = 0;
    if (!e.d.boss) { const c = G.grid.get(ck(Math.floor(e.x / CELL), Math.floor(e.y / CELL))); if (c) for (let i = 0, n = Math.min(c.length, 14); i < n; i++) { const o = c[i]; if (o === e) continue; const ox = e.x - o.x, oy = e.y - o.y, q = (e.r + o.r) * .85, dd = ox * ox + oy * oy; if (dd < q * q && dd > .01) { const l = Math.sqrt(dd); sx += ox / l * (q - l); sy += oy / l * (q - l); } } }
    e.x += (dx * v + e.vx + clamp(sx * 5, -90, 90)) * dt; e.y += (dy * v + e.vy + clamp(sy * 5, -90, 90)) * dt;
    e.vx *= .86; e.vy *= .86;
    if (d < e.r + 11 && e.bite <= 0) { e.bite = .55; hurt(e.d.dmg * (1 + m * .08) * (e.elite ? 1.6 : 1)); if (mode !== 'play') return; }
  }
  // attacks
  for (const k in G.w) { const w = G.w[k]; if (k === 'eraser') continue; if ((w.t -= dt) <= 0) w.t = FIRE[k](w.l, w.l > 5) * S.cd(); }
  if (G.w.eraser) { const w = G.w.eraser, evo = w.l > 5; G.spin += dt * (evo ? 3 : 2.7) / S.cd(); for (const [x, y] of eraserSpots(w)) near(x, y, (evo ? 24 : 17) * S.area(), e => { if (e.orb <= 0) { e.orb = .42; hit(e, evo ? 44 : 7 + w.l * 4, p.x, p.y, 130); } }); }
  for (const s of G.shots) {
    s.t -= dt; s.a += dt * 14;
    if (s.k === 'scissors') { const dx = p.x - s.x, dy = p.y - s.y, d = Math.hypot(dx, dy) || 1; if (!s.back && s.t < 2.45) { s.back = true; s.hits.clear(); } if (s.back) { s.vx += dx / d * 1500 * dt; s.vy += dy / d * 1500 * dt; const v = Math.hypot(s.vx, s.vy); if (v > 560) { s.vx *= 560 / v; s.vy *= 560 / v; } if (d < 26 && s.t < 2.2) s.t = 0; } }
    s.x += s.vx * dt; s.y += s.vy * dt;
    near(s.x, s.y, s.r, e => { if (s.hits.has(e)) return; s.hits.add(e); hit(e, s.d, s.x, s.y, 70); if (--s.n <= 0) { s.t = 0; return false; } });
  }
  for (const s of G.stamps) {
    s.t -= dt; if (!s.done && s.e.hp > 0) { s.x = s.e.x; s.y = s.e.y; }
    if (!s.done && s.t <= 0) { s.done = true; near(s.x, s.y, s.r, e => hit(e, s.d, s.x, s.y, 60)); Snd.play('stamp'); }
  }
  for (const b of G.bad) { b.t -= dt; b.x += b.vx * dt; b.y += b.vy * dt; if (Math.hypot(b.x - p.x, b.y - p.y) < 20) { b.t = 0; hurt(b.d); if (mode !== 'play') return; } }
  // ink and loot
  const mag = S.mag();
  for (const g of G.gems) {
    const dx = p.x - g.x, dy = p.y - g.y, d = Math.hypot(dx, dy) || 1;
    if (!g.go && d < mag) g.go = 120;
    if (g.go) { g.go += 900 * dt; g.x += dx / d * Math.min(d, g.go * dt); g.y += dy / d * Math.min(d, g.go * dt); if (d < 18) { p.xp += g.v; g.v = 0; Snd.play('ink'); } }
  }
  while (p.xp >= xpNeed(p.lv)) { p.xp -= xpNeed(p.lv++); G.pendingLv++; }
  for (const l of G.loot) if (Math.hypot(l.x - p.x, l.y - p.y) < 36) { l.got = true; grab(l); }
  for (const a of ['bits', 'texts', 'slashes', 'splats']) for (const o of G[a]) o.t -= dt;
  for (const b of G.bits) { b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 520 * dt; }
  const live = o => o.t > 0;
  G.foes = G.foes.filter(e => e.hp > 0); G.shots = G.shots.filter(live); G.bad = G.bad.filter(live); G.gems = G.gems.filter(g => g.v > 0); G.loot = G.loot.filter(l => !l.got);
  G.stamps = G.stamps.filter(s => s.t > -.3); G.bits = G.bits.filter(live); G.texts = G.texts.filter(live); G.slashes = G.slashes.filter(live); G.splats = G.splats.filter(live);
  if (mode === 'play') nextPopup();
}
function shootAt(e, a, v, d) { if (G.bad.length < 260) G.bad.push({ x: e.x, y: e.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, d, t: 5 }); }
function grab(l) {
  const p = G.p;
  if (l.k === 'sandwich') { p.hp = Math.min(p.max, p.hp + 30); Snd.play('heal'); }
  else if (l.k === 'vacuum') { for (const g of G.gems) g.go = g.go || 300; Snd.play('heal'); }
  else if (l.k === 'plug') { say('UNPLUGGED!'); boomFx(); for (const e of [...G.foes]) if (onScreen(e, 40) && !e.d.prop) hit(e, e.d.boss ? 400 : e.elite ? 200 : 9999, p.x, p.y); }
  else G.chests.push(l.big);
}

// ---------- upgrades ----------
const isW = k => k in WEAPONS;
const readyEvo = () => Object.keys(G.w).filter(k => G.w[k].l === 5 && lvI(WEAPONS[k].pair));
function give(k) {
  if (k === 'snack') { G.p.hp = Math.min(G.p.max, G.p.hp + 40); return; }
  if (isW(k)) { G.w[k] ? G.w[k].l++ : G.w[k] = { l: 1, t: .2 }; }
  else { G.i[k] = lvI(k) + 1; if (k === 'skin') { G.p.max += 20; G.p.hp += 20; } }
  drawSlots();
}
function choices() {
  const L = [];
  for (const k in WEAPONS) { const w = G.w[k]; if (w ? w.l < 5 : Object.keys(G.w).length < SLOTS) L.push([k, w ? 1.4 : 1]); }
  for (const k in ITEMS) { const l = lvI(k); if (l ? l < 5 : Object.keys(G.i).length < SLOTS) L.push([k, l ? 1 : Object.keys(G.w).some(w => WEAPONS[w].pair === k) ? 1.2 : .7]); }
  const out = [];
  while (out.length < 3 && L.length) { let s = L.reduce((a, x) => a + x[1], 0) * Math.random(); let i = 0; while (i < L.length - 1 && (s -= L[i][1]) > 0) i++; out.push(L.splice(i, 1)[0][0]); }
  return out.length ? out : ['snack'];
}
const icons = {}, icon = k => icons[k] ??= (ART[k]).toDataURL();
function card(k, evo) {
  if (k === 'snack') return { img: icon('sandwich'), n: 'Sandwich', l: 'All full!', d: 'Get 40 health.', p: '' };
  const d = WEAPONS[k] || ITEMS[k];
  if (evo) return { img: icon(d.icon), n: d.evo, l: 'EVOLVED!', d: d.evoD, p: '' };
  const l = isW(k) ? G.w[k]?.l || 0 : lvI(k);
  const mate = isW(k) ? ITEMS[d.pair].name : WEAPONS[Object.keys(WEAPONS).find(w => WEAPONS[w].pair === k)].name;
  return { img: icon(d.icon), n: d.name, l: l ? `Level ${l + 1}` : 'New!', d: isW(k) ? d.d[l] : d.d, p: `Best friend: ${mate}` };
}
const cardHTML = (c, evo) => `<img src="${c.img}" alt=""><span class="n">${c.n}</span><span class="l">${c.l}</span><span class="d">${c.d}</span><span class="p">${c.p}</span>`;
let openAt = 0;
function modal(html) { const m = $('#modal'); m.innerHTML = html; m.hidden = false; openAt = performance.now(); for (const k in keys) if (k === 'Enter' || k === ' ') keys[k] = false; stick.on = false; }
function closeModal() { $('#modal').hidden = true; mode = 'play'; document.activeElement?.blur(); }
const tooSoon = () => !Game.bot && performance.now() - openAt < 280; // stops a tap by accident
function nextPopup() {
  if (G.chests.length) {
    mode = 'chest'; Snd.play('chest'); const big = G.chests.shift(), got = [];
    for (let i = 0; i < (big ? 3 : 1); i++) {
      const ev = readyEvo();
      if (ev.length) { got.push([card(ev[0], true), true]); give(ev[0]); continue; }
      const own = [...Object.keys(G.w).filter(k => G.w[k].l < 5), ...Object.keys(G.i).filter(k => G.i[k] < 5)], k = own.length ? pick(own) : 'snack';
      got.push([card(k), false]); give(k);
    }
    modal(`<h2>You found a chest!</h2><div id="cards">${got.map(([c, e]) => `<button class="card ${e ? 'evo' : ''}" tabindex="-1">${cardHTML(c)}</button>`).join('')}</div><button class="go">Take it</button>`);
    $('#modal').querySelectorAll('button').forEach(b => b.onclick = () => { if (!tooSoon()) closeModal(); });
  } else if (G.pendingLv) {
    G.pendingLv--; mode = 'level'; Snd.play('level'); const L = choices();
    modal(`<h2>Level up! Pick one.</h2><div id="cards">${L.map(k => `<button class="card">${cardHTML(card(k))}</button>`).join('')}</div><p class="keys">Level 5 + its best friend + a chest = EVOLVE</p>`);
    $('#modal').querySelectorAll('.card').forEach((b, i) => b.onclick = () => { if (tooSoon()) return; give(L[i]); closeModal(); });
  }
}
function pause() {
  if (mode !== 'play') return; mode = 'pause';
  modal('<h2>Paused</h2><div class="btns"><button class="go" id="res">Play</button><button id="snd">Sound on / off</button><button id="quit">Start again</button></div>');
  $('#res').onclick = closeModal; $('#snd').onclick = () => Snd.toggle(); $('#quit').onclick = start;
}
function endScreen(win) {
  mode = 'over'; Snd.music(false); Snd.play(win ? 'chest' : 'die');
  const rec = G.t > (best.t || 0); best = { t: Math.max(G.t, best.t || 0), k: Math.max(G.kills, best.k || 0), win: win || best.win };
  try { localStorage.slopBest = JSON.stringify(best); } catch {}
  modal(`<h2>${win ? 'The page is clean!' : 'You got slopped.'}</h2><p style="font-size:26px">Time ${mmss(G.t)} &nbsp; Slop cleaned ${G.kills} &nbsp; Level ${G.p.lv}</p>${rec ? '<p style="color:var(--red);font-size:26px">New best time!</p>' : `<p>Best time ${mmss(best.t)}</p>`}<div class="btns"><button class="go" id="again">Play again</button>${win ? '<button id="more">Keep going</button>' : ''}</div>`);
  $('#again').onclick = () => { if (!tooSoon()) start(); }; if (win) $('#more').onclick = closeModal;
}
function start() { Snd.init(); newGame(); $('#title').hidden = true; $('#hud').hidden = false; $('#say').className = ''; closeModal(); drawSlots(); }

// ---------- hud ----------
let sayT;
function say(s) { const e = $('#say'); e.textContent = s; e.className = 'on'; clearTimeout(sayT); sayT = setTimeout(() => e.className = '', 2300); }
function drawSlots() {
  const row = (o, D, lv) => { const K = Object.keys(o); let h = ''; for (let i = 0; i < SLOTS; i++) { const k = K[i]; h += k ? `<div class="${lv(k) > 5 ? 'evo' : ''}"><img src="${icon(D[k].icon)}" alt=""><b>${lv(k) > 5 ? '★' : lv(k)}</b></div>` : '<div class="e"></div>'; } return h; };
  $('#slots').innerHTML = row(G.w, WEAPONS, k => G.w[k].l) + row(G.i, ITEMS, k => G.i[k]);
}
const el = { time: $('#time'), xp: $('#xp i'), stats: $('#stats'), boss: $('#boss') }, old = {};
function put(k, v, fn) { if (old[k] !== v) { old[k] = v; fn(v); } }
function hud() {
  put('t', mmss(G.t), v => el.time.textContent = v);
  put('s', `Level ${G.p.lv}<br>Slop ${G.kills}`, v => el.stats.innerHTML = v);
  put('x', (G.p.xp / xpNeed(G.p.lv)).toFixed(3), v => el.xp.style.transform = `scaleX(${Math.min(1, v)})`);
  const b = G.foes.find(e => e.d.boss);
  put('b', b ? b.d.boss : '', v => { el.boss.hidden = !v; el.boss.querySelector('span').textContent = v; });
  if (b) put('bh', (b.hp / b.max).toFixed(3), v => el.boss.querySelector('i').style.transform = `scaleX(${Math.max(0, v)})`);
}

// ---------- drawing ----------
function resize() {
  const d = Math.min(devicePixelRatio || 1, 2), W = innerWidth, H = innerHeight;
  cv.width = W * d; cv.height = H * d;
  const s = clamp(Math.sqrt(W * H / (1250 * 720)), .55, 2.2); view = { w: W / s, h: H / s, s: s * d };
}
const img = (s, x, y, k = 1) => ctx.drawImage(s, x - s.w * k / 2, y - s.h * k / 2, s.w * k, s.h * k);
function spun(s, x, y, a, k = 1) { ctx.save(); ctx.translate(x, y); ctx.rotate(a); img(s, 0, 0, k); ctx.restore(); }
function page(cx, cy) {
  const x0 = cx - view.w / 2, y0 = cy - view.h / 2, x1 = x0 + view.w, y1 = y0 + view.h;
  ctx.strokeStyle = '#cfe0ee'; ctx.lineWidth = 1.5; ctx.beginPath();
  for (let x = Math.ceil(x0 / 48) * 48; x < x1; x += 48) { ctx.moveTo(x, y0); ctx.lineTo(x, y1); }
  for (let y = Math.ceil(y0 / 48) * 48; y < y1; y += 48) { ctx.moveTo(x0, y); ctx.lineTo(x1, y); }
  ctx.stroke(); ctx.globalAlpha = .5;
  for (let i = Math.floor(x0 / 260) - 1; i <= x1 / 260 + 1; i++) for (let j = Math.floor(y0 / 260) - 1; j <= y1 / 260 + 1; j++) {
    const h = Math.abs(Math.sin(i * 127.1 + j * 311.7) * 43758.5) % 1; if (h > .62) continue;
    spun(DOODLES[h * 1000 % DOODLES.length | 0], i * 260 + h * 300, j * 260 + (h * 7919 % 1) * 200, h * 1.6 - .5, 1 + h * .5);
  }
  ctx.globalAlpha = 1;
}
function drawFoe(e) {
  const S0 = SPR[e.k], f = e.d.prop ? 0 : Math.floor(e.a) & 1, s = (e.flash > 0 ? S0.w : S0.f)[f], sq = e.d.prop ? 0 : Math.sin(e.a * Math.PI) * .07;
  const shiver = e.st === 1 ? rnd(-3, 3) : 0;
  ctx.fillStyle = 'rgba(36,48,79,.13)'; oval(ctx, e.x, e.y + e.r * 1.05, e.r, e.r * .3); ctx.fill();
  if (e.elite) { ctx.fillStyle = '#ffd52e88'; oval(ctx, e.x, e.y, e.r * 1.35 + Math.sin(clock * 6) * 4); ctx.fill(); }
  ctx.save(); ctx.translate(e.x + shiver, e.y); ctx.scale(e.dir * (1 + sq), 1 - sq);
  if (e.k === 'dash' && e.st === 2) ctx.rotate(Math.atan2(e.cy, Math.abs(e.cx)));
  img(s, 0, 0, e.size); ctx.restore();
}
function draw() {
  const g = ctx; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#fbf5e4'; g.fillRect(0, 0, cv.width, cv.height);
  const p = G ? G.p : { x: clock * 22, y: 0 }, q = calm ? 0 : shake;
  g.setTransform(view.s, 0, 0, view.s, cv.width / 2 - (p.x + rnd(-q, q)) * view.s, cv.height / 2 - (p.y + rnd(-q, q)) * view.s);
  page(p.x, p.y);
  if (!G) return parade(p);
  for (const s of G.splats) if (onScreen(s, 80)) { g.globalAlpha = Math.min(.38, s.t * .06); spun(SPLATS[s.c], s.x, s.y, s.a, s.s); }
  g.globalAlpha = 1;
  if (G.w.filter) { const w = G.w.filter, r = zone(w.l, w.l > 5); g.fillStyle = '#2f6fd01f'; g.strokeStyle = '#2f6fd0'; g.lineWidth = 2.5; g.setLineDash([12, 9]); g.lineDashOffset = -clock * 30; oval(g, p.x, p.y, r); g.fill(); g.stroke(); g.setLineDash([]); }
  for (const x of G.gems) if (onScreen(x, 20)) img(DROPS[x.v >= 40 ? 3 : x.v >= 10 ? 2 : x.v >= 3 ? 1 : 0], x.x, x.y);
  for (const l of G.loot) { const b = Math.sin(clock * 5) * 4; g.fillStyle = '#ffd52e66'; oval(g, l.x, l.y, 30 + b); g.fill(); img(ART[l.k], l.x, l.y + b * .5); }
  for (const s of G.slashes) {
    const k = 1 - s.t / .2; g.globalAlpha = 1 - k * k; g.fillStyle = '#d9302c'; g.beginPath();
    if (s.h >= Math.PI) { g.arc(p.x, p.y, s.len, 0, TAU); g.arc(p.x, p.y, s.len * (.55 + k * .35), TAU, 0, true); }
    else { const a = s.a - s.h, b = a + s.h * 2 * Math.min(1, k * 2 + .25); g.arc(p.x, p.y, s.len, a, b); g.quadraticCurveTo(p.x + Math.cos(s.a) * s.len * .62, p.y + Math.sin(s.a) * s.len * .62, p.x + Math.cos(a) * s.len, p.y + Math.sin(a) * s.len); }
    g.fill();
  }
  g.globalAlpha = 1;
  const L = G.foes.filter(e => onScreen(e, 140)); L.push(p); L.sort((a, b) => a.y - b.y);
  for (const e of L) if (e === p) drawHero(p); else drawFoe(e);
  if (G.w.eraser) for (const [x, y, a] of eraserSpots(G.w.eraser)) spun(ART.eraser, x, y, a + 1.57, (G.w.eraser.l > 5 ? 1.4 : 1) * S.area());
  for (const s of G.shots) spun(ART[s.k], s.x, s.y, s.a, s.k === 'key' ? s.r / 13 : s.r / 24);
  for (const s of G.stamps) { if (s.t > .32) continue; const k = s.done ? 1 : 1 + s.t * 5; g.globalAlpha = s.done ? 1 + s.t / .3 : 1 - s.t * 2.4; img(ART.stamp, s.x, s.y - (s.done ? 0 : s.t * 220), k * s.r / 58); }
  g.globalAlpha = 1;
  for (const b of G.bits) { g.fillStyle = ['#6fdc2c', '#ff9a66', '#17c9d5', '#ff6a3d', '#7f85ff', '#c04bff'][b.c]; oval(g, b.x, b.y, b.r); g.fill(); }
  for (const b of G.bad) spun(ART.spark, b.x, b.y, clock * 5, 1);
  g.textAlign = 'center'; g.lineJoin = 'round';
  for (const t of G.texts) {
    g.globalAlpha = Math.min(1, t.t * 4); const y = t.y - (t.quote ? (1.6 - t.t) * 22 : (.5 - t.t) * 60);
    g.font = `${t.quote ? 21 : t.big ? 28 : 19}px Hand`; g.lineWidth = 5; g.strokeStyle = '#fffdf5'; g.strokeText(t.s, t.x, y); g.fillStyle = t.quote ? '#a3158a' : t.big ? '#d9302c' : INK; g.fillText(t.s, t.x, y);
  }
  g.globalAlpha = 1; g.setTransform(1, 0, 0, 1, 0, 0);
  const low = 1 - p.hp / p.max;
  if (low > .6 || p.hurt > 0) { const v = g.createRadialGradient(cv.width / 2, cv.height / 2, cv.height * .35, cv.width / 2, cv.height / 2, cv.width * .62); v.addColorStop(0, '#d9302c00'); v.addColorStop(1, p.hurt > 0 ? '#d9302c77' : '#d9302c40'); g.fillStyle = v; g.fillRect(0, 0, cv.width, cv.height); }
  if (stick.on) { const d = cv.width / innerWidth; g.lineWidth = 3 * d; g.strokeStyle = '#24304f66'; g.fillStyle = '#24304f44'; oval(g, stick.x * d, stick.y * d, 50 * d); g.stroke(); oval(g, (stick.x + stick.dx * 50) * d, (stick.y + stick.dy * 50) * d, 21 * d); g.fill(); }
}
function drawHero(p) {
  const g = ctx; g.fillStyle = 'rgba(36,48,79,.2)'; oval(g, p.x, p.y + 25, 15, 5); g.fill();
  g.save(); g.translate(p.x, p.y - 6 + (p.moving ? Math.abs(Math.sin(p.walk * 1.57)) * -4 : 0)); g.scale(p.face, 1); if (p.hurt > 0) g.globalAlpha = .5; img(HERO[p.moving ? Math.floor(p.walk) & 1 : 0], 0, 0); g.restore();
  g.fillStyle = '#fffdf5'; g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.roundRect(p.x - 23, p.y + 33, 46, 8, 3); g.fill(); g.stroke();
  g.fillStyle = '#d9302c'; g.fillRect(p.x - 21.5, p.y + 34.5, 43 * p.hp / p.max, 5);
}
function parade(p) { // slop chases the hero behind the title
  const y = view.h * .43, n = Math.ceil(view.w / 80), K = ['blob', 'cat', 'hand', 'bot', 'repost', 'blob', 'teeth', 'dash'];
  for (let i = 0; i < n - 3; i++) { const k = K[i % 8], x = p.x - view.w / 2 + 40 + i * 80; ctx.save(); ctx.translate(x, y - (k === 'teeth' ? 14 : 0) - Math.abs(Math.sin(clock * 5 + i)) * 7); img(SPR[k].f[Math.floor(clock * 6 + i) & 1], 0, 0); ctx.restore(); }
  img(HERO[Math.floor(clock * 8) & 1], p.x + view.w / 2 - 90, y - 5);
}

// ---------- input ----------
let pad = null, padWas = [];
function input() {
  let x = (keys.d || keys.arrowright ? 1 : 0) - (keys.a || keys.arrowleft ? 1 : 0), y = (keys.s || keys.arrowdown ? 1 : 0) - (keys.w || keys.arrowup ? 1 : 0);
  if (stick.on) { x = stick.dx; y = stick.dy; }
  if (pad) { const a = pad.axes, b = pad.buttons; if (Math.hypot(a[0], a[1]) > .25) { x = a[0]; y = a[1]; } if (b[14]?.pressed) x = -1; if (b[15]?.pressed) x = 1; if (b[12]?.pressed) y = -1; if (b[13]?.pressed) y = 1; }
  return Game.bot ? Game.bot(G) : [x, y];
}
function focusMove(n) {
  const B = [...document.querySelectorAll('.screen:not([hidden]) button:not([tabindex="-1"])')]; if (!B.length) return;
  const i = B.indexOf(document.activeElement); B[i < 0 ? (n > 0 ? 0 : B.length - 1) : (i + n + B.length) % B.length].focus();
}
function pollPad() {
  pad = navigator.getGamepads ? [...navigator.getGamepads()].find(p => p && p.connected) : null; if (!pad) return;
  const now = pad.buttons.map(b => b.pressed); now[20] = pad.axes[0] < -.6 || now[14]; now[21] = pad.axes[0] > .6 || now[15];
  const hitB = i => now[i] && !padWas[i];
  if (mode === 'play') { if (hitB(9)) pause(); }
  else { if (hitB(20)) focusMove(-1); if (hitB(21)) focusMove(1); if (hitB(0)) { const a = document.activeElement; if (a?.tagName === 'BUTTON') a.click(); else focusMove(1); } if (hitB(9) && mode === 'pause') closeModal(); }
  padWas = now;
}
addEventListener('keydown', e => {
  const k = e.key.toLowerCase(); if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (k.startsWith('arrow') || (k === ' ' && mode === 'play')) e.preventDefault();
  keys[k] = true; if (e.repeat) return;
  if (k === 'm') Snd.toggle();
  if (k === 'p' || k === 'escape') { if (mode === 'pause') closeModal(); else pause(); }
  else if (mode !== 'play') {
    if (mode === 'level' && '123'.includes(k)) document.querySelectorAll('.card')[+k - 1]?.click();
    if (k === 'arrowleft' || k === 'arrowup' || k === 'a') focusMove(-1);
    if (k === 'arrowright' || k === 'arrowdown' || k === 'd') focusMove(1);
    if (k === 'enter' && document.activeElement?.tagName !== 'BUTTON' && mode !== 'level') { e.preventDefault(); document.querySelector('.screen:not([hidden]) .go')?.click(); }
  }
});
addEventListener('keyup', e => keys[e.key.toLowerCase()] = false);
addEventListener('blur', () => { for (const k in keys) keys[k] = false; stick.on = false; if (!Game.bot) pause(); });
cv.addEventListener('pointerdown', e => { Object.assign(stick, { on: true, id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 }); });
addEventListener('pointermove', e => { if (!stick.on || e.pointerId !== stick.id) return; let x = (e.clientX - stick.x) / 50, y = (e.clientY - stick.y) / 50; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } stick.dx = x; stick.dy = y; });
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { if (e.pointerId === stick.id) stick.on = false; });
addEventListener('resize', resize);
$('#start').onclick = start; $('#pauseBtn').onclick = pause;
if (best.t) $('#best').textContent = `Best time ${mmss(best.t)}   Most slop ${best.k}${best.win ? '   You beat The Algorithm!' : ''}`;

// ---------- main loop ----------
const Game = window.Game = { bot: null, step, start, get G() { return G; }, get mode() { return mode; } };
let then = 0, left = 0;
function frame(now) {
  const dt = Math.min(.1, (now - then) / 1000 || 0); then = now; clock += dt; shake = Math.max(0, shake - dt * 40); pollPad();
  if (mode === 'play') { left += dt; while (left >= 1 / 60 && mode === 'play') { left -= 1 / 60; step(1 / 60); } Snd.music(true, clamp(G.t / RUN, 0, 1)); }
  else { left = 0; Snd.music(false); }
  draw(); if (G) hud();
  requestAnimationFrame(frame);
}
resize(); document.fonts.load('20px Hand'); requestAnimationFrame(frame);
