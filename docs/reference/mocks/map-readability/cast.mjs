// A sketch to count with. It is NOT the game's generator. It takes the boxes that
// layout.mjs packs and "casts" them: gives every box a room kind from a table of
// weights and rules, the way the research note proposes, then prints a census so
// the planner can see whether such rules hold on packed floors and how often a
// floor has to be thrown away. Run: node cast.mjs [seeds]
import { makeVaried, rng } from './layout.mjs';

// One vocabulary of weights for every table.
export const W = { common: 10, uncommon: 4, rare: 1.5, 'very rare': 0.4 };

// Room kinds as data. size: [wMin, wMax, hMin, hMax] in cells (4 steps by half a storey).
// min/max are counts a floor; where: a hard need about the spot; all names are stand-ins.
export const KINDS = {
  'plain room':   { size: [2, 7, 1, 4], weight: 'common' },                       // the fallback: fits anywhere
  'store room':   { size: [2, 3, 1, 2], weight: 'common' },
  'bunk room':    { size: [3, 5, 2, 2], weight: 'common' },
  'workshop':     { size: [3, 4, 2, 2], weight: 'uncommon' },
  'kitchen':      { size: [2, 4, 2, 2], weight: 'uncommon', max: 2 },
  'pantry':       { size: [2, 2, 1, 2], weight: 'uncommon', max: 2 },
  'dining hall':  { size: [4, 6, 2, 3], weight: 'uncommon', max: 1 },
  'great hall':   { size: [4, 6, 3, 4], weight: 'uncommon', max: 1 },
  'crawlspace':   { size: [3, 6, 1, 1], weight: 'common' },
  'cells':        { size: [2, 3, 2, 2], weight: 'uncommon', max: 3 },
  'guard post':   { size: [2, 3, 2, 2], weight: 'uncommon', max: 2 },
  'armoury':      { size: [2, 3, 2, 2], weight: 'rare', max: 1, where: { minHops: 4 } },
  'shrine':       { size: [2, 3, 2, 4], weight: 'rare', max: 1, where: { deadEnd: true } },
  'vault':        { size: [2, 3, 1, 2], weight: 'very rare', min: 0, max: 1, where: { deadEnd: true, minHops: 5 } },
  'cistern':      { size: [3, 4, 3, 4], weight: 'uncommon', max: 1 },
  'camp store':   { size: [2, 4, 2, 2], weight: 'common', min: 1, max: 1, where: { minHops: 3, maxHops: 9 } },
  'shaft':        { size: [1, 1, 4, 99], weight: 'common' },
};
// Rules between two kinds joined by an opening. 'never' is a blacklist; a number
// multiplies the weight (under 1 makes the pairing rare, over 1 makes it liked).
export const PAIRS = [
  ['kitchen', 'dining hall', 6], ['pantry', 'kitchen', 6], ['guard post', 'armoury', 4], ['guard post', 'cells', 3],
  ['bunk room', 'bunk room', 0.3], ['store room', 'store room', 0.3], ['crawlspace', 'crawlspace', 0.2],
  ['cells', 'dining hall', 'never'], ['armoury', 'entrance', 'never'], ['vault', 'entrance', 'never'], ['vault', 'gate hall', 'never'],
  ['great hall', 'dining hall', 'never'], ['shrine', 'kitchen', 'never'], ['kitchen', 'kitchen', 'never'], ['cells', 'shrine', 0.2],
];
const pair = (a, b) => { for (const [x, y, v] of PAIRS) if ((x === a && y === b) || (x === b && y === a)) return v; return 1; };
const fits = (k, q) => { const [w0, w1, h0, h1] = KINDS[k].size; return q.w >= w0 && q.w <= w1 && q.h >= h0 && q.h <= h1; };
const pickW = (r, list) => { const total = list.reduce((a, [, w]) => a + w, 0); let x = r() * total; for (const [v, w] of list) { if ((x -= w) < 0) return v; } return list[list.length - 1][0]; };

export function cast(f, seed, stats) {
  for (let attempt = 0; attempt < 6; attempt++) {
    const r = rng(seed * 15485863 + attempt * 97 + 3);
    const near = new Map(f.rooms.map((q) => [q.id, []]));
    for (const l of f.links) { near.get(l.a).push(l.b); near.get(l.b).push(l.a); }
    const hop = new Map([[f.entrance.id, 0]]); const todo = [f.entrance.id];
    while (todo.length) { const c = todo.shift(); for (const o of near.get(c)) if (!hop.has(o)) { hop.set(o, hop.get(c) + 1); todo.push(o); } }
    const kind = new Map([[f.entrance.id, 'entrance'], [f.gate.id, 'gate hall']]); const count = {};
    const okSpot = (k, q) => { const w = KINDS[k].where || {}; return fits(k, q) && (!w.deadEnd || near.get(q.id).length === 1) && (w.minHops ?? 0) <= hop.get(q.id) && hop.get(q.id) <= (w.maxHops ?? 99); };
    const weight = (k, q) => { let w = W[KINDS[k].weight]; for (const o of near.get(q.id)) { const ok = kind.get(o); if (!ok) continue; const v = pair(k, ok); if (v === 'never') return 0; w *= v; } return w; };
    const put = (k, q) => { kind.set(q.id, k); count[k] = (count[k] || 0) + 1; };
    let fail = null;
    // 1. Kinds a floor must have, placed first on a spot that suits them.
    for (const k of Object.keys(KINDS)) for (let i = count[k] || 0; i < (KINDS[k].min || 0); i++) {
      const spots = f.rooms.filter((q) => !kind.has(q.id) && okSpot(k, q) && weight(k, q) > 0);
      if (!spots.length) { fail = 'no spot for ' + k; break; }
      put(k, pickW(r, spots.map((q) => [q, 1])));
    }
    // 2. Every other box, walking out from the entrance, by weight and rules.
    if (!fail) for (const q of [...f.rooms].sort((a, b) => hop.get(a.id) - hop.get(b.id) || a.id - b.id)) {
      if (kind.has(q.id)) continue;
      const options = Object.keys(KINDS).filter((k) => okSpot(k, q) && (count[k] || 0) < (KINDS[k].max ?? 99)).map((k) => [k, weight(k, q)]).filter(([, w]) => w > 0);
      if (!options.length) { if (fits('plain room', q) && weight('plain room', q) > 0) { put('plain room', q); stats.fallback++; continue; } fail = `nothing fits a ${q.w} by ${q.h} box`; break; }
      put(pickW(r, options), q);
    }
    // 3. The two fixed rooms were cast before their neighbours: check the rules against them too.
    if (!fail) for (const l of f.links) if (pair(kind.get(l.a), kind.get(l.b)) === 'never') { fail = 'blacklist broken'; break; }
    if (fail) { stats.rerolls++; stats.why[fail] = (stats.why[fail] || 0) + 1; continue; }
    return { kind, count, attempt };
  }
  return null; // the boxes themselves cannot take the rules: the caller packs a new floor
}

if (process.argv[1].endsWith('cast.mjs')) {
  const N = +(process.argv[2] || 200); const stats = { rerolls: 0, repacked: 0, fallback: 0, why: {} };
  const per = {}; const pairs = {}; let rooms = 0, links = 0, broken = 0;
  for (let seed = 1; seed <= N; seed++) {
    let f, c; for (let k = 0; !c; k++) { f = makeVaried(seed + 1000 * k); c = cast(f, seed, stats); if (!c) stats.repacked++; }
    rooms += f.rooms.length; links += f.links.length;
    for (const k of [...Object.keys(KINDS), 'entrance', 'gate hall']) (per[k] ||= []).push(c.count[k] || (k === 'entrance' || k === 'gate hall' ? 1 : 0));
    for (const l of f.links) { const a = c.kind.get(l.a), b = c.kind.get(l.b); const key = [a, b].sort().join(' + '); pairs[key] = (pairs[key] || 0) + 1; if (pair(a, b) === 'never') broken++; }
  }
  console.log(`${N} floors, ${(rooms / N).toFixed(1)} rooms and ${(links / N).toFixed(1)} openings a floor`);
  console.log(`cast again: ${stats.rerolls} (${JSON.stringify(stats.why)}); floors packed again because no cast held: ${stats.repacked}; fallback to a plain room: ${stats.fallback}; blacklisted pairs in the result: ${broken}`);
  console.log('kind             on % of floors   a floor (avg, min to max)');
  for (const [k, v] of Object.entries(per)) console.log(k.padEnd(16), String(Math.round(100 * v.filter((n) => n > 0).length / N)).padStart(4) + '%', '          ', (v.reduce((a, n) => a + n, 0) / N).toFixed(2), `${Math.min(...v)} to ${Math.max(...v)}`);
  const show = (a, b) => { const key = [a, b].sort().join(' + '); return `${key}: ${pairs[key] || 0}`; };
  console.log('pairs joined by an opening, over all floors:');
  console.log(' liked:', show('kitchen', 'dining hall'), '|', show('pantry', 'kitchen'), '|', show('guard post', 'armoury'), '|', show('guard post', 'cells'));
  console.log(' made rare:', show('bunk room', 'bunk room'), '|', show('store room', 'store room'), '|', show('crawlspace', 'crawlspace'), '|', show('cells', 'shrine'));
  console.log(' for scale, no rule:', show('bunk room', 'store room'), '|', show('plain room', 'plain room'), '|', show('workshop', 'bunk room'));
}
