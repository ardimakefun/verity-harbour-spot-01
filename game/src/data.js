// VERITY HARBOUR — data: 12 districts, 48 cases, 8 difference kinds, 4 modes.
// Every case scene is generated from a seed: a dense row of named, painted objects
// (houses, boats, stalls, signs, lamps, people...) that the difference engine then
// rewrites on the right-hand picture. No assets, no network: pure data + seeds.

export const DIFFERENCE_KINDS_8 = [
  'missing',    // an object is gone from the right picture
  'recolour',   // an object wears a different colour
  'moved',      // an object shifted sideways
  'resized',    // an object grew or shrank
  'flipped',    // an object faces the other way
  'count',      // one extra copy of an object
  'pattern',    // stripes / dots / checks changed
  'sign-text',  // the words on a sign changed
];

export const MODES_4 = [
  { id: 'atlas',  name: 'Atlas',  blurb: '48 cases in order. Finish a district to unlock the next.', ink: 100, hints: true,  timed: 0 },
  { id: 'timed',  name: 'Timed',  blurb: 'Evening bell race: golden hour to dark in 4 minutes.',    ink: 100, hints: true,  timed: 240 },
  { id: 'expert', name: 'Expert', blurb: 'No hints, a thimble of blink ink, harsher penalties.',    ink: 35,  hints: false, timed: 0 },
  { id: 'daily',  name: 'Daily',  blurb: 'One seeded case a day, same for every harbour keeper.',   ink: 80,  hints: true,  timed: 0 },
];

// wall: building colours, roof: roof colours, accent: trim/props, ground: foreground band
export const DISTRICTS_12 = [
  { id: 'harbour', name: 'Verity Harbour', landmark: 'crane', ground: 'water', roof: 'gable',
    wall: ['#e8dcc4', '#d9a066', '#b7c9c2', '#e3b7a0', '#cdd8e4', '#e6cf9f'], roofC: ['#8c4a3a', '#5d6e7e', '#7a5a44', '#94524a'],
    accent: '#c94f38', groundC: '#7a5c40', signs: ['FISH', 'ROPE', 'SALT', 'TIDE', 'NETS', 'OARS'],
    props: ['crate', 'barrel', 'lamp', 'person', 'sign', 'cart', 'bird', 'plant'],
    cases: ['First Light at the Quay', 'The Gull Ledger', 'Crates of the Morning Ferry', 'Harbourmaster\'s Inspection'] },
  { id: 'market', name: 'Fish Market', landmark: 'stallrow', ground: 'stone', roof: 'awning',
    wall: ['#f0e0c0', '#e0b184', '#c9d6c5', '#e8c4b8', '#d8d2e8'], roofC: ['#b5523c', '#3f7d74', '#c98a2d', '#7a4a6e'],
    accent: '#2e7d74', groundC: '#9a8d7a', signs: ['COD', 'EELS', 'CRAB', 'SOLE', 'BRINE', 'ICE'],
    props: ['stall', 'crate', 'barrel', 'person', 'sign', 'cart', 'lamp', 'bird'],
    cases: ['Opening Bells', 'The Eel Merchant', 'Scales and Silver', 'Last Catch of the Day'] },
  { id: 'observatory', name: 'Observatory Hill', landmark: 'dome', ground: 'grass', roof: 'flat',
    wall: ['#d8dce8', '#c4cadd', '#e4ddcf', '#b9c4d4'], roofC: ['#46506e', '#5a6a8a', '#39435e'],
    accent: '#d9a441', groundC: '#5d7a52', signs: ['STARS', 'ORBIT', 'LENS', 'COMET', 'MOON'],
    props: ['tree', 'lamp', 'sign', 'person', 'bench', 'plant', 'bird', 'fence'],
    cases: ['The Brass Telescope', 'Charts of the Night Ferry', 'A Comet over Verity', 'The Astronomer\'s Tea'] },
  { id: 'greenhouse', name: 'Glasshouse Row', landmark: 'greenhouse', ground: 'grass', roof: 'glass',
    wall: ['#e6ecd8', '#d3e2c2', '#efe6cc', '#cfe0d8'], roofC: ['#7fa88a', '#5d8a72', '#93b89a'],
    accent: '#c96a3a', groundC: '#6d8a58', signs: ['FERNS', 'ROSES', 'HERBS', 'SEEDS', 'VINES'],
    props: ['plant', 'tree', 'sign', 'person', 'bench', 'lamp', 'crate', 'bird'],
    cases: ['Orchids in Duplicate', 'The Watering Round', 'A Fern Out of Place', 'Glasshouse at Dusk'] },
  { id: 'station', name: 'Ferry Station', landmark: 'train', ground: 'stone', roof: 'flat',
    wall: ['#e2d4bc', '#cbb59a', '#d8c8b0', '#b8c0c8'], roofC: ['#6e4a3a', '#4e5a66', '#7d5a44'],
    accent: '#a03a30', groundC: '#8a7f70', signs: ['DEPART', 'TICKETS', 'NORTH', 'PIER 9', 'FERRY'],
    props: ['lamp', 'sign', 'person', 'crate', 'bench', 'cart', 'barrel', 'bird'],
    cases: ['The 07:10 to Elsewhere', 'Lost Luggage', 'Platform of Pigeons', 'The Night Ferry Bell'] },
  { id: 'bakery', name: 'Bakery Row', landmark: 'ovenhouse', ground: 'stone', roof: 'awning',
    wall: ['#f2e2c4', '#eec9a8', '#e8d8e0', '#f0dcb0'], roofC: ['#b56a44', '#96603e', '#c07a4e'],
    accent: '#b5523c', groundC: '#a08a6e', signs: ['BUNS', 'RYE', 'OVEN', 'TARTS', 'LOAF', 'PIE'],
    props: ['stall', 'sign', 'person', 'crate', 'lamp', 'plant', 'cart', 'bird'],
    cases: ['First Loaves', 'The Cinnamon Thief', 'Awnings at Noon', 'The Baker\'s Dozen'] },
  { id: 'library', name: 'Tide Library', landmark: 'columns', ground: 'stone', roof: 'flat',
    wall: ['#e8e0cc', '#dcd2b8', '#cfd4d8', '#e2d8c4'], roofC: ['#5a5e6e', '#6e6252', '#4e5566'],
    accent: '#7a4a6e', groundC: '#94876e', signs: ['MAPS', 'POEMS', 'ATLAS', 'QUIET', 'CHARTS'],
    props: ['tree', 'lamp', 'bench', 'sign', 'person', 'plant', 'fence', 'bird'],
    cases: ['The Returned Atlas', 'Marginalia', 'A Shelf of Tides', 'Reading by Lamplight'] },
  { id: 'lighthouse', name: 'Lighthouse Point', landmark: 'lighthouse', ground: 'water', roof: 'gable',
    wall: ['#e8e2d4', '#d8c8b0', '#c9d4dc', '#e4d4bc'], roofC: ['#8c4a3a', '#54626e', '#7a5a44'],
    accent: '#c0392b', groundC: '#6e6250', signs: ['KEEPER', 'OIL', 'LAMP', 'ROCKS', 'FOG'],
    props: ['rock', 'lamp', 'sign', 'person', 'crate', 'barrel', 'bird', 'plant'],
    cases: ['The Keeper\'s Round', 'Fog over the Point', 'Oil and Wick', 'The Longest Night Watch'] },
  { id: 'festival', name: 'Festival Square', landmark: 'ferris', ground: 'stone', roof: 'gable',
    wall: ['#f0dcc0', '#e8c4d4', '#c8d8e8', '#f2e4b8', '#d8e4c4'], roofC: ['#a04a5e', '#4a6e8a', '#b56a3a', '#5e7a4a'],
    accent: '#d94f70', groundC: '#a08a72', signs: ['FAIR', 'RING', 'CAKES', 'DANCE', 'PRIZES'],
    props: ['stall', 'flag', 'person', 'lamp', 'sign', 'cart', 'plant', 'bird'],
    cases: ['Bunting Day', 'The Ring Toss Ledger', 'Lanterns at Golden Hour', 'The Last Waltz'] },
  { id: 'aquarium', name: 'Aquarium Arcade', landmark: 'tank', ground: 'water', roof: 'glass',
    wall: ['#d4e4e8', '#c2d8e0', '#e0e8dc', '#cddce8'], roofC: ['#3f6e7d', '#54808e', '#35606e'],
    accent: '#e07a3a', groundC: '#5e7a80', signs: ['REEF', 'KELP', 'SEALS', 'TANKS', 'CORAL'],
    props: ['plant', 'lamp', 'sign', 'person', 'bench', 'crate', 'bird', 'barrel'],
    cases: ['The Kelp Forest', 'Seals at Feeding Time', 'A Tank of Lantern Fish', 'Coral in Duplicate'] },
  { id: 'clockwork', name: 'Clock Workshop', landmark: 'clocktower', ground: 'stone', roof: 'gable',
    wall: ['#e4d8c0', '#d4c2a4', '#c8ccd4', '#e0d0b4'], roofC: ['#5e4a3a', '#46525e', '#6e5540'],
    accent: '#b8862d', groundC: '#8f7f66', signs: ['GEARS', 'BELLS', 'SPRING', 'PENDULUM', 'CHIME'],
    props: ['lamp', 'sign', 'person', 'crate', 'cart', 'bench', 'plant', 'bird'],
    cases: ['The Winding Round', 'A Gear Out of True', 'Chimes at Seven', 'The Clockmaker\'s Secret'] },
  { id: 'orchard', name: 'Orchard Steps', landmark: 'windmill', ground: 'grass', roof: 'gable',
    wall: ['#efe4c8', '#e4d4b0', '#d8e0c4', '#f0dcc0'], roofC: ['#8a5a3a', '#6e7a4a', '#9a6a44'],
    accent: '#c94f38', groundC: '#74905a', signs: ['CIDER', 'PEARS', 'HONEY', 'PLUMS', 'JAM'],
    props: ['tree', 'crate', 'sign', 'person', 'barrel', 'plant', 'fence', 'bird'],
    cases: ['Blossom Steps', 'The Cider Press', 'Baskets of Plums', 'Harvest Ledger'] },
];

// 48 cases: 4 per district, 7 / 8 / 9 / 10 differences as the district deepens.
export const CASES_48 = DISTRICTS_12.flatMap((d, di) =>
  d.cases.map((title, ci) => ({
    id: `${d.id}-${ci + 1}`,
    district: di,
    slot: ci,
    title,
    differences: 7 + ci,
    seed: 100003 + di * 7919 + ci * 104729,
  })));

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const FLIPPABLE = new Set(['boat', 'person', 'sign', 'flag', 'cart', 'bird', 'stall', 'tree', 'train']);
const COUNTABLE = new Set(['crate', 'barrel', 'plant', 'bird', 'person', 'lamp', 'rock']);
const PATTERNABLE = new Set(['stall', 'house', 'flag', 'boat', 'person', 'tank', 'greenhouse']);
const SIGNABLE = new Set(['sign', 'stall', 'house']);
const MISSING_OK = new Set(['crate', 'barrel', 'plant', 'bird', 'lamp', 'sign', 'bench', 'rock', 'flag', 'cart', 'person', 'fence', 'tree', 'stall', 'boat']);

// Build one case: the object list both pictures share, plus the chosen differences.
// Coordinates are panel-normalised: x right, y down, y is the object's base line.
export function buildCase(caseDef) {
  const district = DISTRICTS_12[caseDef.district];
  const rng = mulberry32(caseDef.seed);
  const objects = [];
  let uid = 0;
  const recentLabels = [];
  const add = (kind, x, y, w, h, extra = {}) => {
    const c = Math.floor(rng() * 6), c2 = Math.floor(rng() * 4);
    const flip = rng() < 0.5, pattern = Math.floor(rng() * 4);
    // never repeat either of the last two objects' words: neighbouring signs
    // must not spam the same word (SALT SALT FISH FISH) across the skyline
    let label = district.signs[Math.floor(rng() * district.signs.length)];
    while (recentLabels.includes(label)) {
      label = district.signs[(district.signs.indexOf(label) + 1) % district.signs.length];
    }
    recentLabels.push(label);
    if (recentLabels.length > 2) recentLabels.shift();
    const seed = Math.floor(rng() * 1e9);
    const o = {
      id: uid++, kind, x, y, w, h, c, c2, flip, pattern, label, seed,
      // only about one house in three carries a shop sign; the rest are plain
      // painted fronts, so the skyline reads as houses, not a word wall
      hasSign: seed % 3 === 0,
      band: extra.band ?? 1, ...extra,
    };
    objects.push(o);
    return o;
  };

  const water = district.ground === 'water';
  const horizon = water ? 0.60 : 0.64;

  // --- skyline row of houses (band 0) ---
  let hx = 0.008;
  while (hx < 0.97) {
    const w = 0.062 + rng() * 0.052;
    const h = 0.20 + rng() * 0.20;
    add('house', hx + w / 2, horizon + 0.015, w, h, { band: 0 });
    hx += w + 0.003 + rng() * 0.008;
  }

  // --- the district landmark (band 1, large) ---
  const lx = 0.30 + rng() * 0.38;
  const L = district.landmark;
  if (L === 'lighthouse') add('lighthouse', lx, horizon + 0.10, 0.11, 0.56, { band: 1 });
  else if (L === 'dome') add('dome', lx, horizon + 0.05, 0.32, 0.46, { band: 1 });
  else if (L === 'clocktower') add('clocktower', lx, horizon + 0.02, 0.13, 0.52, { band: 1 });
  else if (L === 'greenhouse') add('greenhouse', lx, horizon + 0.03, 0.38, 0.34, { band: 1 });
  else if (L === 'columns') add('columns', lx, horizon + 0.02, 0.36, 0.36, { band: 1 });
  else if (L === 'tank') add('tank', lx, horizon + 0.04, 0.40, 0.36, { band: 1 });
  else if (L === 'ferris') add('ferris', lx, horizon + 0.04, 0.34, 0.52, { band: 1 });
  else if (L === 'train') add('train', lx, horizon + 0.10, 0.46, 0.20, { band: 1 });
  else if (L === 'windmill') add('windmill', lx, horizon + 0.02, 0.16, 0.48, { band: 1 });
  else if (L === 'crane') { add('crane', lx, horizon + 0.06, 0.26, 0.42, { band: 1 }); add('boat', lx + 0.24, horizon + 0.16, 0.20, 0.15, { band: 1 }); }
  else if (L === 'ovenhouse') add('ovenhouse', lx, horizon + 0.02, 0.30, 0.36, { band: 1 });
  else if (L === 'stallrow') { for (let i = 0; i < 3; i++) add('stall', lx - 0.17 + i * 0.17, horizon + 0.10, 0.155, 0.20, { band: 1 }); }

  // --- boats on the water / trees & stalls mid-ground (band 1) ---
  if (water) {
    const boats = 3 + Math.floor(rng() * 2);
    for (let i = 0; i < boats; i++) {
      add('boat', 0.10 + rng() * 0.80, horizon + 0.10 + rng() * 0.16, 0.11 + rng() * 0.09, 0.12 + rng() * 0.07, { band: 1 });
    }
  }
  // houses huddled against the landmark carry no shop sign: the landmark is
  // painted over the skyline, so their boards would read as clipped text
  // (the crane's crate eating TIDE down to TID)
  const landmarkObj = objects.find((o) => o.kind === (L === 'stallrow' ? 'stall' : L));
  if (landmarkObj) {
    const clear = Math.max(0.15, landmarkObj.w / 2);
    // the crane's crate hangs off-centre on its hook, well clear of the mast:
    // houses under the hook lose their sign too, not just mast neighbours
    const hookX = L === 'crane' ? lx + (landmarkObj.flip ? -1 : 1) * landmarkObj.w * 0.52 : null;
    for (const o of objects) {
      if (o.kind !== 'house') continue;
      if (o.x < 0.06 || o.x > 0.94 || Math.abs(o.x - lx) < clear || (hookX !== null && Math.abs(o.x - hookX) < 0.085)) {
        o.hasSign = false; o.noSign = true;
      }
    }
  }

  const midKinds = district.props.filter((k) => ['stall', 'tree', 'lamp', 'sign', 'fence', 'flag'].includes(k));
  let mx = 0.05;
  let midSigns = 0, lastMidSignX = -1;
  let midLamps = 0, lastMidLampX = -1;
  while (mx < 0.92) {
    let kind = midKinds[Math.floor(rng() * midKinds.length)] || 'tree';
    // signposts and lamps are landmarks, not wallpaper: at most two signs and
    // four lamps mid-ground, well spaced. Excess rolls become breathing room
    // (open water / plaza), never a fence of identical lamp-posts.
    if (kind === 'sign' && (midSigns >= 2 || mx - lastMidSignX < 0.30)) kind = null;
    if (kind === 'lamp' && (midLamps >= 4 || mx - lastMidLampX < 0.22)) kind = null;
    if (!kind) {
      mx += water ? 0.14 + rng() * 0.08 : 0.09 + rng() * 0.06;
      continue;
    }
    if (kind === 'sign') { midSigns++; lastMidSignX = mx; }
    if (kind === 'lamp') { midLamps++; lastMidLampX = mx; }
    const sizes = { stall: [0.14, 0.19], tree: [0.11, 0.26], lamp: [0.032, 0.21], sign: [0.09, 0.16], fence: [0.13, 0.09], flag: [0.07, 0.24] };
    const [w, h] = sizes[kind];
    add(kind, mx + w / 2, (water ? 0.912 : 0.815) + rng() * 0.012, w, h * (0.9 + rng() * 0.18), { band: 1 });
    mx += w + (kind === 'lamp' ? 0.12 : 0.03) + rng() * 0.05;
  }
  // a sprinkle of small mid-ground props between the big pieces
  const sprinkle = ['crate', 'barrel', 'plant', 'bird', 'rock', 'bench'];
  for (let i = 0; i < 7; i++) {
    const kind = sprinkle[Math.floor(rng() * sprinkle.length)];
    const sizes = { crate: [0.055, 0.06], barrel: [0.042, 0.07], plant: [0.055, 0.09], bird: [0.042, 0.05], rock: [0.07, 0.055], bench: [0.10, 0.065] };
    const [w, h] = sizes[kind];
    add(kind, 0.05 + rng() * 0.90, (water ? 0.932 : 0.865) + rng() * 0.025, w, h, { band: 1 });
  }

  // --- foreground props (band 2, large and clickable) ---
  const fgSizes = { crate: [0.075, 0.085], barrel: [0.055, 0.09], person: [0.05, 0.16], plant: [0.07, 0.11],
    sign: [0.10, 0.18], cart: [0.13, 0.13], bench: [0.12, 0.08], lamp: [0.04, 0.27], bird: [0.05, 0.06],
    rock: [0.09, 0.07], tree: [0.13, 0.30], stall: [0.16, 0.21], flag: [0.08, 0.27], fence: [0.14, 0.10] };
  let fx = 0.025;
  let fgSigns = 0, lastFgSignX = -1;
  let fgLamps = 0, lastFgLampX = -1;
  while (fx < 0.94) {
    let kind = district.props[Math.floor(rng() * district.props.length)];
    // at most three foreground signposts and two lamps, well spaced: a dock
    // full of OIL / LAMP boards or lamp-posts reads as procedural spam
    if (kind === 'sign' && (fgSigns >= 3 || fx - lastFgSignX < 0.28)) {
      kind = district.props.includes('plant') ? 'plant' : 'crate';
    }
    if (kind === 'lamp' && (fgLamps >= 2 || fx - lastFgLampX < 0.30)) {
      kind = district.props.includes('plant') ? 'plant' : 'crate';
    }
    if (kind === 'sign') { fgSigns++; lastFgSignX = fx; }
    if (kind === 'lamp') { fgLamps++; lastFgLampX = fx; }
    const [w, h] = fgSizes[kind] || [0.08, 0.12];
    const base = kind === 'bird' ? 0.90 + rng() * 0.05 : 0.985;
    add(kind, fx + w / 2, base, w, h * (0.92 + rng() * 0.2), { band: 2 });
    fx += w + 0.006 + rng() * 0.026;
  }
  // perched birds on rooftops and a kite or two in the sky
  for (let i = 0; i < 4; i++) add('bird', 0.08 + rng() * 0.84, horizon - 0.16 - rng() * 0.20, 0.045, 0.055, { band: 0 });
  add('flag', 0.10 + rng() * 0.8, 0.16 + rng() * 0.14, 0.075, 0.10, { band: 0 });

  // --- choose the differences: shuffled kinds, spread-out eligible objects ---
  const kinds = [...DIFFERENCE_KINDS_8];
  for (let i = kinds.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [kinds[i], kinds[j]] = [kinds[j], kinds[i]]; }
  const wanted = kinds.slice(0, caseDef.differences);
  const eligible = (kind, o) => {
    if (kind === 'missing') return MISSING_OK.has(o.kind);
    if (kind === 'flipped') return FLIPPABLE.has(o.kind);
    if (kind === 'count') return COUNTABLE.has(o.kind);
    if (kind === 'pattern') return PATTERNABLE.has(o.kind);
    if (kind === 'sign-text') return SIGNABLE.has(o.kind) && !o.noSign;
    if (kind === 'moved') return o.band > 0 && o.w < 0.2;
    // never resize a house: a swollen house overlapping its neighbours reads
    // as a layout glitch, not a difference. Landmarks are excluded too.
    if (kind === 'resized') return o.w < 0.22 && o.band > 0
      && !['house', 'lighthouse', 'clocktower', 'windmill', 'crane'].includes(o.kind);
    return true; // recolour: anything
  };
  const pool = [...objects].sort(() => rng() - 0.5);
  const differences = [];
  const usedIds = new Set();
  const pickFor = (kind) => {
    let best = null;
    for (const o of pool) {
      if (usedIds.has(o.id) || !eligible(kind, o)) continue;
      const cy0 = o.y - o.h / 2;
      if (o.x < 0.03 || o.x > 0.97 || cy0 < 0.045 || cy0 > 0.96) continue;
      const cx = o.x, cy = o.y - o.h / 2;
      const clear = differences.every((d) => Math.hypot(d.cx - cx, d.cy - cy) > 0.145);
      if (clear) { best = o; break; }
      if (!best) best = o; // remember a fallback, keep looking for a clear one
    }
    if (!best) return false;
    usedIds.add(best.id);
    // a sign-text difference must sit on a house that actually bears a sign
    if (kind === 'sign-text') best.hasSign = true;
    differences.push({
      objectId: best.id, kind,
      cx: best.x, cy: best.y - best.h / 2,
      r: Math.max(0.042, Math.min(0.068, Math.max(best.w, best.h) * 0.55)),
      found: false,
    });
    return true;
  };
  for (const kind of wanted) pickFor(kind);
  // top up with any kind that still has an eligible object, so the promised
  // 7-10 differences always exist (validator fails closed if this ever misses)
  let guard = 0;
  while (differences.length < caseDef.differences && guard++ < 40) {
    const kind = DIFFERENCE_KINDS_8[Math.floor(rng() * 8)];
    if (!pickFor(kind)) {
      if (!DIFFERENCE_KINDS_8.some((k) => pickFor(k))) break;
    }
  }
  return { caseDef, district, objects, differences, horizon };
}

// The right picture's version of an object, given its difference (or null).
// Returns null when the object is missing on the right.
export function rewrittenObject(obj, diff, district) {
  if (!diff) return obj;
  const o = { ...obj };
  switch (diff.kind) {
    case 'missing': return null;
    case 'recolour': o.c = (o.c + 2) % 6; o.c2 = (o.c2 + 1) % 4; o.alt = true; return o;
    case 'moved': o.x += (obj.x < 0.5 ? 1 : -1) * 0.05; return o;
    case 'resized': o.w *= 1.38; o.h *= 1.38; return o;
    case 'flipped': o.flip = !o.flip; return o;
    case 'count': o.extra = true; return o;
    case 'pattern': o.pattern = (o.pattern + 1 + (obj.seed % 2)) % 4; return o;
    case 'sign-text': {
      const i = district.signs.indexOf(o.label);
      o.label = district.signs[(i + 2) % district.signs.length];
      return o;
    }
    default: return o;
  }
}
