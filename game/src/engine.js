// VERITY HARBOUR — game engine: blink ink, the harbour clock, scoring, hints.
// Pure logic, no DOM: the same module the browser plays is the one the tests drive.
import { CASES_48, DISTRICTS_12, MODES_4, buildCase } from './data.js';

export const CLOCK_START_HOUR = 7;      // a case opens at seven in the morning
export const TIMED_START_HOUR = 16.75;  // Timed is the evening bell race: golden hour to dark
export const CLOCK_END_HOUR = 20.5;     // ...and the last find lands after dark
export const BLINK_DRAIN_PER_SECOND = 26;
export const BLINK_REFILL_PER_SECOND = 3.2;
export const BLINK_REFILL_PER_FIND = 14;
export const WRONG_CLICK_PENALTY = 60;
export const HINT_COST = 120;
export const FIND_BASE_POINTS = 200;

export function dailyCaseIndex(date = new Date()) {
  const day = Math.floor(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()) / 86400000);
  return ((day * 2654435761) >>> 0) % CASES_48.length;
}

export function createGame(caseIndex, modeId = 'atlas') {
  const mode = MODES_4.find((m) => m.id === modeId) || MODES_4[0];
  const caseDef = CASES_48[caseIndex];
  const built = buildCase(caseDef);
  return {
    caseIndex, mode, caseDef, district: DISTRICTS_12[caseDef.district], built,
    differences: built.differences,
    found: 0,
    score: 0,
    streak: 0, bestStreak: 0, lastFindAt: -Infinity,
    wrongClicks: 0, hintsUsed: 0,
    ink: mode.ink, inkMax: mode.ink, blinking: false,
    clockStart: mode.timed ? TIMED_START_HOUR : CLOCK_START_HOUR,
    clockHour: mode.timed ? TIMED_START_HOUR : CLOCK_START_HOUR,
    elapsed: 0, timeLeft: mode.timed || 0,
    hintQuadrant: null, hintUntil: 0,
    lastWrong: null, // {x, y, at} for the red cross
    won: false, lost: false, paused: false,
    message: '',
  };
}

export const remainCount = (game) => game.differences.length - game.found;

// Each find inks the right picture back into agreement and advances the clock,
// so the light the remaining differences hide in keeps changing. Night falls
// on the penultimate find: the last difference always hides after dark, under
// lit windows and lamplight, which is where the dusk-clock twist bites.
function advanceClock(game) {
  const total = game.differences.length;
  const frac = Math.min(1, game.found / Math.max(1, total - 1));
  game.clockHour = game.clockStart + (CLOCK_END_HOUR - game.clockStart) * frac;
}

export function clockLabel(hour) {
  const h = Math.floor(hour), m = Math.floor((hour - h) * 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}
export function phaseName(hour) {
  if (hour < 11.5) return 'morning';
  if (hour < 14.5) return 'midday';
  if (hour < 16.8) return 'afternoon';
  if (hour < 18.6) return 'golden hour';
  if (hour < 19.6) return 'dusk';
  return 'night';
}

// Click in panel-normalised coordinates (either picture; they share coordinates).
// Returns 'found' | 'wrong' | 'already' | 'over'.
export function clickAt(game, nx, ny, now = game.elapsed) {
  if (game.won || game.lost || game.paused) return 'over';
  let nearest = null, nearestDist = Infinity;
  for (const d of game.differences) {
    const dist = Math.hypot(d.cx - nx, (d.cy - ny) * 1.0);
    if (dist < nearestDist) { nearestDist = dist; nearest = d; }
  }
  if (nearest && nearestDist <= nearest.r) {
    if (nearest.found) return 'already';
    nearest.found = true;
    game.found += 1;
    const quick = now - game.lastFindAt < 9;
    game.streak = quick ? game.streak + 1 : 1;
    game.bestStreak = Math.max(game.bestStreak, game.streak);
    game.lastFindAt = now;
    const multiplier = 1 + Math.min(4, game.streak - 1) * 0.5;
    const points = Math.round(FIND_BASE_POINTS * multiplier);
    game.score += points;
    game.ink = Math.min(game.inkMax, game.ink + BLINK_REFILL_PER_FIND);
    advanceClock(game);
    game.message = `Inked! +${points}${game.streak > 1 ? ` · streak ×${multiplier}` : ''} · clock ${clockLabel(game.clockHour)}`;
    if (game.found === game.differences.length) {
      game.won = true;
      const timeBonus = game.mode.timed ? Math.round(game.timeLeft) * 2 : Math.max(0, 600 - Math.round(game.elapsed));
      game.score += timeBonus;
      game.message = `Case closed — both pictures agree. Time bonus +${timeBonus}.`;
    }
    return 'found';
  }
  game.wrongClicks += 1;
  game.streak = 0;
  const penalty = game.mode.id === 'expert' ? WRONG_CLICK_PENALTY * 2 : WRONG_CLICK_PENALTY;
  game.score = Math.max(0, game.score - penalty);
  game.lastWrong = { x: nx, y: ny, at: now };
  game.message = `Not a difference. −${penalty} points, streak broken.`;
  return 'wrong';
}

// Hint compass: names the quadrant of one unfound difference, never the spot.
export function useHint(game) {
  if (!game.mode.hints) { game.message = 'Expert cases allow no hints.'; return null; }
  const open = game.differences.filter((d) => !d.found);
  if (!open.length || game.won) return null;
  game.score = Math.max(0, game.score - HINT_COST);
  game.hintsUsed += 1;
  const d = open[game.hintsUsed % open.length];
  const ns = d.cy < 0.5 ? 'north' : 'south';
  const ew = d.cx < 0.5 ? 'west' : 'east';
  game.hintQuadrant = { ns, ew, cx: d.cx < 0.5 ? 0.25 : 0.75, cy: d.cy < 0.5 ? 0.25 : 0.75 };
  game.hintUntil = game.elapsed + 6;
  game.message = `Compass: something differs in the ${ns}-${ew} quarter. −${HINT_COST} points.`;
  return game.hintQuadrant;
}

// One simulation step: blink ink drains while held, refills slowly otherwise;
// the timed bell counts down. Returns events for sound/UI.
export function tick(game, dt) {
  const events = [];
  if (game.paused || game.won || game.lost) return events;
  game.elapsed += dt;
  if (game.blinking) {
    game.ink -= BLINK_DRAIN_PER_SECOND * dt;
    if (game.ink <= 0) { game.ink = 0; game.blinking = false; events.push('ink-empty'); game.message = 'Blink ink dry — find a difference or let it refill.'; }
  } else {
    game.ink = Math.min(game.inkMax, game.ink + BLINK_REFILL_PER_SECOND * dt);
  }
  if (game.mode.timed) {
    game.timeLeft -= dt;
    if (game.timeLeft <= 0) {
      game.timeLeft = 0; game.lost = true;
      game.message = 'The harbour bell rings — the case slips away.';
      events.push('time-up');
    } else if (game.timeLeft < 30.05 && game.timeLeft + dt >= 30.05) events.push('bell-warning');
  }
  return events;
}

export function setBlinking(game, on) {
  if (on && game.ink <= 0) { game.message = 'Blink ink dry — find a difference or let it refill.'; return false; }
  game.blinking = on && !game.won && !game.lost && !game.paused;
  return game.blinking;
}

// Stars: clean, quick, hintless cases earn three.
export function starsFor(game) {
  if (!game.won) return 0;
  let stars = 3;
  if (game.wrongClicks >= 3 || game.hintsUsed >= 2) stars -= 1;
  if (game.wrongClicks >= 7 || game.hintsUsed >= 4 || game.elapsed > 420) stars -= 1;
  return Math.max(1, stars);
}

export const RANKS = ['Ink Runner', 'Quay Watcher', 'Ledger Keeper', 'Harbour Clerk', 'Chief Verifier', 'Master of Verity'];
export function rankFor(totalStars) {
  return RANKS[Math.min(RANKS.length - 1, Math.floor(totalStars / 24))];
}
