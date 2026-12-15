// VERITY HARBOUR — frame, HUD, markers, atlas map and opaque modal cards.
// Logical stage 1280x800: slim HUD on top, two big pictures, controls below.
import { CASES_48, DISTRICTS_12, MODES_4 } from './data.js';
import { clockLabel, phaseName, rankFor, remainCount, starsFor } from './engine.js';

export const STAGE_W = 1280;
export const STAGE_H = 800;
export const PANEL_Y = 104;
export const PANEL_H = 600; // leaves a clean gap for the status line below
export const PANEL_W = 604;
export const PANEL_LEFT_X = 24;
export const PANEL_RIGHT_X = 652;

const PAPER = '#f3e9d2';
const INK_DARK = '#1d2436';
const GOLD = '#d9a441';
const RED = '#c94f38';

export const BUTTONS = [
  { id: 'blink', label: 'HOLD TO BLINK', key: 'SPACE', x: 24, y: 734, w: 238, h: 50 },
  { id: 'hint', label: 'HINT COMPASS', key: 'H', x: 276, y: 734, w: 196, h: 50 },
  { id: 'lens', label: 'MAGNIFIER', key: 'M', x: 486, y: 734, w: 176, h: 50 },
  { id: 'atlas', label: 'ATLAS · 48 CASES', key: 'A', x: 676, y: 734, w: 216, h: 50 },
  { id: 'sound', label: 'SOUND', key: 'S', x: 906, y: 734, w: 130, h: 50 },
  { id: 'pause', label: 'PAUSE', key: 'ESC', x: 1050, y: 734, w: 206, h: 50 },
];

function roundRect(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}
function text(g, str, x, y, font, color, align = 'left') {
  g.font = font; g.fillStyle = color; g.textAlign = align; g.textBaseline = 'middle';
  g.fillText(str, x, y);
}

export function drawBackdrop(g) {
  const gr = g.createLinearGradient(0, 0, 0, STAGE_H);
  gr.addColorStop(0, '#232c44'); gr.addColorStop(0.55, '#1d2436'); gr.addColorStop(1, '#141a29');
  g.fillStyle = gr; g.fillRect(0, 0, STAGE_W, STAGE_H);
  g.strokeStyle = 'rgba(217,164,65,0.25)'; g.lineWidth = 1;
  g.strokeRect(10.5, 10.5, STAGE_W - 21, STAGE_H - 21);
}

export function drawHud(g, game, ui) {
  // left: title + case + score (stacked, clear of the centre counter)
  text(g, 'VERITY HARBOUR', 28, 26, '700 25px Georgia, serif', PAPER);
  text(g, `${game.district.name} — ${game.caseDef.title}`, 28, 54, '600 16px Georgia, serif', GOLD);
  // scale signal, readable at thumbnail size: 48 cases, 12 districts, 8 kinds
  text(g, `Case ${game.caseIndex + 1}/48 · 12 Districts · 8 Diff Kinds · ${game.score} pts${game.streak > 1 ? ` · streak ×${1 + Math.min(4, game.streak - 1) * 0.5}` : ''}`, 28, 80, '600 13.5px Georgia, serif', '#b9c2d8');
  void ui;
  // centre: the remain counter, big enough to read at thumbnail size
  const remain = remainCount(game);
  roundRect(g, 512, 14, 256, 76, 12);
  g.fillStyle = '#f3e9d2'; g.fill();
  g.strokeStyle = GOLD; g.lineWidth = 2.5; g.stroke();
  text(g, `${remain}`, 596, 50, '800 52px Georgia, serif', INK_DARK, 'center');
  text(g, remain === 1 ? 'REMAINS' : 'REMAIN', 660, 38, '800 21px Georgia, serif', RED, 'left');
  text(g, `found ${game.found} / ${game.differences.length}`, 660, 64, '600 15px Georgia, serif', '#5a4a36', 'left');
  // right: clock, ink, score
  text(g, `⚓ ${clockLabel(game.clockHour)} · ${phaseName(game.clockHour)}`, 1252, 28, '700 21px Georgia, serif', PAPER, 'right');
  if (game.mode.timed) {
    const urgent = game.timeLeft < 60;
    text(g, `🔔 bell in ${Math.floor(game.timeLeft / 60)}:${String(Math.floor(game.timeLeft % 60)).padStart(2, '0')}`, 1252, 55,
      urgent ? '800 20px Georgia, serif' : '700 17px Georgia, serif', urgent ? '#ff9a5e' : '#ffd98a', 'right');
  } else {
    text(g, `${game.mode.name} mode`, 1252, 54, '600 15px Georgia, serif', '#b9c2d8', 'right');
  }
  // the gap between counter and ink meter carries the day itself: a mini
  // clock-phase bar (07:00 dawn -> 20:30 night), or the bell countdown bar
  // in timed mode, so time pressure is visible in every frame
  const barX = 782, barW = 148, barY = 74; // ends clear of the BLINK INK label
  if (game.mode.timed) {
    text(g, 'BELL', barX, 60, '700 11.5px Georgia, serif', '#ff9a5e');
    text(g, `${Math.ceil(game.timeLeft)}s`, barX + barW, 60, '700 11.5px Georgia, serif', '#ff9a5e', 'right');
    roundRect(g, barX, barY, barW, 12, 6);
    g.fillStyle = '#0f1420'; g.fill(); g.strokeStyle = 'rgba(255,154,94,0.65)'; g.lineWidth = 1.2; g.stroke();
    const frac = Math.max(0, game.timeLeft / game.mode.timed);
    if (frac > 0.01) {
      roundRect(g, barX + 2, barY + 2, (barW - 4) * frac, 8, 4);
      g.fillStyle = game.timeLeft < 60 ? '#e83a2a' : '#e8a33a'; g.fill();
    }
  } else {
    text(g, '☀ 07:00', barX, 60, '700 11.5px Georgia, serif', '#8d99b8');
    text(g, '20:30 ☾', barX + barW, 60, '700 11.5px Georgia, serif', '#8d99b8', 'right');
    const grad = g.createLinearGradient(barX, 0, barX + barW, 0);
    grad.addColorStop(0, '#f6ddae'); grad.addColorStop(0.3, '#7fb2d9');
    grad.addColorStop(0.62, '#f4b878'); grad.addColorStop(0.82, '#e88a5e');
    grad.addColorStop(1, '#1d2440');
    roundRect(g, barX, barY, barW, 12, 6);
    g.fillStyle = grad; g.fill();
    g.strokeStyle = 'rgba(243,233,210,0.5)'; g.lineWidth = 1.2; g.stroke();
    const cx = barX + Math.max(0, Math.min(1, (game.clockHour - 7) / 13.5)) * barW;
    g.beginPath(); g.arc(cx, barY + 6, 7, 0, Math.PI * 2);
    g.fillStyle = '#f3e9d2'; g.fill(); g.strokeStyle = INK_DARK; g.lineWidth = 2; g.stroke();
  }
  // blink ink meter
  text(g, 'BLINK INK', 1010, 80, '700 13px Georgia, serif', '#b9c2d8', 'right');
  roundRect(g, 1020, 71, 150, 17, 8);
  g.fillStyle = '#0f1420'; g.fill(); g.strokeStyle = 'rgba(243,233,210,0.5)'; g.lineWidth = 1.2; g.stroke();
  const inkFrac = Math.max(0, game.ink / game.inkMax);
  if (inkFrac > 0.01) {
    roundRect(g, 1022, 73, 146 * inkFrac, 13, 6);
    g.fillStyle = game.blinking ? '#ffd98a' : '#7fc4d4'; g.fill();
  }
}

function drawPanelFrame(g, x, label, sub) {
  roundRect(g, x - 5, PANEL_Y - 5, PANEL_W + 10, PANEL_H + 10, 10);
  g.fillStyle = '#0f1420'; g.fill();
  g.strokeStyle = 'rgba(217,164,65,0.65)'; g.lineWidth = 2; g.stroke();
  roundRect(g, x + 12, PANEL_Y + PANEL_H - 36, 252, 26, 6);
  g.fillStyle = 'rgba(20,26,41,0.88)'; g.fill();
  text(g, label, x + 24, PANEL_Y + PANEL_H - 23, '700 14px Georgia, serif', PAPER);
  text(g, sub, x + 252 - 2, PANEL_Y + PANEL_H - 23, 'italic 12px Georgia, serif', '#b9c2d8', 'right');
}

// Ink ring on both pictures for every difference already rewritten. Rings are
// clipped inside their panel (never spilling over the gilt frame or the
// THE HARBOUR / THE RETELLING plates, which are drawn after the markers), kept
// ~20% tighter than the click radius, and the tick is a small badge on the
// ring's edge so the inked object itself stays clean and visible.
export function drawMarkers(g, game, t) {
  for (const px of [PANEL_LEFT_X, PANEL_RIGHT_X]) {
    g.save();
    g.beginPath(); g.rect(px, PANEL_Y, PANEL_W, PANEL_H); g.clip();
    for (const d of game.differences) {
      if (!d.found) continue;
      const cx = px + d.cx * PANEL_W, cy = PANEL_Y + d.cy * PANEL_H, r = d.r * PANEL_W * 0.80;
      g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2);
      g.strokeStyle = 'rgba(243,233,210,0.92)'; g.lineWidth = 4.5; g.stroke();
      g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2);
      g.strokeStyle = RED; g.lineWidth = 2.6; g.stroke();
      // tick badge on the ring's upper-right edge
      const bx = cx + r * 0.71, by = cy - r * 0.71;
      g.beginPath(); g.arc(bx, by, 9.5, 0, Math.PI * 2);
      g.fillStyle = RED; g.fill();
      g.strokeStyle = 'rgba(243,233,210,0.95)'; g.lineWidth = 1.8; g.stroke();
      text(g, '✓', bx, by + 0.5, '800 12px Georgia, serif', PAPER, 'center');
    }
    g.restore();
  }
  // fresh-find pulse + wrong-click cross (panel-local, drawn on the clicked side)
  if (game.lastWrong && game.elapsed - game.lastWrong.at < 0.9) {
    const { x, y, side } = game.lastWrong;
    const px = side === 'right' ? PANEL_RIGHT_X : PANEL_LEFT_X;
    const cx = px + x * PANEL_W, cy = PANEL_Y + y * PANEL_H, s = 17;
    g.strokeStyle = '#e83a2a'; g.lineWidth = 5; g.lineCap = 'round';
    g.beginPath();
    g.moveTo(cx - s, cy - s); g.lineTo(cx + s, cy + s);
    g.moveTo(cx + s, cy - s); g.lineTo(cx - s, cy + s);
    g.stroke();
  }
  void t;
}

export function drawHintCompass(g, game) {
  if (!game.hintQuadrant || game.elapsed > game.hintUntil) return;
  for (const px of [PANEL_LEFT_X, PANEL_RIGHT_X]) {
    const qx = px + (game.hintQuadrant.cx - 0.25) * PANEL_W;
    const qy = PANEL_Y + (game.hintQuadrant.cy - 0.25) * PANEL_H;
    g.save();
    // soft gold wash inside the quarter so the compass reads at thumbnail size
    g.fillStyle = 'rgba(255,217,138,0.16)';
    g.fillRect(qx + 6, qy + 6, PANEL_W / 2 - 12, PANEL_H / 2 - 12);
    g.strokeStyle = 'rgba(255,217,138,0.98)'; g.lineWidth = 3.5; g.setLineDash([12, 9]);
    g.strokeRect(qx + 6, qy + 6, PANEL_W / 2 - 12, PANEL_H / 2 - 12);
    g.restore();
    roundRect(g, qx + 14, qy + 14, 168, 30, 7);
    g.fillStyle = 'rgba(20,26,41,0.92)'; g.fill();
    text(g, `⌖ ${game.hintQuadrant.ns}-${game.hintQuadrant.ew} quarter`, qx + 26, qy + 30, '700 15px Georgia, serif', '#ffd98a');
  }
}

// Blink comparator: the right picture ghosted over the left while ink lasts.
export function drawBlinkGhost(g, rightCanvas, game) {
  if (!game.blinking) return;
  g.save();
  g.globalAlpha = 0.66;
  g.drawImage(rightCanvas, PANEL_LEFT_X, PANEL_Y, PANEL_W, PANEL_H);
  g.restore();
  // gilt frame + banner sized to survive thumbnail scaling: the blink twist
  // must be legible in a 254px-wide contact-sheet cell, not just full size
  g.strokeStyle = '#ffd98a'; g.lineWidth = 4.5;
  g.strokeRect(PANEL_LEFT_X + 3, PANEL_Y + 3, PANEL_W - 6, PANEL_H - 6);
  roundRect(g, PANEL_LEFT_X + PANEL_W / 2 - 160, PANEL_Y + 14, 320, 42, 9);
  g.fillStyle = 'rgba(20,26,41,0.95)'; g.fill();
  g.strokeStyle = '#ffd98a'; g.lineWidth = 2; g.stroke();
  text(g, '◉ BLINK — retelling overlaid', PANEL_LEFT_X + PANEL_W / 2, PANEL_Y + 36, '800 18px Georgia, serif', '#ffd98a', 'center');
}

// Magnifier lens: a 2.1x circular zoom of whichever picture the mouse is over.
export function drawMagnifier(g, leftCanvas, rightCanvas, mouse) {
  if (!mouse || !mouse.lens) return;
  const onRight = mouse.x >= PANEL_RIGHT_X && mouse.x <= PANEL_RIGHT_X + PANEL_W;
  const onLeft = mouse.x >= PANEL_LEFT_X && mouse.x <= PANEL_LEFT_X + PANEL_W;
  if (!onLeft && !onRight) return;
  if (mouse.y < PANEL_Y || mouse.y > PANEL_Y + PANEL_H) return;
  const src = onRight ? rightCanvas : leftCanvas;
  const px = onRight ? PANEL_RIGHT_X : PANEL_LEFT_X;
  const R = 96, zoom = 2.1;
  const sx = (mouse.x - px) - R / zoom, sy = (mouse.y - PANEL_Y) - R / zoom;
  g.save();
  g.beginPath(); g.arc(mouse.x, mouse.y, R, 0, Math.PI * 2); g.clip();
  g.fillStyle = '#0f1420'; g.fillRect(mouse.x - R, mouse.y - R, R * 2, R * 2);
  g.drawImage(src, sx, sy, (R * 2) / zoom, (R * 2) / zoom, mouse.x - R, mouse.y - R, R * 2, R * 2);
  g.restore();
  g.beginPath(); g.arc(mouse.x, mouse.y, R, 0, Math.PI * 2);
  g.strokeStyle = GOLD; g.lineWidth = 5; g.stroke();
  g.beginPath(); g.arc(mouse.x, mouse.y, R - 4, 0, Math.PI * 2);
  g.strokeStyle = 'rgba(20,26,41,0.8)'; g.lineWidth = 2; g.stroke();
  lineHandle(g, mouse.x + R * 0.72, mouse.y + R * 0.72);
}
function lineHandle(g, x, y) {
  g.beginPath(); g.moveTo(x, y); g.lineTo(x + 34, y + 34);
  g.strokeStyle = '#7a5a36'; g.lineWidth = 13; g.lineCap = 'round'; g.stroke();
}

export function drawControls(g, game, ui) {
  for (const b of BUTTONS) {
    const active = (b.id === 'blink' && game.blinking) || (b.id === 'lens' && ui.lens) || (b.id === 'sound' && ui.muted);
    roundRect(g, b.x, b.y, b.w, b.h, 10);
    g.fillStyle = active ? GOLD : '#2a3350'; g.fill();
    g.strokeStyle = 'rgba(243,233,210,0.45)'; g.lineWidth = 1.5; g.stroke();
    const label = b.id === 'sound' ? (ui.muted ? 'SOUND OFF' : 'SOUND ON') : b.id === 'hint' && !game.mode.hints ? 'NO HINTS · EXPERT' : b.label;
    text(g, label, b.x + b.w / 2, b.y + 20, '700 16px Georgia, serif', active ? INK_DARK : PAPER, 'center');
    text(g, b.key, b.x + b.w / 2, b.y + 39, '600 11px Georgia, serif', active ? '#5a4a36' : '#8d99b8', 'center');
  }
  // status line sits in the clean gap between panel frame (ends y=704) and
  // the controls (start y=734): no touching either border
  text(g, ui.message || 'click a difference in either picture · every find inks both pictures into agreement and advances the harbour clock',
    STAGE_W / 2, 720, `italic 600 14.5px Georgia, serif`, ui.message ? '#ffd98a' : '#8d99b8', 'center');
}

// ---- atlas: 12 districts x 4 cases, stars, retellings, modes, rank ----
export function atlasLayout() {
  const cells = [];
  for (let d = 0; d < 12; d++) {
    const col = d % 4, row = Math.floor(d / 4);
    const x = 36 + col * 308, y = 150 + row * 168;
    cells.push({ district: d, x, y, w: 292, h: 154 });
  }
  return cells;
}
export function drawAtlas(g, progress, ui) {
  drawBackdrop(g);
  text(g, 'THE VERITY ATLAS', 40, 48, '700 34px Georgia, serif', PAPER);
  text(g, '48 cases · 12 districts · 8 kinds of difference · finish a district to unlock the next', 40, 82, 'italic 16px Georgia, serif', '#b9c2d8');
  const totalStars = Object.values(progress.stars).reduce((a, b) => a + b, 0);
  text(g, `★ ${totalStars} / 144 · ${rankFor(totalStars)}`, 1240, 48, '700 22px Georgia, serif', GOLD, 'right');
  // mode picker
  MODES_4.forEach((m, i) => {
    const x = 40 + i * 240, y = 100, w = 226, h = 36;
    roundRect(g, x, y, w, h, 9);
    g.fillStyle = ui.mode === m.id ? GOLD : '#2a3350'; g.fill();
    g.strokeStyle = 'rgba(243,233,210,0.45)'; g.lineWidth = 1.5; g.stroke();
    text(g, m.name.toUpperCase(), x + w / 2, y + h / 2 + 1, '700 16px Georgia, serif', ui.mode === m.id ? INK_DARK : PAPER, 'center');
  });
  text(g, MODES_4.find((m) => m.id === ui.mode).blurb, 1240, 118, 'italic 14px Georgia, serif', '#ffd98a', 'right');
  for (const cell of atlasLayout()) {
    const d = DISTRICTS_12[cell.district];
    const unlocked = cell.district <= progress.unlockedDistrict;
    const done = CASES_48.filter((c) => c.district === cell.district && progress.stars[c.id]).length;
    roundRect(g, cell.x, cell.y, cell.w, cell.h, 12);
    g.fillStyle = unlocked ? '#f3e9d2' : '#39415c'; g.fill();
    g.strokeStyle = done === 4 ? GOLD : 'rgba(20,26,41,0.4)'; g.lineWidth = done === 4 ? 3.5 : 1.5; g.stroke();
    text(g, `${cell.district + 1}. ${d.name}`, cell.x + 16, cell.y + 26, '700 19px Georgia, serif', unlocked ? INK_DARK : '#8d99b8');
    text(g, done === 4 ? '✦ retelling collected' : unlocked ? `${done} / 4 cases closed` : '🔒 finish the district before', cell.x + cell.w - 14, cell.y + 26, '600 12.5px Georgia, serif', done === 4 ? '#a87a1e' : unlocked ? '#7a6a4e' : '#8d99b8', 'right');
    for (let s = 0; s < 4; s++) {
      const c = CASES_48[cell.district * 4 + s];
      const bx = cell.x + 14 + s * 68, by = cell.y + 48, bw = 60, bh = 88;
      const caseUnlocked = unlocked && (s === 0 || progress.stars[CASES_48[cell.district * 4 + s - 1].id] || ui.mode !== 'atlas');
      roundRect(g, bx, by, bw, bh, 9);
      g.fillStyle = caseUnlocked ? (ui.selectedCase === cell.district * 4 + s ? '#ffd98a' : '#fffaf0') : '#4a5470';
      g.fill();
      g.strokeStyle = 'rgba(90,74,54,0.55)'; g.lineWidth = 1.4; g.stroke();
      text(g, `case ${s + 1}`, bx + bw / 2, by + 18, '700 13px Georgia, serif', caseUnlocked ? INK_DARK : '#aab4cc', 'center');
      text(g, `${c.differences} diffs`, bx + bw / 2, by + 38, '600 12px Georgia, serif', caseUnlocked ? '#7a6a4e' : '#aab4cc', 'center');
      const stars = progress.stars[c.id] || 0;
      text(g, caseUnlocked ? '★'.repeat(stars) + '☆'.repeat(3 - stars) : '🔒', bx + bw / 2, by + 62, '16px Georgia, serif', '#d9a441', 'center');
    }
  }
  text(g, 'click a case to play · ← → ↑ ↓ choose · Enter open · Esc back to the pictures', STAGE_W / 2, 682, 'italic 15px Georgia, serif', '#8d99b8', 'center');
  roundRect(g, 490, 706, 300, 56, 12);
  g.fillStyle = GOLD; g.fill();
  text(g, '▶  OPEN SELECTED CASE', STAGE_W / 2, 735, '800 19px Georgia, serif', INK_DARK, 'center');
}

// ---- opaque modal cards (pause / win / lose): solid backdrop, no overlap ----
export function drawModal(g, game, ui) {
  g.fillStyle = 'rgba(10,13,22,0.88)';
  g.fillRect(0, 0, STAGE_W, STAGE_H);
  const w = 620, h = game.won || game.lost ? 430 : 380, x = (STAGE_W - w) / 2, y = (STAGE_H - h) / 2;
  roundRect(g, x, y, w, h, 18);
  g.fillStyle = '#f3e9d2'; g.fill();
  g.strokeStyle = GOLD; g.lineWidth = 3.5; g.stroke();
  if (game.won) {
    text(g, 'CASE CLOSED', STAGE_W / 2, y + 58, '800 40px Georgia, serif', INK_DARK, 'center');
    text(g, `${game.district.name} — ${game.caseDef.title}`, STAGE_W / 2, y + 98, 'italic 18px Georgia, serif', '#7a6a4e', 'center');
    const stars = starsFor(game);
    text(g, '★'.repeat(stars) + '☆'.repeat(3 - stars), STAGE_W / 2, y + 146, '44px Georgia, serif', GOLD, 'center');
    const rows = [
      ['differences inked', `${game.found} / ${game.differences.length}`],
      ['harbour clock', `${clockLabel(game.clockHour)} · ${phaseName(game.clockHour)}`],
      ['best streak', `×${1 + Math.min(4, game.bestStreak - 1) * 0.5} (${game.bestStreak} in a row)`],
      ['wrong clicks / hints', `${game.wrongClicks} / ${game.hintsUsed}`],
      ['score', `${game.score}`],
    ];
    rows.forEach(([k, v], i) => {
      text(g, k, x + 90, y + 196 + i * 34, '600 17px Georgia, serif', '#7a6a4e');
      text(g, v, x + w - 90, y + 196 + i * 34, '700 17px Georgia, serif', INK_DARK, 'right');
    });
    text(g, 'Enter / click — next case · A — atlas', STAGE_W / 2, y + h - 34, 'italic 15px Georgia, serif', '#7a6a4e', 'center');
  } else if (game.lost) {
    text(g, 'THE BELL RINGS', STAGE_W / 2, y + 70, '800 40px Georgia, serif', INK_DARK, 'center');
    text(g, `${remainCount(game)} difference${remainCount(game) === 1 ? '' : 's'} slipped past in ${game.district.name}.`, STAGE_W / 2, y + 122, 'italic 18px Georgia, serif', '#7a6a4e', 'center');
    text(g, `found ${game.found} / ${game.differences.length} · score ${game.score}`, STAGE_W / 2, y + 180, '700 20px Georgia, serif', INK_DARK, 'center');
    text(g, 'Enter / click — try the case again · A — atlas', STAGE_W / 2, y + h - 40, 'italic 15px Georgia, serif', '#7a6a4e', 'center');
  } else {
    text(g, 'PAUSED', STAGE_W / 2, y + 62, '800 40px Georgia, serif', INK_DARK, 'center');
    text(g, 'Every difference you ink rewrites both pictures to agree', STAGE_W / 2, y + 112, 'italic 17px Georgia, serif', '#7a6a4e', 'center');
    text(g, 'and advances the harbour clock — the order you find them', STAGE_W / 2, y + 138, 'italic 17px Georgia, serif', '#7a6a4e', 'center');
    text(g, 'changes the light the rest hide in.', STAGE_W / 2, y + 164, 'italic 17px Georgia, serif', '#7a6a4e', 'center');
    const rows = [
      ['hold SPACE', 'blink: overlay the retelling (drains ink)'],
      ['H', 'hint compass (names a quarter, costs points)'],
      ['M', 'magnifier lens'],
      ['A', 'atlas of 48 cases'],
      ['Esc', 'resume'],
    ];
    rows.forEach(([k, v], i) => {
      text(g, k, x + 90, y + 208 + i * 32, '700 16px Georgia, serif', RED);
      text(g, v, x + 210, y + 208 + i * 32, '600 16px Georgia, serif', INK_DARK);
    });
    void ui;
  }
}
