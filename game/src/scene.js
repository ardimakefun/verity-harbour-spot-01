// VERITY HARBOUR — painterly scene renderer.
// One seeded object list is painted twice (left picture, right picture); the harbour
// clock's hour re-lights both. Canvas 2D only, panel-normalised coordinates (0..1).
import { mulberry32, rewrittenObject } from './data.js';

// The 12 district landmarks, one silhouette per district: harbour crane,
// fish-market stall row, observatory dome, glasshouse arch, ferry train,
// bakery oven-house, tide-library columns, lighthouse, festival ferris wheel,
// aquarium tank, clock tower, orchard windmill.
export const DISTRICT_LANDMARKS_12 = [
  'crane', 'stallrow', 'dome', 'greenhouse', 'train', 'ovenhouse',
  'columns', 'lighthouse', 'ferris', 'tank', 'clocktower', 'windmill',
];

// Harbour-clock lighting keyframes, 07:00 dawn to 20:30 night: sky, sun/moon,
// lamp strength, stars and water colour all ride the clock, so every find
// re-lights both pictures and the remaining differences hide in new light.
export const HARBOUR_CLOCK_PHASES_6 = [
  { hour: 7,    skyTop: '#7fb2d9', skyBot: '#f6ddae', sun: '#fff3c4', sunY: 0.30, tint: 'rgba(255,190,110,0.10)', lamp: 0,    stars: 0,    water: '#5e93a8', hill: '#8aa5a0' },
  { hour: 10.5, skyTop: '#5fa8dc', skyBot: '#d8ecf4', sun: '#fff8dc', sunY: 0.13, tint: 'rgba(255,255,240,0.00)', lamp: 0,    stars: 0,    water: '#4f8fae', hill: '#7d9c92' },
  { hour: 14,   skyTop: '#63a6d4', skyBot: '#e8e4c8', sun: '#fff2cc', sunY: 0.16, tint: 'rgba(255,220,150,0.05)', lamp: 0,    stars: 0,    water: '#55889e', hill: '#7a9484' },
  { hour: 17,   skyTop: '#7d8fc4', skyBot: '#f4b878', sun: '#ffd9a0', sunY: 0.34, tint: 'rgba(255,150,80,0.14)',  lamp: 0.35, stars: 0.05, water: '#5d7d96', hill: '#6d7d84' },
  { hour: 18.8, skyTop: '#4a4e7e', skyBot: '#e88a5e', sun: '#ffb37a', sunY: 0.52, tint: 'rgba(120,70,110,0.16)',  lamp: 0.85, stars: 0.4,  water: '#44597a', hill: '#4e5a6e' },
  { hour: 20.5, skyTop: '#1d2440', skyBot: '#3d4a6e', sun: '#e8ecf4', sunY: 0.20, tint: 'rgba(30,40,90,0.20)',    lamp: 1,    stars: 1,    water: '#2c3d5c', hill: '#2e3a4e' },
];

// Interpolate the lighting at a harbour-clock hour (dawn gold -> midday ->
// golden hour -> dusk -> indigo night with moon, stars and lit windows).
export function phaseAt(hour) {
  const h = Math.max(7, Math.min(20.5, hour));
  let i = 0;
  while (i < HARBOUR_CLOCK_PHASES_6.length - 2 && HARBOUR_CLOCK_PHASES_6[i + 1].hour < h) i++;
  const A = HARBOUR_CLOCK_PHASES_6[i], B = HARBOUR_CLOCK_PHASES_6[i + 1];
  const t = (h - A.hour) / (B.hour - A.hour);
  const rgba = (s) => s.match(/[\d.]+/g).map(Number);
  const ta = rgba(A.tint), tb = rgba(B.tint);
  return {
    hour: h,
    skyTop: mix(A.skyTop, B.skyTop, t), skyBot: mix(A.skyBot, B.skyBot, t),
    sun: mix(A.sun, B.sun, t), sunY: A.sunY + (B.sunY - A.sunY) * t,
    sunX: 0.16 + (h - 7) / 13.5 * 0.68,
    tint: `rgba(${ta.slice(0, 3).map((v, k) => Math.round(v + (tb[k] - v) * t)).join(',')},${(ta[3] + (tb[3] - ta[3]) * t).toFixed(3)})`,
    lamp: A.lamp + (B.lamp - A.lamp) * t,
    stars: A.stars + (B.stars - A.stars) * t,
    water: mix(A.water, B.water, t), hill: mix(A.hill, B.hill, t),
    night: h > 18.8,
  };
}

// Paint one picture. side: 'left' (the harbour as it is) or 'right' (the
// retelling, rewritten by every difference not yet found; a found difference
// inks the right picture back into agreement with the left).
export function paintPicture(g, built, side, hour, t) {
  const P = { district: built.district, phase: phaseAt(hour), t, horizon: built.horizon };
  const seedBase = built.caseDef.seed;
  paintSky(g, P, seedBase);
  const diffByObject = new Map(built.differences.map((d) => [d.objectId, d]));
  const renderList = [];
  for (const obj of built.objects) {
    let o = obj;
    if (side === 'right') {
      const diff = diffByObject.get(obj.id);
      if (diff && !diff.found) o = rewrittenObject(obj, diff, built.district);
      if (!o) continue;
    }
    renderList.push(o);
  }
  // skyline houses first, then ground, then everything else by base line
  for (const o of renderList.filter((o) => o.band === 0 && o.kind === 'house')) PAINTERS.house(g, o, P);
  paintGround(g, P, seedBase);
  const rest = renderList.filter((o) => !(o.band === 0 && o.kind === 'house')).sort((a, b) => a.y - b.y);
  for (const o of rest) {
    (PAINTERS[o.kind] || PAINTERS.crate)(g, o, P);
    if (o.extra) { // 'count' difference: one more copy beside it
      const copy = { ...o, x: Math.min(0.96, o.x + o.w * 1.15), extra: false };
      (PAINTERS[o.kind] || PAINTERS.crate)(g, copy, P);
    }
  }
  // clock tint + vignette unify the picture
  g.fillStyle = P.phase.tint; g.fillRect(0, 0, 1, 1);
  const vg = g.createRadialGradient(0.5, 0.46, 0.42, 0.5, 0.5, 0.85);
  vg.addColorStop(0, 'rgba(20,14,8,0)'); vg.addColorStop(1, 'rgba(20,14,8,0.20)');
  g.fillStyle = vg; g.fillRect(0, 0, 1, 1);
}

const INK = 'rgba(43,32,24,0.85)';

export function hexRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
export function mix(a, b, t) {
  const A = hexRgb(a), B = hexRgb(b);
  return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',')})`;
}
export function shade(hex, f) {
  const A = hexRgb(hex);
  return `rgb(${A.map((v) => Math.max(0, Math.min(255, Math.round(v * f)))).join(',')})`;
}

// ---- small painting helpers (g = ctx already scaled to panel units) ----
function poly(g, pts, fill, stroke = true) {
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (stroke) { g.strokeStyle = INK; g.lineWidth = 0.0035; g.stroke(); }
}
function box(g, x, y, w, h, fill, stroke = true) {
  g.beginPath(); g.rect(x, y, w, h);
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (stroke) { g.strokeStyle = INK; g.lineWidth = 0.0035; g.stroke(); }
}
function blob(g, x, y, rx, ry, fill, stroke = false) {
  g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (stroke) { g.strokeStyle = INK; g.lineWidth = 0.0035; g.stroke(); }
}
function line(g, x1, y1, x2, y2, color, w = 0.004) {
  g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2);
  g.strokeStyle = color; g.lineWidth = w; g.lineCap = 'round'; g.stroke();
}
function shadow(g, o) {
  blob(g, o.x, o.y + 0.004, o.w * 0.55, 0.012, 'rgba(30,25,20,0.22)');
}
function glow(g, x, y, r, strength) {
  if (strength <= 0.02) return;
  const gr = g.createRadialGradient(x, y, 0, x, y, r);
  gr.addColorStop(0, `rgba(255,205,110,${0.55 * strength})`);
  gr.addColorStop(1, 'rgba(255,205,110,0)');
  g.fillStyle = gr;
  g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
}
// Text is painted in device pixels: at panel-normalised font sizes the browser
// rounds glyph advances and letters collide, so un-transform, fit, and draw.
function fitText(g, label, x, y, maxW, sizeNorm, color) {
  const m = g.getTransform();
  g.save();
  g.setTransform(1, 0, 0, 1, 0, 0);
  let px = sizeNorm * m.d;
  g.font = `700 ${px}px Georgia, 'Times New Roman', serif`;
  const measured = g.measureText(label).width;
  const maxPx = maxW * m.a;
  if (measured > maxPx) {
    px *= maxPx / measured;
    g.font = `700 ${px}px Georgia, 'Times New Roman', serif`;
  }
  g.fillStyle = color;
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(label, x * m.a + m.e, y * m.d + m.f);
  g.restore();
}
function signBoard(g, x, y, w, label, bg, fg = '#f6ecd8') {
  const h = Math.max(0.030, w * 0.32);
  box(g, x - w / 2, y - h / 2, w, h, bg);
  fitText(g, label, x, y + h * 0.04, w * 0.90, h * 0.66, fg);
  return h;
}
function patternFill(g, x, y, w, h, base, pattern, alt) {
  box(g, x, y, w, h, base);
  g.save();
  g.beginPath(); g.rect(x, y, w, h); g.clip();
  g.fillStyle = alt;
  if (pattern === 1) { for (let i = -2; i < 8; i++) { g.save(); g.translate(x + i * w * 0.22, y); g.rotate(0.5); g.fillRect(0, -h * 0.4, w * 0.10, h * 1.8); g.restore(); } }
  else if (pattern === 2) { for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) blob(g, x + w * (0.14 + c * 0.24), y + h * (0.2 + r * 0.3), w * 0.055, h * 0.09, alt); }
  else if (pattern === 3) { for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) if ((r + c) % 2) g.fillRect(x + c * w / 4, y + r * h / 3, w / 4, h / 3); }
  g.restore();
  g.strokeStyle = INK; g.lineWidth = 0.0035; g.strokeRect(x, y, w, h);
}

// ---- object painters ----
const PAINTERS = {
  house(g, o, P) {
    const d = P.district, rng = mulberry32(o.seed);
    const wall = d.wall[o.c % d.wall.length], roof = d.roofC[o.c2 % d.roofC.length];
    const x = o.x - o.w / 2, top = o.y - o.h, roofH = o.h * 0.30, wallTop = top + roofH;
    shadow(g, o);
    patternFill(g, x, wallTop, o.w, o.h - roofH, wall, o.pattern === 0 ? 0 : o.pattern, shade(wall, 0.82));
    // brick / plaster strokes
    g.strokeStyle = 'rgba(90,70,50,0.18)'; g.lineWidth = 0.002;
    for (let i = 0; i < 5; i++) { const yy = wallTop + (o.h - roofH) * (0.15 + i * 0.18); g.beginPath(); g.moveTo(x + 0.006, yy); g.lineTo(x + o.w - 0.006, yy + (rng() - 0.5) * 0.004); g.stroke(); }
    if (d.roof === 'awning') {
      patternFill(g, x - o.w * 0.06, top + roofH * 0.25, o.w * 1.12, roofH * 0.75, roof, 1, '#f2e8d4');
      box(g, x, top, o.w, roofH * 0.3, shade(roof, 0.8));
    } else if (d.roof === 'glass') {
      poly(g, [[x - 0.004, wallTop], [o.x, top], [x + o.w + 0.004, wallTop]], 'rgba(170,215,205,0.75)');
      line(g, o.x, top, o.x, wallTop, 'rgba(70,110,100,0.7)', 0.003);
    } else if (d.roof === 'flat') {
      box(g, x - o.w * 0.04, top + roofH * 0.45, o.w * 1.08, roofH * 0.55, roof);
      box(g, x + o.w * 0.15, top, o.w * 0.3, roofH * 0.5, shade(wall, 0.9));
    } else {
      poly(g, [[x - o.w * 0.07, wallTop], [o.x, top], [x + o.w * 1.07, wallTop]], roof);
      g.strokeStyle = 'rgba(40,25,18,0.35)'; g.lineWidth = 0.0022;
      for (let i = 1; i < 4; i++) { const yy = top + roofH * i / 4, inset = o.w * 0.57 * (1 - i / 4); g.beginPath(); g.moveTo(o.x - inset, yy); g.lineTo(o.x + inset, yy); g.stroke(); }
      if (rng() < 0.75) { const cx = x + o.w * (0.18 + rng() * 0.6); box(g, cx, top + roofH * 0.18, 0.016, roofH * 0.55, '#9a6a52'); }
    }
    // windows, lit as the clock darkens
    const cols = Math.max(2, Math.round(o.w / 0.035)), rows = Math.max(1, Math.round((o.h - roofH) / 0.085));
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const wx = x + o.w * (0.12 + c * 0.76 / Math.max(1, cols - 1 || 1)) - 0.011;
      const wy = wallTop + (o.h - roofH) * (0.16 + r * 0.62 / Math.max(1, rows)) ;
      const lit = mulberry32(o.seed + r * 31 + c * 7)() < P.phase.lamp * 0.9;
      box(g, wx, wy, 0.022, 0.034, lit ? '#ffd98a' : shade(wall, 0.55));
      line(g, wx + 0.011, wy, wx + 0.011, wy + 0.034, INK, 0.0018);
      if (lit) glow(g, wx + 0.011, wy + 0.017, 0.035, P.phase.lamp * 0.5);
    }
    // door; only about one house in three bears a shop sign with its word
    // (sign-text differences always sit on a signed house) — the rest get a
    // plain painted front with a window box, so signs stay landmarks
    const doorX = o.x + (o.flip ? -o.w * 0.22 : o.w * 0.22);
    box(g, doorX - 0.016, o.y - 0.062, 0.032, 0.062, shade(roof, 0.75));
    blob(g, doorX + 0.009, o.y - 0.032, 0.0035, 0.0035, '#e8c87a');
    if (o.hasSign) {
      signBoard(g, o.x, wallTop + 0.032, o.w * 0.86, o.label, shade(roof, 0.72));
    } else {
      const bx = o.x - o.w * 0.30;
      box(g, bx, wallTop + 0.055, o.w * 0.60, 0.016, shade(roof, 0.8));
      for (let i = 0; i < 4; i++) {
        blob(g, bx + o.w * (0.10 + i * 0.14), wallTop + 0.048, 0.008, 0.008,
          ['#e86a8a', '#e8a33a', '#c94f70', '#e8d44a'][(o.c + i) % 4]);
      }
    }
  },
  boat(g, o, P) {
    const d = P.district, rng = mulberry32(o.seed);
    const hull = ['#a03a30', '#2e6e7e', '#c98a2d', '#4a6e4a', '#7a4a6e', '#b5523c'][o.c % 6];
    const dir = o.flip ? -1 : 1, bob = Math.sin(P.t * 1.3 + o.seed % 7) * 0.004;
    const y = o.y + bob, x = o.x;
    blob(g, x, y + 0.012, o.w * 0.55, 0.014, 'rgba(20,40,60,0.30)');
    poly(g, [[x - o.w / 2, y - o.h * 0.28], [x + o.w / 2, y - o.h * 0.28], [x + o.w * 0.36, y], [x - o.w * 0.36, y]], hull);
    box(g, x - o.w / 2, y - o.h * 0.36, o.w, o.h * 0.09, shade(hull, 1.25));
    line(g, x, y - o.h * 0.3, x, y - o.h, '#5d4630', 0.005);
    // sail with its pattern
    g.save();
    g.beginPath();
    g.moveTo(x, y - o.h); g.lineTo(x, y - o.h * 0.38); g.lineTo(x + dir * o.w * 0.42, y - o.h * 0.38); g.closePath();
    g.clip();
    g.fillStyle = '#f4ecd8'; g.fillRect(x - o.w / 2, y - o.h, o.w, o.h);
    g.fillStyle = d.accent;
    if (o.pattern === 1) for (let i = 0; i < 4; i++) g.fillRect(x - o.w / 2, y - o.h + i * o.h * 0.17, o.w, o.h * 0.08);
    else if (o.pattern === 2) for (let i = 0; i < 6; i++) blob(g, x + dir * o.w * (0.08 + (i % 3) * 0.13), y - o.h * (0.85 - Math.floor(i / 3) * 0.28), 0.012, 0.012, d.accent);
    else if (o.pattern === 3) { g.fillRect(x, y - o.h, dir * o.w * 0.2, o.h * 0.3); g.fillRect(x + dir * o.w * 0.2, y - o.h * 0.7, dir * o.w * 0.22, o.h * 0.3); }
    g.restore();
    poly(g, [[x, y - o.h], [x, y - o.h * 0.38], [x + dir * o.w * 0.42, y - o.h * 0.38]], null);
    poly(g, [[x, y - o.h], [x + dir * 0.035, y - o.h * 0.93], [x, y - o.h * 0.86]], d.accent);
    for (let i = 0; i < 3; i++) blob(g, x - o.w * 0.28 + i * o.w * 0.28, y - o.h * 0.16, 0.009, 0.009, '#f6ecd8', true);
    if (rng() < 0.8) blob(g, x - dir * o.w * 0.3, y - o.h * 0.44, 0.016, 0.02, shade(hull, 1.3), true); // cargo sack
  },
  stall(g, o, P) {
    const d = P.district, rng = mulberry32(o.seed);
    const awn = [d.accent, '#3f7d74', '#c98a2d', '#a04a5e', '#4a6e8a', '#b5523c'][o.c % 6];
    const x = o.x - o.w / 2, top = o.y - o.h;
    shadow(g, o);
    line(g, x + 0.008, o.y, x + 0.008, top + o.h * 0.3, '#5d4630', 0.006);
    line(g, x + o.w - 0.008, o.y, x + o.w - 0.008, top + o.h * 0.3, '#5d4630', 0.006);
    box(g, x, o.y - o.h * 0.42, o.w, o.h * 0.42, '#8a6a4a');
    for (let i = 1; i < 4; i++) line(g, x + o.w * i / 4, o.y - o.h * 0.42, x + o.w * i / 4, o.y, 'rgba(50,35,20,0.4)', 0.0025);
    // goods: heaped coloured rounds
    const goods = ['#d94f38', '#e8a33a', '#7ab648', '#c94f70', '#e8d44a', '#8a5aa8'];
    for (let i = 0; i < 14; i++) {
      const gx = x + o.w * (0.08 + (i % 7) * 0.14), gy = o.y - o.h * (0.46 + Math.floor(i / 7) * 0.09) + (rng() - 0.5) * 0.006;
      blob(g, gx, gy, 0.013, 0.013, goods[(o.c + i) % 6], true);
    }
    patternFill(g, x - o.w * 0.05, top, o.w * 1.1, o.h * 0.30, awn, o.pattern === 0 ? 1 : o.pattern, '#f6ecd8');
    for (let i = 0; i < 6; i++) blob(g, x + o.w * (0.02 + i * 0.19), top + o.h * 0.30, o.w * 0.085, 0.011, awn);
    // only signed stalls bear a word board (sign-text diffs always signed)
    if (o.hasSign) signBoard(g, o.x, top - 0.004, o.w * 0.72, o.label, shade(awn, 0.7));
    if (P.phase.lamp > 0.1) { glow(g, x + 0.02, top + o.h * 0.38, 0.07, P.phase.lamp); blob(g, x + 0.02, top + o.h * 0.38, 0.008, 0.011, '#ffd98a', true); }
  },
  tree(g, o, P) {
    const rng = mulberry32(o.seed);
    const greens = ['#5d8a4a', '#6e9a52', '#4a7a44', '#7aa85e', '#8a9a4a', '#5e7a3e'];
    const leaf = greens[o.c % 6], dir = o.flip ? -1 : 1;
    shadow(g, o);
    poly(g, [[o.x - 0.012, o.y], [o.x - 0.005, o.y - o.h * 0.45], [o.x + 0.005, o.y - o.h * 0.45], [o.x + 0.012, o.y]], '#6e4f33');
    line(g, o.x, o.y - o.h * 0.4, o.x + dir * o.w * 0.3, o.y - o.h * 0.62, '#6e4f33', 0.006);
    for (let i = 0; i < 7; i++) {
      const a = rng() * Math.PI * 2, r = rng() * 0.32;
      blob(g, o.x + Math.cos(a) * o.w * r + dir * o.w * 0.05, o.y - o.h * (0.68 + Math.sin(a) * 0.20), o.w * (0.30 - r * 0.25), o.h * 0.20, shade(leaf, 0.85 + rng() * 0.35));
    }
    blob(g, o.x, o.y - o.h * 0.82, o.w * 0.34, o.h * 0.22, shade(leaf, 1.08));
    for (let i = 0; i < 9; i++) blob(g, o.x + (rng() - 0.5) * o.w * 0.7, o.y - o.h * (0.55 + rng() * 0.45), 0.0075, 0.0075, P.district.accent);
  },
  lamp(g, o, P) {
    shadow(g, o);
    line(g, o.x, o.y, o.x, o.y - o.h * 0.88, '#33404e', 0.007);
    poly(g, [[o.x - 0.02, o.y], [o.x + 0.02, o.y], [o.x + 0.009, o.y - 0.03], [o.x - 0.009, o.y - 0.03]], '#33404e');
    const ly = o.y - o.h * 0.93;
    glow(g, o.x, ly, 0.11, P.phase.lamp);
    box(g, o.x - 0.016, ly - 0.026, 0.032, 0.052, P.phase.lamp > 0.15 ? '#ffd98a' : '#cfe0e8');
    poly(g, [[o.x - 0.024, ly - 0.026], [o.x, ly - 0.05], [o.x + 0.024, ly - 0.026]], '#33404e');
    blob(g, o.x, ly - 0.055, 0.005, 0.005, '#33404e');
  },
  sign(g, o, P) {
    const d = P.district, dir = o.flip ? -1 : 1;
    shadow(g, o);
    line(g, o.x, o.y, o.x, o.y - o.h * 0.92, '#5d4630', 0.008);
    const bw = o.w, bh = o.h * 0.34, by = o.y - o.h * 0.80;
    poly(g, [[o.x - dir * bw * 0.42, by - bh / 2], [o.x + dir * bw * 0.30, by - bh / 2], [o.x + dir * bw * 0.52, by], [o.x + dir * bw * 0.30, by + bh / 2], [o.x - dir * bw * 0.42, by + bh / 2]],
      [d.accent, '#3f7d74', '#8a5a2d', '#5a4a7e', '#a03a30', '#4a6e4a'][o.c % 6]);
    fitText(g, o.label, o.x - dir * bw * 0.06, by + 0.002, bw * 0.64, bh * 0.54, '#f6ecd8');
    // small lower board with a painted diamond (device-pixel text via fitText;
    // a raw fillText in panel-normalised units rendered as a broken '+')
    box(g, o.x - bw * 0.30, o.y - o.h * 0.52, bw * 0.6, o.h * 0.16, shade(d.accent, 0.8));
    const dy = o.y - o.h * 0.44;
    poly(g, [[o.x, dy - 0.011], [o.x + 0.009, dy], [o.x, dy + 0.011], [o.x - 0.009, dy]], '#f6ecd8', false);
  },
  crate(g, o, P) {
    const rng = mulberry32(o.seed);
    shadow(g, o);
    box(g, o.x - o.w / 2, o.y - o.h, o.w, o.h, ['#b08a5a', '#9a7648', '#c09a68', '#8a6a44', '#a8845c', '#96754e'][o.c % 6]);
    line(g, o.x - o.w / 2, o.y - o.h, o.x + o.w / 2, o.y, 'rgba(60,40,20,0.55)', 0.004);
    line(g, o.x + o.w / 2, o.y - o.h, o.x - o.w / 2, o.y, 'rgba(60,40,20,0.55)', 0.004);
    const goods = ['#d94f38', '#e8a33a', '#7ab648', '#e8d44a'];
    for (let i = 0; i < 4; i++) blob(g, o.x - o.w * 0.3 + i * o.w * 0.2, o.y - o.h - 0.004 + (rng() - 0.5) * 0.005, 0.012, 0.012, goods[(o.c + i) % 4], true);
  },
  barrel(g, o, P) {
    shadow(g, o);
    const wood = ['#8a6238', '#7a5630', '#96703e', '#6e4f2c', '#84603a', '#75552f'][o.c % 6];
    g.beginPath();
    g.moveTo(o.x - o.w * 0.42, o.y - o.h);
    g.quadraticCurveTo(o.x - o.w * 0.58, o.y - o.h / 2, o.x - o.w * 0.42, o.y);
    g.lineTo(o.x + o.w * 0.42, o.y);
    g.quadraticCurveTo(o.x + o.w * 0.58, o.y - o.h / 2, o.x + o.w * 0.42, o.y - o.h);
    g.closePath(); g.fillStyle = wood; g.fill(); g.strokeStyle = INK; g.lineWidth = 0.0035; g.stroke();
    blob(g, o.x, o.y - o.h, o.w * 0.42, 0.010, shade(wood, 1.25), true);
    for (const f of [0.22, 0.55, 0.85]) line(g, o.x - o.w * 0.52, o.y - o.h * f, o.x + o.w * 0.52, o.y - o.h * f, '#3d3d44', 0.006);
    line(g, o.x, o.y - o.h, o.x, o.y, 'rgba(50,32,16,0.4)', 0.003);
  },
  person(g, o, P) {
    const coats = ['#a03a30', '#2e5e7e', '#c98a2d', '#4a6e4a', '#7a4a6e', '#b56a44'];
    const coat = coats[o.c % 6], dir = o.flip ? -1 : 1;
    shadow(g, o);
    patternFill(g, o.x - o.w * 0.42, o.y - o.h * 0.72, o.w * 0.84, o.h * 0.72, coat, o.pattern, shade(coat, 0.7));
    blob(g, o.x, o.y - o.h * 0.84, o.w * 0.30, o.h * 0.13, '#e8b98f', true);
    // hat with a brim that shows the facing
    box(g, o.x - o.w * 0.34, o.y - o.h * 0.965, o.w * 0.68, o.h * 0.07, shade(coat, 0.65));
    box(g, o.x - o.w * 0.34 + dir * o.w * 0.30, o.y - o.h * 0.92, dir * o.w * 0.34, o.h * 0.035, shade(coat, 0.65));
    blob(g, o.x + dir * o.w * 0.30, o.y - o.h * 0.82, 0.006, 0.006, '#2b2018');
    // scarf + satchel on the facing side
    box(g, o.x - o.w * 0.30, o.y - o.h * 0.76, o.w * 0.6, o.h * 0.07, P.district.accent);
    box(g, o.x + dir * o.w * 0.34 - 0.014, o.y - o.h * 0.46, 0.028, 0.034, '#7a5a36');
    line(g, o.x - o.w * 0.18, o.y, o.x - o.w * 0.18, o.y - o.h * 0.1, '#3a3230', 0.009);
    line(g, o.x + o.w * 0.18, o.y, o.x + o.w * 0.18, o.y - o.h * 0.1, '#3a3230', 0.009);
  },
  plant(g, o, P) {
    const rng = mulberry32(o.seed);
    shadow(g, o);
    poly(g, [[o.x - o.w * 0.34, o.y - o.h * 0.34], [o.x + o.w * 0.34, o.y - o.h * 0.34], [o.x + o.w * 0.26, o.y], [o.x - o.w * 0.26, o.y]],
      ['#b5523c', '#3f7d74', '#c98a2d', '#7a4a6e', '#4a6e8a', '#a06a3a'][o.c % 6]);
    box(g, o.x - o.w * 0.38, o.y - o.h * 0.42, o.w * 0.76, o.h * 0.10, shade('#b5523c', 0.85));
    for (let i = 0; i < 9; i++) {
      const a = -Math.PI / 2 + (i - 4) * 0.34, len = o.h * (0.45 + rng() * 0.25);
      const tx = o.x + Math.cos(a) * len * 0.8, ty = o.y - o.h * 0.4 + Math.sin(a) * len;
      g.beginPath(); g.moveTo(o.x, o.y - o.h * 0.4);
      g.quadraticCurveTo(o.x + Math.cos(a) * len * 0.4, o.y - o.h * 0.4 + Math.sin(a) * len * 0.7, tx, ty);
      g.strokeStyle = shade('#4a7a44', 0.8 + rng() * 0.5); g.lineWidth = 0.007; g.lineCap = 'round'; g.stroke();
      if (i % 3 === 0) blob(g, tx, ty, 0.009, 0.009, ['#e86a8a', '#e8a33a', '#c94f70'][o.c % 3]);
    }
  },
  cart(g, o, P) {
    const dir = o.flip ? -1 : 1, rng = mulberry32(o.seed);
    shadow(g, o);
    box(g, o.x - o.w / 2, o.y - o.h * 0.78, o.w, o.h * 0.42, ['#8a6238', '#2e6e7e', '#a03a30', '#6e7a4a', '#7a4a6e', '#b56a44'][o.c % 6]);
    for (let i = 0; i < 6; i++) blob(g, o.x - o.w * 0.38 + i * o.w * 0.155, o.y - o.h * 0.82 + (rng() - 0.5) * 0.006, 0.014, 0.014, ['#e8a33a', '#d94f38', '#7ab648'][(o.c + i) % 3], true);
    for (const s of [-0.32, 0.32]) {
      blob(g, o.x + o.w * s, o.y - o.h * 0.20, o.h * 0.20, o.h * 0.20, '#5d4630', true);
      blob(g, o.x + o.w * s, o.y - o.h * 0.20, o.h * 0.07, o.h * 0.07, '#c9a86a');
      for (let k = 0; k < 4; k++) { const a = k * Math.PI / 4; line(g, o.x + o.w * s - Math.cos(a) * o.h * 0.18, o.y - o.h * 0.2 - Math.sin(a) * o.h * 0.18, o.x + o.w * s + Math.cos(a) * o.h * 0.18, o.y - o.h * 0.2 + Math.sin(a) * o.h * 0.18, '#8a6a4a', 0.003); }
    }
    line(g, o.x + dir * o.w / 2, o.y - o.h * 0.62, o.x + dir * o.w * 0.78, o.y - o.h * 0.30, '#5d4630', 0.007);
  },
  bench(g, o, P) {
    shadow(g, o);
    const wood = ['#7a5a36', '#5e7a5a', '#8a4a3a', '#4a6e7e', '#96703e', '#6e5540'][o.c % 6];
    for (let i = 0; i < 3; i++) box(g, o.x - o.w / 2, o.y - o.h * (0.95 - i * 0.22), o.w, o.h * 0.15, wood);
    box(g, o.x - o.w / 2, o.y - o.h * 0.38, o.w, o.h * 0.14, shade(wood, 1.1));
    for (const s of [-0.42, 0.42]) box(g, o.x + o.w * s - 0.008, o.y - o.h * 0.38, 0.016, o.h * 0.38, '#33404e');
    blob(g, o.x + o.w * 0.22, o.y - o.h * 0.47, 0.020, 0.013, '#3d3d44'); // harbour cat, asleep
    poly(g, [[o.x + o.w * 0.22 - 0.014, o.y - o.h * 0.55], [o.x + o.w * 0.22 - 0.008, o.y - o.h * 0.66], [o.x + o.w * 0.22, o.y - o.h * 0.55]], '#3d3d44');
  },
  bird(g, o, P) {
    const dir = o.flip ? -1 : 1;
    const body = ['#e8e4da', '#c9d4dc', '#8a9aae', '#e8c87a', '#b56a44', '#5a6a7e'][o.c % 6];
    blob(g, o.x, o.y - o.h * 0.42, o.w * 0.42, o.h * 0.34, body, true);
    blob(g, o.x + dir * o.w * 0.34, o.y - o.h * 0.74, o.w * 0.24, o.h * 0.24, shade(body, 1.05), true);
    poly(g, [[o.x + dir * o.w * 0.52, o.y - o.h * 0.78], [o.x + dir * o.w * 0.78, o.y - o.h * 0.70], [o.x + dir * o.w * 0.52, o.y - o.h * 0.64]], '#e8a33a');
    blob(g, o.x + dir * o.w * 0.38, o.y - o.h * 0.78, 0.0045, 0.0045, '#2b2018');
    poly(g, [[o.x - dir * o.w * 0.36, o.y - o.h * 0.5], [o.x - dir * o.w * 0.72, o.y - o.h * 0.72], [o.x - dir * o.w * 0.62, o.y - o.h * 0.34]], shade(body, 0.8));
    g.beginPath(); g.ellipse(o.x - dir * o.w * 0.05, o.y - o.h * 0.46, o.w * 0.26, o.h * 0.18, dir * -0.4, 0, Math.PI * 2);
    g.fillStyle = shade(body, 0.82); g.fill();
    line(g, o.x - 0.006, o.y - o.h * 0.12, o.x - 0.006, o.y, '#c98a2d', 0.0035);
    line(g, o.x + 0.008, o.y - o.h * 0.12, o.x + 0.008, o.y, '#c98a2d', 0.0035);
  },
  rock(g, o, P) {
    shadow(g, o);
    const base = ['#8a8d94', '#7a7d84', '#9a958c', '#6e7278', '#8f8a80', '#7d8288'][o.c % 6];
    poly(g, [[o.x - o.w / 2, o.y], [o.x - o.w * 0.34, o.y - o.h * 0.8], [o.x - o.w * 0.05, o.y - o.h], [o.x + o.w * 0.3, o.y - o.h * 0.72], [o.x + o.w / 2, o.y]], base);
    poly(g, [[o.x - o.w * 0.05, o.y - o.h], [o.x + o.w * 0.3, o.y - o.h * 0.72], [o.x + o.w * 0.1, o.y]], shade(base, 0.78));
    poly(g, [[o.x - o.w * 0.34, o.y - o.h * 0.8], [o.x - o.w * 0.05, o.y - o.h], [o.x - o.w * 0.12, o.y]], shade(base, 1.12));
    blob(g, o.x - o.w * 0.2, o.y - o.h * 0.88, 0.014, 0.006, 'rgba(240,244,248,0.8)');
  },
  fence(g, o, P) {
    const wood = ['#8a6a4a', '#6e7a5a', '#9a7a52', '#7a5a3e', '#5e6e7e', '#84684a'][o.c % 6];
    for (let i = 0; i < 6; i++) {
      const px = o.x - o.w / 2 + i * o.w / 5;
      poly(g, [[px - 0.009, o.y], [px - 0.009, o.y - o.h * 0.88], [px, o.y - o.h], [px + 0.009, o.y - o.h * 0.88], [px + 0.009, o.y]], wood);
    }
    box(g, o.x - o.w / 2 - 0.01, o.y - o.h * 0.72, o.w + 0.02, o.h * 0.14, shade(wood, 0.88));
    box(g, o.x - o.w / 2 - 0.01, o.y - o.h * 0.34, o.w + 0.02, o.h * 0.14, shade(wood, 0.88));
  },
  flag(g, o, P) {
    const dir = o.flip ? -1 : 1;
    const cols = [P.district.accent, '#3f7d74', '#c98a2d', '#a04a5e', '#4a6e8a', '#7ab648'];
    if (o.band === 0) { // kite in the sky
      const wave = Math.sin(P.t * 2 + o.seed % 5) * 0.008;
      poly(g, [[o.x, o.y - o.h], [o.x + dir * o.w * 0.5, o.y - o.h * 0.55 + wave], [o.x, o.y - o.h * 0.1], [o.x - dir * o.w * 0.5, o.y - o.h * 0.55 + wave]], cols[o.c % 6]);
      line(g, o.x, o.y - o.h, o.x, o.y - o.h * 0.1, 'rgba(246,236,216,0.8)', 0.003);
      g.beginPath(); g.moveTo(o.x, o.y - o.h * 0.1);
      g.quadraticCurveTo(o.x + dir * 0.03, o.y + 0.03, o.x - dir * 0.01, o.y + 0.07);
      g.strokeStyle = INK; g.lineWidth = 0.0025; g.stroke();
      for (let i = 0; i < 3; i++) blob(g, o.x + dir * (0.02 - i * 0.012), o.y + 0.015 + i * 0.02, 0.007, 0.007, cols[(o.c + i + 1) % 6]);
      return;
    }
    shadow(g, o);
    line(g, o.x, o.y, o.x, o.y - o.h, '#5d4630', 0.006);
    blob(g, o.x, o.y - o.h - 0.006, 0.007, 0.007, '#e8c87a', true);
    const fw = o.w * 1.5, fh = o.h * 0.30, fy = o.y - o.h + 0.012;
    g.save();
    g.beginPath();
    g.moveTo(o.x, fy);
    g.quadraticCurveTo(o.x + dir * fw * 0.5, fy + Math.sin(P.t * 3 + o.seed % 4) * 0.008, o.x + dir * fw, fy + fh * 0.28);
    g.quadraticCurveTo(o.x + dir * fw * 0.5, fy + fh * 0.8, o.x, fy + fh);
    g.closePath(); g.clip();
    g.fillStyle = cols[o.c % 6]; g.fillRect(Math.min(o.x, o.x + dir * fw), fy - 0.01, fw, fh + 0.02);
    g.fillStyle = '#f6ecd8';
    if (o.pattern === 1) for (let i = 0; i < 3; i++) g.fillRect(o.x + dir * fw * (0.12 + i * 0.3), fy - 0.01, dir * fw * 0.14, fh + 0.02);
    else if (o.pattern === 2) blob(g, o.x + dir * fw * 0.42, fy + fh * 0.48, 0.016, 0.016, '#f6ecd8');
    else if (o.pattern === 3) g.fillRect(o.x, fy + fh * 0.42, dir * fw, fh * 0.2);
    g.restore();
  },

  // ---- landmarks ----
  lighthouse(g, o, P) {
    shadow(g, o);
    const x = o.x, top = o.y - o.h;
    for (let i = 0; i < 5; i++) {
      const y1 = o.y - o.h * 0.86 * i / 5, y2 = o.y - o.h * 0.86 * (i + 1) / 5;
      const w1 = o.w * (0.5 - i * 0.045), w2 = o.w * (0.5 - (i + 1) * 0.045);
      poly(g, [[x - w1, y1], [x + w1, y1], [x + w2, y2], [x - w2, y2]], i % 2 ? '#f2ead8' : '#c0392b');
    }
    box(g, x - o.w * 0.34, top + o.h * 0.10, o.w * 0.68, o.h * 0.045, '#33404e');
    const ly = top + o.h * 0.055;
    glow(g, x, ly, 0.16, P.phase.lamp);
    box(g, x - o.w * 0.22, top + o.h * 0.015, o.w * 0.44, o.h * 0.085, P.phase.lamp > 0.15 ? '#ffe2a0' : '#cfe0e8');
    poly(g, [[x - o.w * 0.3, top + o.h * 0.015], [x, top - o.h * 0.05], [x + o.w * 0.3, top + o.h * 0.015]], '#33404e');
    if (P.phase.lamp > 0.4) { // rotating beam at night
      const a = Math.sin(P.t * 0.5) * 0.5;
      g.save(); g.translate(x, ly); g.rotate(a);
      const gr = g.createLinearGradient(0, 0, 0.55, 0);
      gr.addColorStop(0, `rgba(255,226,160,${0.35 * P.phase.lamp})`); gr.addColorStop(1, 'rgba(255,226,160,0)');
      g.fillStyle = gr;
      g.beginPath(); g.moveTo(0, 0); g.lineTo(0.55, -0.07); g.lineTo(0.55, 0.07); g.closePath(); g.fill();
      g.restore();
    }
    box(g, x - 0.018, o.y - 0.07, 0.036, 0.07, '#33404e');
    for (let i = 0; i < 3; i++) box(g, x - 0.011, o.y - o.h * (0.30 + i * 0.2), 0.022, 0.034, P.phase.lamp > 0.3 ? '#ffd98a' : '#54626e');
  },
  dome(g, o, P) {
    shadow(g, o);
    const x = o.x - o.w / 2, wallTop = o.y - o.h * 0.52;
    box(g, x, wallTop, o.w, o.h * 0.52, '#d8dce8');
    for (let i = 0; i < 5; i++) {
      const wx = x + o.w * (0.10 + i * 0.20);
      box(g, wx - 0.016, wallTop + o.h * 0.14, 0.032, o.h * 0.24, P.phase.lamp > 0.25 ? '#ffd98a' : '#7d8aa8');
      g.beginPath(); g.arc(wx, wallTop + o.h * 0.14, 0.016, Math.PI, 0); g.fillStyle = P.phase.lamp > 0.25 ? '#ffd98a' : '#7d8aa8'; g.fill();
    }
    box(g, o.x - 0.028, o.y - o.h * 0.30, 0.056, o.h * 0.30, '#46506e');
    signBoard(g, o.x, wallTop + 0.028, o.w * 0.5, 'OBSERVATORY', '#46506e');
    g.beginPath(); g.arc(o.x, wallTop, o.w * 0.34, Math.PI, 0); g.closePath();
    g.fillStyle = '#5a6a8a'; g.fill(); g.strokeStyle = INK; g.lineWidth = 0.0035; g.stroke();
    g.strokeStyle = 'rgba(230,238,250,0.5)'; g.lineWidth = 0.0025;
    for (let i = -2; i <= 2; i++) { g.beginPath(); g.arc(o.x, wallTop, o.w * 0.34 * Math.abs(Math.cos(i * 0.42)), Math.PI, 0); g.stroke(); }
    // telescope slit + brass tube
    poly(g, [[o.x + o.w * 0.10, wallTop - o.h * 0.40], [o.x + o.w * 0.20, wallTop - o.h * 0.40], [o.x + o.w * 0.16, wallTop]], '#2e3850');
    line(g, o.x + o.w * 0.14, wallTop - o.h * 0.30, o.x + o.w * 0.34, wallTop - o.h * 0.52, '#b8862d', 0.016);
    blob(g, o.x + o.w * 0.34, wallTop - o.h * 0.52, 0.013, 0.013, '#e8c87a', true);
  },
  clocktower(g, o, P) {
    shadow(g, o);
    const x = o.x - o.w / 2, top = o.y - o.h;
    box(g, x, top + o.h * 0.22, o.w, o.h * 0.78, '#e4d8c0');
    g.strokeStyle = 'rgba(110,90,60,0.25)'; g.lineWidth = 0.002;
    for (let i = 1; i < 8; i++) { g.beginPath(); g.moveTo(x, top + o.h * (0.22 + i * 0.095)); g.lineTo(x + o.w, top + o.h * (0.22 + i * 0.095)); g.stroke(); }
    poly(g, [[x - o.w * 0.1, top + o.h * 0.24], [o.x, top], [x + o.w * 1.1, top + o.h * 0.24]], '#46525e');
    blob(g, o.x, top - 0.008, 0.009, 0.009, '#e8c87a', true);
    // bell arch
    box(g, o.x - o.w * 0.26, top + o.h * 0.26, o.w * 0.52, o.h * 0.16, '#3a4250');
    poly(g, [[o.x - 0.02, top + o.h * 0.40], [o.x - 0.012, top + o.h * 0.30], [o.x + 0.012, top + o.h * 0.30], [o.x + 0.02, top + o.h * 0.40]], '#c9a227');
    // the clock face tells the harbour hour
    const cy = top + o.h * 0.56, cr = o.w * 0.40;
    blob(g, o.x, cy, cr, cr, '#f6ecd8', true);
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; line(g, o.x + Math.sin(a) * cr * 0.82, cy - Math.cos(a) * cr * 0.82, o.x + Math.sin(a) * cr * 0.95, cy - Math.cos(a) * cr * 0.95, '#3a3230', 0.003); }
    const ha = (P.phase.hour % 12) / 12 * Math.PI * 2, ma = (P.phase.hour % 1) * Math.PI * 2;
    line(g, o.x, cy, o.x + Math.sin(ha) * cr * 0.55, cy - Math.cos(ha) * cr * 0.55, '#2b2018', 0.007);
    line(g, o.x, cy, o.x + Math.sin(ma) * cr * 0.82, cy - Math.cos(ma) * cr * 0.82, '#2b2018', 0.0045);
    blob(g, o.x, cy, 0.007, 0.007, '#b8862d');
    box(g, o.x - 0.024, o.y - o.h * 0.20, 0.048, o.h * 0.20, '#5e4a3a');
    signBoard(g, o.x, o.y - o.h * 0.27, o.w * 0.9, 'CHIME', '#5e4a3a');
  },
  greenhouse(g, o, P) {
    shadow(g, o);
    const x = o.x - o.w / 2, top = o.y - o.h;
    box(g, x, o.y - o.h * 0.16, o.w, o.h * 0.16, '#c9b896');
    g.beginPath();
    g.moveTo(x, o.y - o.h * 0.16);
    g.quadraticCurveTo(x, top, o.x, top);
    g.quadraticCurveTo(x + o.w, top, x + o.w, o.y - o.h * 0.16);
    g.closePath();
    g.fillStyle = o.pattern % 2 ? 'rgba(160,215,195,0.55)' : 'rgba(190,228,215,0.55)'; g.fill();
    g.strokeStyle = '#4a6e5e'; g.lineWidth = 0.004; g.stroke();
    // plants inside, seen through glass
    const rng = mulberry32(o.seed);
    for (let i = 0; i < 16; i++) {
      const px = x + o.w * (0.06 + i * 0.058), ph = o.h * (0.30 + rng() * 0.38);
      line(g, px, o.y - o.h * 0.16, px + (rng() - 0.5) * 0.02, o.y - o.h * 0.16 - ph, shade('#4a7a44', 0.8 + rng() * 0.5), 0.006);
      blob(g, px, o.y - o.h * 0.16 - ph, 0.020, 0.026, shade('#5d9a52', 0.85 + rng() * 0.4));
      if (i % 3 === 0) blob(g, px + 0.012, o.y - o.h * 0.16 - ph - 0.014, 0.008, 0.008, ['#e86a8a', '#e8a33a', '#c94f70'][i % 3]);
    }
    g.strokeStyle = 'rgba(74,110,94,0.75)'; g.lineWidth = 0.003;
    for (let i = 1; i < 6; i++) { const px = x + o.w * i / 6; g.beginPath(); g.moveTo(px, o.y - o.h * 0.16); g.quadraticCurveTo(px, top + o.h * 0.06, o.x, top); g.stroke(); }
    for (const f of [0.38, 0.62, 0.84]) { g.beginPath(); g.moveTo(x + o.w * (0.5 - f / 2), o.y - o.h * f); g.lineTo(x + o.w * (0.5 + f / 2), o.y - o.h * f); g.stroke(); }
    box(g, o.x - 0.026, o.y - o.h * 0.44, 0.052, o.h * 0.44, 'rgba(120,180,160,0.8)');
    signBoard(g, o.x, top - 0.016, o.w * 0.42, 'GLASSHOUSE', '#4a6e5e');
    if (P.phase.lamp > 0.1) glow(g, o.x, o.y - o.h * 0.45, o.w * 0.55, P.phase.lamp * 0.8);
  },
  columns(g, o, P) {
    shadow(g, o);
    const x = o.x - o.w / 2, top = o.y - o.h;
    box(g, x, o.y - o.h * 0.10, o.w, o.h * 0.10, '#cfc4a8');
    box(g, x + o.w * 0.04, o.y - o.h * 0.17, o.w * 0.92, o.h * 0.07, '#ddd2b8');
    box(g, x + o.w * 0.07, top + o.h * 0.30, o.w * 0.86, o.h * 0.53, P.phase.lamp > 0.25 ? '#8a7a5e' : '#a89a7e');
    // book spines glowing inside
    const rng = mulberry32(o.seed);
    const spine = ['#a03a30', '#2e5e7e', '#c98a2d', '#4a6e4a', '#7a4a6e', '#b56a44'];
    for (let r = 0; r < 3; r++) for (let i = 0; i < 18; i++) {
      box(g, x + o.w * (0.10 + i * 0.045), top + o.h * (0.36 + r * 0.16), o.w * 0.032, o.h * 0.13, spine[Math.floor(rng() * 6)], false);
    }
    for (let i = 0; i < 6; i++) {
      const cx = x + o.w * (0.08 + i * 0.168);
      box(g, cx - 0.013, top + o.h * 0.26, 0.026, o.h * 0.57, '#efe6d0');
      box(g, cx - 0.018, top + o.h * 0.26, 0.036, 0.014, '#ddd2b8');
      box(g, cx - 0.018, o.y - o.h * 0.20, 0.036, 0.014, '#ddd2b8');
    }
    box(g, x - o.w * 0.02, top + o.h * 0.18, o.w * 1.04, o.h * 0.09, '#e8dfc8');
    poly(g, [[x - o.w * 0.04, top + o.h * 0.18], [o.x, top], [x + o.w * 1.04, top + o.h * 0.18]], '#5a5e6e');
    blob(g, o.x, top + o.h * 0.115, 0.020, 0.020, '#e8c87a', true);
    signBoard(g, o.x, top + o.h * 0.225, o.w * 0.44, 'TIDE LIBRARY', '#5a5e6e');
  },
  tank(g, o, P) {
    shadow(g, o);
    const x = o.x - o.w / 2, top = o.y - o.h;
    box(g, x, o.y - o.h * 0.12, o.w, o.h * 0.12, '#4a6e7d');
    const gr = g.createLinearGradient(0, top, 0, o.y);
    gr.addColorStop(0, o.pattern % 2 ? '#7fc4d4' : '#5ea8c4');
    gr.addColorStop(1, '#2e6e8e');
    box(g, x, top, o.w, o.h * 0.88, null);
    g.fillStyle = gr; g.fillRect(x, top, o.w, o.h * 0.88);
    const rng = mulberry32(o.seed);
    // kelp
    for (let i = 0; i < 8; i++) {
      const kx = x + o.w * (0.06 + i * 0.125), sway = Math.sin(P.t * 1.2 + i) * 0.008;
      g.beginPath(); g.moveTo(kx, o.y - o.h * 0.12);
      g.quadraticCurveTo(kx + sway + 0.02, o.y - o.h * 0.5, kx + sway, o.y - o.h * (0.55 + rng() * 0.3));
      g.strokeStyle = 'rgba(60,140,90,0.85)'; g.lineWidth = 0.009; g.lineCap = 'round'; g.stroke();
    }
    // fish
    const fishC = ['#e8a33a', '#e86a5e', '#e8d44a', '#c94f70', '#7ab6d9'];
    for (let i = 0; i < 12; i++) {
      const fx = x + o.w * (0.08 + rng() * 0.84) + Math.sin(P.t * 0.7 + i * 2.1) * 0.012;
      const fy = top + o.h * (0.14 + rng() * 0.55), dir = i % 2 ? 1 : -1, s = 0.016 + rng() * 0.014;
      blob(g, fx, fy, s, s * 0.55, fishC[i % 5]);
      poly(g, [[fx - dir * s, fy], [fx - dir * s * 1.7, fy - s * 0.6], [fx - dir * s * 1.7, fy + s * 0.6]], shade(fishC[i % 5], 0.85), false);
      blob(g, fx + dir * s * 0.55, fy - s * 0.12, 0.0035, 0.0035, '#20303a');
    }
    for (let i = 0; i < 20; i++) blob(g, x + rng() * o.w, top + rng() * o.h * 0.8, 0.004, 0.004, 'rgba(240,250,255,0.65)');
    // coral floor
    for (let i = 0; i < 7; i++) blob(g, x + o.w * (0.08 + i * 0.14), o.y - o.h * 0.13, 0.022, 0.016, ['#e86a8a', '#e88a5e', '#c94f70'][i % 3]);
    g.strokeStyle = '#33525e'; g.lineWidth = 0.007; g.strokeRect(x, top, o.w, o.h * 0.88);
    line(g, x + o.w * 0.12, top + o.h * 0.06, x + o.w * 0.3, top + o.h * 0.4, 'rgba(255,255,255,0.35)', 0.014);
    signBoard(g, o.x, top - 0.018, o.w * 0.46, 'AQUARIUM', '#33525e');
  },
  ferris(g, o, P) {
    shadow(g, o);
    const cy = o.y - o.h * 0.58, r = o.h * 0.40;
    line(g, o.x - o.w * 0.34, o.y, o.x, cy, '#5a4a5e', 0.010);
    line(g, o.x + o.w * 0.34, o.y, o.x, cy, '#5a4a5e', 0.010);
    const rot = P.t * 0.12;
    g.beginPath(); g.arc(o.x, cy, r, 0, Math.PI * 2);
    g.strokeStyle = '#7a5a6e'; g.lineWidth = 0.007; g.stroke();
    g.beginPath(); g.arc(o.x, cy, r * 0.72, 0, Math.PI * 2); g.lineWidth = 0.004; g.stroke();
    const cabinC = ['#d94f70', '#e8a33a', '#3f9db5', '#7ab648', '#8a5aa8', '#e86a5e'];
    for (let i = 0; i < 8; i++) {
      const a = rot + i * Math.PI / 4;
      const px = o.x + Math.cos(a) * r, py = cy + Math.sin(a) * r;
      line(g, o.x, cy, px, py, 'rgba(122,90,110,0.8)', 0.0035);
      glow(g, px, py + 0.02, 0.045, P.phase.lamp * 0.8);
      box(g, px - 0.021, py + 0.004, 0.042, 0.038, cabinC[i % 6]);
      poly(g, [[px - 0.026, py + 0.004], [px, py - 0.018], [px + 0.026, py + 0.004]], shade(cabinC[i % 6], 0.75));
    }
    blob(g, o.x, cy, 0.020, 0.020, '#e8c87a', true);
    box(g, o.x - 0.05, o.y - 0.045, 0.10, 0.045, '#7a4a5e');
    signBoard(g, o.x, o.y - 0.068, 0.13, 'FAIR', '#7a4a5e');
  },
  train(g, o, P) {
    shadow(g, o);
    const dir = o.flip ? -1 : 1, x = o.x - o.w / 2, base = o.y - o.h * 0.16;
    // track
    line(g, x - 0.04, o.y - 0.008, x + o.w + 0.04, o.y - 0.008, '#4a4238', 0.006);
    for (let i = 0; i < 14; i++) box(g, x - 0.03 + i * (o.w + 0.06) / 13, o.y - 0.016, 0.014, 0.014, '#6e5a44', false);
    const bodyC = ['#a03a30', '#2e6e5e', '#2e5e7e', '#7a4a6e', '#b56a44', '#4a6e4a'][o.c % 6];
    // two carriages then the engine at the facing end
    for (let car = 0; car < 2; car++) {
      const cx = dir > 0 ? x + car * o.w * 0.30 : x + o.w - (car + 1) * o.w * 0.30;
      box(g, cx, base - o.h * 0.52, o.w * 0.28, o.h * 0.52, shade(bodyC, 1.12));
      box(g, cx - 0.006, base - o.h * 0.60, o.w * 0.28 + 0.012, o.h * 0.09, '#3d3d44');
      for (let wnd = 0; wnd < 3; wnd++) box(g, cx + o.w * (0.035 + wnd * 0.085), base - o.h * 0.44, o.w * 0.06, o.h * 0.24, P.phase.lamp > 0.25 ? '#ffd98a' : '#cfe0e8');
      for (const s of [0.06, 0.22]) blob(g, cx + o.w * s, base + o.h * 0.02, o.h * 0.09, o.h * 0.09, '#2e2e34', true);
    }
    const ex = dir > 0 ? x + o.w * 0.62 : x;
    box(g, ex, base - o.h * 0.46, o.w * 0.38, o.h * 0.46, bodyC);
    box(g, ex + (dir > 0 ? 0 : o.w * 0.24), base - o.h * 0.78, o.w * 0.14, o.h * 0.36, shade(bodyC, 0.85));
    box(g, ex + (dir > 0 ? o.w * 0.015 : o.w * 0.265), base - o.h * 0.70, o.w * 0.09, o.h * 0.18, P.phase.lamp > 0.25 ? '#ffd98a' : '#cfe0e8');
    const stackX = ex + (dir > 0 ? o.w * 0.31 : o.w * 0.07);
    poly(g, [[stackX - 0.014, base - o.h * 0.46], [stackX - 0.010, base - o.h * 0.72], [stackX + 0.010, base - o.h * 0.72], [stackX + 0.014, base - o.h * 0.46]], '#2e2e34');
    for (let i = 0; i < 4; i++) {
      const puff = (P.t * 0.35 + i * 0.25) % 1;
      blob(g, stackX - dir * puff * 0.07, base - o.h * 0.78 - puff * 0.09, 0.014 + puff * 0.026, 0.012 + puff * 0.02, `rgba(240,240,244,${0.75 - puff * 0.55})`);
    }
    blob(g, ex + (dir > 0 ? o.w * 0.38 : 0), base - o.h * 0.30, 0.013, 0.013, P.phase.lamp > 0.2 ? '#ffe2a0' : '#e8e0c8', true);
    if (P.phase.lamp > 0.2) glow(g, ex + (dir > 0 ? o.w * 0.40 : -0.02), base - o.h * 0.30, 0.09, P.phase.lamp);
    for (const s of [0.08, 0.20, 0.32]) blob(g, ex + o.w * s, base + o.h * 0.02, o.h * (s === 0.2 ? 0.13 : 0.09), o.h * (s === 0.2 ? 0.13 : 0.09), '#2e2e34', true);
  },
  windmill(g, o, P) {
    shadow(g, o);
    const top = o.y - o.h * 0.72;
    poly(g, [[o.x - o.w * 0.42, o.y], [o.x - o.w * 0.24, top], [o.x + o.w * 0.24, top], [o.x + o.w * 0.42, o.y]], '#efe4c8');
    poly(g, [[o.x - o.w * 0.30, top], [o.x, top - o.h * 0.16], [o.x + o.w * 0.30, top]], '#8a5a3a');
    box(g, o.x - 0.024, o.y - o.h * 0.24, 0.048, o.h * 0.24, '#6e4f33');
    box(g, o.x - 0.014, o.y - o.h * 0.48, 0.028, 0.04, P.phase.lamp > 0.25 ? '#ffd98a' : '#7d8aa8');
    const hubY = top - o.h * 0.04, rot = P.t * 0.45 + (o.seed % 10);
    for (let i = 0; i < 4; i++) {
      const a = rot + i * Math.PI / 2;
      const tx = o.x + Math.cos(a) * o.h * 0.30, ty = hubY + Math.sin(a) * o.h * 0.30;
      line(g, o.x, hubY, tx, ty, '#6e4f33', 0.008);
      const px = Math.cos(a + Math.PI / 2) * 0.028, py = Math.sin(a + Math.PI / 2) * 0.028;
      poly(g, [[o.x + Math.cos(a) * o.h * 0.10, hubY + Math.sin(a) * o.h * 0.10],
               [tx + px, ty + py], [tx, ty]], 'rgba(246,236,216,0.92)');
    }
    blob(g, o.x, hubY, 0.014, 0.014, '#8a5a3a', true);
  },
  crane(g, o, P) {
    shadow(g, o);
    const top = o.y - o.h, dir = o.flip ? -1 : 1;
    line(g, o.x - 0.03, o.y, o.x - 0.012, top, '#7a4a30', 0.011);
    line(g, o.x + 0.03, o.y, o.x + 0.012, top, '#7a4a30', 0.011);
    for (let i = 1; i < 5; i++) {
      const yy = o.y - o.h * i / 5, spread = 0.03 - i * 0.0036;
      line(g, o.x - spread, yy, o.x + spread, yy - o.h / 5, 'rgba(122,74,48,0.7)', 0.004);
      line(g, o.x + spread, yy, o.x - spread, yy - o.h / 5, 'rgba(122,74,48,0.7)', 0.004);
    }
    line(g, o.x, top, o.x + dir * o.w * 0.62, top - o.h * 0.10, '#7a4a30', 0.010);
    line(g, o.x, top, o.x - dir * o.w * 0.30, top + o.h * 0.06, '#7a4a30', 0.008);
    line(g, o.x - dir * o.w * 0.30, top + o.h * 0.06, o.x + dir * o.w * 0.62, top - o.h * 0.10, 'rgba(60,45,35,0.6)', 0.003);
    const hookX = o.x + dir * o.w * 0.52, hookY = top + o.h * (0.30 + Math.sin(P.t * 0.8) * 0.012);
    line(g, hookX, top - o.h * 0.085, hookX, hookY, '#3d3d44', 0.0035);
    box(g, hookX - 0.034, hookY, 0.068, 0.058, '#b08a5a');
    line(g, hookX - 0.034, hookY, hookX + 0.034, hookY + 0.058, 'rgba(60,40,20,0.55)', 0.004);
    line(g, hookX + 0.034, hookY, hookX - 0.034, hookY + 0.058, 'rgba(60,40,20,0.55)', 0.004);
    box(g, o.x - 0.045, o.y - 0.05, 0.09, 0.05, '#8a6238');
    blob(g, o.x, top - 0.01, 0.011, 0.011, P.phase.lamp > 0.2 ? '#ffd98a' : '#c94f38', true);
    if (P.phase.lamp > 0.2) glow(g, o.x, top - 0.01, 0.06, P.phase.lamp);
  },
  ovenhouse(g, o, P) {
    shadow(g, o);
    const x = o.x - o.w / 2, top = o.y - o.h;
    box(g, x, top + o.h * 0.30, o.w, o.h * 0.70, '#f2e2c4');
    poly(g, [[x - o.w * 0.05, top + o.h * 0.32], [o.x, top + o.h * 0.02], [x + o.w * 1.05, top + o.h * 0.32]], '#b56a44');
    box(g, x + o.w * 0.72, top - o.h * 0.06, 0.035, o.h * 0.30, '#9a6a52');
    for (let i = 0; i < 3; i++) {
      const puff = (P.t * 0.3 + i * 0.33) % 1;
      blob(g, x + o.w * 0.72 + 0.018 + puff * 0.03, top - o.h * 0.10 - puff * 0.08, 0.013 + puff * 0.02, 0.011 + puff * 0.016, `rgba(245,240,235,${0.7 - puff * 0.5})`);
    }
    // glowing oven arch
    g.beginPath(); g.arc(o.x - o.w * 0.18, o.y - o.h * 0.34, o.w * 0.17, Math.PI, 0);
    g.lineTo(o.x - o.w * 0.01, o.y); g.lineTo(o.x - o.w * 0.35, o.y); g.closePath();
    g.fillStyle = '#4a2e1e'; g.fill(); g.strokeStyle = INK; g.lineWidth = 0.0035; g.stroke();
    glow(g, o.x - o.w * 0.18, o.y - o.h * 0.22, o.w * 0.30, 0.55 + P.phase.lamp * 0.45);
    for (let i = 0; i < 4; i++) blob(g, o.x - o.w * (0.30 - i * 0.08), o.y - o.h * 0.10, 0.020, 0.013, '#e8a85e', true);
    // striped awning + window of loaves
    patternFill(g, x + o.w * 0.42, top + o.h * 0.38, o.w * 0.54, o.h * 0.14, '#b5523c', 1, '#f6ecd8');
    box(g, x + o.w * 0.46, top + o.h * 0.54, o.w * 0.46, o.h * 0.34, P.phase.lamp > 0.2 ? '#ffd98a' : '#e8dcc0');
    for (let r = 0; r < 2; r++) for (let i = 0; i < 3; i++)
      blob(g, x + o.w * (0.55 + i * 0.15), top + o.h * (0.66 + r * 0.15), 0.026, 0.016, '#d99a4e', true);
    signBoard(g, o.x, top + o.h * 0.20, o.w * 0.56, 'OVEN & CRUMB', '#8a4a2d');
  },
};

// ---- background layers ----
function paintSky(g, P, seedBase) {
  const { phase } = P;
  const gr = g.createLinearGradient(0, 0, 0, P.horizon);
  gr.addColorStop(0, phase.skyTop); gr.addColorStop(1, phase.skyBot);
  g.fillStyle = gr; g.fillRect(0, 0, 1, P.horizon + 0.02);
  const rng = mulberry32(seedBase);
  if (phase.stars > 0.02) {
    for (let i = 0; i < 90; i++) {
      const sx = rng(), sy = rng() * 0.5, tw = 0.5 + 0.5 * Math.sin(P.t * 2 + i * 1.7);
      blob(g, sx, sy, 0.0022, 0.0022, `rgba(255,250,230,${phase.stars * tw * 0.9})`);
    }
  }
  // sun by day, moon by night
  glow(g, phase.sunX, phase.sunY, 0.20, phase.night ? 0.35 : 0.8);
  blob(g, phase.sunX, phase.sunY, phase.night ? 0.032 : 0.042, phase.night ? 0.032 : 0.042, phase.sun);
  if (phase.night) blob(g, phase.sunX + 0.016, phase.sunY - 0.010, 0.027, 0.027, phase.skyTop);
  // clouds drifting
  for (let i = 0; i < 6; i++) {
    const cx = ((rng() + P.t * 0.004 * (1 + i * 0.2)) % 1.25) - 0.12;
    const cy = 0.05 + rng() * 0.24, s = 0.05 + rng() * 0.06;
    const cc = phase.night ? 'rgba(70,82,115,0.85)' : 'rgba(255,252,246,0.92)';
    blob(g, cx, cy, s, s * 0.36, cc);
    blob(g, cx - s * 0.55, cy + s * 0.10, s * 0.62, s * 0.28, cc);
    blob(g, cx + s * 0.55, cy + s * 0.08, s * 0.66, s * 0.30, cc);
  }
  // distant hills + far skyline silhouette
  g.beginPath(); g.moveTo(0, P.horizon);
  for (let i = 0; i <= 8; i++) g.lineTo(i / 8, P.horizon - 0.05 - Math.abs(Math.sin(i * 2.3 + seedBase % 9)) * 0.09);
  g.lineTo(1, P.horizon); g.closePath();
  g.fillStyle = phase.hill; g.globalAlpha = 0.55; g.fill(); g.globalAlpha = 1;
  const rng2 = mulberry32(seedBase + 7);
  g.fillStyle = phase.hill; g.globalAlpha = 0.75;
  let fx = 0;
  while (fx < 1) { const w = 0.03 + rng2() * 0.05, h = 0.05 + rng2() * 0.11; g.fillRect(fx, P.horizon - h, w, h); fx += w + 0.006; }
  g.globalAlpha = 1;
  // flying birds
  g.strokeStyle = phase.night ? 'rgba(200,210,235,0.6)' : 'rgba(50,60,80,0.75)';
  g.lineWidth = 0.003; g.lineCap = 'round';
  for (let i = 0; i < 5; i++) {
    const bx = ((rng2() + P.t * 0.012 * (1 + i * 0.15)) % 1.2) - 0.1;
    const by = 0.10 + rng2() * 0.22 + Math.sin(P.t * 2 + i * 2) * 0.006;
    const flap = Math.sin(P.t * 7 + i * 1.9) * 0.010;
    g.beginPath();
    g.moveTo(bx - 0.018, by + flap); g.quadraticCurveTo(bx - 0.006, by - 0.008, bx, by);
    g.quadraticCurveTo(bx + 0.006, by - 0.008, bx + 0.018, by + flap);
    g.stroke();
  }
  if (P.district.id === 'festival') { // bunting strings
    const cols = ['#d94f70', '#e8a33a', '#3f9db5', '#7ab648', '#8a5aa8'];
    for (const [y0, sag] of [[0.20, 0.07], [0.30, 0.09]]) {
      g.beginPath(); g.moveTo(-0.02, y0);
      g.quadraticCurveTo(0.5, y0 + sag * 2, 1.02, y0 - 0.03);
      g.strokeStyle = 'rgba(60,45,35,0.7)'; g.lineWidth = 0.0025; g.stroke();
      for (let i = 0; i < 16; i++) {
        const t = (i + 0.5) / 16;
        const px = -0.02 + t * 1.04;
        const py = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (y0 + sag * 2) + t * t * (y0 - 0.03);
        poly(g, [[px - 0.014, py], [px + 0.014, py], [px, py + 0.034]], cols[i % 5], false);
      }
    }
  }
}

function paintGround(g, P, seedBase) {
  const d = P.district, rng = mulberry32(seedBase + 13);
  const top = P.horizon;
  if (d.ground === 'water') {
    const gr = g.createLinearGradient(0, top, 0, 1);
    gr.addColorStop(0, P.phase.water); gr.addColorStop(1, shade('#2c4a5e', P.phase.night ? 0.7 : 1));
    g.fillStyle = gr; g.fillRect(0, top, 1, 1 - top);
    // sun glitter path + wave strokes
    for (let i = 0; i < 70; i++) {
      const wy = top + 0.02 + rng() * (0.96 - top);
      const spread = 0.05 + (wy - top) * 0.35;
      const wx = P.phase.sunX + (rng() - 0.5) * 2 * spread;
      const len = 0.012 + rng() * 0.035;
      line(g, wx - len / 2, wy, wx + len / 2, wy, `rgba(255,230,180,${0.16 + rng() * 0.3})`, 0.0032);
    }
    for (let i = 0; i < 60; i++) {
      const wx = rng(), wy = top + 0.015 + rng() * (0.97 - top);
      const len = 0.015 + rng() * 0.04, ph = Math.sin(P.t * 1.6 + i * 2.4) * 0.004;
      line(g, wx, wy + ph, wx + len, wy + ph, `rgba(235,248,255,${0.10 + rng() * 0.22})`, 0.0028);
    }
    // wooden dock across the foreground
    box(g, 0, 0.905, 1, 0.095, '#7a5c40', false);
    for (let i = 0; i < 12; i++) line(g, i / 12, 0.905, i / 12 - 0.01, 1, 'rgba(50,35,20,0.45)', 0.003);
    line(g, 0, 0.905, 1, 0.905, INK, 0.004);
    for (let i = 0; i < 5; i++) box(g, 0.06 + i * 0.22, 0.875, 0.022, 0.05, '#5d4630');
  } else {
    const base = d.groundC;
    const gr = g.createLinearGradient(0, top, 0, 1);
    gr.addColorStop(0, shade(base, 1.12)); gr.addColorStop(1, shade(base, 0.78));
    g.fillStyle = gr; g.fillRect(0, top, 1, 1 - top);
    if (d.ground === 'grass') {
      for (let i = 0; i < 240; i++) {
        const gx = rng(), gy = top + 0.02 + Math.pow(rng(), 0.7) * (0.98 - top);
        line(g, gx, gy, gx + (rng() - 0.5) * 0.008, gy - 0.010 - rng() * 0.012, shade('#4a7a44', 0.75 + rng() * 0.6), 0.0026);
        if (i % 17 === 0) blob(g, gx, gy - 0.014, 0.0045, 0.0045, ['#e86a8a', '#e8d44a', '#f2f0e4'][i % 3]);
      }
      // winding path
      g.beginPath(); g.moveTo(0.42, top + 0.01);
      g.quadraticCurveTo(0.55, 0.80, 0.38, 1);
      g.lineTo(0.62, 1); g.quadraticCurveTo(0.68, 0.80, 0.56, top + 0.01); g.closePath();
      g.fillStyle = 'rgba(216,196,158,0.85)'; g.fill();
    } else { // stone plaza
      g.strokeStyle = 'rgba(70,58,44,0.35)'; g.lineWidth = 0.0025;
      for (let r = 0; r < 6; r++) {
        const yy = top + 0.03 + Math.pow(r / 5, 1.5) * (0.97 - top);
        g.beginPath(); g.moveTo(0, yy); g.lineTo(1, yy); g.stroke();
        for (let c = 0; c < 9; c++) {
          const xx = (c + (r % 2) * 0.5) / 9;
          g.beginPath(); g.moveTo(xx, yy); g.lineTo(xx + (xx - 0.5) * 0.06, yy + 0.05); g.stroke();
        }
      }
      for (let i = 0; i < 90; i++) blob(g, rng(), top + rng() * (1 - top), 0.0035, 0.0022, `rgba(255,250,238,${0.08 + rng() * 0.14})`);
    }
  }
}
