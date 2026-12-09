// Close-up vignettes for boards 15b (doors), 16b (ladders) and 17b (breaking through), in the style of floor.mjs.
import { rect, circ, elli, line, path, poly, pline, text, g, st, P, FAM, glow, sconce, hero, foe, plate, ladder, rubble, crack, crate, barrel, sack, loot, shelf } from './floor.mjs';

export const svgOf = (w, h, k, label, inner) => `<svg role="img" aria-label="${label}" width="${Math.round(w * k)}" height="${Math.round(h * k)}" viewBox="0 0 ${w} ${h}" style="display: block; border-radius: 6px">${inner}</svg>`;
const rock = (w, h) => { let s = rect(0, 0, w, h, `fill: ${P.mass}`); for (let y = 6, r = 0; y < h; y += 24, r++) { s += line(0, y, w, y, `stroke: ${P.block}; stroke-width: 1.2`); for (let x = (r % 2) * 30 + 14; x < w; x += 60) s += line(x, y, x, y + 24, `stroke: ${P.block}; stroke-width: 1.2`); } return s; };
const room = (x, y, w, h, fam, on) => rect(x - 3, y - 3, w + 6, h + 6, `fill: ${on ? '#59657f' : '#333a48'}`, 2) + rect(x, y, w, h, `fill: ${FAM[fam][on ? 0 : 1]}`) + Array.from({ length: Math.floor((h - 10) / 26) }, (_, i) => line(x, y + 26 * (i + 1), x + w, y + 26 * (i + 1), `stroke: ${on ? '#00000030' : '#00000040'}; stroke-width: 1`)).join('') + rect(x, y + h - 4, w, 4, `fill: ${on ? '#8ea2cf' : '#3c475c'}`);
const unseen = (x, y, w, h) => rect(x, y, w, h, 'fill: #0d0f14; opacity: .62') + text(x + w / 2, y + h / 2 + 8, '?', 'font-size: 22px; fill: #4a5366');
const archAt = (x, fy, fill, on = true, a = 13) => { const col = on ? '#aab8dc' : '#6a7690'; const d = `M ${x - a} ${fy} L ${x - a} ${fy - 44} Q ${x - a} ${fy - 62} ${x} ${fy - 62} Q ${x + a} ${fy - 62} ${x + a} ${fy - 44} L ${x + a} ${fy}`; return path(d + ' Z', `fill: ${fill}`) + path(d, st(col, 2.5)) + rect(x - a, fy - 4, 2 * a, 4, `fill: ${on ? '#8ea2cf' : '#3c475c'}`) + rect(x - 4, fy - 68, 8, 8, `fill: ${col}`, 1); };
const frameAt = (x, fy, fill) => rect(x - 12, fy - 60, 24, 60, `fill: ${fill}`) + rect(x - 15, fy - 62, 4, 62, `fill: ${P.woodL}`) + rect(x + 11, fy - 62, 4, 62, `fill: ${P.woodL}`) + rect(x - 17, fy - 66, 34, 5, `fill: ${P.woodL}`) + rect(x - 11, fy - 4, 22, 4, 'fill: #8ea2cf');
const leafShut = (x, fy, hgt = 58) => rect(x - 4, fy - hgt, 8, hgt - 4, `fill: ${P.wood}; stroke: ${P.woodL}; stroke-width: 1.2`, 1) + rect(x - 6, fy - hgt + 8, 12, 3, 'fill: #7d8596') + rect(x - 6, fy - 16, 12, 3, 'fill: #7d8596') + circ(x - 7, fy - 30, 2.2, 'fill: #d5dbe6');
const leafOpen = (x, fy) => poly(`${x + 12},${fy - 60} ${x + 38},${fy - 55} ${x + 38},${fy - 7} ${x + 12},${fy - 4}`, `fill: ${P.woodD}; stroke: ${P.wood}; stroke-width: 1.4`) + line(x + 25, fy - 57, x + 25, fy - 6, st(P.wood, 1)) + circ(x + 33, fy - 30, 2, 'fill: #d5dbe6');
const planks = (x, fy, shake = 0) => [10, 26, 42].map((d, i) => g(`translate(${x + (i - 1) * shake} ${fy - d}) rotate(${(i % 2 ? 9 : -8) + (i - 1) * shake * 2})`, rect(-18, -4.5, 36, 9, `fill: ${P.wood}; stroke: ${P.woodL}; stroke-width: 1.2`, 1) + circ(-13, 0, 1.2, 'fill: #d5dbe6') + circ(13, 0, 1.2, 'fill: #d5dbe6'))).join('') + line(x - 24, fy - 1, x - 8, fy - 38, st(P.woodL, 3));
const spillAt = (x, fy, dir) => poly(`${x},${fy - 46} ${x + dir * 58},${fy - 4} ${x},${fy - 4}`, 'fill: #f0b64a; opacity: .15');
const burst = (x, y, r, col) => Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4 + 0.3; return line(x + Math.cos(a) * r * 0.45, y + Math.sin(a) * r * 0.45, x + Math.cos(a) * r, y + Math.sin(a) * r, st(col, 2)); }).join('');
const chips = (pts) => pts.map(([x, y, r = 0]) => g(`translate(${x} ${y}) rotate(${r})`, poly('-3,2 0,-3 4,1 1,3', `fill: ${P.stoneL}`))).join('');
const dust = (pts) => pts.map(([x, y, r]) => circ(x, y, r, 'fill: #cfd3da; opacity: .2')).join('');
const pick = (x, y, rot) => g(`translate(${x} ${y}) rotate(${rot})`, line(0, 0, 0, -30, st(P.woodL, 3)) + path('M -13 -25 Q 0 -37 13 -25', st('#c9d0dc', 3.5)));
// Mara without her staff, for frames where she holds something else
const mara = (cx, fy) => rect(cx - 8, fy - 14, 16, 14, 'fill: #5b6f96') + rect(cx - 11, fy - 38, 22, 26, 'fill: #c9a26b', 3) + circ(cx, fy - 47, 9, 'fill: #e6b98c') + rect(cx - 9, fy - 57, 18, 6, 'fill: #5a3a22', 2);
const viewers = (x, y, t) => rect(x - 30, y - 11, 60, 22, `fill: ${P.ink}; stroke: ${P.gold}; stroke-width: 1.5`, 11) + path(`M ${x - 22} ${y} Q ${x - 14} ${y - 7} ${x - 6} ${y} Q ${x - 14} ${y + 7} ${x - 22} ${y} Z`, st(P.gold, 1.5)) + circ(x - 14, y, 2, `fill: ${P.gold}`) + text(x + 10, y + 4, t, `fill: ${P.gold}; font-weight: 700; font-size: 12px`);

// ---------- 15b doors: kind = leaf | arch | mixed ----------
export function doorVig(kind, state) {
  const w = 190, h = 150, fy = 132, wx = 95;
  const seen = state === 'open' || state === 'attack';
  let s = rock(w, h);
  s += room(0, 10, 86, 122, 'store', true) + sconce(26, 52) + crate(4, fy - 4, 16);
  s += room(104, 10, 86, 122, 'fire', false) + barrel(166, fy - 4, 0.9);
  if (state === 'open') s += foe(150, fy - 4) + plate(150, fy - 60, '3', P.red);
  if (!seen) s += unseen(104, 10, 86, 122);
  const beyond = FAM.fire[1];
  const leafKind = kind === 'leaf' || (kind === 'mixed' && state === 'closed');
  if (kind === 'leaf') s += frameAt(wx, fy, state === 'open' ? beyond : '#14171d');
  else s += archAt(wx, fy, seen ? beyond : '#14171d', true);
  if (state === 'open') s += spillAt(wx + 12, fy, 1) + (kind === 'leaf' ? leafOpen(wx, fy) : '');
  if (state === 'closed') s += leafShut(wx, fy, kind === 'leaf' ? 60 : 58);
  if (state === 'barricade') s += (kind === 'leaf' ? leafShut(wx, fy, 60) : '') + planks(kind === 'leaf' ? wx - 9 : wx, fy - 2);
  if (state === 'attack') s += foe(126, fy - 4, '#b06a5a') + planks(wx, fy - 2, 2.5) + burst(wx + 6, fy - 30, 17, P.red) + chips([[70, fy - 8, 20], [62, fy - 22, 70], [76, fy - 40, 130]]) + plate(wx, fy - 92, '!', P.red);
  if (state === 'rubble') s += (kind === 'leaf' ? leafShut(wx, fy, 60) : '') + rubble(kind === 'leaf' ? wx - 14 : wx, fy - 2, kind === 'leaf' ? 0.9 : 1.05);
  s += hero(state === 'attack' ? 36 : 46, fy - 4);
  return svgOf(w, h, 270 / w, `${kind} doorway, ${state}`, s);
}

// ---------- 17b breaking through a wall: style = blows | burst ----------
export function wallVig(style, step) {
  const w = 190, h = 150, fy = 132, fx = 88;
  let s = rock(w, h);
  if (step === 4 || (style === 'burst' && step === 3)) s += room(104, 10, 86, 122, 'hold', style === 'burst' && step === 3) + barrel(164, fy - 4, 0.9) + (style === 'burst' ? foe(146, fy - 4, '#8a7fb0') + plate(146, fy - 60, '4', P.red) : crate(140, fy - 4, 18));
  s += room(0, 10, 86, 122, 'store', true) + sconce(24, 52) + crate(6, fy - 4, 16);
  const hole = (d, fill) => path(d, `fill: ${fill}; stroke: #aab8dc; stroke-width: 1.5; stroke-linejoin: round`);
  if (style === 'blows') {
    if (step === 1) s += crack(fx, fy - 40, 0.9) + mara(48, fy - 4) + pick(64, fy - 30, 20);
    if (step === 2) s += crack(fx, fy - 40, 1.3) + crack(fx + 1, fy - 62, 0.8, 40) + path(`M 86 ${fy - 52} l 7 6 l -3 9 l 5 8 l -9 5 z`, 'fill: #14171d') + chips([[74, fy - 6, 10], [66, fy - 5, 80], [80, fy - 18, 40]]) + dust([[80, fy - 40, 7]]) + burst(fx, fy - 38, 12, '#e9ecf2') + mara(50, fy - 4) + pick(66, fy - 34, 62);
    if (step === 3) s += crack(fx, fy - 66, 1.1, 30) + crack(fx + 2, fy - 14, 0.9, 150) + hole(`M 86 ${fy - 58} l 8 -4 l 10 6 l -2 14 l 3 12 l -8 8 l -11 -4 z`, '#0c0e12') + chips([[74, fy - 6, 10], [64, fy - 5, 80], [80, fy - 16, 40], [70, fy - 12, 160], [58, fy - 6, 30]]) + dust([[82, fy - 44, 9], [74, fy - 30, 6], [90, fy - 66, 6]]) + mara(48, fy - 4) + pick(64, fy - 30, 20);
    if (step === 4) s += hole(`M 86 ${fy} L 85 ${fy - 30} l 4 -10 l -3 -14 l 6 -12 l 10 -3 l 6 9 l -3 13 l 4 12 l -2 14 L 104 ${fy} Z`, FAM.hold[1]) + rubble(76, fy - 2, 0.7) + rubble(116, fy - 2, 0.6) + chips([[60, fy - 6, 10], [128, fy - 5, 80]]) + mara(44, fy - 4) + pick(60, fy - 26, 100);
  } else {
    const ring = (k) => circ(fx + 4, fy - 40, 17, 'fill: none; stroke: #cfd8ea; stroke-width: 3; opacity: .35') + (k ? circ(fx + 4, fy - 40, 17, `fill: none; stroke: ${P.gold}; stroke-width: 3; stroke-dasharray: ${(107 * k).toFixed(0)} 107; stroke-linecap: round`).replace('<circle', `<circle transform="rotate(-90 ${fx + 4} ${fy - 40})"`) : '');
    if (step === 1) s += crack(fx, fy - 40, 0.9) + ring(0) + mara(48, fy - 4) + pick(64, fy - 30, 20);
    if (step === 2) s += crack(fx, fy - 40, 0.9) + ring(0.7) + mara(44, fy - 4) + pick(38, fy - 40, -50);
    if (step === 3) s += hole(`M 86 ${fy} L 85 ${fy - 30} l 4 -10 l -3 -14 l 6 -12 l 10 -3 l 6 9 l -3 13 l 4 12 l -2 14 L 104 ${fy} Z`, '#fff3d0') + burst(fx + 8, fy - 36, 34, '#ffe9a8') + [[118, fy - 50, 20], [130, fy - 30, 60], [122, fy - 14, 110], [112, fy - 66, 150]].map(([x, y, r]) => g(`translate(${x} ${y}) rotate(${r})`, rect(-5, -4, 10, 8, `fill: ${P.stoneL}`))).join('') + dust([[100, fy - 40, 14], [112, fy - 20, 9], [92, fy - 64, 8]]) + mara(52, fy - 4) + pick(70, fy - 30, 80) + viewers(52, 30, '+12');
    if (step === 4) s += hole(`M 86 ${fy} L 85 ${fy - 30} l 4 -10 l -3 -14 l 6 -12 l 10 -3 l 6 9 l -3 13 l 4 12 l -2 14 L 104 ${fy} Z`, FAM.hold[1]) + rubble(118, fy - 2, 0.75) + chips([[66, fy - 6, 10], [134, fy - 5, 80], [142, fy - 5, 30]]) + mara(44, fy - 4) + pick(60, fy - 26, 100);
  }
  return svgOf(w, h, 270 / w, `breaking a wall, ${style}, step ${step}`, s);
}
// ---------- 17b breaking down through a floor ----------
export function slabVig(step) {
  const w = 190, h = 230, f1 = 100, f2 = 212, hx = 118;
  let s = rock(w, h);
  if (step >= 3) s += room(10, 118, 170, 94, 'water', false) + barrel(30, f2 - 4, 0.9) + (step === 4 ? crate(150, f2 - 4, 18) : '') + (step === 3 ? rect(10, 118, 170, 94, 'fill: #0d0f14; opacity: .45') : '');
  s += room(10, 10, 170, 90, 'store', true) + sconce(40, 46) + shelf(128, f1 - 4, 44, 2);
  const gap = (x1, x2) => path(`M ${x1} ${f1 - 5} l 4 6 l -3 7 l 4 6 l -2 5 L ${x2 + 2} ${f1 + 19} l -4 -7 l 3 -6 l -4 -6 l 3 -5 Z`, `fill: ${step >= 3 ? FAM.water[1] : '#0c0e12'}; stroke: #aab8dc; stroke-width: 1.5; stroke-linejoin: round`);
  if (step === 1) s += crack(hx, f1 + 4, 0.9, 90) + mara(74, f1 - 4) + pick(92, f1 - 30, 30);
  if (step === 2) s += crack(hx, f1 + 4, 1.4, 90) + crack(hx + 14, f1 + 8, 0.8, 60) + chips([[hx - 14, f1 - 6, 20], [hx + 16, f1 - 6, 70]]) + burst(hx, f1 - 2, 12, '#e9ecf2') + dust([[hx, f1 - 10, 8]]) + mara(76, f1 - 4) + pick(94, f1 - 30, 100);
  if (step === 3) s += gap(hx - 12, hx + 12) + chips([[hx - 4, 140, 20], [hx + 6, 160, 80], [hx - 2, 184, 140], [hx + 3, 124, 60]]) + dust([[hx, 132, 9], [hx - 6, 200, 10], [hx + 8, 204, 7]]) + mara(74, f1 - 4) + pick(92, f1 - 30, 100);
  if (step === 4) s += gap(hx - 16, hx + 16) + rubble(hx, f2 - 2, 1.5) + chips([[hx - 40, f2 - 6, 20], [hx + 40, f2 - 6, 70]]) + line(hx - 10, f1 - 8, hx - 10, f2 - 40, st('#c9a26b', 2.5)) + Array.from({ length: 6 }, (_, i) => circ(hx - 10, f1 + 12 + i * 14, 2, 'fill: #c9a26b')).join('') + rect(hx - 22, f1 - 10, 8, 6, 'fill: #7d8596') + mara(74, f1 - 4);
  return svgOf(w, h, 270 / w, `breaking down through a floor, step ${step}`, s);
}

// ---------- 16b ways between storeys: kind = hatch | stairs | shaft ----------
export function climbVig(kind) {
  const w = 300, h = 330, f1 = 152, f2 = 312;
  let s = rock(w, h);
  if (kind === 'shaft') {
    s += room(0, 10, 100, 142, 'store', true) + sconce(30, 56) + crate(8, f1 - 4, 18) + barrel(34, f1 - 4, 0.9);
    s += room(200, 10, 100, 142, 'living', false) + crate(262, f1 - 4, 20);
    s += room(0, 170, 100, 142, 'work', false) + barrel(20, f2 - 4);
    s += room(200, 170, 100, 142, 'fire', false) + foe(256, f2 - 4) + plate(256, f2 - 60, '2', P.green);
    s += room(114, 10, 72, 302, 'well', false) + ladder(150, 22, f2 - 4) + rect(114, f1 - 4, 24, 5, `fill: ${P.woodL}`) + rect(162, f1 - 4, 24, 5, `fill: ${P.woodL}`);
    s += archAt(107, f1, FAM.store[0], true, 11) + spillAt(118, f1, 1) + archAt(193, f1, FAM.living[1], false, 11) + archAt(107, f2, FAM.work[1], false, 11) + archAt(193, f2, FAM.fire[1], false, 11);
    s += mara(150, 236);
  } else {
    s += room(0, 10, 300, 142, 'store', true) + sconce(60, 56) + sconce(240, 56) + shelf(214, f1 - 4, 70, 3) + crate(10, f1 - 4, 18);
    s += room(0, 170, 300, 142, 'work', false) + barrel(16, f2 - 4) + crate(262, f2 - 4, 22) + foe(232, f2 - 4) + plate(232, f2 - 60, '2', P.green);
    if (kind === 'hatch') {
      s += rect(42, f1 - 6, 34, 26, `fill: ${FAM.work[1]}`) + line(42, f1 - 5, 42, f1 + 19, st('#aab8dc', 2.5)) + line(76, f1 - 5, 76, f1 + 19, st('#aab8dc', 2.5));
      s += poly(`${78},${f1 - 4} ${106},${f1 - 22} ${108},${f1 - 17} ${80},${f1}`, `fill: ${P.wood}; stroke: ${P.woodL}; stroke-width: 1.2`) + ladder(59, f1 - 34, f2 - 4) + mara(59, 250);
      // the same hatch boarded over, further along
      s += rect(140, f1 - 6, 34, 26, `fill: ${FAM.work[1]}`) + line(140, f1 - 5, 140, f1 + 19, st('#aab8dc', 2.5)) + line(174, f1 - 5, 174, f1 + 19, st('#aab8dc', 2.5)) + ladder(157, f1 + 20, f2 - 4, '#8a6c3a') + [146, 157, 168].map((x, i) => g(`translate(${x} ${f1 - 5}) rotate(${i % 2 ? 4 : -5})`, rect(-6, -3, 12, 6, `fill: ${P.wood}; stroke: ${P.woodL}; stroke-width: 1`))).join('') + rect(138, f1 - 9, 38, 5, `fill: ${P.wood}; stroke: ${P.woodL}; stroke-width: 1`);
    } else {
      // stairs: a long opening in the slab and a flight down to the right
      s += rect(60, f1 - 6, 150, 26, `fill: ${FAM.work[1]}`) + line(60, f1 - 5, 60, f1 + 19, st('#aab8dc', 2.5)) + line(210, f1 - 5, 210, f1 + 19, st('#aab8dc', 2.5));
      const n = 10, run = 16, rise = 16;
      s += poly(`${60},${f1} ${60 + n * run},${f2 - 4} ${60 + n * run - 26},${f2 - 4} ${60},${f1 + 22}`, `fill: ${P.woodD}`);
      s += Array.from({ length: n }, (_, i) => rect(60 + i * run, f1 - 4 + i * rise, run + 2, 5, `fill: ${P.woodL}`)).join('');
      s += line(60, f1 - 34, 60 + n * run, f2 - 38, st('#8a7350', 2.5)) + [0, 5, 10].map((i) => line(60 + i * run, f1 - 34 + i * rise, 60 + i * run, f1 - 2 + i * rise, st('#8a7350', 2.5))).join('');
      s += mara(60 + 5.5 * run, f1 - 4 + 5 * rise);
    }
  }
  return svgOf(w, h, 1.4, `ways between storeys: ${kind}`, s);
}
