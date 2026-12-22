// All pictures are drawn here by code. Hero and tools = flat ink. Slop = shiny, too many colours.
'use strict';
const INK = '#24304f', GOO = '#3a0f3d';
const TAU = Math.PI * 2;

function sprite(w, h, fn) {
  const c = document.createElement('canvas');
  c.width = w * 2; c.height = h * 2;
  const g = c.getContext('2d');
  g.scale(2, 2); g.translate(w / 2, h / 2);
  g.lineJoin = g.lineCap = 'round';
  g.strokeStyle = INK; g.lineWidth = 3;
  fn(g);
  c.w = w; c.h = h;
  return c;
}
function whiteOf(c) {
  const o = document.createElement('canvas');
  o.width = c.width; o.height = c.height;
  const g = o.getContext('2d');
  g.drawImage(c, 0, 0);
  g.globalCompositeOperation = 'source-atop';
  g.fillStyle = '#fff'; g.fillRect(0, 0, o.width, o.height);
  o.w = c.w; o.h = c.h;
  return o;
}
const oval = (g, x, y, rx, ry = rx, rot = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, TAU); };
const fs = g => { g.fill(); g.stroke(); };
function grad(g, r, ...cols) {
  const l = g.createLinearGradient(-r, -r, r, r);
  cols.forEach((c, i) => l.addColorStop(i / (cols.length - 1), c));
  return l;
}
function gloss(g, x, y, rx, ry, rot = -.5) { g.fillStyle = 'rgba(255,255,255,.65)'; oval(g, x, y, rx, ry, rot); g.fill(); }
function eye(g, x, y, r, px = 0, py = 0) {
  g.fillStyle = '#fff'; oval(g, x, y, r); fs(g);
  g.fillStyle = '#14061a'; oval(g, x + px, y + py, r * .45); g.fill();
}
function star4(g, x, y, r) {
  g.beginPath();
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, q = i % 2 ? r * .3 : r; g.lineTo(x + Math.sin(a) * q, y - Math.cos(a) * q); }
  g.closePath();
}
function limb(g, pts, w, col) { // outlined thick line
  for (const [lw, c] of [[w + 5, GOO], [w, col]]) {
    g.strokeStyle = c; g.lineWidth = lw; g.beginPath();
    pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]));
    g.stroke();
  }
  g.strokeStyle = GOO; g.lineWidth = 3;
}
const slop = fn => g => { g.strokeStyle = GOO; fn(g); };

function blobShape(g, r, f) {
  g.beginPath(); g.moveTo(-r, r * .45);
  g.bezierCurveTo(-r * 1.1, -r * .9, r * .9, -r * 1.25, r, r * .4);
  const n = 5;
  for (let i = 0; i < n; i++) {
    const x1 = r - (i + 1) * 2 * r / n, xm = r - (i + .5) * 2 * r / n;
    g.quadraticCurveTo(xm, r * (.75 + ((i + f) % 2 ? .75 : .15)), x1, r * .45);
  }
  g.closePath();
}

const ENEMY_ART = {
  blob: f => sprite(50, 50, slop(g => {
    g.fillStyle = grad(g, 18, '#d8ff3e', '#4fd32b', '#0aa38e'); blobShape(g, 18, f); fs(g);
    gloss(g, -7, -9, 5, 2.6); g.lineWidth = 2;
    eye(g, -5, -1, 5.5, 1, 1); eye(g, 7, -4, 3.5, -1, 0);
    g.beginPath(); g.arc(1, 7, 4, .2, 2.7); g.stroke();
  })),
  hand: f => sprite(66, 62, slop(g => {
    for (let i = 0; i < 7; i++) { // far too many fingers
      const x = -21 + i * 7, s = (i + f) % 2 ? 4 : -3;
      limb(g, [[x * .6, 0], [x * 1.05, 9], [x * 1.05 + s, 22 - Math.abs(s) * .5]], 6, i % 2 ? '#ff9d6b' : '#ffb98c');
    }
    g.fillStyle = grad(g, 18, '#ffe0b8', '#ff9a66', '#ff4f8b'); oval(g, 0, -5, 19, 15); fs(g);
    gloss(g, -8, -12, 6, 3); eye(g, 1, -5, 7, 1, 2);
  })),
  cat: f => sprite(68, 52, slop(g => {
    for (let i = 0; i < 7; i++) limb(g, [[-17 + i * 5, 4], [-17 + i * 5 + ((i + f) % 2 ? 4 : -4), 18]], 3.5, '#22c7d6');
    limb(g, [[-18, 0], [-27, -8], [-23, -17]], 4, '#ff5fc0');
    g.fillStyle = grad(g, 18, '#ff6fd0', '#8a7bff', '#17d5d5'); oval(g, -3, 2, 19, 10); fs(g);
    for (const x of [7, 15, 23]) { g.beginPath(); g.moveTo(x - 5, -10); g.lineTo(x, -21); g.lineTo(x + 5, -9); fs(g); }
    oval(g, 15, -4, 13, 11); fs(g); gloss(g, 8, -9, 4, 2); g.lineWidth = 2;
    eye(g, 10, -5, 4, 1, 0); eye(g, 20, -6, 5, 0, 1);
    g.beginPath(); g.arc(15, 2, 3, 0, Math.PI); g.stroke();
  })),
  dash: f => sprite(64, 34, slop(g => {
    g.fillStyle = grad(g, 26, '#ff3d6e', '#ff8a1f', '#ffe23d');
    g.beginPath(); g.roundRect(-27, -8, 54, 16 + f * 2, 7); fs(g);
    gloss(g, -14, -4, 9, 1.8, 0); g.lineWidth = 2;
    eye(g, 9, -1, 5, 2, 0); eye(g, 20, -1, 5, 2, 0);
    g.lineWidth = 3; g.beginPath(); g.moveTo(3, -10); g.lineTo(13, -6); g.moveTo(26, -10); g.lineTo(17, -6); g.stroke();
  })),
  bot: f => sprite(58, 60, slop(g => {
    g.fillStyle = grad(g, 22, '#c9b6ff', '#6f7dff', '#12d0ea');
    g.beginPath(); g.moveTo(-8, 10); g.lineTo(-16, 25 - f * 3); g.lineTo(4, 12); fs(g);
    g.beginPath(); g.roundRect(-23, -19, 46, 32, 12); fs(g);
    gloss(g, -13, -13, 6, 2.4, -.2); g.lineWidth = 2;
    eye(g, -8, -4, 5, 0, -1); eye(g, 8, -4, 5, 0, -1);
    g.beginPath(); g.arc(0, 2, 7, .15, Math.PI - .15); g.stroke();
    g.fillStyle = '#fff36b'; star4(g, 19, -20, 9); fs(g);
  })),
  repost: f => sprite(58, 58, slop(g => {
    g.fillStyle = grad(g, 20, '#ff8adf', '#c33bff', '#5a2bff');
    for (const [x, y] of [[-6, -7], [5, 5]]) { g.beginPath(); g.roundRect(x - 16, y - 16 + f, 32, 32, 7); fs(g); }
    gloss(g, -3, -3, 5, 2); g.lineWidth = 2;
    eye(g, -1, 3, 4.5, 1, 0); eye(g, 12, 3, 4.5, -1, 0);
    g.beginPath(); g.moveTo(-1, 13); g.lineTo(12, 13); g.stroke();
  })),
  mini: f => sprite(34, 34, slop(g => {
    g.fillStyle = grad(g, 11, '#ff8adf', '#c33bff', '#5a2bff'); g.beginPath(); g.roundRect(-11, -11 + f, 22, 22, 5); fs(g);
    g.lineWidth = 2; eye(g, -4, -1, 3, 1, 0); eye(g, 5, -1, 3, -1, 0);
  })),
  teeth: f => sprite(94, 94, slop(g => {
    g.fillStyle = grad(g, 36, '#ffd9b0', '#ff8f5a', '#e0219b'); oval(g, 0, 0, 38, 37 + f); fs(g);
    gloss(g, -17, -22, 11, 5); eye(g, -14, -10, 9, 3, 1); eye(g, 15, -13, 6, -2, 1);
    g.fillStyle = '#6b0f35'; g.beginPath(); g.ellipse(0, 13, 27, 13 + f, 0, 0, TAU); fs(g);
    g.save(); g.clip(); g.fillStyle = '#fffbe8'; g.lineWidth = 1.5;
    for (let i = 0; i < 9; i++) for (const y of [0, 14 + f]) { g.beginPath(); g.roundRect(-27 + i * 6, y, 6, 11, 2); fs(g); }
    g.restore();
  })),
  thumb: f => sprite(170, 170, slop(g => {
    g.lineWidth = 5; g.fillStyle = grad(g, 70, '#fff04a', '#ffb52e', '#ff3d3d'); oval(g, 0, 0, 66, 70); fs(g);
    g.fillStyle = '#5a2b12'; g.beginPath(); g.moveTo(-64, -22); g.quadraticCurveTo(-50, -84, 6, -74); g.quadraticCurveTo(60, -72, 64, -20); g.quadraticCurveTo(20, -54, -64, -22); fs(g);
    eye(g, -26, -12, 21, 0, 2); eye(g, 27, -14, 24, 0, 2);
    g.fillStyle = '#7a0f2b'; oval(g, 0, 40, 20, 23 + f * 3); fs(g);
    g.fillStyle = '#ff6b8e'; oval(g, 0, 53, 12, 8); g.fill();
    g.fillStyle = '#ff1f1f'; g.lineWidth = 4;
    g.beginPath(); g.moveTo(-82, 34); g.lineTo(-52, 16); g.lineTo(-54, 6); g.lineTo(-32, 14); g.lineTo(-44, 34); g.lineTo(-47, 25); g.lineTo(-75, 44); g.closePath(); fs(g);
  })),
  glove: f => sprite(200, 190, slop(g => {
    for (let i = 0; i < 13; i++) {
      const a = -Math.PI + i * Math.PI / 12, l = 78 + ((i + f) % 2) * 9;
      limb(g, [[Math.cos(a) * 35, Math.sin(a) * 30 + 14], [Math.cos(a + .1) * l, Math.sin(a + .1) * l * .95 + 14]], 14, i % 2 ? '#ff9d6b' : '#ffc79c');
    }
    g.lineWidth = 5; g.fillStyle = grad(g, 55, '#ffe6c4', '#ff9a66', '#ff3f93'); oval(g, 0, 24, 54, 50); fs(g);
    gloss(g, -22, -4, 14, 6); eye(g, -16, 16, 15, 3, 2); eye(g, 20, 12, 19, -3, 2);
    g.beginPath(); g.arc(2, 44, 16, .1, Math.PI - .1); g.stroke();
  })),
  algo: f => sprite(250, 250, slop(g => {
    for (let i = 0; i < 10; i++) {
      const a = i * TAU / 10 + f * .12;
      limb(g, [[Math.cos(a) * 60, Math.sin(a) * 60], [Math.cos(a + .2) * 92, Math.sin(a + .2) * 92], [Math.cos(a) * 112, Math.sin(a) * 112]], 13, ['#ff2fa8', '#14d6d0', '#b6f01c'][i % 3]);
    }
    g.lineWidth = 6; g.fillStyle = grad(g, 75, '#ff2fa8', '#ff8a1f', '#b6f01c', '#14d6d0', '#7a3dff'); oval(g, 0, 0, 78); fs(g);
    g.fillStyle = '#fff'; oval(g, 0, 4, 56, 40); fs(g);
    g.fillStyle = '#12082a'; oval(g, 0, 4, 31); g.fill();
    g.strokeStyle = '#ff2fa8'; g.lineWidth = 4; g.beginPath();
    for (let i = 0; i < 60; i++) { const a = i * .3 + f * .8, r = i * .46; g.lineTo(Math.cos(a) * r, 4 + Math.sin(a) * r); } g.stroke();
    gloss(g, -32, -52, 20, 7);
    g.strokeStyle = GOO; g.lineWidth = 5; g.fillStyle = '#ffd52e';
    g.beginPath(); g.moveTo(-38, -66); g.lineTo(-46, -108); g.lineTo(-19, -88); g.lineTo(0, -118); g.lineTo(19, -88); g.lineTo(46, -108); g.lineTo(38, -66); g.closePath(); fs(g);
  })),
  mug: () => sprite(44, 60, g => {
    for (const [x, c, r] of [[-7, '#e2a11b', -.2], [1, '#d9302c', 0], [8, '#2f6fd0', .2]]) {
      g.save(); g.rotate(r); g.fillStyle = c; g.fillRect(x - 3, -22, 6, 26); g.strokeRect(x - 3, -22, 6, 26);
      g.fillStyle = '#ffe9c9'; g.beginPath(); g.moveTo(x - 3, -22); g.lineTo(x, -28); g.lineTo(x + 3, -22); fs(g); g.restore();
    }
    g.fillStyle = '#fffdf5'; g.beginPath(); g.roundRect(-15, -4, 30, 28, 4); fs(g);
    g.strokeStyle = '#2f6fd0'; g.beginPath(); g.moveTo(-14, 8); g.lineTo(14, 8); g.stroke();
  }),
};

const HERO = [0, 1].map(f => sprite(64, 76, g => {
  g.lineWidth = 4; const k = f ? 7 : -7;
  g.beginPath(); g.moveTo(0, 13); g.lineTo(-6 + k, 31); g.moveTo(0, 13); g.lineTo(6 - k, 31); g.moveTo(0, -4); g.lineTo(0, 14); g.moveTo(0, 2); g.lineTo(-11, 9); g.moveTo(0, 2); g.lineTo(14, 4); g.stroke();
  g.save(); g.translate(16, 2); g.rotate(.35); g.lineWidth = 2.5; // pencil sword
  g.fillStyle = '#f2b632'; g.fillRect(-3.5, -20, 7, 25); g.strokeRect(-3.5, -20, 7, 25);
  g.fillStyle = '#ff9aa8'; g.fillRect(-3.5, 5, 7, 5); g.strokeRect(-3.5, 5, 7, 5);
  g.fillStyle = '#ffe9c9'; g.beginPath(); g.moveTo(-3.5, -20); g.lineTo(0, -30); g.lineTo(3.5, -20); fs(g); g.restore();
  g.lineWidth = 3.5; g.fillStyle = '#fffdf5'; oval(g, 0, -17, 14, 13); fs(g);
  g.fillStyle = INK; oval(g, 2, -18, 2, 3); g.fill(); oval(g, 9, -18, 2, 3); g.fill();
  g.lineWidth = 2; g.beginPath(); g.arc(5, -13, 4, .2, 2.6); g.stroke();
  g.lineWidth = 6; g.strokeStyle = '#d9302c'; g.beginPath(); g.moveTo(-6, -3); g.lineTo(7, -3); g.stroke();
  g.lineWidth = 5; g.beginPath(); g.moveTo(-6, -3); g.quadraticCurveTo(-15, -6 + k * .3, -23, 1 + k * .5); g.stroke();
}));

function scissors(g) {
  g.lineWidth = 3;
  for (const s of [-1, 1]) {
    g.save(); g.scale(1, s); g.rotate(.3);
    g.fillStyle = '#e3e8f0'; g.beginPath(); g.moveTo(-4, -4); g.lineTo(24, -1); g.lineTo(-4, 4); g.closePath(); fs(g);
    g.lineWidth = 5; g.strokeStyle = '#d9302c'; oval(g, -13, 0, 7, 5); g.stroke();
    g.lineWidth = 3; g.strokeStyle = INK; g.restore();
  }
}
const ART = {
  key: sprite(34, 34, g => {
    g.fillStyle = '#c9cfdb'; g.beginPath(); g.roundRect(-13, -12, 26, 26, 5); fs(g);
    g.fillStyle = '#fffdf5'; g.beginPath(); g.roundRect(-10, -12, 20, 19, 4); fs(g);
    g.fillStyle = '#d9302c'; g.font = 'bold 9px sans-serif'; g.textAlign = 'center'; g.fillText('DEL', 0, 1);
  }),
  eraser: sprite(44, 34, g => {
    g.rotate(-.25); g.fillStyle = '#ff9aa8'; g.beginPath(); g.roundRect(-17, -9, 34, 18, 5); fs(g);
    g.fillStyle = '#2f6fd0'; g.fillRect(-7, -9, 15, 18); g.strokeRect(-7, -9, 15, 18);
  }),
  scissors: sprite(60, 48, scissors),
  stamp: sprite(130, 70, g => {
    g.rotate(-.12); g.strokeStyle = g.fillStyle = '#d9302c'; g.lineWidth = 5; g.strokeRect(-54, -21, 108, 42);
    g.font = 'bold 36px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('FAKE', 0, 2);
  }),
  spark: sprite(30, 30, g => { g.strokeStyle = GOO; g.fillStyle = '#fff36b'; star4(g, 0, 0, 12); fs(g); }),
  sandwich: sprite(44, 38, g => {
    g.fillStyle = '#7ec850'; g.beginPath(); g.roundRect(-17, 0, 34, 6, 3); fs(g);
    g.fillStyle = '#e8b86b'; g.beginPath(); g.roundRect(-16, 5, 32, 8, 3); fs(g);
    g.beginPath(); g.arc(0, 0, 16, Math.PI, 0); g.closePath(); fs(g);
  }),
  vacuum: sprite(44, 44, g => {
    for (const [lw, c] of [[15, INK], [9, '#d9302c']]) { g.lineWidth = lw; g.lineCap = 'butt'; g.strokeStyle = c; g.beginPath(); g.moveTo(-10, 14); g.lineTo(-10, -2); g.arc(0, -2, 10, Math.PI, 0); g.lineTo(10, 14); g.stroke(); }
    g.fillStyle = '#fff'; g.fillRect(-14.5, 9, 9, 5); g.fillRect(5.5, 9, 9, 5);
  }),
  plug: sprite(48, 44, g => {
    g.lineWidth = 4; g.beginPath(); g.moveTo(-22, 10); g.quadraticCurveTo(-16, -8, -6, 0); g.stroke();
    g.fillStyle = '#ffd52e'; g.beginPath(); g.roundRect(-8, -10, 18, 20, 5); fs(g);
    g.beginPath(); g.moveTo(11, -5); g.lineTo(20, -5); g.moveTo(11, 5); g.lineTo(20, 5); g.stroke();
  }),
  chest: sprite(64, 58, g => {
    g.lineWidth = 4; g.fillStyle = '#e2a11b'; g.beginPath(); g.roundRect(-26, -2, 52, 24, 4); fs(g);
    g.fillStyle = '#ffd052'; g.beginPath(); g.roundRect(-26, -22, 52, 21, [14, 14, 2, 2]); fs(g);
    g.fillStyle = '#fffdf5'; oval(g, 0, 0, 7); fs(g);
  }),
  // icons only
  pen: sprite(56, 56, g => {
    g.rotate(.75); g.fillStyle = '#d9302c'; g.beginPath(); g.roundRect(-6, -24, 12, 34, 4); fs(g);
    g.fillStyle = '#fffdf5'; g.beginPath(); g.moveTo(-6, 10); g.lineTo(0, 24); g.lineTo(6, 10); g.closePath(); fs(g);
  }),
  filter: sprite(56, 56, g => { g.fillStyle = '#9cc4ff'; g.beginPath(); g.moveTo(-22, -18); g.lineTo(22, -18); g.lineTo(5, 3); g.lineTo(5, 22); g.lineTo(-5, 16); g.lineTo(-5, 3); g.closePath(); fs(g); }),
  sharp: sprite(56, 56, g => { g.fillStyle = '#c9cfdb'; g.beginPath(); g.moveTo(-20, -14); g.lineTo(20, -8); g.lineTo(20, 8); g.lineTo(-20, 14); g.closePath(); fs(g); g.fillStyle = '#fffdf5'; g.beginPath(); g.roundRect(-9, -6, 20, 11, 2); fs(g); }),
  coffee: sprite(56, 56, g => { oval(g, 15, 5, 8); g.stroke(); g.fillStyle = '#fffdf5'; g.beginPath(); g.roundRect(-18, -8, 32, 28, 5); fs(g); g.fillStyle = '#7a4a26'; g.fillRect(-16, -6, 28, 6); g.beginPath(); g.moveTo(-8, -14); g.quadraticCurveTo(-12, -19, -8, -24); g.moveTo(4, -14); g.quadraticCurveTo(0, -19, 4, -24); g.stroke(); }),
  shoes: sprite(56, 56, g => { g.fillStyle = '#d9302c'; g.beginPath(); g.moveTo(-20, -12); g.lineTo(-4, -12); g.quadraticCurveTo(2, 0, 20, 2); g.lineTo(21, 11); g.lineTo(-20, 11); g.closePath(); fs(g); g.fillStyle = '#fff'; g.beginPath(); g.roundRect(-21, 10, 43, 6, 3); fs(g); }),
  paper: sprite(56, 56, g => { g.fillStyle = '#fffdf5'; g.beginPath(); g.moveTo(-16, -22); g.lineTo(8, -22); g.lineTo(17, -13); g.lineTo(17, 22); g.lineTo(-16, 22); g.closePath(); fs(g); g.strokeStyle = '#2f6fd0'; g.lineWidth = 2; for (const y of [-8, 0, 8]) { g.beginPath(); g.moveTo(-9, y); g.lineTo(10, y); g.stroke(); } }),
  skin: sprite(56, 56, g => { g.rotate(-.6); g.fillStyle = '#f0b88a'; g.beginPath(); g.roundRect(-24, -9, 48, 18, 9); fs(g); g.fillStyle = '#fff1dd'; g.beginPath(); g.roundRect(-8, -9, 16, 18, 2); fs(g); }),
};
const DROPS = ['#2f6fd0', '#1fa35c', '#d9302c', '#e2a11b'].map((c, i) => sprite(24, 28, g => {
  const s = .8 + i * .12; g.scale(s, s); g.lineWidth = 2.5; g.fillStyle = c;
  g.beginPath(); g.moveTo(0, -11); g.bezierCurveTo(3, -4, 8, 0, 8, 4); g.arc(0, 4, 8, 0, Math.PI); g.bezierCurveTo(-8, 0, -3, -4, 0, -11); fs(g);
  g.fillStyle = '#ffffffb0'; oval(g, -3, 4, 1.8, 3); g.fill();
}));
const SPLATS = ['#6fdc2c', '#ff9a66', '#17c9d5', '#ff6a3d', '#7f85ff', '#c04bff'].map(c => sprite(70, 50, g => {
  g.fillStyle = c; oval(g, 0, 0, 20, 12); g.fill();
  for (let i = 0; i < 9; i++) { const a = i * TAU / 9 + Math.sin(i * 7) * .3, d = 18 + (i * 37 % 11); oval(g, Math.cos(a) * d, Math.sin(a) * d * .65, 3 + i * 5 % 4, 2 + i * 3 % 3); g.fill(); }
}));
// faint pencil doodles on the page
const DOODLES = [
  g => { for (let i = 0; i < 6; i++) { oval(g, Math.cos(i * TAU / 6) * 9, Math.sin(i * TAU / 6) * 9 - 12, 5); g.stroke(); } g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(5, 16, 0, 34); g.stroke(); },
  g => { g.strokeRect(-22, -6, 44, 34); g.beginPath(); g.moveTo(-28, -6); g.lineTo(0, -32); g.lineTo(28, -6); g.stroke(); g.strokeRect(-6, 10, 12, 18); },
  g => { oval(g, 0, 0, 24); g.stroke(); g.beginPath(); g.arc(0, 3, 13, .2, 2.9); g.moveTo(-8, -9); g.lineTo(-8, -4); g.moveTo(8, -9); g.lineTo(8, -4); g.stroke(); },
  g => { g.beginPath(); for (let i = 0; i < 70; i++) g.lineTo(Math.cos(i * .3) * i * .4, Math.sin(i * .3) * i * .4); g.stroke(); },
  g => { g.beginPath(); for (let i = 0; i <= 5; i++) { const a = i * TAU * 2 / 5; g.lineTo(Math.sin(a) * 25, -Math.cos(a) * 25); } g.stroke(); },
  g => { g.beginPath(); g.moveTo(0, 32); g.lineTo(0, 4); g.stroke(); g.beginPath(); g.arc(-12, 0, 13, 1.5, 4.7); g.arc(0, -14, 14, 3.4, 6); g.arc(13, 0, 13, 4.7, 1.5); g.stroke(); },
  g => { g.beginPath(); g.arc(0, 0, 12, 0, TAU); g.stroke(); for (let i = 0; i < 8; i++) { const a = i * TAU / 8; g.beginPath(); g.moveTo(Math.cos(a) * 18, Math.sin(a) * 18); g.lineTo(Math.cos(a) * 28, Math.sin(a) * 28); g.stroke(); } },
].map(fn => sprite(76, 76, g => { g.strokeStyle = '#8f97ab'; g.lineWidth = 2; fn(g); }));

const SPR = {};
for (const k in ENEMY_ART) { const a = [ENEMY_ART[k](0), ENEMY_ART[k](1)]; SPR[k] = { f: a, w: a.map(whiteOf) }; }
