// Board 14b: one section of a floor, cut open. Self-contained so it can be rasterised on its own.
const F = "'IBM Plex Sans', system-ui, sans-serif";
const el = (t, a, s = '', inner = '') => `<${t}${a ? ' ' + a : ''}${s ? ` style="${s}"` : ''}>${inner}</${t}>`;
const rect = (x, y, w, h, s, rx = 0) => el('rect', `x="${x}" y="${y}" width="${w}" height="${h}"${rx ? ` rx="${rx}"` : ''}`, s);
const circ = (cx, cy, r, s) => el('circle', `cx="${cx}" cy="${cy}" r="${r}"`, s);
const elli = (cx, cy, rx, ry, s) => el('ellipse', `cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"`, s);
const line = (x1, y1, x2, y2, s) => el('line', `x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"`, s);
const path = (d, s) => el('path', `d="${d}"`, s);
const poly = (pts, s) => el('polygon', `points="${pts}"`, s);
const pline = (pts, s) => el('polyline', `points="${pts}"`, s);
const text = (x, y, t, s = '') => el('text', `x="${x}" y="${y}"`, `font-family: ${F}; font-size: 11px; fill: #a9b2c2; text-anchor: middle; ${s}`, t);
const g = (tr, inner, s = '') => el('g', `transform="${tr}"`, s, inner);
const st = (col, w = 2) => `fill: none; stroke: ${col}; stroke-width: ${w}; stroke-linecap: round; stroke-linejoin: round`;

const W = 100, R = 80, OX = 14, OY = 10, T = 9;
const P = { mass: '#1d2129', block: '#262b35', gold: '#f0b64a', ink: '#0c0e12', wood: '#7a5a34', woodL: '#b08a52', woodD: '#553d22', red: '#ee8573', teal: '#5fd1c5', green: '#74d39a', stone: '#6c7280', stoneL: '#8a92a3' };
// a room's colours by family and by what Mara knows
const FAM = {
  camp: ['#34425c', '#222b3b'], store: ['#4a3f33', '#2a2621'], hall: ['#4b3a3a', '#2b2426'], fire: ['#4d3a30', '#2c2420'],
  living: ['#3b3f58', '#242738'], water: ['#2f4a52', '#1f2e34'], work: ['#44423a', '#282722'], hold: ['#3a3f4a', '#23262d'], well: ['#3a4152', '#232834'],
};
const box = (c, r, w, h) => ({ x: OX + c * W + T, y: OY + r * R + T, w: w * W - 2 * T, h: h * R - 2 * T, fy: OY + (r + h) * R - T, cx: OX + (c + w / 2) * W });
const rim = (b, on) => rect(b.x - 3, b.y - 3, b.w + 6, b.h + 6, `fill: ${on ? '#59657f' : '#333a48'}`, 2);
const lit = (b, fam) => rim(b, true) + rect(b.x, b.y, b.w, b.h, `fill: ${FAM[fam][0]}`);
const shade = (b) => rect(b.x, b.y, b.w, b.h, 'fill: #0d0f14; opacity: .22');
const dim = (b, fam) => rim(b, false) + rect(b.x, b.y, b.w, b.h, `fill: ${FAM[fam][1]}`);
const floorOf = (b, on) => rect(b.x, b.fy - 4, b.w, 4, `fill: ${on ? '#8ea2cf' : '#3c475c'}`);
const courses = (b, gap, col, op = 0.5) => Array.from({ length: Math.floor((b.h - 8) / gap) }, (_, i) => line(b.x, b.y + gap * (i + 1), b.x + b.w, b.y + gap * (i + 1), `stroke: ${col}; stroke-width: 1; opacity: ${op}`)).join('');
const posts = (b, gap, col, op = 0.5) => Array.from({ length: Math.floor((b.w - 10) / gap) }, (_, i) => line(b.x + gap * (i + 1), b.y, b.x + gap * (i + 1), b.fy - 4, `stroke: ${col}; stroke-width: 2; opacity: ${op}`)).join('');
const glow = (cx, cy, r) => [1, 0.66, 0.36].map((k) => circ(cx, cy, r * k, 'fill: #f0b64a; opacity: .07')).join('');
const sconce = (x, y, on = true) => rect(x - 2, y, 4, 10, 'fill: #8a7350') + (on ? glow(x, y - 4, 60) + path(`M ${x} ${y - 12} q 6 7 0 12 q -6 -5 0 -12 z`, `fill: ${P.gold}`) : '');
const hero = (cx, fy) => rect(cx - 8, fy - 14, 16, 14, 'fill: #5b6f96') + rect(cx - 11, fy - 38, 22, 26, 'fill: #c9a26b', 3) + circ(cx, fy - 47, 9, 'fill: #e6b98c') + rect(cx - 9, fy - 57, 18, 6, 'fill: #5a3a22', 2) + line(cx + 13, fy - 44, cx + 13, fy - 8, st('#c9d0dc', 2.5)) + circ(cx + 13, fy - 47, 4, 'fill: #c9d0dc');
const foe = (cx, fy, col = '#7d9a5a') => rect(cx - 13, fy - 30, 26, 30, `fill: ${col}`, 9) + circ(cx - 5, fy - 20, 2.2, `fill: ${P.ink}`) + circ(cx + 5, fy - 20, 2.2, `fill: ${P.ink}`);
const hound = (cx, fy) => rect(cx - 18, fy - 20, 34, 14, 'fill: #9a5a4a', 6) + rect(cx + 10, fy - 28, 14, 12, 'fill: #9a5a4a', 4) + rect(cx - 16, fy - 8, 5, 8, 'fill: #9a5a4a') + rect(cx + 8, fy - 8, 5, 8, 'fill: #9a5a4a') + circ(cx + 19, fy - 23, 1.8, `fill: ${P.ink}`);
const plate = (cx, y, t, col) => { const w = Math.round(t.length * 7.4 + 16); return rect(cx - w / 2, y, w, 18, `fill: ${P.ink}; stroke: ${col}; stroke-width: 1.5`, 4) + text(cx, y + 13, t, `fill: ${col}; font-weight: 600; font-size: 12px`); };
const ladder = (x, y1, y2, col = '#d7a44a') => line(x - 8, y1, x - 8, y2, st(col, 2.5)) + line(x + 8, y1, x + 8, y2, st(col, 2.5)) + Array.from({ length: Math.max(2, Math.floor((y2 - y1) / 11)) }, (_, i) => line(x - 8, y1 + 7 + i * 11, x + 8, y1 + 7 + i * 11, st(col, 2))).join('');
// openings: an arch in a wall at column boundary c, standing on floor fy; a hatch in the slab at row boundary r
const arch = (c, fy, fill, on = false) => { const x = OX + c * W, a = T + 4, col = on ? '#aab8dc' : '#6a7690'; return path(`M ${x - a} ${fy} L ${x - a} ${fy - 44} Q ${x - a} ${fy - 62} ${x} ${fy - 62} Q ${x + a} ${fy - 62} ${x + a} ${fy - 44} L ${x + a} ${fy} Z`, `fill: ${fill}`) + path(`M ${x - a} ${fy} L ${x - a} ${fy - 44} Q ${x - a} ${fy - 62} ${x} ${fy - 62} Q ${x + a} ${fy - 62} ${x + a} ${fy - 44} L ${x + a} ${fy}`, st(col, 2.5)) + rect(x - a, fy - 4, 2 * a, 4, `fill: ${on ? '#8ea2cf' : '#3c475c'}`) + rect(x - 4, fy - 68, 8, 8, `fill: ${col}`, 1); };
const spill = (c, fy, dir) => { const x = OX + c * W + dir * (T + 1); return poly(`${x},${fy - 44} ${x + dir * 58},${fy - 4} ${x},${fy - 4}`, 'fill: #f0b64a; opacity: .13'); };
const hatch = (x, r, fill) => { const y = OY + r * R; return rect(x - 17, y - T - 5, 34, 2 * T + 9, `fill: ${fill}`) + line(x - 17, y - T - 4, x - 17, y + T + 3, st('#aab8dc', 2.5)) + line(x + 17, y - T - 4, x + 17, y + T + 3, st('#aab8dc', 2.5)); };
const lid = (x, r) => { const y = OY + r * R - T; return poly(`${x + 18},${y} ${x + 44},${y - 16} ${x + 46},${y - 12} ${x + 20},${y + 3}`, `fill: ${P.wood}; stroke: ${P.woodL}; stroke-width: 1`); };
const rubble = (cx, fy, k = 1) => g(`translate(${cx} ${fy}) scale(${k})`, poly('-22,0 -15,-17 -5,-12 1,-27 12,-15 22,0', `fill: ${P.stone}`) + poly('-9,0 -2,-11 8,0', `fill: ${P.stoneL}`) + poly('8,0 14,-8 22,0', 'fill: #565c68'));
const boards = (c, fy) => { const x = OX + c * W; return [8, 22, 36].map((d, i) => g(`translate(${x} ${fy - d}) rotate(${i % 2 ? 8 : -7})`, rect(-15, -4, 30, 8, `fill: ${P.wood}; stroke: ${P.woodL}; stroke-width: 1.2`, 1))).join('') + line(x - 12, fy, x - 22, fy - 30, st(P.woodL, 3)); };
const crack = (x, y, k = 1, rot = 0) => g(`translate(${x} ${y}) rotate(${rot}) scale(${k})`, pline('0,-18 3,-9 -2,-3 4,6 -1,16', st('#d5dbe6', 1.8)) + pline('3,-9 10,-12', st('#d5dbe6', 1.4)) + pline('-2,-3 -9,0', st('#d5dbe6', 1.4)) + pline('4,6 9,9', st('#d5dbe6', 1.2)));
// furniture
const crate = (x, fy, s = 22) => rect(x, fy - s, s, s, `fill: #8a6a3c; stroke: ${P.woodL}; stroke-width: 1.5`, 2) + line(x + 3, fy - s + 3, x + s - 3, fy - 3, st(P.woodL, 1.5));
const barrel = (x, fy, k = 1) => g(`translate(${x} ${fy}) scale(${k})`, rect(0, -26, 18, 26, `fill: #7a5230; stroke: ${P.woodL}; stroke-width: 1.5`, 5) + line(0, -18, 18, -18, st('#9fb0c8', 1.5)) + line(0, -8, 18, -8, st('#9fb0c8', 1.5)));
const cask = (cx, fy) => rect(cx - 26, fy - 6, 8, 6, `fill: ${P.woodD}`) + rect(cx + 18, fy - 6, 8, 6, `fill: ${P.woodD}`) + elli(cx, fy - 26, 30, 21, `fill: #6e4a2a; stroke: ${P.woodL}; stroke-width: 1.5`) + elli(cx, fy - 26, 20, 14, st('#8a6a3c', 1.5)) + circ(cx, fy - 14, 3, 'fill: #c9d0dc');
const sack = (cx, fy) => elli(cx, fy - 10, 11, 10, 'fill: #b3a076') + rect(cx - 4, fy - 24, 8, 6, 'fill: #b3a076') + line(cx - 5, fy - 19, cx + 5, fy - 19, st('#6a5a3a', 1.5));
const shelf = (x, fy, w, levels = 3) => rect(x, fy - levels * 30 - 4, 4, levels * 30 + 4, `fill: ${P.woodL}`) + rect(x + w - 4, fy - levels * 30 - 4, 4, levels * 30 + 4, `fill: ${P.woodL}`) + Array.from({ length: levels }, (_, i) => rect(x, fy - 30 * (i + 1), w, 4, `fill: ${P.woodL}`) + Array.from({ length: Math.floor(w / 26) }, (_, j) => (i + j) % 3 ? rect(x + 8 + j * 24, fy - 30 * (i + 1) - 14, 14, 14, 'fill: #8a6a3c', 1) : circ(x + 15 + j * 24, fy - 30 * (i + 1) - 7, 6, 'fill: #9c6b4a')).join('')).join('');
const table = (cx, fy, w) => rect(cx - w / 2, fy - 34, w, 7, `fill: ${P.woodL}`, 2) + [-0.42, 0, 0.42].map((k) => rect(cx + k * w - 4, fy - 27, 8, 23, `fill: ${P.wood}`)).join('') + rect(cx - w / 2 - 6, fy - 18, w + 12, 4, `fill: ${P.woodD}`) + Array.from({ length: Math.floor(w / 46) }, (_, i) => elli(cx - w / 2 + 26 + i * 46, fy - 36, 9, 2.5, 'fill: #d9d3c4') + (i % 2 ? rect(cx - w / 2 + 40 + i * 46, fy - 46, 5, 10, 'fill: #c9d0dc', 1) : path(`M ${cx - w / 2 + 42 + i * 46} ${fy - 36} v -12`, st('#e9ecf2', 2)) + circ(cx - w / 2 + 42 + i * 46, fy - 50, 2.5, `fill: ${P.gold}`))).join('');
const chandelier = (cx, y, drop) => line(cx, y, cx, y + drop, st('#8a7350', 2)) + glow(cx, y + drop + 4, 110) + rect(cx - 34, y + drop, 68, 5, 'fill: #8a7350', 2) + [-28, -10, 10, 28].map((d) => rect(cx + d - 2, y + drop - 9, 4, 9, 'fill: #e9e2cf') + path(`M ${cx + d} ${y + drop - 17} q 4 5 0 8 q -4 -3 0 -8 z`, `fill: ${P.gold}`)).join('');
const banner = (x, y, col) => poly(`${x},${y} ${x + 22},${y} ${x + 22},${y + 46} ${x + 11},${y + 36} ${x},${y + 46}`, `fill: ${col}`) + line(x - 3, y, x + 25, y, st('#8a7350', 2));
const pillar = (x, b) => rect(x - 7, b.y, 14, b.h - 4, 'fill: #5a4a48') + rect(x - 11, b.y, 22, 8, 'fill: #6a5856') + rect(x - 11, b.fy - 12, 22, 8, 'fill: #6a5856');
const hearth = (cx, fy, on = true) => rect(cx - 34, fy - 62, 68, 58, 'fill: #5a4a42', 3) + rect(cx - 12, fy - 96, 24, 36, 'fill: #5a4a42') + path(`M ${cx - 22} ${fy - 4} v -26 q 22 -22 44 0 v 26 z`, `fill: ${P.ink}`) + (on ? glow(cx, fy - 18, 90) + path(`M ${cx - 12} ${fy - 4} q -4 -16 6 -24 q 0 10 8 12 q 8 6 4 12 z`, 'fill: #f08a3a') + path(`M ${cx - 4} ${fy - 4} q -2 -8 4 -12 q 4 6 3 12 z`, `fill: ${P.gold}`) : '') + rect(cx - 16, fy - 40, 32, 3, 'fill: #2a2420') + rect(cx - 6, fy - 37, 12, 9, 'fill: #2a2420', 3);
const bunk = (x, fy) => rect(x, fy - 74, 4, 74, `fill: ${P.woodL}`) + rect(x + 66, fy - 74, 4, 74, `fill: ${P.woodL}`) + [18, 54].map((d) => rect(x, fy - d, 70, 5, `fill: ${P.woodL}`) + rect(x + 4, fy - d - 9, 62, 9, 'fill: #6f7fa6', 3) + rect(x + 6, fy - d - 13, 16, 7, 'fill: #d9d3c4', 3)).join('');
const anvil = (cx, fy) => rect(cx - 12, fy - 14, 24, 14, 'fill: #4a4f5a') + poly(`${cx - 22},${fy - 26} ${cx + 18},${fy - 26} ${cx + 14},${fy - 14} ${cx - 12},${fy - 14}`, 'fill: #7d8596');
const furnace = (cx, fy) => rect(cx - 8, fy - 130, 16, 60, 'fill: #4a3f3a') + rect(cx - 30, fy - 74, 60, 70, 'fill: #5c4a42', 4) + glow(cx, fy - 30, 80) + rect(cx - 16, fy - 46, 32, 30, 'fill: #f08a3a', 4) + rect(cx - 10, fy - 40, 20, 22, `fill: ${P.gold}`, 3);
const bars = (x, b, w) => rect(x, b.y + 20, w, 5, 'fill: #7d8596') + Array.from({ length: Math.floor(w / 12) + 1 }, (_, i) => rect(x + i * 12, b.y + 20, 3, b.h - 24, 'fill: #7d8596')).join('');
const tent = (cx, fy) => poly(`${cx - 28},${fy} ${cx},${fy - 42} ${cx + 28},${fy}`, `fill: ${P.green}`) + poly(`${cx - 7},${fy} ${cx},${fy - 20} ${cx + 7},${fy}`, 'fill: #2f6b4a');
const gate = (cx, fy) => path(`M ${cx - 52} ${fy} v -110 q 52 -50 104 0 v 110 z`, 'fill: #14171d; stroke: #6a7388; stroke-width: 5') + [-36, -18, 0, 18, 36].map((d) => line(cx + d, fy - 4, cx + d, fy - 126 + Math.abs(d) * 0.5, st('#7d8596', 3))).join('') + [30, 70, 104].map((d) => line(cx - 49, fy - d, cx + 49, fy - d, st('#7d8596', 3))).join('') + path(`M ${cx} ${fy - 172} l 10 14 l -10 14 l -10 -14 z`, `fill: ${P.teal}`);
const loot = (cx, fy, col = P.gold) => elli(cx, fy - 1, 10, 3, 'fill: #000; opacity: .45') + rect(cx - 8, fy - 15, 16, 12, `fill: ${col}; stroke: ${P.ink}; stroke-width: 1`, 3) + line(cx - 8, fy - 10, cx + 8, fy - 10, st(P.ink, 1.2));
const note = (n, x, y) => circ(x, y, 11, `fill: ${P.gold}`) + text(x, y + 4, String(n), `fill: ${P.ink}; font-weight: 700; font-size: 12px`);

export function floorScene(opts = {}) {
  const move = opts.mode === 'move', act2 = opts.mode === 'act2', act = opts.mode === 'act' || act2;
  const rooms = {
    barracks: box(0, 0, 4, 2), loft: box(4, 0, 5, 1), entry: box(0, 2, 2, 2), store: box(2, 2, 2, 2), hall: box(4, 1, 5, 3),
    kitchen: box(9, 2, 2, 2), pantry: box(11, 3, 2, 1), well: box(13, 1, 1, 8), cellar: box(0, 4, 4, 2), cistern: box(4, 4, 3, 4),
    forge: box(7, 4, 3, 2), cells: box(10, 4, 3, 2), gatehall: box(7, 6, 6, 3),
  };
  const { barracks, loft, entry, store, hall, kitchen, pantry, well, cellar, cistern, forge, cells, gatehall } = rooms;
  let s = rect(0, 0, 1428, 740, `fill: ${P.mass}`, 6);
  // masonry: staggered blocks
  for (let r = 0; r < 19; r++) { const y = 10 + r * 40; s += line(4, y, 1424, y, `stroke: ${P.block}; stroke-width: 1.5`); for (let c = 0; c < 15; c++) s += line(30 + c * 100 + (r % 2) * 50, y, 30 + c * 100 + (r % 2) * 50, y + 40, `stroke: ${P.block}; stroke-width: 1.5`); }

  // ---- rooms she has cleared: lit ----
  s += lit(entry, 'camp') + courses(entry, 24, '#4a5a7a') + floorOf(entry, true) + sconce(entry.x + 66, entry.y + 44) + tent(entry.cx + 2, entry.fy - 4) + crate(entry.x + 12, entry.fy - 4, 20);
  s += lit(store, 'store') + posts(store, 46, '#5c4e3e') + floorOf(store, true) + sconce(store.cx, store.y + 30) + shelf(store.x + 14, store.fy - 4, 112, 3) + barrel(store.x + 136, store.fy - 4) + barrel(store.x + 158, store.fy - 4) + sack(store.x + 148, store.fy - 30);
  s += lit(hall, 'hall') + courses(hall, 40, '#5e4a4a', 0.4) + rect(hall.x, hall.fy - 60, hall.w, 56, 'fill: #57403a; opacity: .7') + line(hall.x, hall.fy - 60, hall.x + hall.w, hall.fy - 60, st('#7a5a48', 2)) + floorOf(hall, true);
  s += [1.25, 3.75].map((k) => pillar(hall.x + k * W - T, hall)).join('') + chandelier(hall.cx - 120, hall.y, 62) + chandelier(hall.cx + 120, hall.y, 62) + banner(hall.x + 34, hall.y + 34, '#8a3a3a') + banner(hall.x + hall.w - 56, hall.y + 34, '#8a3a3a') + banner(hall.cx - 11, hall.y + 28, '#3a5a8a');
  s += table(hall.cx - 10, hall.fy - 4, 300) + loot(hall.x + 456, hall.fy - 4);
  // ---- rooms she has seen but not cleared: dim ----
  s += dim(barracks, 'living') + posts(barracks, 96, '#33374d') + floorOf(barracks, false) + bunk(barracks.x + 20, barracks.fy - 4) + bunk(barracks.x + 110, barracks.fy - 4) + bunk(barracks.x + 290, barracks.fy - 4);
  s += dim(loft, 'store') + floorOf(loft, false) + crate(loft.x + 40, loft.fy - 4, 18) + crate(loft.x + 62, loft.fy - 4, 22) + sack(loft.x + 300, loft.fy - 4) + sack(loft.x + 326, loft.fy - 4) + barrel(loft.x + 420, loft.fy - 4, 0.9);
  s += dim(kitchen, 'fire') + courses(kitchen, 22, '#3a2e28') + floorOf(kitchen, false) + hearth(kitchen.x + 52, kitchen.fy - 4) + rect(kitchen.x + 108, kitchen.fy - 34, 70, 6, `fill: ${P.woodL}`) + rect(kitchen.x + 114, kitchen.fy - 28, 6, 24, `fill: ${P.wood}`) + rect(kitchen.x + 166, kitchen.fy - 28, 6, 24, `fill: ${P.wood}`) + [0, 1, 2].map((i) => line(kitchen.x + 112 + i * 26, kitchen.y + 18, kitchen.x + 112 + i * 26, kitchen.y + 40, st('#8a7350', 1.5)) + elli(kitchen.x + 112 + i * 26, kitchen.y + 46, 8, 5, 'fill: #7d8596')).join('');
  s += dim(pantry, 'store') + floorOf(pantry, false) + sack(pantry.x + 30, pantry.fy - 4) + sack(pantry.x + 52, pantry.fy - 4) + crate(pantry.x + 120, pantry.fy - 4, 20) + barrel(pantry.x + 150, pantry.fy - 4, 0.85);
  s += dim(well, 'well') + courses(well, 32, '#2e3546') + floorOf(well, false);
  s += dim(cellar, 'store') + posts(cellar, 130, '#3a3229') + floorOf(cellar, false) + cask(cellar.x + 60, cellar.fy - 4) + cask(cellar.x + 130, cellar.fy - 4) + cask(cellar.x + 95, cellar.fy - 46) + cask(cellar.x + 250, cellar.fy - 4) + barrel(cellar.x + 300, cellar.fy - 4);
  s += dim(cistern, 'water') + courses(cistern, 30, '#26393f') + rect(cistern.x, cistern.fy - 92, cistern.w, 88, 'fill: #2f7f8f; opacity: .55') + path(`M ${cistern.x} ${cistern.fy - 92} q 18 -7 36 0 t 36 0 t 36 0 t 36 0 t 36 0 t 36 0 t 36 0 t 36 0`, st('#7fd0dc', 2)) + floorOf(cistern, false);
  s += rect(cistern.x, OY + 6 * R - T - 4, cistern.w, 8, `fill: ${P.wood}; stroke: ${P.woodL}; stroke-width: 1`) + [0.25, 0.75].map((k) => rect(cistern.x + cistern.w * k - 4, OY + 6 * R - T + 4, 8, 2 * R - 8, `fill: ${P.woodD}`)).join('') + line(cistern.x, OY + 6 * R - T - 30, cistern.x + cistern.w, OY + 6 * R - T - 30, st(P.woodL, 2));
  s += [0.3, 0.72].map((k) => rect(cistern.x + cistern.w * k - 14, cistern.y, 28, 26, 'fill: #3a5a62') + rect(cistern.x + cistern.w * k - 6, cistern.y + 26, 12, 34, 'fill: #3a5a62')).join('');
  s += dim(forge, 'work') + courses(forge, 26, '#34322c') + floorOf(forge, false) + furnace(forge.x + 60, forge.fy - 4) + anvil(forge.x + 172, forge.fy - 4) + rect(forge.x + 200, forge.fy - 36, 70, 6, `fill: ${P.woodL}`) + rect(forge.x + 206, forge.fy - 30, 6, 26, `fill: ${P.wood}`) + rect(forge.x + 258, forge.fy - 30, 6, 26, `fill: ${P.wood}`);
  s += dim(gatehall, 'hold') + courses(gatehall, 40, '#30343c') + floorOf(gatehall, false) + [0.14, 0.38, 0.62, 0.86].map((k) => rect(gatehall.x + gatehall.w * k - 8, gatehall.y, 16, gatehall.h - 4, 'fill: #343944') + rect(gatehall.x + gatehall.w * k - 13, gatehall.y, 26, 9, 'fill: #40465a')).join('') + gate(gatehall.x + gatehall.w * 0.5, gatehall.fy - 4);
  // the cells: not found yet, so still solid wall with only a hint
  s += rect(cells.x, cells.y, cells.w, cells.h, 'fill: none; stroke: #39404f; stroke-width: 1.5; stroke-dasharray: 5 6') + text(cells.cx, cells.y + cells.h / 2 + 6, '?', 'font-size: 26px; fill: #39404f');

  s += [barracks, loft, kitchen, pantry, well, cellar, cistern, forge, gatehall].map(shade).join('');

  // ---- openings ----
  s += arch(2, entry.fy, FAM.camp[0], true) + arch(4, store.fy, FAM.store[0], true) + arch(9, hall.fy, FAM.hall[0], true) + spill(9, hall.fy, 1) + arch(11, kitchen.fy, FAM.fire[1]) + arch(13, pantry.fy, FAM.store[1]);
  s += arch(4, cellar.fy, FAM.store[1]) + arch(7, forge.fy, FAM.work[1]) + arch(13, gatehall.fy, FAM.hold[1]);
  s += hatch(entry.x + 150, 2, FAM.camp[0]) + lid(entry.x + 150, 2) + ladder(entry.x + 150, barracks.fy - 34, entry.fy - 4);
  s += hatch(hall.x + 420, 1, FAM.hall[0]) + ladder(hall.x + 420, loft.fy - 30, hall.fy - 4);
  s += hatch(hall.x + 60, 4, FAM.hall[0]) + lid(hall.x + 60, 4) + ladder(hall.x + 60, hall.fy - 30, OY + 6 * R - T - 4);
  s += ladder(well.cx, well.y + 10, well.fy - 4) + [3, 5].map((r) => rect(well.x, OY + (r + 1) * R - T - 4, 22, 5, `fill: ${P.woodL}`)).join('');
  // ---- things in the way ----
  s += rubble(OX + 4 * W, cellar.fy - 2, 1.05) + boards(7, forge.fy - 2);
  s += crack(OX + 13 * W, forge.fy - 40, 1.25) + crack(cellar.x + 210, cellar.fy + 6, 1.1, 90);
  // ---- who is here ----
  s += hero(hall.cx + 60, hall.fy - 4) + foe(kitchen.x + 140, kitchen.fy - 4) + plate(kitchen.x + 140, kitchen.fy - 62, '2', P.green) + foe(barracks.x + 216, barracks.fy - 4, '#8a7fb0') + foe(barracks.x + 250, barracks.fy - 4, '#8a7fb0') + plate(barracks.x + 233, barracks.fy - 62, '1–3', '#e9ecf2');
  s += g(`translate(${2 * (forge.x + 118)} 0) scale(-1 1)`, hound(forge.x + 118, forge.fy - 4)) + plate(forge.x + 118, forge.fy - 56, '5', P.red) + foe(gatehall.x + gatehall.w * 0.5 - 110, gatehall.fy - 4, '#b06a5a') + plate(gatehall.x + gatehall.w * 0.5 - 110, gatehall.fy - 62, '?', '#a9b2c2');
  s += loot(loft.x + 190, loft.fy - 4, P.teal);
  if (move) {
    const teal = '#5fd1c5', red = '#ee8573';
    const ticks = (b, y = b.fy - 4) => Array.from({ length: Math.floor(b.w / 25) }, (_, k) => line(b.x + 25 * (k + 1), y - 1, b.x + 25 * (k + 1), y + 7, 'stroke: #cfd8ea; stroke-width: 1.5; opacity: .55')).join('');
    const route = (pts, col) => pline(pts.map((q) => q.join(',')).join(' '), `fill: none; stroke: ${col}; stroke-width: 3.5; stroke-linecap: round; stroke-linejoin: round; stroke-dasharray: 1 9`);
    const tip = (x, y, dir, col) => poly(`${x},${y - 6} ${x + dir * 10},${y} ${x},${y + 6}`, `fill: ${col}`);
    const tap = (x, y, col) => circ(x, y, 17, `fill: none; stroke: ${col}; stroke-width: 1.5; opacity: .45`) + circ(x, y, 11, `fill: none; stroke: ${col}; stroke-width: 2`) + circ(x, y, 4.5, `fill: ${col}`);
    const eye = (x, y, col) => path(`M ${x - 11} ${y} Q ${x} ${y - 10} ${x + 11} ${y} Q ${x} ${y + 10} ${x - 11} ${y} Z`, `fill: ${P.ink}; stroke: ${col}; stroke-width: 2`) + circ(x, y, 3.5, `fill: ${col}`);
    const ghost = (cx, fy, w, h, col) => rect(cx - w / 2, fy - h, w, h, `fill: ${col}; fill-opacity: .16; stroke: ${col}; stroke-width: 1.5; stroke-dasharray: 4 3`, 6);
    s += [barracks, loft, entry, store, hall, kitchen, pantry, cellar, forge, gatehall].map((b) => ticks(b)).join('') + ticks(cistern, OY + 6 * R - T - 4);
    const hx = hall.cx + 60, hy = hall.fy - 11;
    // 1: tap a thing two rooms away by ladder
    s += route([[hx + 18, hy], [hall.x + 420, hy], [hall.x + 420, loft.fy - 11], [loft.x + 210, loft.fy - 11]], teal) + tip(loft.x + 208, loft.fy - 11, -1, teal) + tap(loft.x + 190, loft.fy - 12, teal);
    // 2: tap the floor
    const wy = OY + 6 * R - T - 4 - 7;
    s += route([[hx - 18, hy], [hall.x + 60, hy], [hall.x + 60, wy], [hall.x + 178, wy]], teal) + tip(hall.x + 180, wy, 1, teal) + tap(hall.x + 205, wy, teal);
    // 3: sight has a reach
    const kx = kitchen.x + 127, ky = kitchen.fy - 24, reach = 250;
    s += poly(`${kx},${ky} ${kx - reach},${ky - 22} ${kx - reach},${ky + 22}`, `fill: ${red}; opacity: .3`) + line(kx - reach, ky - 26, kx - reach, ky + 26, `stroke: ${red}; stroke-width: 2; stroke-dasharray: 3 3`) + eye(kitchen.x + 140, kitchen.fy - 78, red);
    // 4: a barricade stops sight; noise passes through
    const fx = forge.x + 94, fyy = forge.fy - 24, bx = OX + 7 * W + 16;
    s += poly(`${fx},${fyy} ${bx},${fyy - 6} ${bx},${fyy + 6}`, `fill: ${red}; opacity: .28`) + line(bx, fyy - 12, bx, fyy + 12, `stroke: ${red}; stroke-width: 3`) + poly(`${bx - 32},${fyy - 8} ${bx - 200},${fyy - 15} ${bx - 200},${fyy + 15} ${bx - 32},${fyy + 8}`, `fill: none; stroke: ${red}; stroke-width: 1; stroke-dasharray: 3 5; opacity: .5`);
    s += [215, 150, 85].map((r, k) => circ(hx, hall.fy - 30, r, `fill: none; stroke: ${P.gold}; stroke-width: ${k ? 1 : 1.8}; stroke-dasharray: 5 7; opacity: ${k ? 0.3 : 0.75}`)).join('') + text(forge.x + 86, forge.fy - 44, '?', `fill: ${P.gold}; font-size: 18px; font-weight: 700`);
    // 5: the fight is where they meet
    const gx = OX + 13 * W - 24, gy = gatehall.fy - 4, ex = gatehall.x + gatehall.w * 0.5 - 110;
    s += route([[ex + 20, gy - 12], [gx - 44, gy - 12]], red) + tip(gx - 44, gy - 12, 1, red) + ghost(gx - 26, gy, 24, 30, '#b06a5a') + ghost(gx + 2, gy, 22, 52, '#e9ecf2') + line(gx - 20, gy - 62, gx - 6, gy - 76, st('#e9ecf2', 2)) + line(gx - 6, gy - 62, gx - 20, gy - 76, st('#e9ecf2', 2));
    s += note(1, loft.x + 300, loft.fy - 34) + note(2, hall.x + 120, wy - 26) + note(3, hall.x + 400, hall.fy - 78) + note(4, forge.x + 30, forge.fy - 96) + note(5, gx - 12, gy - 98);
  } else if (act) {
    const gold = P.gold, pale = '#e9ecf2';
    const tag = (cx, y, t, col = gold, tc = pale) => { const w = Math.round(t.length * 6.5 + 18); return rect(cx - w / 2, y, w, 21, `fill: ${P.ink}; fill-opacity: .95; stroke: ${col}; stroke-width: 1.2`, 4) + text(cx, y + 15, t, `fill: ${tc}; font-size: 12px; font-weight: 500`); };
    const outline = (x, y, w, h, col = gold, dash = '') => rect(x - 2, y - 2, w + 4, h + 4, `fill: ${col}; fill-opacity: .10; stroke: ${col}; stroke-width: 6; stroke-opacity: .18`, 6) + rect(x, y, w, h, `fill: none; stroke: ${col}; stroke-width: 2${dash ? `; stroke-dasharray: ${dash}` : ''}`, 5);
    const pointer = (x, y) => path(`M ${x} ${y} l 0 17 l 4.5 -4 l 3 7.5 l 3.5 -1.5 l -3 -7.5 l 6 0 z`, `fill: ${pale}; stroke: ${P.ink}; stroke-width: 1.2; stroke-linejoin: round`);
    const btn = (x, y, on, glyph) => circ(x, y, 17, `fill: ${P.ink}; fill-opacity: .95; stroke: ${on ? gold : '#8793ab'}; stroke-width: ${on ? 2.5 : 1.5}`) + glyph;
    // 2: the pointer over a barrel in the store room
    const bx = store.x + 136, by = store.fy - 4;
    s += outline(bx - 3, by - 29, 24, 31) + pointer(bx + 12, by - 14) + tag(bx + 9, by - 62, act2 ? 'Barrel' : 'Search · 9 s with the walk · 4 stamina');
    if (!act2) s += pline(`${hall.cx + 42},${hall.fy - 11} ${bx + 30},${hall.fy - 11}`, `fill: none; stroke: ${P.teal}; stroke-width: 3; stroke-linecap: round; stroke-dasharray: 1 9; opacity: .8`);
    // 3: a job that is running keeps its ring and its stop
    const cx3 = hall.cx + 96, cy3 = hall.fy - 56;
    s += sack(hall.cx + 94, hall.fy - 4) + circ(cx3, cy3, 15, `fill: ${P.ink}; fill-opacity: .95; stroke: #56617a; stroke-width: 3`) + path(`M ${cx3} ${cy3 - 15} A 15 15 0 1 1 ${cx3 - 14.3} ${cy3 - 4.6}`, st(gold, 3)) + (act2 ? text(cx3, cy3 + 4, '3', `fill: ${pale}; font-size: 13px; font-weight: 700`) : line(cx3 - 5, cy3 - 5, cx3 + 5, cy3 + 5, st(pale, 2)) + line(cx3 + 5, cy3 - 5, cx3 - 5, cy3 + 5, st(pale, 2)) + tag(cx3, cy3 - 42, '3 s', '#56617a'));
    const ax = OX + 9 * W, ay = hall.fy;
    if (!act2) {
    // 4: a doorway asked for its choices
    s += outline(ax - 15, ay - 66, 30, 66);
    s += btn(ax, ay - 112, true, line(ax - 8, ay - 112, ax + 7, ay - 112, st(gold, 2.5)) + pline(`${ax + 1},${ay - 118} ${ax + 7},${ay - 112} ${ax + 1},${ay - 106}`, st(gold, 2.5)));
    s += btn(ax - 40, ay - 90, false, path(`M ${ax - 50} ${ay - 90} Q ${ax - 40} ${ay - 99} ${ax - 30} ${ay - 90} Q ${ax - 40} ${ay - 81} ${ax - 50} ${ay - 90} Z`, st(pale, 1.8)) + circ(ax - 40, ay - 90, 3, `fill: ${pale}`));
    s += btn(ax + 40, ay - 90, false, g(`translate(${ax + 40} ${ay - 94}) rotate(-8)`, rect(-9, -3, 18, 6, `fill: ${P.woodL}`, 1)) + g(`translate(${ax + 40} ${ay - 85}) rotate(7)`, rect(-9, -3, 18, 6, `fill: ${P.woodL}`, 1)));
    s += tag(ax, ay - 156, 'Go through · 2 s', gold);
    } else {
      // 4: a shut door stops a walk; tapped, it offers its three actions
      const leaf = path(`M ${ax - 11} ${ay - 4} L ${ax - 11} ${ay - 44} Q ${ax - 11} ${ay - 58} ${ax} ${ay - 58} Q ${ax + 11} ${ay - 58} ${ax + 11} ${ay - 44} L ${ax + 11} ${ay - 4} Z`, `fill: ${P.wood}; stroke: ${P.woodL}; stroke-width: 1.5`) + line(ax - 4, ay - 56, ax - 4, ay - 5, st(P.woodD, 1.2)) + line(ax + 4, ay - 56, ax + 4, ay - 5, st(P.woodD, 1.2)) + rect(ax - 11, ay - 44, 22, 3, 'fill: #8a92a3') + rect(ax - 11, ay - 18, 22, 3, 'fill: #8a92a3') + circ(ax + 6, ay - 30, 2.2, `fill: ${P.ink}`);
      s += leaf + outline(ax - 15, ay - 66, 30, 66);
      const teal = P.teal, ty = ay - 11;
      s += pline(`${hall.cx + 78},${ty} ${ax - 34},${ty}`, `fill: none; stroke: ${teal}; stroke-width: 3; stroke-linecap: round; stroke-dasharray: 1 9`) + poly(`${ax - 34},${ty - 6} ${ax - 24},${ty} ${ax - 34},${ty + 6}`, `fill: ${teal}`);
      s += circ(ax + 70, ty, 11, `fill: none; stroke: ${teal}; stroke-width: 2; opacity: .55`) + circ(ax + 70, ty, 4.5, `fill: ${teal}; opacity: .55`) + line(ax + 22, ty, ax + 54, ty, `stroke: ${teal}; stroke-width: 2; stroke-dasharray: 2 5; opacity: .45`);
      s += btn(ax, ay - 112, true, path(`M ${ax - 6} ${ay - 103} v -16 q 0 -4 6 -4 v 24 z`, `fill: ${gold}`) + path(`M ${ax} ${ay - 123} l 7 3 v 14 l -7 3`, st(gold, 1.8)));
      s += btn(ax - 40, ay - 90, false, path(`M ${ax - 50} ${ay - 90} Q ${ax - 40} ${ay - 99} ${ax - 30} ${ay - 90} Q ${ax - 40} ${ay - 81} ${ax - 50} ${ay - 90} Z`, st(pale, 1.8)) + circ(ax - 40, ay - 90, 3, `fill: ${pale}`));
      s += btn(ax + 40, ay - 90, false, g(`translate(${ax + 40} ${ay - 94}) rotate(-8)`, rect(-9, -3, 18, 6, `fill: ${P.woodL}`, 1)) + g(`translate(${ax + 40} ${ay - 85}) rotate(7)`, rect(-9, -3, 18, 6, `fill: ${P.woodL}`, 1)));
      s += tag(ax, ay - 156, 'Open', gold);
    }
    // 5: a thing she cannot use yet says why
    const kx = OX + 13 * W, ky = forge.fy - 40;
    s += outline(kx - 14, ky - 26, 28, 52, '#a9b2c2', '4 4') + pointer(kx + 4, ky + 2) + tag(kx - 78, ky - 58, act2 ? 'Cracked wall · needs a pickaxe' : 'Break through · needs a pickaxe', '#a9b2c2', '#a9b2c2');
    s += note(1, loft.x + 250, loft.y + 30) + note(2, act2 ? bx - 40 : bx - 128, by - 52) + note(3, cx3 + 34, cy3 - 4) + note(4, ax + 76, ay - 146) + note(5, kx - 196, ky - 48);
  } else {
    s += note(1, OX + 2 * W, entry.y + 44) + note(2, hall.cx, hall.y + 14) + note(3, loft.x + 240, loft.y + 14) + note(4, well.cx, well.y + 150) + note(5, OX + 9 * W, hall.fy - 86) + note(6, hall.x + 100, OY + 4 * R + 22);
    s += note(7, OX + 4 * W, cellar.fy - 84) + note(8, OX + 7 * W, forge.fy - 86) + note(9, OX + 13 * W - 24, forge.fy - 66) + note(10, cells.cx, cells.y + 22) + note(11, cistern.cx, cistern.y + 80);
  }
  return { svg: s, w: 1428, h: 740 };
}
export { rect, circ, elli, line, path, poly, pline, text, g, st, P, FAM, glow, sconce, hero, foe, plate, ladder, rubble, crack, crate, barrel, sack, loot, shelf };
