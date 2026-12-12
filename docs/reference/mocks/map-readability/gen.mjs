import { writeFileSync } from 'node:fs';
import { floorScene } from './floor.mjs';
import { makeFloor, makeVaried, measure, draw } from './layout.mjs';
import { readFileSync } from 'fs';
import { doorVig, wallVig, slabVig, climbVig } from './look.mjs';
const OUT = '/home/user/canvas-map/project/';
const C = { bg:'#101319', panel:'#171c26', line:'#2d3644', room:'#263143', dim:'#181e2a', edge:'#3a4760', strip:'#4b5d82', gold:'#f0b64a', text:'#e9ecf2', mute:'#a9b2c2', teal:'#5fd1c5', green:'#74d39a', red:'#ee8573', amber:'#f2a651', wood:'#7a5a34', woodL:'#b08a52', ink:'#0c0e12' };
const F = "'IBM Plex Sans', system-ui, sans-serif";
const el = (t, a, s = '', inner = '') => `<${t}${a ? ' ' + a : ''}${s ? ` style="${s}"` : ''}>${inner}</${t}>`;
const rect = (x, y, w, h, s, rx = 0) => el('rect', `x="${x}" y="${y}" width="${w}" height="${h}"${rx ? ` rx="${rx}"` : ''}`, s);
const circ = (cx, cy, r, s) => el('circle', `cx="${cx}" cy="${cy}" r="${r}"`, s);
const elli = (cx, cy, rx, ry, s) => el('ellipse', `cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"`, s);
const line = (x1, y1, x2, y2, s) => el('line', `x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"`, s);
const path = (d, s) => el('path', `d="${d}"`, s);
const poly = (pts, s) => el('polygon', `points="${pts}"`, s);
const pline = (pts, s) => el('polyline', `points="${pts}"`, s);
const text = (x, y, t, s = '') => el('text', `x="${x}" y="${y}"`, `font-family: ${F}; font-size: 11px; fill: ${C.mute}; text-anchor: middle; ${s}`, t);
const g = (tr, inner, s = '') => el('g', `transform="${tr}"`, s, inner);
const st = (col, w = 2) => `fill: none; stroke: ${col}; stroke-width: ${w}; stroke-linecap: round; stroke-linejoin: round`;

// ---- shared drawings ----
const room = (x, y, w, h, o = {}) => rect(x, y, w, h, `fill: ${o.fill || C.room}; stroke: ${o.stroke || C.edge}; stroke-width: ${o.sw || 1.5}`, 4) + rect(x, y + h - 8, w, o.stripH || 8, `fill: ${o.strip || C.strip}`);
const hero = (cx, fy) => rect(cx - 8, fy - 14, 16, 14, 'fill: #4a5a78') + rect(cx - 11, fy - 38, 22, 26, 'fill: #b89668', 3) + circ(cx, fy - 47, 9, 'fill: #e9c9a0') + path(`M ${cx - 10} ${fy - 49} a 10 10 0 0 1 20 0 z`, 'fill: #d9b44a');
const foe = (cx, fy, sil = false) => sil
  ? elli(cx, fy - 12, 18, 12, `fill: ${C.ink}; stroke: #5a667f; stroke-width: 1.5; stroke-dasharray: 3 3`) + circ(cx - 12, fy - 23, 5, `fill: ${C.ink}; stroke: #5a667f; stroke-width: 1.5; stroke-dasharray: 3 3`)
  : elli(cx, fy - 12, 18, 12, 'fill: #8c4a4a') + circ(cx - 12, fy - 23, 5, 'fill: #8c4a4a') + circ(cx - 9, fy - 15, 2, 'fill: #f6e7c8') + circ(cx - 2, fy - 15, 2, 'fill: #f6e7c8');
const plate = (cx, y, t, col) => { const w = Math.round(t.length * 7.2 + 16); return rect(cx - w / 2, y, w, 18, `fill: ${C.ink}; stroke: ${col}; stroke-width: 1.5`, 9) + text(cx, y + 13, t, `fill: ${col}; font-weight: 600`); };
const mag = (cx, cy, col, w = 2) => circ(cx - 2, cy - 2, 5, st(col, w)) + line(cx + 2, cy + 2, cx + 7, cy + 7, st(col, w));
const tick = (cx, cy, col) => pline(`${cx - 5},${cy} ${cx - 1},${cy + 4} ${cx + 6},${cy - 5}`, st(col, 2));
const spark = (cx, cy, r, col = C.gold) => poly([[0, -r], [r * .25, -r * .25], [r, 0], [r * .25, r * .25], [0, r], [-r * .25, r * .25], [-r, 0], [-r * .25, -r * .25]].map(([a, b]) => `${cx + a},${cy + b}`).join(' '), `fill: ${col}`);
const crate = (x, fy, s = 20, open = false) => open
  ? rect(x, fy - s, s, s, `fill: none; stroke: ${C.woodL}; stroke-width: 1.5; stroke-dasharray: 3 2`) + line(x - 3, fy - s - 2, x + s * .7, fy - s - 9, st(C.woodL, 2))
  : rect(x, fy - s, s, s, `fill: ${C.wood}; stroke: ${C.woodL}; stroke-width: 1.5`) + line(x, fy - s, x + s, fy, st(C.woodL, 1)) + line(x + s, fy - s, x, fy, st(C.woodL, 1));
const sack = (cx, fy, flat = false) => flat ? elli(cx, fy - 4, 12, 4, 'fill: #6f6347') : elli(cx, fy - 9, 9, 9, 'fill: #8b7a55') + rect(cx - 3, fy - 21, 6, 4, 'fill: #6f6347');
const barrel = (x, fy) => rect(x, fy - 24, 16, 24, `fill: #6b4a2c; stroke: ${C.woodL}; stroke-width: 1.5`, 4) + line(x, fy - 17, x + 16, fy - 17, st(C.woodL, 1)) + line(x, fy - 7, x + 16, fy - 7, st(C.woodL, 1));
const chevUp = (cx, cy, col, on = true) => pline(`${cx - 6},${cy + 4} ${cx},${cy - 4} ${cx + 6},${cy + 4}`, st(col, 2.5) + (on ? '' : '; opacity: .3'));
const chevDown = (cx, cy, col) => pline(`${cx - 6},${cy - 4} ${cx},${cy + 4} ${cx + 6},${cy - 4}`, st(col, 2.5));
const svg = (w, h, label, inner) => `<svg role="img" aria-label="${label}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="display: block; width: ${w}px; height: ${h}px; background: #14110e; border-radius: 6px">${inner}</svg>`;
const cells3 = [6, 144, 282];

// ---- 1. level above the enemy ----
function levels(kind) {
  let s = '';
  const y = 24, h = 170, fy = y + h - 8;
  cells3.forEach((x, i) => {
    const cx = x + 66;
    s += room(x, y, 132, h, i === 0 ? { fill: C.dim } : {});
    s += i === 1 ? foe(cx - 15, fy) + foe(cx + 25, fy) : foe(cx + 5, fy, i === 0);
    const top = fy - 62;
    if (kind === 'A') s += i === 0 ? plate(cx, top, '?', C.mute) : i === 1 ? plate(cx, top, 'Lv 3–6', C.amber) : plate(cx, top, 'Lv 2', C.green);
    if (kind === 'B') s += i === 0 ? plate(cx, top, '?', C.mute) : i === 1 ? chevUp(cx - 14, top + 12, C.amber) + chevUp(cx, top + 12, C.amber) + chevUp(cx + 14, top + 12, C.amber, false) : chevDown(cx, top + 12, C.green);
    if (kind === 'C') {
      const bx = cx - 40, by = top + 10;
      s += rect(bx, by, 80, 6, `fill: ${C.ink}; stroke: #55627c; stroke-width: 1`, 3);
      if (i === 1) s += rect(bx + 20, by, 40, 6, `fill: ${C.amber}`, 3) + text(cx, by - 5, '3–6', `fill: ${C.amber}; font-weight: 600`);
      if (i === 2) s += rect(bx + 10, by, 10, 6, `fill: ${C.green}`, 3) + text(cx, by - 5, '2', `fill: ${C.green}; font-weight: 600`);
      if (i === 0) s += text(cx, by - 5, '?', 'font-weight: 600');
      s += poly(`${bx + 35},${by + 14} ${bx + 31},${by + 21} ${bx + 39},${by + 21}`, `fill: ${C.text}`);
    }
    s += text(cx, y + h + 20, ['Heard, not scouted', 'Scouted, low skill', 'Scouted, high skill'][i]);
  });
  if (kind === 'C') s += text(210, 232, 'White marker = Mara, level 4', `fill: ${C.text}`);
  if (kind === 'A') s += text(210, 232, 'Colour = how it compares with Mara, level 4', `fill: ${C.text}`);
  if (kind === 'B') s += text(210, 232, 'Arrows = levels above or below Mara. Faint = unsure', `fill: ${C.text}`);
  return svg(420, 244, 'Three rooms showing an enemy group at three states of knowledge', s);
}

// ---- 2. gear slots ----
const icons = {
  head: c => path('M -10 4 a 10 10 0 0 1 20 0 z', c) + line(-13, 5, 13, 5, c),
  body: c => poly('-14,-14 -6,-18 6,-18 14,-14 10,-6 7,-8 7,16 -7,16 -7,-8 -10,-6', c),
  weapon: c => line(-8, 26, 8, -26, c) + line(-11, 12, 1, 18, c),
  shield: c => path('M -13 -18 h 26 v 18 q 0 16 -13 22 q -13 -6 -13 -22 z', c),
  belt: c => rect(-24, -4, 48, 8, c, 2) + rect(-5, -6, 10, 12, c),
  legs: c => poly('-12,-16 12,-16 12,16 3,16 0,-4 -3,16 -12,16', c),
  feet: c => poly('-8,-7 -8,6 10,6 10,1 -1,1 -1,-7', c),
  hands: c => rect(-10, -6, 20, 12, c, 4),
  ring: c => circ(0, 0, 6, c),
  neck: c => pline('-6,-7 0,2 6,-7', c) + circ(0, 5, 3, c),
};
const figure = () => { const f = 'fill: #2b3447'; return circ(210, 52, 26, f) + rect(176, 84, 68, 96, f, 10) + rect(146, 88, 24, 84, f, 10) + rect(250, 88, 24, 84, f, 10) + rect(180, 184, 26, 96, f, 8) + rect(214, 184, 26, 96, f, 8); };
function slots(kind) {
  let s = figure();
  const worn = new Set(['head', 'weapon', 'belt']);
  if (kind === 'A') {
    const B = { head: [188, 30, 44, 44], neck: [240, 62, 22, 22], body: [188, 90, 44, 66], belt: [177, 160, 66, 22], legs: [188, 190, 44, 44], feet: [188, 246, 44, 22], weapon: [96, 84, 44, 88], shield: [280, 84, 44, 66], hands: [96, 180, 44, 22], ring: [150, 160, 22, 22], ring2: [248, 160, 22, 22] };
    for (const [k, [x, y, w, h]] of Object.entries(B)) {
      const on = worn.has(k), ik = k === 'ring2' ? 'ring' : k;
      s += rect(x, y, w, h, `fill: ${on ? '#3a3220' : '#1f2838'}; stroke: ${on ? C.gold : '#55627c'}; stroke-width: 1.5`, 3);
      const sc = { weapon: 1.4, neck: 0.85, ring: 0.9 }[ik] || 1;
      s += g(`translate(${x + w / 2} ${y + h / 2}) scale(${sc})`, icons[ik](st(on ? C.gold : '#7b88a3', 1.6)));
    }
  }
  if (kind === 'B') {
    const u = 20, S = {
      head: [180, 28, [[0, 0], [1, 0], [2, 0], [1, 1]]], neck: [250, 62, [[0, 0], [0, 1]]], body: [180, 98, [[0, 0], [2, 0], [0, 1], [1, 1], [2, 1]]],
      belt: [180, 160, [[0, 0], [1, 0], [2, 0]]], legs: [190, 190, [[0, 0], [1, 0], [0, 1], [1, 1]]], feet: [190, 240, [[0, 0], [0, 1], [1, 1]]],
      weapon: [100, 84, [[0, 0], [1, 0], [0, 1], [0, 2]]], shield: [282, 84, [[0, 0], [1, 0], [0, 1], [1, 1], [0, 2]]], hands: [100, 160, [[0, 0], [1, 0]]],
      ring: [152, 160, [[0, 0]]], ring2: [250, 160, [[0, 0]]] };
    for (const [k, [x, y, cs]] of Object.entries(S)) {
      const on = worn.has(k);
      for (const [a, b] of cs) s += rect(x + a * u, y + b * u, u, u, on ? `fill: #5a4a22; stroke: ${C.gold}; stroke-width: 1.5` : `fill: rgba(31,40,56,.85); stroke: #7b88a3; stroke-width: 1.2; stroke-dasharray: 3 3`);
    }
  }
  if (kind === 'C') {
    const P = { head: [210, 46, 1.9], neck: [258, 76, 1.3], body: [210, 122, 1.7], belt: [210, 172, 1.25], legs: [210, 216, 1.5], feet: [210, 264, 1.5], weapon: [118, 128, 1.5], shield: [302, 120, 1.5], hands: [118, 196, 1.3], ring: [160, 172, 1], ring2: [260, 172, 1] };
    for (const [k, [x, y, sc]] of Object.entries(P)) {
      const on = worn.has(k), ik = k === 'ring2' ? 'ring' : k;
      s += g(`translate(${x} ${y}) scale(${sc})`, icons[ik](on ? `fill: #5a4a22; stroke: ${C.gold}; stroke-width: 1.4; stroke-linejoin: round; stroke-linecap: round` : `fill: rgba(31,40,56,.7); stroke: #8a97b0; stroke-width: 1.2; stroke-dasharray: 3 2; stroke-linejoin: round; stroke-linecap: round`));
    }
  }
  s += text(210, 312, 'Gold = worn (helm, weapon, belt). Dashed or grey = empty', `fill: ${C.text}`);
  return svg(420, 326, 'Mara as a figure with gear slots over each body part', s);
}

// ---- 3. clutter and searched ----
function clutter(kind) {
  let s = text(210, 15, 'Not searched yet', `fill: ${C.text}`) + text(210, 159, 'Searched', `fill: ${C.text}`);
  [22, 166].forEach((y, r) => cells3.forEach((x, i) => {
    const h = 112, fy = y + h - 8, done = r === 1;
    if (kind === 'C') s += room(x, y, 132, h, done ? { strip: '#3b4a66' } : { stroke: C.gold, strip: C.gold, sw: [1, 1.8, 2.6][i] });
    else s += room(x, y, 132, h);
    if (kind === 'A') {
      const o = done ? 'opacity: .6' : '';
      let p = '';
      if (i === 1) p = crate(x + 22, fy, 20, done) + sack(x + 64, fy, done);
      if (i === 2) p = crate(x + 10, fy, 20, done) + crate(x + 34, fy, 20, done) + (done ? '' : crate(x + 22, fy - 20, 20)) + barrel(x + 62, fy) + sack(x + 96, fy, done) + crate(x + 106, fy, 18, done);
      if (i === 0) p = line(x + 4, y + 22, x + 22, y + 4, st('#55627c', 1)) + line(x + 4, y + 12, x + 12, y + 4, st('#55627c', 1));
      s += g('translate(0 0)', p, o);
    }
    if (kind === 'B') {
      const bx = x + 112, by = y + 18;
      s += circ(bx, by, 11, `fill: ${C.ink}; stroke: ${done ? '#55627c' : C.gold}; stroke-width: 1.5`);
      s += done ? tick(bx, by, C.mute) : mag(bx - 1, by - 1, C.gold, 1.8);
      for (let k = 0; k < 3; k++) s += circ(x + 78 + k * 9, by, 3, k <= i && !done ? `fill: ${C.gold}` : `fill: none; stroke: #55627c; stroke-width: 1.2`);
    }
    if (r === 1) s += text(x + 66, 294, ['Bare', 'Ordinary', 'Cluttered'][i]);
  }));
  return svg(420, 300, 'Six rooms: bare, ordinary and cluttered, before and after searching', s);
}

// ---- 4. intuition ----
function hunch(kind) {
  const fy = 182;
  let s = room(10, 40, 195, 150) + room(215, 40, 195, 150, { fill: C.dim }) + rect(198, 122, 24, 60, 'fill: #8a6a2a');
  s += crate(150, fy) + crate(172, fy) + crate(161, fy - 20) + hero(84, fy);
  if (kind === 'A') {
    s += elli(84, 96, 22, 16, `fill: ${C.text}`) + circ(92, 116, 3.5, `fill: ${C.text}`) + circ(89, 122, 2, `fill: ${C.text}`) + mag(83, 95, '#1b2230', 2.4);
    s += circ(232, 57, 10, `fill: ${C.ink}; stroke: ${C.gold}; stroke-width: 1.2`) + path('M 228 57 h 8 m -3 -3 l 3 3 l -3 3', st(C.gold, 1.6));
    const L = [[22, 'Worth a search'], [150, 'Nothing here'], [270, 'Something that way']];
    L.forEach(([x, t], i) => {
      s += circ(x, 222, 10, `fill: ${C.text}`);
      s += i === 0 ? mag(x - 1, 221, '#1b2230', 2) : i === 1 ? mag(x - 1, 221, '#1b2230', 2) + line(x - 7, 229, x + 7, 215, st(C.red, 2.2)) : path(`M ${x - 5} 222 h 10 m -4 -4 l 4 4 l -4 4`, st('#1b2230', 2));
      s += text(x + 16, 226, t, `text-anchor: start; fill: ${C.text}`);
    });
  }
  if (kind === 'B') {
    s += rect(26, 80, 118, 26, `fill: ${C.text}`, 8) + poly('78,105 90,105 84,116', `fill: ${C.text}`) + text(85, 97, 'Worth a search.', 'fill: #1b2230; font-style: italic; font-size: 12px; font-weight: 600');
    s += text(210, 218, 'She says the line, it fades after a few seconds,', `fill: ${C.text}`) + text(210, 234, 'and the log keeps it.', `fill: ${C.text}`);
  }
  if (kind === 'C') {
    s += spark(158, 148, 7) + spark(186, 136, 5) + spark(176, 160, 4);
    s += pline('228,140 236,150 228,160', st(C.gold, 2.5)) + pline('240,140 248,150 240,160', st(C.gold, 2.5) + '; opacity: .6') + pline('252,140 260,150 252,160', st(C.gold, 2.5) + '; opacity: .3');
    s += spark(24, 222, 6) + text(36, 226, 'Glint = worth a search', `text-anchor: start; fill: ${C.text}`);
    s += pline('206,216 212,222 206,228', st(C.gold, 2.2)) + text(220, 226, 'Arrows at a door = that way', `text-anchor: start; fill: ${C.text}`);
    s += text(210, 242, 'No glint after a hunch = nothing here');
  }
  return svg(420, 250, 'Mara in a room with a hunch about it and about the next room', s);
}

// ---- 5. room function ----
const furnace = (cx, fy, k = 1) => g(`translate(${cx} ${fy}) scale(${k})`, rect(-6, -150, 12, 72, 'fill: #4a3a35') + rect(-28, -80, 56, 80, 'fill: #4a3a35; stroke: #8a6a5a; stroke-width: 1.5', 10) + rect(-14, -42, 28, 24, `fill: ${C.red}`, 4) + line(-8, -30, 8, -30, st(C.gold, 2)));
const bunk = (cx, fy, one = false) => rect(cx - 34, fy - (one ? 30 : 70), 4, one ? 30 : 70, `fill: ${C.woodL}`) + rect(cx + 30, fy - (one ? 30 : 70), 4, one ? 30 : 70, `fill: ${C.woodL}`) + (one ? '' : rect(cx - 34, fy - 62, 68, 10, 'fill: #5a6b8c') + rect(cx - 30, fy - 68, 16, 6, 'fill: #c9d2e3', 2)) + rect(cx - 34, fy - 26, 68, 10, 'fill: #5a6b8c') + rect(cx - 30, fy - 32, 16, 6, 'fill: #c9d2e3', 2);
const shelves = (cx, fy) => [70, 46, 22].map((d, i) => line(cx - 38, fy - d, cx + 38, fy - d, st(C.woodL, 3)) + [-28, -10, 8, 24].map((o, j) => (i + j) % 3 === 2 ? '' : rect(cx + o, fy - d - 13, 10, 12, `fill: ${[C.teal, C.amber, '#b9c2d3'][(i + j) % 3]}; opacity: .8`, 2)).join('')).join('');
const plaque = (x, y, kind) => circ(x, y, 13, `fill: ${C.ink}; stroke: ${C.mute}; stroke-width: 1.2`) + g(`translate(${x} ${y})`, kind === 0 ? path('M 0 -7 C 5 -2 6 2 0 7 C -6 2 -5 -2 0 -7 z', `fill: ${C.amber}`) : kind === 1 ? rect(-7, 0, 14, 4, `fill: ${C.text}`) + rect(-7, -4, 5, 4, `fill: ${C.text}`) : rect(-5, -3, 10, 9, `fill: ${C.teal}`, 2) + rect(-4, -6, 8, 3, `fill: ${C.text}`));
function kinds(kind) {
  let s = '';
  const y = 20, h = 180, fy = y + h - 8;
  cells3.forEach((x, i) => {
    const cx = x + 66;
    if (kind === 'B') { s += room(x, y, 132, h, { fill: ['#3b2b2a', '#27334d', '#2a3a30'][i] }) + plaque(x + 22, y + 22, i); }
    else s += room(x, y, 132, h);
    if (kind === 'A') s += i === 0 ? furnace(cx, fy) : i === 1 ? bunk(cx, fy) : shelves(cx, fy);
    if (kind === 'C') {
      let p = '';
      if (i === 0) { for (let r = 0; r < 8; r++) { p += line(x + 2, y + 20 + r * 20, x + 130, y + 20 + r * 20, st('#a8705a', 1)); for (let c = 0; c < 4; c++) p += line(x + 18 + c * 32 + (r % 2) * 16, y + r * 20, x + 18 + c * 32 + (r % 2) * 16, y + 20 + r * 20, st('#a8705a', 1)); } }
      if (i === 1) for (let c = 1; c < 6; c++) p += line(x + c * 22, y + 2, x + c * 22, fy, st('#7f93c2', 1));
      if (i === 2) for (let r = 1; r < 5; r++) p += line(x + 2, y + r * 34, x + 130, y + r * 34, st('#7fae8f', 1)) + [20, 64, 108].map(o => line(x + o, y + r * 34, x + o, y + r * 34 + 8, st('#7fae8f', 1))).join('');
      s += g('translate(0 0)', p, 'opacity: .35');
      s += i === 0 ? furnace(cx, fy, 0.55) : i === 1 ? bunk(cx, fy, true) : crate(cx - 30, fy) + crate(cx - 6, fy) + sack(cx + 30, fy);
    }
    s += text(cx, y + h + 20, kind === 'A' ? ['Furnace', 'Dormitory', 'Larder'][i] : ['Fire and heat', 'Living', 'Stores'][i]);
  });
  s += text(210, 240, kind === 'A' ? 'One look per room: 34 looks to draw' : 'One look per family: about six to draw', `fill: ${C.text}`);
  return svg(420, 250, 'Three rooms recognisable by their function without a name', s);
}

// ---- pages ----
const H = "font-family: 'Chakra Petch', sans-serif";
const para = (label, body) => `<div><span style="font-size: 11px; letter-spacing: .08em; text-transform: uppercase; color: ${C.mute}">${label}</span><br>${body}</div>`;
const card = (letter, name, pic, rows, pick) => `<div style="width: 460px; box-sizing: border-box; padding: 20px; background: ${C.panel}; border: 1px solid ${pick ? C.gold : C.line}; border-radius: 10px; display: flex; flex-direction: column; gap: 14px">
<div style="display: flex; align-items: baseline; gap: 10px"><span style="${H}; font-weight: 700; font-size: 22px; color: ${C.gold}">${letter}</span><span style="${H}; font-weight: 600; font-size: 19px">${name}</span>${pick ? `<span style="margin-left: auto; font-size: 11px; letter-spacing: .08em; text-transform: uppercase; color: ${C.gold}">My pick</span>` : ''}</div>
${pic}
${rows.map(([l, b]) => para(l, b)).join('\n')}
</div>`;
const page = (file, title, sub, h, cards, oni, rec) => {
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${title}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Chakra+Petch:wght@600;700&family=IBM+Plex+Sans:wght@400;500;600&display=swap">
<style>
body{margin:0}
</style>
</helmet>
<div style="width: 1520px; min-height: ${h}px; box-sizing: border-box; padding: 44px 46px; background: ${C.bg}; color: ${C.text}; font-family: ${F}; font-size: 14px; line-height: 1.45; display: flex; flex-direction: column; gap: 26px">
<div>
<h1 style="margin: 0; ${H}; font-size: 34px">${title}</h1>
<div style="margin-top: 8px; font-size: 16px; color: ${C.mute}; max-width: 1100px">${sub}</div>
</div>
<div style="display: flex; gap: 24px; align-items: stretch">
${cards.join('\n')}
</div>
<div style="display: flex; gap: 24px; align-items: stretch">
<div style="flex: 1 1 0; min-width: 0; box-sizing: border-box; padding: 16px 20px; border: 1px dashed #56617a; border-radius: 10px">${para('What Oxygen Not Included does', oni)}</div>
<div style="flex: 1 1 0; min-width: 0; box-sizing: border-box; padding: 16px 20px; border: 1px solid ${C.gold}; border-radius: 10px">${para('Recommendation', rec)}</div>
</div>
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":1520,"height":${h}}}'>
class Component extends DCLogic {
renderVals() { return {}; }
}
</script>
</body>
</html>
`;
  writeFileSync(OUT + file, html);
  return html.length;
};

const sizes = {};
sizes.Main = page('Main.dc.html', '1. Enemy level, shown above the enemy',
  'Today the room prints “About level 3 to 6” under its name. Each option moves that to a mark above the group and shows the same three rooms: one only heard, one scouted roughly, one scouted well.', 1250, [
  card('A', 'Number plate', levels('A'), [
    ['How it reads', 'A small plate over the group holds the level or the range. Its colour compares the top of the range with Mara: green below her, amber around her, red above.'],
    ['Seen in', 'World of Warcraft nameplates. Lord of the Rings Online colours the name by level gap, from grey through white to red and purple.'],
    ['Watch out', 'Colour alone fails for colour-blind players, so the number has to stay. A wide range such as 3 to 6 is one colour for two very different fights.'],
  ], true),
  card('B', 'Danger arrows, no number', levels('B'), [
    ['How it reads', 'Arrows up or down say how far the group is above or below Mara. Faint arrows are the part scouting has not settled. The number appears on hover.'],
    ['Seen in', 'The skull beside an enemy that is far above you: World of Warcraft, Borderlands, Dragon Age: The Veilguard.'],
    ['Watch out', 'Fastest to read, and it hides the number the scouting skill exists to sharpen. It also needs a rule for how many levels one arrow means.'],
  ]),
  card('C', 'Range bar with Mara on it', levels('C'), [
    ['How it reads', 'A short bar is the level scale. The filled part is what scouting knows, and it narrows as the skill grows. A white marker shows where Mara stands.'],
    ['Seen in', 'No close match that I know of. It is built for this game’s scouting, where the estimate is a range.'],
    ['Watch out', 'The most informative and the busiest. With several groups on screen it is a lot of small bars. Unproven, so it would need a play test.'],
  ]),
], 'Nothing equivalent. Creatures have no level, and nothing is drawn above them until you hover or select one, which opens a card with its details. Duplicants do get small icons above their heads for needs and moods. (The hover card is from memory.)',
  'A, with one rule added: the plate is drawn only while the room is in sight or scouted, and a heard-only room shows “?”. It is the convention players already know, and it keeps the number that scouting improves. C is worth a second look if scouting skill ends up feeling invisible.');

sizes.Slots = page('Slots.dc.html', '2. Gear slots shaped like the gear',
  'Today every slot is a labelled box with an icon. Each option keeps the slots over the matching part of Mara and drops the labels. The helm, the weapon and the belt are worn; the rest are empty.', 1340, [
  card('A', 'Boxes sized to the gear', slots('A'), [
    ['How it reads', 'Each slot is a box the size of what goes in it, tall for a weapon, wide for a belt, with a faint drawing of the item inside until something is worn.'],
    ['Seen in', 'Diablo II and Path of Exile: the weapon slot is tall, the belt slot is wide, and an empty slot shows a ghost of the item. (From memory.)'],
    ['Watch out', 'The safest and the least distinctive. The boxes do not teach the pack shapes, because a box is not the shape the item takes in the pack.'],
  ]),
  card('B', 'The pack shape as the socket', slots('B'), [
    ['How it reads', 'Each slot is drawn in pack cells, in the shape that family takes in the pack. Empty slots show the family’s first shape dashed; a worn item shows its own shape filled.'],
    ['Seen in', 'No game I know does this. Backpack Hero and Resident Evil 4 use shapes in the pack only.'],
    ['Watch out', 'Shapes within a family do not nest today: the lamp cap does not fit inside the colander’s shape. So the socket must change with the item worn, or the families need redrawing to nest.'],
  ], true),
  card('C', 'Outlines of the objects, no boxes', slots('C'), [
    ['How it reads', 'No boxes at all. A dashed outline of a helmet sits on the head, a shield on the off hand, boots on the feet. Worn gear fills its outline.'],
    ['Seen in', 'Dark Souls and Elden Ring draw a ghost of the item type in an empty slot. Drawing it straight on the figure goes one step further. (From memory.)'],
    ['Watch out', 'Reads best with real art and worst with stand-ins. Small targets such as rings need a larger invisible hit area, and drop feedback is harder without a box.'],
  ]),
], 'Nothing equivalent. A duplicant has no figure to dress: its suit and clothing are rows in its details panel. (From memory.)',
  'B, because it is what you asked for and it teaches the shape language: you learn that the three-wide piece is headgear by seeing it on her head. It needs one decision from you first, on whether a family’s shapes should nest. A is the fallback if that turns out to cost too much.');

sizes.RoomState = page('RoomState.dc.html', '3. Clutter and searched, shown and not written',
  'Today the room prints “Cluttered · Searched”. Each option shows the same six rooms: bare, ordinary and cluttered, before a search on top and after it below.', 1310, [
  card('A', 'Things in the room', clutter('A'), [
    ['How it reads', 'Clutter is drawn: nothing, a couple of things, a pile. Searching changes the things themselves: lids off, sacks emptied, the pile lower and dimmer.'],
    ['Seen in', 'This War of Mine: piles shrink and debris crumbles as it is worked. Chests that stay open in Diablo and most dungeon games.'],
    ['Watch out', 'The most natural, and the state lives in the art, so it must be redrawn when the graphics change. A bare room that was searched looks the same as one that was not.'],
  ]),
  card('B', 'A badge in the corner', clutter('B'), [
    ['How it reads', 'A small magnifier with one to three dots says how much there is to find. After the search it becomes a grey tick.'],
    ['Seen in', 'Map legends in Metroid and Hollow Knight, and status icons in colony games. (From memory.)'],
    ['Watch out', 'Survives any change of graphics and works at any zoom, and it is still an icon to learn, one step from the words it replaces.'],
  ]),
  card('C', 'The floor line changes colour', clutter('C'), [
    ['How it reads', 'A room with something left to find has a gold floor line and outline, heavier for more clutter. Once searched it turns the plain blue of a finished room.'],
    ['Seen in', 'Resident Evil 2 and 3 remakes: a room is red on the map until all its loot is taken, then blue.'],
    ['Watch out', 'The easiest to read across a whole floor and independent of the art. Outline colour is already used for the selected room and for camps, so the colours need care.'],
  ], true),
], 'Loose material lies on the floor as objects, so a cluttered spot looks cluttered. Work that is ordered shows as an icon on the tile until it is done. Nothing about a room’s state is written on the map. (From memory.)',
  'C for searched, with A’s props for clutter. The floor line answers “is there anything left here” for the whole floor at a glance and does not depend on the art you plan to change. Props show clutter for free once rooms have furniture, and they can be redrawn later without touching the rule.');

sizes.Intuition = page('Intuition.dc.html', '4. Intuition, shown on Mara',
  'Today a hunch is a line of italic text printed inside the room. Each option shows Mara getting “worth a search” about her room, and “something good that way” about the next.', 1250, [
  card('A', 'Thought bubble with a sign', hunch('A'), [
    ['How it reads', 'A bubble pops above Mara with one of three signs, then fades. A small mark stays on the room it was about, so the hunch is not lost.'],
    ['Seen in', 'The Sims, RimWorld and Oxygen Not Included all put a picture bubble above a character’s head.'],
    ['Watch out', 'Three signs to learn. The bubble shows only while she is on screen, so the mark left on the room has to carry it afterwards.'],
  ], true),
  card('B', 'She says it', hunch('B'), [
    ['How it reads', 'The words stay, and move from the room to a speech bubble above her head for a few seconds. The log keeps the line.'],
    ['Seen in', 'Don’t Starve: the character says a short line above their head when they look at something. Darkest Dungeon barks.'],
    ['Watch out', 'Nothing to learn, and it gives her a voice. It is still text, it needs translating, and it is gone if you were looking elsewhere.'],
  ]),
  card('C', 'The room shows it', hunch('C'), [
    ['How it reads', 'No bubble. Things worth searching glint. A hunch about another room is a row of arrows pulsing at the door that leads there.'],
    ['Seen in', 'The glint on items in Resident Evil and Zelda. Detective-sense highlights in the Batman: Arkham games. (From memory.)'],
    ['Watch out', 'The most elegant when it works. “Nothing here” has no picture, only the lack of one, and the player cannot tell a hunch from decoration without being taught.'],
  ]),
], 'Duplicants show small picture icons above their heads for needs and moods such as hungry, stressed or too hot, and the player is expected to act on them. They do not speak in words. (Their position above the head is from memory.)',
  'A, as you suggested, plus the mark that stays on the room. It matches the bubbles the audience layer will want later for crowd reactions, so one bubble system can serve both. I would use B’s spoken line only for rare moments, such as her first hunch.');

sizes.RoomKinds = page('RoomKinds.dc.html', '5. Rooms without names',
  'Today each room prints its name: Furnace, Dormitory, Larder. Each option removes the name from the map and keeps it for hover and for the room panel. The same three rooms are shown.', 1250, [
  card('A', 'One big object per room', kinds('A'), [
    ['How it reads', 'Each kind of room has one large object on its back wall that says what it is: a furnace, bunks, shelves.'],
    ['Seen in', 'Fallout Shelter: no room is labelled, each is known by what stands in it. (From memory.)'],
    ['Watch out', 'There are 34 room names today, so 34 objects to draw, and several are hard to tell apart as silhouettes: store, larder and loading bay.'],
  ]),
  card('B', 'Colour and a small sign', kinds('B'), [
    ['How it reads', 'Rooms are grouped into about six families. A family tints the wall and puts a small round sign where the name used to be.'],
    ['Seen in', 'The base view in XCOM and the room signs in Two Point Hospital. Oxygen Not Included tints rooms by type in its room overlay. (From memory.)'],
    ['Watch out', 'Cheapest, and readable when zoomed far out. It is an icon in place of a word, so it gains the least of the three.'],
  ]),
  card('C', 'Six families, each with a wall and a few props', kinds('C'), [
    ['How it reads', 'The same six families, drawn as a place: brick and a stove for fire rooms, panelling and a cot for living rooms, rails and crates for stores.'],
    ['Seen in', 'This War of Mine and Fallout Shelter both read as places with no signs. Dead Cells builds areas from a small kit per biome. (From memory.)'],
    ['Watch out', 'Six kits is an afternoon of stand-in drawing, not a month. Two rooms of one family look alike until real art arrives, which is acceptable for a prototype.'],
  ], true),
], 'The map never names a room. You know a room by the machines in it, and the game decides its type from those. The room overlay, opened with F11, outlines enclosed rooms and shows what each one counts as. (Tints and labels in the overlay are from memory.)',
  'C. Thirty-four names carry no meaning in play today, and six families can start to: stores are cluttered more often, fire rooms are hot, living rooms make good camps. That gives the look a job. The props in C are also the clutter props from board 3, so one set of drawings serves both.');


// ---- 1b. a plate per enemy, read by Perception ----
function perEnemy() {
  let s = '';
  const y = 24, h = 170, fy = y + h - 8;
  const big = (cx, inner) => g(`translate(${cx} ${fy}) scale(1.25) translate(${-cx} ${-fy})`, inner);
  cells3.forEach((x, i) => {
    const cx = x + 66;
    s += room(x, y, 132, h);
    if (i === 0) s += foe(cx - 22, fy) + foe(cx + 24, fy) + plate(cx - 22, fy - 58, '?', C.mute) + plate(cx + 24, fy - 58, '?', C.mute);
    if (i === 1) s += foe(cx - 42, fy) + foe(cx - 2, fy) + big(cx + 40, foe(cx + 40, fy)) + plate(cx - 42, fy - 58, '3–5', C.amber) + plate(cx - 2, fy - 58, '4', C.amber) + plate(cx + 40, fy - 68, '?', C.mute);
    if (i === 2) s += foe(cx - 22, fy) + foe(cx + 24, fy) + plate(cx - 22, fy - 58, '2', C.green) + plate(cx + 24, fy - 58, '6', C.red);
    s += text(cx, y + h + 20, ['In sight, none read', 'Partly read', 'Scouted, all read'][i]);
  });
  s += text(210, 232, 'Colour compares each one with Mara, level 4', `fill: ${C.text}`);
  return svg(420, 244, 'Three rooms where each enemy carries its own level plate', s);
}
const box = (title, body, pick) => `<div style="box-sizing: border-box; padding: 12px 14px; border: 1px solid ${pick ? C.gold : C.line}; border-radius: 8px; background: ${C.ink}; display: flex; flex-direction: column; gap: 8px"><div style="display: flex; align-items: baseline; gap: 10px"><span style="${"font-family: 'Chakra Petch', sans-serif"}; font-weight: 600; font-size: 16px">${title}</span>${pick ? `<span style="margin-left: auto; font-size: 11px; letter-spacing: .08em; text-transform: uppercase; color: ${C.gold}">My pick</span>` : ''}</div>${body}</div>`;
const cell = (t, col) => `<div style="padding: 4px 8px; border-top: 1px solid ${C.line}; color: ${col || C.text}">${t}</div>`;
const readTable = `<div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); font-size: 13px"><div style="padding: 4px 8px; color: ${C.mute}">Creature (hard to read)</div><div style="padding: 4px 8px; color: ${C.mute}">Reading 2</div><div style="padding: 4px 8px; color: ${C.mute}">Reading 5</div>${[['Tunnel rat (1)', 'range', 'exact'], ['Drain slime (2)', 'range', 'exact'], ['Steam imp (4)', '?', 'range'], ['Vault warden (5)', '?', 'range']].map(([a, b, c]) => cell(a) + cell(b, b === '?' ? C.mute : C.amber) + cell(c, c === 'exact' ? C.green : C.amber)).join('')}</div>`;
const tipRow = (l, v, col) => `<div style="display: flex; justify-content: space-between; gap: 12px; padding: 5px 12px; border-top: 1px solid ${C.line}"><span style="color: ${C.mute}">${l}</span><span style="color: ${col || C.text}; font-weight: 500">${v}</span></div>`;
const tip = (name, kindLine, lv, lvCol, rows, foot) => `<div style="box-sizing: border-box; background: ${C.ink}; border: 1px solid ${lvCol}; border-radius: 8px; overflow: hidden; font-size: 13px"><div style="padding: 10px 12px; display: flex; align-items: flex-start; gap: 10px"><div style="flex-grow: 1; min-width: 0"><div style="${"font-family: 'Chakra Petch', sans-serif"}; font-weight: 600; font-size: 16px">${name}</div><div style="color: ${C.mute}">${kindLine}</div></div><div style="flex-shrink: 0; padding: 2px 10px; border: 1.5px solid ${lvCol}; border-radius: 999px; color: ${lvCol}; font-weight: 600">${lv}</div></div>${rows.join('')}<div style="padding: 8px 12px; border-top: 1px solid ${C.line}; color: ${C.mute}">${foot}</div></div>`;
const plain = (title, body, pick) => `<div style="width: 460px; box-sizing: border-box; padding: 20px; background: ${C.panel}; border: 1px solid ${pick ? C.gold : C.line}; border-radius: 10px; display: flex; flex-direction: column; gap: 14px"><div style="${"font-family: 'Chakra Petch', sans-serif"}; font-weight: 600; font-size: 19px">${title}</div>${body}</div>`;
sizes.Levels2 = page('Levels2.dc.html', '1b. A level plate per enemy, read by Perception',
  'From your comment on board 1: option A, with a plate on each enemy, a rule for when Mara cannot tell a level, and a tooltip that shows more once a room is scouted.', 1340, [
  plain('On the map', perEnemy() + [
    ['How it reads', 'Each enemy carries its own plate: an exact level, a range, or “?” when she cannot tell. A group can be partly read, as in the middle room.'],
    ['Seen in', 'World of Warcraft puts a nameplate with a level on every enemy, and shows a skull in place of the level when it is too far above you. (Skull from memory.)'],
    ['Watch out', 'Groups hold one or two enemies today, so plates fit. From four up they would collide; then the plates would shrink to the number alone.'],
  ].map(([l, b]) => para(l, b)).join('\n')),
  plain('How she reads a level', `<div>Mara’s <b>reading</b> is her Perception, plus her scouting skill once she has scouted the room. Two ways to use it:</div>` +
    box('A. Each creature is hard to read by some amount', `<div>Every kind of creature gets a number. Reading at least that number gives a range. Two more gives the exact level. Less gives “?”.</div>${readTable}<div style="color: ${C.mute}">Reading 2 is bare Perception. Reading 5 is the lamp cap plus scouting skill 2.</div>`, true) +
    box('B. Too far above her to read', `<div>No new numbers. An enemy more than her reading in levels above Mara shows “?”. Everything else shows its level.</div>`) +
    para('Watch out', 'A adds one number per creature to tune and gives the lamp cap and scouting a second use. B is simpler, but on one floor levels rarely differ by more than two, so “?” would almost never appear.')),
  plain('Enemy tooltip, on hover', tip('Steam imp', 'Hunts: follows sight and noise', 'Lv 5', C.amber, [tipRow('Health', '42'), tipRow('Attack', '8'), tipRow('Experience', '20'), tipRow('Against Mara', '1 level above her', C.amber)], 'Scouted. Reading 5 against 4: exact.') +
    tip('Vault warden', 'Sits: never leaves its room', 'Lv ?', C.mute, [tipRow('Health', '?', C.mute), tipRow('Attack', '?', C.mute)], 'Too hard to read. Scout the room or raise Perception.') +
    tip('Something is here', 'Seen, not scouted', '?', C.mute, [], 'Scout the room to learn what it is.') +
    para('How it reads', 'The same full card as items: name, one line on how it behaves, the level plate, then numbers. Anything she has not read shows “?”, and the last line says why.')),
], 'Nothing equivalent. Creatures have no level and nothing is drawn above them; their details are in a card when you hover or select one. That card is the closest thing to the tooltip here. (From memory.)',
  'Rule A. It makes Perception do something you can feel: with bare senses the dangerous creatures are the ones you cannot read, and the lamp cap or a scouted room turns “?” into a number. It also keeps the existing scouting skill, which today only narrows a range. The four numbers in the table are examples, not tuned.');

// ---- 6. room actions ----
const AI = {
  search: c => circ(-2, -2, 5, c) + line(2, 2, 7, 7, c),
  pick: c => line(-6, 7, 4, -3, c) + path('M -4 -7 q 9 0 11 9', c),
  planks: c => line(-7, -5, 7, -5, c) + line(-7, 0, 7, 0, c) + line(-7, 5, 7, 5, c) + line(-4, 7, 4, -7, c),
  tent: c => pline('-8,6 0,-6 8,6', c) + line(-8, 6, 8, 6, c) + line(0, -1, 0, 6, c),
  eye: c => path('M -8 0 q 8 -8 16 0 q -8 8 -16 0 z', c) + circ(0, 0, 2, c),
  go: c => line(-7, 0, 6, 0, c) + pline('2,-4 6,0 2,4', c),
  stop: c => line(-5, -5, 5, 5, c) + line(5, -5, -5, 5, c),
};
const lt = (x, y, t, s = '') => text(x, y, t, `text-anchor: start; ${s}`);
const dot = (cx, cy, icon, col, o = {}) => circ(cx, cy, o.r || 12, `fill: ${C.ink}; stroke: ${col}; stroke-width: ${o.sw || 1.6}${o.dash ? '; stroke-dasharray: 3 3' : ''}`) + g(`translate(${cx} ${cy}) scale(${o.sc || 0.85})`, AI[icon](st(col, 1.8)));
const ring = (cx, cy) => circ(cx, cy, 12, `fill: ${C.ink}; stroke: #55627c; stroke-width: 3`) + path(`M ${cx} ${cy - 12} a 12 12 0 1 1 -11.4 8.3`, st(C.gold, 3)) + g(`translate(${cx} ${cy}) scale(0.7)`, AI.stop(st(C.text, 2)));
const badge = (cx, cy, n) => circ(cx, cy, 8, `fill: ${C.gold}`) + text(cx, cy + 4, n, `fill: ${C.ink}; font-weight: 600`);
const rubble = (cx, fy) => poly(`${cx - 14},${fy} ${cx - 9},${fy - 12} ${cx - 2},${fy - 9} ${cx + 1},${fy}`, 'fill: #6c7280') + poly(`${cx - 3},${fy} ${cx + 2},${fy - 18} ${cx + 10},${fy - 13} ${cx + 14},${fy}`, 'fill: #838a99') + poly(`${cx - 8},${fy - 10} ${cx - 3},${fy - 22} ${cx + 4},${fy - 17} ${cx + 1},${fy - 9}`, 'fill: #5b6170');
function actScene(o = {}) {
  const fy = 160;
  let s = room(6, 28, 56, 140, { fill: C.dim }) + room(358, 28, 56, 140, o.rightLit ? {} : { fill: C.dim });
  s += rect(70, 176, 280, 34, `fill: ${C.dim}; stroke: ${C.edge}; stroke-width: 1.5`, 4);
  s += room(70, 28, 280, 140, o.sel ? { stroke: C.gold, sw: 2 } : {});
  s += rect(62, 118, 8, 42, `fill: ${C.room}`) + rect(350, 118, 8, 42, `fill: ${C.room}`);
  s += pline('244,168 250,171 246,173 252,176', st('#8a97b0', 1.5));
  s += crate(92, fy, 20, true) + crate(116, fy, 20, true) + barrel(262, fy) + crate(284, fy, 20) + sack(322, fy);
  s += rubble(66, fy) + hero(200, fy);
  if (o.rightLit) s += crate(376, fy, 20);
  return s;
}
function actions(kind) {
  let s = actScene({ sel: kind === 'B', rightLit: kind === 'C' });
  if (kind === 'A') {
    s += dot(162, 118, 'tent', C.text) + text(162, 144, '2 supplies', 'font-size: 10px');
    s += ring(296, 104);
    s += dot(354, 96, 'planks', C.text) + text(354, 114, '8 s', 'font-size: 10px');
    s += dot(250, 172, 'pick', C.text) + lt(268, 176, '20 s', 'font-size: 10px');
    s += dot(66, 96, 'pick', C.gold, { sw: 2.2 }) + text(66, 114, '40 s', `font-size: 10px; fill: ${C.gold}`);
    s += rect(84, 38, 196, 56, `fill: ${C.ink}; stroke: ${C.gold}; stroke-width: 1.2`, 5);
    s += lt(94, 54, 'Clear the rubble', `fill: ${C.text}; font-weight: 600`) + lt(94, 70, 'By hand: 40 s, 40 stamina', 'font-size: 10px') + lt(94, 85, 'Pickaxe: 10 s, 20 stamina, 1 use', 'font-size: 10px');
    s += dot(70, 250, 'search', C.text) + text(70, 282, 'Can do', '');
    s += dot(210, 250, 'pick', C.amber, { dash: true }) + text(210, 282, 'No tool: slower', '');
    s += ring(350, 250) + text(350, 282, 'Running: × stops it', '');
    s += text(210, 312, 'On a phone, the first tap shows the cost and the second does it', `fill: ${C.text}`);
  }
  if (kind === 'B') {
    s += rect(50, 134, 34, 30, `fill: none; stroke: ${C.gold}; stroke-width: 1.5; stroke-dasharray: 3 3`, 4);
    s += rect(6, 222, 408, 102, `fill: ${C.panel}; stroke: ${C.line}; stroke-width: 1`, 6);
    const B = [['S', 'search', 'Search', '6 s', '8 stamina'], ['C', 'tent', 'Camp', '2 supplies', ''], ['Q', 'pick', 'Clear west', '40 s', '40 stamina'], ['E', 'planks', 'Block east', '8 s', '1 crate'], ['X', 'pick', 'Knock below', '20 s, 1 use', '30 stamina']];
    B.forEach(([k, ic, name, c1, c2], i) => {
      const x = 13 + i * 80, y = 232, on = i === 2, col = on ? C.gold : '#7b88a3';
      s += rect(x, y, 74, 82, `fill: ${on ? '#3a3220' : C.ink}; stroke: ${col}; stroke-width: ${on ? 2 : 1.2}`, 6);
      s += lt(x + 7, y + 14, k, `font-size: 10px; font-weight: 600; fill: ${col}`);
      s += g(`translate(${x + 37} ${y + 22})`, AI[ic](st(on ? C.gold : C.text, 1.8)));
      s += text(x + 37, y + 48, name, `fill: ${C.text}; font-weight: 600`) + text(x + 37, y + 62, c1, 'font-size: 10px') + text(x + 37, y + 75, c2, 'font-size: 10px');
    });
  }
  if (kind === 'C') {
    const tgt = (x, y, w, h) => rect(x, y, w, h, `fill: none; stroke: ${C.gold}; stroke-width: 1.5; stroke-dasharray: 3 3`, 4);
    s += tgt(50, 134, 34, 30) + badge(66, 122, '1');
    s += badge(296, 118, '2');
    s += tgt(232, 164, 36, 16) + badge(250, 190, '3');
    s += badge(386, 124, '4');
    s += lt(8, 236, 'Orders, in turn', `fill: ${C.text}; font-weight: 600`);
    ['Clear the rubble', 'Search this room', 'Knock through below', 'Search next door'].forEach((t, i) => {
      const y = 244 + i * 20;
      s += rect(8, y, 190, 17, `fill: ${C.ink}; stroke: ${C.line}; stroke-width: 1`, 4) + text(18, y + 12.5, String(i + 1), `fill: ${C.gold}; font-weight: 600`) + lt(30, y + 12.5, t, `fill: ${C.text}; font-size: 10px`) + g(`translate(188 ${y + 8.5}) scale(0.5)`, AI.stop(st(C.mute, 2.4)));
    });
    s += lt(214, 250, 'Tools', `fill: ${C.text}; font-weight: 600`);
    [['go', 'G'], ['eye', 'V'], ['search', 'S'], ['pick', 'D'], ['planks', 'B'], ['tent', 'C'], ['stop', 'X']].forEach(([ic, k], i) => {
      const x = 214 + i * 29, on = ic === 'pick', col = on ? C.gold : '#7b88a3';
      s += rect(x, 260, 26, 26, `fill: ${on ? '#3a3220' : C.ink}; stroke: ${col}; stroke-width: ${on ? 2 : 1.2}`, 5) + g(`translate(${x + 13} 273) scale(0.75)`, AI[ic](st(on ? C.gold : C.text, 2))) + text(x + 13, 300, k, `font-size: 10px; fill: ${col}`);
    });
    s += lt(214, 318, 'Dig is picked: its targets light up', 'font-size: 10px');
  }
  return svg(420, 330, 'Mara in a storeroom with rubble to the west, an open door east and a cracked wall below', s);
}
sizes.Actions = page('Actions.dc.html', '6. Room actions',
  'Today a selected room opens a side panel: lines of text, buttons such as “Search room (6s, 8 stamina)”, and a row of small chips for every wall and door. Each option shows the same moment: Mara in a storeroom with a search half done, rubble in the west door, an open door east and a wall below that she could knock through.', 1480, [
  card('A', 'On the things themselves', actions('A'), [
    ['How it reads', 'Everything Mara can act on carries a round icon where it stands: the crates, the rubble, the doorway, the cracked wall. The time sits under the icon, hover gives the full cost, and a click does it. A running job turns into a ring with × to stop it. The side panel goes away.'],
    ['Seen in', 'This War of Mine: “icons on all objects of interest”, and a started task is “a round progress bar” cancelled with its × icon. Fallout Shelter puts an icon on a room when its goods are ready and you click it to collect.'],
    ['Watch out', 'Only the time fits under an icon; stamina and tool uses wait for the hover card. A thing with two possible actions needs a small ring of choices around it, as The Sims does. A crowded room is a crowd of icons.'],
  ], true),
  card('B', 'A command bar for the selected room', actions('B'), [
    ['How it reads', 'Click a room and one row of large buttons appears along the bottom of the screen: picture, name, full cost and a hotkey. Pointing at a button outlines the thing it acts on. The buttons replace the text rows and the chips.'],
    ['Seen in', 'RimWorld and StarCraft: selecting something shows its command buttons, with hotkeys, at the bottom of the screen. (From memory.) Fallout Shelter: selecting a room brings up its upgrade and rush controls.'],
    ['Watch out', 'The closest to today, so the cheapest to build, and every cost is readable at once. Attention is still split: the thing is in the room and its button is somewhere else. Three walls with two actions each is already six buttons.'],
  ]),
  card('C', 'Pick a tool, then mark targets', actions('C'), [
    ['How it reads', 'A fixed toolbar holds the verbs: go, scout, search, dig, build, camp, cancel. Pick one and every valid target in sight lights up. Click targets in any room to add them to a list, and Mara works through the list in order.'],
    ['Seen in', 'Oxygen Not Included and RimWorld: choose dig or sweep, mark the tiles, and the colonists get to it when they can. Every tool has a hotkey. (RimWorld from memory.)'],
    ['Watch out', 'The only option that gives orders outside her room, and the natural base for handing work over to Mara later. It is also a new system, not only a new look: the list needs rules for what happens when a hunter arrives or stamina runs out.'],
  ]),
], 'Orders live in a toolbar in the bottom right corner: dig (G), mop (M), sweep (K), cancel (C), deconstruct (X), prioritize (P). You pick a tool and drag it over tiles, and each marked tile shows the tool’s icon until a duplicant has done it. Nobody is ordered by clicking a duplicant. Selecting a building opens a side panel with that building’s own buttons. (Corner and hotkeys are from a guide and the wiki. The marks on tiles, the 1 to 9 priority next to an active tool and the building panel are from memory.)',
  'A. It finishes what you chose on boards 3 and 4: the room already shows what is in it and where the exits are, so it should also be where you act, and the marks between rooms from P0.5 simply become the buttons. I would add hotkeys so nothing needs a precise click. Keep C for the audience phase, when Mara should carry out a list by herself; A’s icons become C’s targets, so nothing is thrown away. I would not build the list now: it is a new system and it would push the audience out again.');

// ---- 7. viewers ----
AI.gift = c => rect(-7, -3, 14, 10, c) + rect(-8, -7, 16, 4, c) + line(0, -7, 0, 7, c) + path('M 0 -7 q -5 -6 -6 -1 M 0 -7 q 5 -6 6 -1', c);
const LIVE = '#eb0400';
const ic = (name, cx, cy, col, sc = 0.7, w = 2) => g(`translate(${cx} ${cy}) scale(${sc})`, AI[name](st(col, w)));
const up = (cx, cy, col, sc = 0.8) => g(`translate(${cx} ${cy}) scale(${sc})`, pline('-6,4 0,-4 6,4', st(col, 2.5)));
function viewers(kind) {
  let s = '';
  if (kind === 'A') {
    [70, 148].forEach((y, r) => [14, 146, 278].forEach((x, c) => { s += room(x, y, 128, 70, (r === 0 && c === 0) || (r === 1 && c === 2) ? { fill: C.dim } : {}); }));
    s += hero(186, 210) + foe(236, 210) + plate(236, 160, '6', C.red);
    s += ic('tent', 342, 118, C.mute, 1, 1.8) + plate(342, 84, '−6', C.red);
    s += path('M 200 150 Q 230 96 296 62', st(C.green, 1.5) + '; stroke-dasharray: 2 5') + plate(236, 104, '+18', C.green);
    s += rect(232, 8, 180, 52, `fill: ${C.ink}; stroke: ${C.line}; stroke-width: 1.2`, 10);
    s += circ(246, 24, 4, `fill: ${LIVE}`) + lt(254, 28, 'LIVE', `fill: ${LIVE}; font-weight: 600; font-size: 10px`) + ic('eye', 296, 24, C.mute) + lt(308, 29, '1,284', `fill: ${C.text}; font-weight: 600; font-size: 14px`) + up(366, 24, C.green) + lt(376, 28, '+62', `fill: ${C.green}; font-weight: 600`);
    s += pline('244,52 258,51 272,52 286,49 300,50 314,50 328,47 342,48 356,44 370,45 384,40 400,38', st(C.green, 1.6)) + circ(400, 38, 2.5, `fill: ${C.green}`);
    s += lt(14, 242, 'What moved the number (examples, not rules)', `fill: ${C.text}; font-weight: 600`);
    s += plate(80, 254, '+18', C.green) + text(80, 290, 'Walked in blind') + plate(210, 254, '+40', C.green) + text(210, 290, 'Beat a higher level') + plate(340, 254, '−6', C.red) + text(340, 290, 'Rested at a camp');
    s += text(210, 316, 'The change flies from where it happened to the chip', `fill: ${C.text}`);
  }
  if (kind === 'B') {
    s += rect(6, 6, 408, 24, `fill: ${C.ink}; stroke: ${C.line}; stroke-width: 1`, 4);
    s += rect(12, 11, 34, 14, `fill: ${LIVE}`, 2) + text(29, 22, 'LIVE', 'fill: #ffffff; font-weight: 600; font-size: 9px') + lt(54, 22, 'Floor 1', `fill: ${C.text}; font-weight: 600`) + lt(104, 22, '12:40 on air', 'font-size: 10px');
    s += ic('eye', 350, 18, C.mute) + lt(362, 22, '1,284', `fill: ${C.text}; font-weight: 600`) + up(404, 18, C.green, 0.7);
    s += rect(6, 36, 290, 178, `fill: #14110e; stroke: ${C.line}; stroke-width: 1`, 4);
    [44, 128].forEach((y, r) => [14, 154].forEach((x, c) => { s += room(x, y, 132, 78, r === 0 && c === 1 ? { fill: C.dim } : {}); }));
    s += hero(60, 198) + foe(112, 198) + plate(112, 148, '6', C.red);
    s += rect(302, 36, 112, 286, `fill: ${C.ink}; stroke: ${C.line}; stroke-width: 1`, 4) + lt(310, 54, 'Chat', `fill: ${C.text}; font-weight: 600`);
    [['mossy_k', 'no scout? bold', C.teal], ['Vell', 'she is only level 4', C.amber], ['torch_fan', 'RUN', C.red], ['old_brick', 'told you, rats', C.green], ['nine_lamps', 'gift when??', C.teal], ['Vell', 'hit it hit it', C.amber], ['quietpip', 'first time here', C.mute], ['mossy_k', '+1 for the hat', C.teal]].forEach(([n, m, col], i) => {
      const y = 76 + i * 30;
      s += lt(310, y, n, `fill: ${col}; font-weight: 600; font-size: 9px`) + lt(310, y + 12, m, `fill: ${C.text}; font-size: 9.5px`);
    });
    s += ic('gift', 16, 230, C.gold, 0.6) + lt(28, 234, 'Next gift at 1,500', 'font-size: 10px') + rect(12, 240, 278, 8, `fill: ${C.ink}; stroke: ${C.line}; stroke-width: 1`, 4) + rect(12, 240, 236, 8, `fill: ${C.gold}`, 4);
    s += rect(6, 258, 290, 64, `fill: ${C.ink}; stroke: ${C.line}; stroke-width: 1`, 4) + lt(12, 271, 'This floor', 'font-size: 9px');
    const pts = '14,308 40,306 66,300 92,302 118,292 144,296 170,286 196,290 222,280 248,282 270,272 288,266';
    s += poly(pts + ' 288,316 14,316', 'fill: rgba(95,209,197,.14)') + pline(pts, st(C.teal, 1.6));
    s += circ(118, 292, 3, `fill: ${C.text}`) + text(118, 285, 'blind', 'font-size: 9px') + circ(222, 280, 3, `fill: ${C.text}`) + text(222, 273, 'won', 'font-size: 9px') + circ(288, 266, 3, `fill: ${C.gold}`);
  }
  if (kind === 'C') {
    s += ic('eye', 24, 31, C.mute, 0.8) + lt(38, 35, '1,284', 'font-size: 11px');
    s += rect(96, 24, 260, 14, `fill: ${C.ink}; stroke: ${C.line}; stroke-width: 1.2`, 7) + rect(96, 24, 161, 14, `fill: ${C.gold}`, 7) + rect(227, 24, 30, 14, 'fill: #8a6f35');
    [[182, true], [268, false], [352, false]].forEach(([x, got]) => { s += line(x, 20, x, 42, st(got ? C.gold : '#7b88a3', 1.5)) + ic('gift', x, 11, got ? C.gold : '#7b88a3', 0.6); });
    s += up(378, 27, C.green) + up(378, 35, C.green);
    [56, 134].forEach((y, r) => [14, 146, 278].forEach((x, c) => { s += room(x, y, 128, 70, (r === 0 && c === 0) || (r === 1 && c === 2) ? { fill: C.dim } : {}); }));
    s += hero(186, 196) + foe(236, 196) + plate(236, 146, '6', C.red);
    s += line(212, 140, 254, 44, st(C.gold, 1.5) + '; stroke-dasharray: 2 5') + spark(260, 31, 8);
    [[20, 0.15, '#5b6f96', 'Cold: viewers drift off'], [155, 0.55, C.amber, 'Warm'], [290, 0.95, C.gold, 'Hot: a gift at the mark']].forEach(([x, f, col, t]) => {
      s += rect(x, 236, 110, 10, `fill: ${C.ink}; stroke: ${C.line}; stroke-width: 1`, 5) + rect(x, 236, Math.round(110 * f), 10, `fill: ${col}`, 5) + text(x + 55, 268, t);
    });
    s += spark(396, 241, 7) + text(210, 302, 'Bold moments fill it. Quiet time drains it', `fill: ${C.text}`);
  }
  return svg(420, 330, 'The floor with Mara in a fight she walked into blind, and a display of how many are watching', s);
}
sizes.Viewers = page('Viewers.dc.html', '7. Viewers',
  'The first cut of the audience needs one thing on screen: how many are watching, and whether that is going up or down. Each option shows the same moment: Mara has just walked into a fight without scouting, against something above her level, and viewers are rising.', 1480, [
  card('A', 'A live chip with a trend line', viewers('A'), [
    ['How it reads', 'One chip in the corner: a red live dot, the count, an arrow with the change over the last minute, and a thin line of the last few minutes. When something moves the number, the gain or loss rises from the place it happened and flies to the chip.'],
    ['Seen in', 'Twitch marks every live channel with a red dot and a count. Streamlabs sells a viewer count widget for overlays, “to inspire sharing”. The flying numbers are what damage numbers and coin pickups do in most action games. (The last from memory.)'],
    ['Watch out', 'The smallest, and the clearest about cause and effect. Alone it is a counter and does not feel like a show. It needs one more element that says what viewers are for, such as a mark for the next gift.'],
  ], true),
  card('B', 'The whole screen as a stream', viewers('B'), [
    ['How it reads', 'The game sits inside a stream layout: a top bar with the live badge, time on air and count; a chat column where viewers react; a bar towards the next gift; and a graph of the floor so far with pins on the moments that moved it.'],
    ['Seen in', 'A Twitch channel page: player on the left, chat on the right. Streamlabs overlay widgets: chat box, event list, and goals, “visual goals for follows, tips, bits, and more”. Streamer Life Simulator is played inside such a layout. (Its layout from memory.)'],
    ['Watch out', 'The strongest fantasy and the most work. Chat is writing, a lot of it, and it repeats quickly. It takes a quarter of the screen from the map and pulls against “show, don’t write”. Its voice must also stay clear of the announcer style of the books.'],
  ]),
  card('C', 'A crowd meter, not a count', viewers('C'), [
    ['How it reads', 'A bar of excitement in place of a number. Bold moments fill it, quiet time drains it, and the marks along it are gifts. The paler end is what will drain next. The count sits beside it, small.'],
    ['Seen in', 'Guitar Hero’s rock meter, a needle for how the crowd feels. Twitch’s Hype Train. (Both from memory.) Overlay hype meters, gauges that fill on viewer actions: “Reach the next tier before the countdown runs out!”'],
    ['Watch out', 'The trend is the display itself, which is its strength. But a draining bar is a rule, not only a look: it punishes waiting, camping and being away, and an idle game should think hard before adopting that.'],
  ]),
], 'Nothing equivalent: there is no audience. The closest are the colony’s vital figures along the top of the screen: one number each, a warning colour when one is in trouble, a breakdown on hover, and graphs over time on a separate reports screen. That is the shape of option A: a small number always in view and its history one click away. (All from memory.)',
  'A, with B’s gift bar under the chip, and B’s graph kept for an end-of-floor summary. The first cut has one job: to show, the instant it happens, that walking in blind or beating something above her moved the number. A does that with the least on screen and the least to write. I would hold the chat until viewers have something worth saying, and treat C’s drain as a question for you that is separate from the look: should viewers leave while Mara rests?');

// ---- 7b. the chip, big bumps and a surge ----
const eyePill = (cx, y, t, col) => { const w = Math.round(t.length * 7.4 + 34); return rect(cx - w / 2, y, w, 20, `fill: ${C.ink}; stroke: ${col}; stroke-width: 1.5`, 10) + ic('eye', cx - w / 2 + 14, y + 10, col, 0.6) + text(cx + 9, y + 14.5, t, `fill: ${col}; font-weight: 600; font-size: 12px`); };
const cap = (x, y, t) => lt(x, y, t, 'font-size: 10px; letter-spacing: .08em');
function viewMap() {
  let s = '';
  [82, 160].forEach((y, r) => [14, 146, 278].forEach((x, c) => { s += room(x, y, 128, 70, (r === 0 && c === 0) || (r === 1 && c === 2) ? { fill: C.dim } : {}); }));
  s += hero(186, 222) + foe(236, 222) + plate(236, 172, '6', C.red) + ic('tent', 342, 130, C.mute, 1, 1.8);
  s += path('M 200 160 Q 232 108 296 76', st(C.green, 1.5) + '; stroke-dasharray: 2 5') + eyePill(240, 112, '+120', C.green);
  s += rect(232, 6, 180, 66, `fill: ${C.ink}; stroke: ${C.line}; stroke-width: 1.2`, 10);
  s += circ(246, 22, 4, `fill: ${LIVE}`) + lt(254, 26, 'LIVE', `fill: ${LIVE}; font-weight: 600; font-size: 10px`) + ic('eye', 296, 22, C.mute) + lt(308, 27, '1,404', `fill: ${C.text}; font-weight: 600; font-size: 14px`) + up(366, 22, C.green) + lt(376, 26, '+62', `fill: ${C.green}; font-weight: 600`);
  s += pline('244,50 258,49 272,50 286,48 300,49 314,48 328,46 342,47 356,45 370,45 384,36 400,35', st(C.green, 1.6)) + circ(400, 35, 2.5, `fill: ${C.green}`);
  s += ic('gift', 247, 62, C.gold, 0.5) + rect(258, 59, 142, 6, `fill: ${C.ink}; stroke: ${C.line}; stroke-width: 1`, 3) + rect(258, 59, 126, 6, `fill: ${C.gold}`, 3);
  s += eyePill(52, 250, '+120', C.green) + lt(96, 264, 'A big bump: on the map, with the eye', `fill: ${C.text}`);
  s += rect(20, 284, 64, 20, `fill: ${C.ink}; stroke: ${C.line}; stroke-width: 1.2`, 10) + up(38, 294, C.green, 0.7) + lt(48, 298, '+3', `fill: ${C.green}; font-weight: 600`) + lt(96, 298, 'Anything smaller: only the chip ticks', `fill: ${C.text}`);
  return svg(420, 330, 'The floor with the viewer chip, and one big gain shown on the map with an eye beside the number', s);
}
function surge() {
  let s = '';
  [8, 116, 224].forEach((y) => { s += rect(6, y, 408, 96, `fill: ${C.ink}; stroke: ${C.line}; stroke-width: 1`, 6); });
  s += cap(16, 26, 'IT STARTS') + eyePill(52, 42, '+120', C.green) + eyePill(130, 42, '+90', C.green) + eyePill(206, 42, '+150', C.green) + text(130, 86, 'Three big gains inside a minute');
  s += line(254, 52, 272, 52, st(C.gold, 2)) + pline('267,47 272,52 267,57', st(C.gold, 2)) + rect(284, 32, 120, 40, `fill: #3a3220; stroke: ${C.gold}; stroke-width: 1.5`, 8) + spark(304, 52, 8) + lt(320, 57, 'Surge', `fill: ${C.gold}; font-weight: 600; font-size: 15px`);
  s += cap(16, 134, 'WHILE IT RUNS');
  s += rect(20, 158, 300, 14, `fill: #101319; stroke: ${C.line}; stroke-width: 1.2`, 7) + rect(20, 158, 150, 14, `fill: ${C.gold}`, 7);
  [[119, true], [218, false], [318, false]].forEach(([x, got]) => { s += line(x, 154, x, 176, st(got ? C.text : '#7b88a3', 1.5)) + ic('gift', x, 144, got ? C.gold : '#7b88a3', 0.6); });
  s += circ(366, 165, 17, `fill: none; stroke: #55627c; stroke-width: 3`) + path('M 366 148 a 17 17 0 1 1 -16.2 11.7', st(C.gold, 3)) + text(366, 169, '0:42', `fill: ${C.text}; font-weight: 600; font-size: 10px`);
  s += lt(20, 192, '+310 viewers since it began', `fill: ${C.text}`) + lt(20, 205, 'Each mark reached adds time to the clock', 'font-size: 10px');
  s += cap(16, 242, 'WHEN THE CLOCK RUNS OUT') + ic('gift', 44, 282, C.gold, 1.5, 1.6) + ic('gift', 86, 282, C.gold, 1.5, 1.6) + lt(120, 278, '2 marks reached: 2 gifts', `fill: ${C.text}; font-weight: 600`) + lt(120, 295, 'The bar leaves. The viewers stay', '');
  return svg(420, 330, 'Three moments of a surge: it starts, it runs against a clock, and it pays out', s);
}
sizes.Viewers2 = page('Viewers2.dc.html', '7b. Viewers: the chip, big bumps and a surge',
  'From your comment on board 7: option A, with the eye beside the number on the map, map numbers only for big bumps, and a temporary bar that pays out when viewers arrive fast. I have called it a surge; the name is a stand-in.', 1440, [
  plain('On the map', viewMap() + [
    ['How it reads', 'The chip is always there and ticks with every change. A number appears on the map only for a big bump, with the eye beside it so it cannot be taken for damage or loot, and it flies to the chip. The bar under the trend line is the way to the next gift.'],
    ['Watch out', 'A fight already puts numbers in the same room. Viewer pills should rise from the top edge of the room, not from Mara, so the two never mix.'],
  ].map(([l, b]) => para(l, b)).join('\n')),
  plain('The surge', surge() + [
    ['How it reads', 'When viewers arrive fast, a bar opens under the chip for a short time. It shows the viewers gained since it began against three marks, and a clock. Each mark reached before the clock ends is a gift. Then the bar leaves.'],
    ['Seen in', 'Twitch’s Hype Train. (From memory.) Overlay hype meters: “Reach the next tier before the countdown runs out!”'],
  ].map(([l, b]) => para(l, b)).join('\n')),
  plain('Rules it needs, all first guesses', box('What counts as a big bump', '<div>One event that moves the count by 5% or more, up or down. Anything smaller only ticks the chip.</div>') +
    box('When a surge starts', '<div>Three big gains inside one minute. After it ends it cannot start again for five minutes.</div>') +
    box('What it pays', '<div>Three marks, set from the count when it began: 10%, 25% and 50% more viewers. Each mark reached drops one gift and adds 20 seconds. The clock starts at 60 seconds.</div>') +
    box('What it never does', '<div>It takes nothing away. When it ends the bar leaves and the viewers stay, so a quiet stretch or time away costs nothing.</div>') +
    para('Watch out', 'Every number here is mine and is meant to be tuned by play. What a gift is, and which events move viewers at all, are the next two things to decide.')),
], 'Nothing equivalent. The nearest thing is its notifications: a short banner at the side of the screen when something happens, which leaves when it is over. (From memory.)',
  'The rules in the right-hand card as a starting point, with one principle I would hold on to: the surge only ever gives. That keeps the excitement of a hype bar without a standing bar that drains while Mara rests or you are away. Twitch’s Hype Train has the same shape: a burst of support in a short window starts it, each level reached resets a countdown, and the rewards come at the end. (From memory.)');

// ---- 8. what moves viewers ----
const trow = (a, b, c, col) => `<div style="display: grid; grid-template-columns: minmax(0, 1fr) 132px 52px; column-gap: 10px; padding: 6px 2px; border-top: 1px solid ${C.line}; font-size: 13px"><div>${a}</div><div style="color: ${col || C.green}; font-weight: 600">${b}</div><div style="color: ${C.mute}; text-align: right">${c}</div></div>`;
const thead = () => `<div style="display: grid; grid-template-columns: minmax(0, 1fr) 132px 52px; column-gap: 10px; padding: 0 2px 6px; font-size: 11px; letter-spacing: .08em; text-transform: uppercase; color: ${C.mute}"><div>When</div><div>Viewers</div><div style="text-align: right">A floor</div></div>`;
const tgroup = (rows) => `<div>${thead()}${rows.map((r) => trow(...r)).join('')}</div>`;
const sub8 = (t) => `<div style="${H}; font-weight: 600; font-size: 15px; color: ${C.gold}">${t}</div>`;
sizes.Triggers = page('Triggers.dc.html', '8. What moves viewers',
  'A first table of triggers and amounts for you to mark up. Every amount is a share of the viewers watching at that moment. “A floor” is how often it happened to the careful automated player on one floor of the accepted build, averaged over 30 floors.', 1400, [
  plain('A fight, paid when she wins', tgroup([
    ['Wins a fight', '+0.5%', '14.6'],
    ['She walked in without scouting', '+3% more', '0.8'],
    ['The toughest enemy is 1 level above her', '+3% more', '3.6'],
    ['The toughest enemy is 2 or more above her', '+6% more', '0.7'],
    ['Wins with under a quarter of her health', '+4% more', '0.1'],
    ['Wins with under a tenth of her health', '+8% more', '0'],
    ['Third win in a row without camping, and each one after', '+0.5% more', '6.0'],
    ['Beats the gatekeeper', '+10%, in place of +0.5%', '1'],
    ['The toughest enemy is 2 or more below her', '−1%, and nothing else', '0', C.red],
  ]) + para('How it reads', 'The parts add up and arrive as one number when the room is cleared. Walking in blind against something a level above her and winning is 0.5 + 3 + 3 = 6.5%, which is a big bump. Nothing is paid for walking in, so charging in and being knocked out earns nothing.')),
  plain('Everything else', sub8('Gains') + tgroup([
    ['First fight against a kind of creature', '+1%', '6.5'],
    ['Gains a level', '+1%', '4.9'],
    ['Finds a hidden passage', '+3%', '0.9'],
    ['Knocks through a wall (needs the pickaxe)', '+2%, then +1%', '2.7'],
    ['A hunter starts on a barricade she built', '+2%', '0'],
    ['Is spotted while scouting', '+1%', '2.1'],
    ['A search turns something up', '+0.5%', '4.7'],
  ]) + sub8('Losses') + tgroup([
    ['Is knocked out', '−10%', '0.1', C.red],
    ['Retreats from a fight', '−3%', '0', C.red],
    ['Retreats with under a quarter of her health', '−1% instead', '0', C.red],
  ]) + sub8('Dead air') + tgroup([
    ['Nothing happens for 15 seconds: no fight, no action finished', '−0.5% every 5 s after', '7.6', C.red],
    ['The most one quiet stretch can cost', '−10%', '', C.red],
  ]) + `<div style="font-size: 13px">A fight is never dead air. Finishing any action resets the clock: a scout, a search, a find, an obstacle cleared, a camp made. So brisk play loses nothing, clearing rubble by hand (40 s) costs about 2.5%, and a long walk or a long rest costs too. The game being closed costs nothing.</div>`),
  plain('Rules, and what the amounts do', box('How an amount is applied', '<div>A share of the viewers watching at that moment, and never less than 1 viewer either way. The first floor starts at 100. The count never falls below what she entered the floor with.</div>') +
    box('What one floor is worth, from 100', `<div style="display: grid; grid-template-columns: minmax(0, 1fr) 44px 44px; column-gap: 8px; font-size: 13px"><div style="color: ${C.mute}">Player</div><div style="color: ${C.mute}; text-align: right">Ends</div><div style="color: ${C.mute}; text-align: right">Big</div>${[['Careful: scouts every room', '150', '1.5'], ['Careful, with a pickaxe', '143', '1.4'], ['The same fights, all walked into blind', '214', '3.9'], ['Charges in, knocked out over and over', '103', '5.2']].map(([a, b, c]) => cell(a) + `<div style="padding: 4px 0; border-top: 1px solid ${C.line}; text-align: right; font-weight: 600">${b}</div><div style="padding: 4px 0; border-top: 1px solid ${C.line}; text-align: right; color: ${C.mute}">${c}</div>`).join('')}</div><div style="color: ${C.mute}">“Big” is bumps of 5% or more on the floor. Measured by applying this table to the automated players. The third line is an estimate: it assumes walking in blind changes nothing about who wins.</div>`) +
    para('Watch out', 'Dead air takes about a quarter of what the careful player earns. The pickaxe player now ends below the one without, because its detours and digging are quiet time; a wall knocked through may need to pay more than +2%. A surge is still rare, about one floor in ten for a bold player; the one-minute window could be two.') +
    para('Not in yet', 'Odd outfits, because there is too little gear to judge one. A bonus for speed on top of the dead-air rule: quick play keeps what it earns, and the streak row and the surge already pay for momentum. Anything done inside a fight, because fights run by themselves.')),
], 'Nothing equivalent.',
  'Three principles sit behind the amounts, and they matter more than any single number. Pay on the win and never on the entry, so recklessness that fails earns nothing. Make risk worth several times what safety is: here the bold line gains about twice what the careful one does, and I would not go lower. Keep the show moving: quiet time leaks slowly, as you asked, but one stretch is capped and the count never falls below where the floor began, so leaving the game open costs a little and never the floor. All amounts are first guesses to be tuned by playing.');

// ---- 9. opening a gift ----
const TIER = { common: '#a9b2c2', uncommon: '#74d39a', rare: '#5aa8f0', epic: '#b07cf0', legendary: C.gold };
const chest = (cx, by, w, col, open = false) => {
  const h = Math.round(w * 0.55), lh = Math.round(w * 0.26), x = cx - w / 2;
  let s = rect(x, by - h, w, h, `fill: #6b4a2c; stroke: ${C.woodL}; stroke-width: 1.5`, 2);
  if (open) s += rect(x + 3, by - h - 3, w - 6, 6, `fill: ${col}`) + poly(`${x - 2},${by - h - 6} ${x + w * 0.2},${by - h - lh - 12} ${x + w + 6},${by - h - lh - 4} ${x + w + 2},${by - h - 2}`, `fill: #7a5a34; stroke: ${C.woodL}; stroke-width: 1.5; opacity: .9`);
  else s += rect(x - 2, by - h - lh, w + 4, lh, `fill: #7a5a34; stroke: ${C.woodL}; stroke-width: 1.5`, 4);
  s += rect(cx - 4, by - h + (open ? 4 : -lh), 8, h + (open ? -4 : lh), `fill: ${col}`);
  if (!open) s += circ(cx, by - h, 4.5, `fill: ${C.ink}; stroke: ${col}; stroke-width: 2`);
  return s;
};
const rays = (cx, cy, r1, r2, col, from = -150, to = -30, n = 7, w = 2) => Array.from({ length: n }, (_, i) => { const a = (from + (to - from) * i / (n - 1)) * Math.PI / 180; return line(Math.round(cx + Math.cos(a) * r1), Math.round(cy + Math.sin(a) * r1), Math.round(cx + Math.cos(a) * r2), Math.round(cy + Math.sin(a) * r2), st(col, w) + '; opacity: .8'); }).join('');
const frames = [[6, 6], [214, 6], [6, 168], [214, 168]];
const frame = (i, capt, inner, dark = false) => { const [x, y] = frames[i]; return rect(x, y, 200, 156, `fill: ${dark ? '#07080b' : '#0e1016'}; stroke: ${C.line}; stroke-width: 1`, 6) + inner(x, y) + circ(x + 14, y + 14, 8, `fill: ${C.ink}; stroke: #7b88a3; stroke-width: 1`) + text(x + 14, y + 18, String(i + 1), `fill: ${C.text}; font-weight: 600`) + text(x + 100, y + 148, capt, 'font-size: 10px'); };
const miniRoom = (x, y) => room(x + 10, y + 30, 180, 96) + hero(x + 56, y + 118);
const itemCard = (cx, y, col) => rect(cx - 42, y, 84, 104, `fill: ${C.panel}; stroke: ${col}; stroke-width: 2`, 6) + rect(cx - 42, y, 84, 16, `fill: ${col}`, 6) + g(`translate(${cx} ${y + 44}) scale(0.9)`, icons.head(st(C.text, 2))) + rect(cx - 30, y + 66, 60, 5, `fill: ${C.text}`, 2) + rect(cx - 30, y + 78, 44, 4, 'fill: #7b88a3', 2) + rect(cx - 30, y + 88, 52, 4, 'fill: #7b88a3', 2);
const tile = (x, y, col, sw = 2) => rect(x, y, 30, 30, `fill: ${C.panel}; stroke: ${col}; stroke-width: ${sw}`, 4);
function reveal(kind) {
  const c = TIER.rare; let s = '';
  if (kind === 'A') {
    s += frame(0, 'A crate drops in, in its tier colour', (x, y) => miniRoom(x, y) + circ(x + 136, y + 62, 24, `fill: ${c}; opacity: .18`) + [124, 136, 148].map(px => line(x + px, y + 34, x + px, y + 46, st(c, 1.5) + '; stroke-dasharray: 2 3')).join('') + chest(x + 136, y + 78, 34, c));
    s += frame(1, 'It waits. Opening it is an action', (x, y) => miniRoom(x, y) + circ(x + 136, y + 104, 26, `fill: ${c}; opacity: .18`) + chest(x + 136, y + 118, 34, c) + pline(`${x + 108},${y + 96} ${x + 104},${y + 102} ${x + 108},${y + 108}`, st(c, 1.5)) + pline(`${x + 164},${y + 96} ${x + 168},${y + 102} ${x + 164},${y + 108}`, st(c, 1.5)) + dot(x + 136, y + 62, 'gift', C.text, { r: 11, sc: 0.75 }));
    s += frame(2, 'The lid bursts and the item rises', (x, y) => miniRoom(x, y) + rays(x + 136, y + 98, 14, 44, c) + chest(x + 136, y + 118, 34, c, true) + g(`translate(${x + 136} ${y + 56}) scale(0.9)`, icons.head(st(C.text, 2))));
    s += frame(3, 'It lands on the floor as loot', (x, y) => miniRoom(x, y) + chest(x + 150, y + 118, 26, '#55627c', true) + rect(x + 96, y + 98, 22, 20, `fill: ${C.panel}; stroke: ${c}; stroke-width: 2`, 3) + g(`translate(${x + 107} ${y + 109}) scale(0.55)`, icons.head(st(C.text, 2.4))));
  }
  if (kind === 'B') {
    s += frame(0, 'The screen dims. Tap to open', (x, y) => text(x + 100, y + 36, 'Rare crate', `fill: ${c}; font-weight: 600; font-size: 13px`) + chest(x + 100, y + 122, 70, c), true);
    s += frame(1, 'Light leaks out in the tier colour', (x, y) => rays(x + 100, y + 82, 30, 54, c, -160, -20, 9) + g(`rotate(-5 ${x + 100} ${y + 122})`, chest(x + 100, y + 122, 70, c)) + rect(x + 66, y + 80, 68, 3, `fill: ${c}`), true);
    s += frame(2, 'A card rises face down. You flip it', (x, y) => rays(x + 100, y + 96, 26, 78, c, -165, -15, 11) + chest(x + 100, y + 132, 56, c, true) + rect(x + 80, y + 28, 40, 52, `fill: ${C.ink}; stroke: ${c}; stroke-width: 2.5`, 5) + text(x + 100, y + 61, '?', `fill: ${c}; font-weight: 600; font-size: 18px`), true);
    s += frame(3, 'The item, its tier and what it does', (x, y) => itemCard(x + 100, y + 26, c), true);
  }
  if (kind === 'C') {
    const strip = (x, y, cols, blur) => cols.map((col, i) => tile(x + 12 + i * 36, y + 58, blur ? '#55627c' : col) + (blur ? line(x + 12 + i * 36 - 4, y + 73, x + 12 + i * 36 + 8, y + 73, st('#7b88a3', 1.5)) : '')).join('') + poly(`${x + 99},${y + 46} ${x + 91},${y + 34} ${x + 107},${y + 34}`, `fill: ${C.text}`) + line(x + 99, y + 48, x + 99, y + 98, st(C.text, 1.5));
    s += frame(0, 'Items race past a marker', (x, y) => strip(x, y, [0, 0, 0, 0, 0], true), true);
    s += frame(1, 'It slows. A gold one is coming', (x, y) => strip(x, y, [TIER.common, TIER.uncommon, TIER.common, TIER.rare, TIER.legendary], false), true);
    s += frame(2, 'It stops one short of the gold', (x, y) => strip(x, y, [TIER.uncommon, TIER.common, TIER.rare, TIER.legendary, TIER.common], false) + rect(x + 81, y + 55, 36, 36, `fill: none; stroke: ${C.text}; stroke-width: 1.5`, 5), true);
    s += frame(3, 'The item', (x, y) => itemCard(x + 100, y + 26, c), true);
  }
  return svg(420, 330, 'Four moments of a gift crate being opened', s);
}
sizes.Chest = page('Chest.dc.html', '9. Opening a gift',
  'A gift is a crate holding one item found nowhere else, and the crate has a tier. Each option is the same rare crate being opened, in four moments. The tier colour is the thread through all of them: you should know how good it is before you know what it is.', 1480, [
  card('A', 'It opens in the room', reveal('A'), [
    ['How it reads', 'The crate falls into the room Mara is in, wearing its tier colour, and waits. Opening it is an action like any other: the lid bursts, the item rises on a beam of that colour and lands on the floor as loot. The game never stops.'],
    ['Seen in', 'Chests that open in the world in Diablo and most dungeon games, with a beam in the rarity colour over the drop. (From memory.) It is also how containers already open in this game.'],
    ['Watch out', 'It keeps the pace, which the dead-air rule now rewards, and it is the least ceremony. A top-tier crate deserves more than two seconds in a corner of the map, and the item’s details still need a card.'],
  ]),
  card('B', 'A full-screen opening', reveal('B'), [
    ['How it reads', 'Opening the crate dims the screen and puts it centre stage. Light leaks out in the tier colour before anything is shown, a card rises face down, and you flip it. The game pauses while it plays, and the dead-air clock with it.'],
    ['Seen in', 'Overwatch: the box bursts and discs fly up trailing their rarity colour; “seeing purple or gold you start to think about what specific legendary or epic you’ve unlocked”. Hearthstone: cards glow by rarity before you flip them, in the order you choose, and the opening aims at about two seconds. Vampire Survivors pauses everything for its chest.'],
    ['Watch out', 'The ceremony you asked for, and the standard one. It interrupts, so it must be short for ordinary crates and skippable every time.'],
  ], true),
  card('C', 'The roll', reveal('C'), [
    ['How it reads', 'A strip of possible items races past a marker, slows, and stops on yours. You see what you nearly got.'],
    ['Seen in', 'Counter-Strike case openings: skins scroll past “slot machine-style” and the needle shows what you could have won.'],
    ['Watch out', 'The most suspense, and it works by near misses, which is the part of loot boxes studied as a gambling mechanic. With a short item list the strip repeats at once. I would not use it.'],
  ]),
], 'The Printing Pod is the closest thing: it shows when a delivery is ready, and opening it offers a few care packages or duplicants to pick one from, with almost no opening animation. (From memory.)',
  'B, on top of A’s first two moments, scaled by tier. Every crate drops into the room in its colour, so the map shows the gift arriving and nothing stops. Opening a common or uncommon crate plays A in place. Opening a rare or better one plays B: about two seconds, skippable, the colour leaking before the reveal and one flip left to you. That keeps the pace for everyday gifts and saves the ceremony for the ones that earned it.');

// ---- 9b. crate tiers ----
const trow2 = (col, name, body) => `<div style="display: flex; align-items: baseline; gap: 10px; padding: 7px 2px; border-top: 1px solid ${C.line}; font-size: 13px"><span style="width: 12px; height: 12px; border-radius: 3px; background: ${col}; flex-shrink: 0; align-self: center"></span><span style="font-weight: 600; width: 86px; flex-shrink: 0; color: ${col}">${name}</span><span style="flex-grow: 1; min-width: 0">${body}</span></div>`;
const pair = (a, b, col) => `<div style="display: flex; justify-content: space-between; gap: 12px; padding: 5px 0; border-top: 1px solid ${C.line}; font-size: 13px"><span>${a}</span><span style="font-weight: 600; color: ${col || C.text}; flex-shrink: 0">${b}</span></div>`;
sizes.Tiers = page('Tiers.dc.html', '9b. Crate tiers',
  'From your message: the tier of a crate depends on how many are watching and on how fast they arrived. One ladder of five tiers, decided the moment the crate is earned and shown at once by its colour.', 1340, [
  plain('The ladder', `<div>${trow2(TIER.common, 'Common', 'A small audience and no hurry. The everyday gift.')}${trow2(TIER.uncommon, 'Uncommon', 'A bigger audience, or a common crate earned fast.')}${trow2(TIER.rare, 'Rare', 'From here up, the full-screen opening plays.')}${trow2(TIER.epic, 'Epic', 'On floor one, only through a surge.')}${trow2(TIER.legendary, 'Legendary', 'On floor one, only the last mark of a surge in front of a big audience.')}</div>` +
    para('Seen in', 'Grey, green, blue, purple and gold is the ladder World of Warcraft made standard; Diablo, Borderlands, Fortnite and Overwatch use it. (From memory.) The same five steps can be the item rarity ladder you asked for earlier, so a crate’s colour is also the colour of what is inside.') +
    para('Names', 'Tiered crates are common to many games, so the mechanic is free to use. The names are ours: no box types, tier names or announcer lines from the books.')),
  plain('What sets the tier', box('The size of the audience sets the base', `<div>${pair('Under 150 viewers', 'Common', TIER.common)}${pair('150 to 249', 'Uncommon', TIER.uncommon)}${pair('250 to 499', 'Rare', TIER.rare)}${pair('500 to 999', 'Epic', TIER.epic)}${pair('1,000 or more', 'Legendary', TIER.legendary)}</div>`) +
    box('Speed raises it', '<div>An ordinary gift comes each time the count passes 30% above where it stood at the last gift. If that 30% arrived inside 90 seconds, the crate is one tier higher.</div>') +
    box('A surge raises it more', '<div>The first mark of a surge pays a crate of the base tier, the second one tier higher, the third two tiers higher.</div>')),
  plain('What a floor gives', `<div>${pair('Careful player', '1 crate, Common or Uncommon')}${pair('Bold player', '2 crates, up to Rare')}${pair('A surge', 'up to 3 more, as high as Epic')}</div>` +
    para('How it reads', 'Worked from the measured floor: a careful player ends near 150 viewers and a bold one near 215, so the first lands one crate and the second two.') +
    para('Watch out', 'Only one floor exists and it ends between 150 and 250 viewers, so Epic and Legendary are out of reach except through a surge. I think that is right for a first cut: something to chase. The sizes need raising as soon as there is a second floor.') +
    para('Still to design', 'What is inside: about two audience-only items per tier, ten in all. That is the next list for you.')),
], 'Nothing equivalent.',
  'One ladder for crates and for items, with the tier fixed when the crate is earned and shown at once by its colour, so the drop itself tells you how well you did. All sizes and times are first guesses from the measured floor.');

// ---- 10. audience-only items ----
const shapeGlyph = (cells, col) => { const u = 9, w = (Math.max(...cells.map(c => c[0])) + 1) * u, h = (Math.max(...cells.map(c => c[1])) + 1) * u; return `<svg role="img" aria-label="Pack shape" width="${w + 2}" height="${h + 2}" viewBox="0 0 ${w + 2} ${h + 2}" style="display: block; flex-shrink: 0">${cells.map(([a, b]) => rect(1 + a * u, 1 + b * u, u, u, `fill: ${C.panel}; stroke: ${col}; stroke-width: 1.4`)).join('')}</svg>`; };
const gitem = (tier, name, cells, where, effect) => { const col = TIER[tier]; return `<div style="display: flex; gap: 12px; align-items: flex-start; padding: 10px 2px; border-top: 1px solid ${C.line}"><div style="width: 40px; flex-shrink: 0; display: flex; justify-content: center; padding-top: 3px">${shapeGlyph(cells, col)}</div><div style="flex-grow: 1; min-width: 0"><div style="font-weight: 600; color: ${col}; font-size: 15px">${name}</div><div style="color: ${C.mute}; font-size: 12px">${where}</div><div style="font-size: 13px; margin-top: 3px">${effect}</div></div></div>`; };
const tierHead = (tier, label) => `<div style="display: flex; align-items: center; gap: 8px; margin-top: 4px"><span style="width: 12px; height: 12px; border-radius: 3px; background: ${TIER[tier]}"></span><span style="${H}; font-weight: 600; font-size: 15px; color: ${TIER[tier]}">${label}</span></div>`;
sizes.Gifts = page('Gifts.dc.html', '10. Audience-only items',
  'Ten items that only a gift chest can hold, two per tier. Each one fits a slot and a pack shape the game already has, and each does one thing to the audience rules on board 8. Names are stand-ins and every number is a first guess.', 1400, [
  plain('Common and uncommon', tierHead('common', 'Common') + `<div>${gitem('common', 'Ribbon', [[0, 0], [0, 1]], 'Neck · 2 cells', 'Dead air starts after 20 seconds without action, not 15.')}${gitem('common', 'Painted pot', [[0, 0], [1, 0], [0, 1]], 'Head · 3 cells · armour 1', 'A first fight against a kind of creature pays 2%, not 1%.')}</div>` +
    tierHead('uncommon', 'Uncommon') + `<div>${gitem('uncommon', 'Showman’s gloves', [[0, 0], [1, 0]], 'Hands · 2 cells · armour 1', 'Each win in a streak pays 1% more, not 0.5%.')}${gitem('uncommon', 'Bell boots', [[0, 0], [0, 1], [1, 1]], 'Feet · 3 cells · armour 1', 'Walking never counts as dead air.')}</div>`),
  plain('Rare and epic', tierHead('rare', 'Rare') + `<div>${gitem('rare', 'Sequin vest', [[0, 0], [2, 0], [0, 1], [1, 1], [2, 1]], 'Body · 5 cells · armour 2', 'Winning a fight she walked into blind pays 5% more, not 3%.')}${gitem('rare', 'Crowd’s cleaver', [[0, 0], [1, 0], [1, 1]], 'One hand · 3 cells · attack 4', 'A win against something above her level pays 2% more on top.')}</div>` +
    tierHead('epic', 'Epic') + `<div>${gitem('epic', 'Daredevil’s buckle', [[0, 0], [1, 0], [2, 0]], 'Belt · 3 cells · armour 1 · opens the belt pockets', 'A win on a sliver of health pays double: 8% under a quarter, 16% under a tenth.')}${gitem('epic', 'Encore ring', [[0, 0]], 'Ring · 1 cell · stamina 10', 'The first knock-out on each floor costs no viewers.')}</div>`),
  plain('Legendary, and the rules', tierHead('legendary', 'Legendary') + `<div>${gitem('legendary', 'Headliner’s halberd', [[0, 0], [1, 0], [0, 1], [0, 2], [0, 3]], 'Two hands · 5 cells · attack 12', 'Every bump of 5% or more is half again as large.')}${gitem('legendary', 'Gilded pickaxe', [[0, 0], [1, 0], [2, 0], [1, 1]], 'Tool · 4 cells · 6 uses', 'Each wall knocked through pays 5%.')}</div>` +
    box('What a chest holds', '<div>One item of the chest’s own tier, either of the two with equal chance. A second copy can be merged like any other item, which raises its attack or armour and leaves its audience effect as it is.</div>') +
    box('How the effects add up', '<div>Each effect changes one line of the table on board 8. Effects from different items add together. Nothing here changes how a fight is fought.</div>') +
    para('Watch out', 'The effects only matter if the player can see them working, so a bump raised by an item should show the item’s mark beside the number. The legendary halberd makes surges much more likely; that is intended, and is the first thing to tune.')),
], 'Nothing equivalent.',
  'One audience effect per item and no new fight rules, so the first cut stays small. Together the ten let an outfit lean toward a style of play: walking in blind, close calls, streaks or pace. That is the first step toward the “oddly dressed” audience of the brief, where what Mara wears is part of the show.');

// ---- 11. loot on the floor ----
const gear = (name, cx, cy, sc, col, rot = 0, w = 2.2) => g(`translate(${cx} ${cy}) rotate(${rot}) scale(${sc})`, icons[name](st(col, w)));
const shadow = (cx, fy, r) => elli(cx, fy, r, Math.max(2, Math.round(r / 4)), 'fill: #000; opacity: .5');
const arc = (x1, y1, qx, qy, x2, y2, col = C.mute) => path(`M ${x1} ${y1} Q ${qx} ${qy} ${x2} ${y2}`, st(col, 1.3) + '; stroke-dasharray: 2 4');
function loot(kind) {
  const c = TIER.rare; let s = '';
  if (kind === 'A') {
    s += frame(0, 'It bursts out of what held it', (x, y) => miniRoom(x, y) + crate(x + 136, y + 118, 22, true) + arc(x + 142, y + 94, x + 122, y + 40, x + 98, y + 80) + arc(x + 150, y + 94, x + 170, y + 38, x + 178, y + 84) + gear('head', x + 106, y + 58, 0.9, C.text, -25) + gear('ring', x + 172, y + 56, 0.9, C.gold, 0));
    s += frame(1, 'It lands, squashes and bounces', (x, y) => miniRoom(x, y) + shadow(x + 100, y + 119, 13) + g(`translate(${x + 100} ${y + 112}) scale(1.5 0.8)`, icons.head(st(C.text, 2))) + pline(`${x + 82},${y + 116} ${x + 78},${y + 112}`, st(C.mute, 1.2)) + pline(`${x + 118},${y + 116} ${x + 122},${y + 112}`, st(C.mute, 1.2)) + arc(x + 150, y + 116, x + 160, y + 84, x + 170, y + 116) + shadow(x + 160, y + 119, 5) + gear('ring', x + 160, y + 92, 0.9, C.gold));
    s += frame(2, 'At rest: big, apart, mid-floor', (x, y) => miniRoom(x, y) + shadow(x + 104, y + 119, 14) + gear('head', x + 104, y + 108, 1.25, C.text) + shadow(x + 150, y + 119, 9) + gear('ring', x + 150, y + 108, 1.2, C.gold) + spark(x + 118, y + 92, 5, C.text));
    s += frame(3, 'Pointing at it lifts and names it', (x, y) => miniRoom(x, y) + shadow(x + 104, y + 119, 9) + gear('head', x + 104, y + 98, 1.4, C.text) + rect(x + 124, y + 52, 64, 38, `fill: ${C.ink}; stroke: ${C.line}; stroke-width: 1`, 4) + lt(x + 130, y + 67, 'Iron pot', `fill: ${C.text}; font-weight: 600`) + lt(x + 130, y + 82, 'Armour 2', 'font-size: 10px'));
  }
  if (kind === 'B') {
    const beam = (bx, top, fy, col, wide = 10) => rect(bx - wide / 2, top, wide, fy - top, `fill: ${col}; opacity: .22`) + rect(bx - 1.5, top, 3, fy - top, `fill: ${col}; opacity: .8`);
    s += frame(0, 'A beam in its tier colour', (x, y) => miniRoom(x, y) + beam(x + 134, y + 30, y + 116, c) + shadow(x + 134, y + 119, 12) + gear('head', x + 134, y + 108, 1.2, C.text));
    s += frame(1, 'Ordinary gear: a soft halo only', (x, y) => miniRoom(x, y) + circ(x + 134, y + 106, 17, `fill: ${TIER.common}; opacity: .14`) + shadow(x + 134, y + 119, 12) + gear('feet', x + 134, y + 108, 1.2, C.text));
    s += frame(2, 'Readable from across the floor', (x, y) => [0, 1, 2, 3].map(i => room(x + 14 + i * 44, y + 86, 38, 26, i === 2 ? {} : { fill: C.dim })).join('') + [0, 1, 2, 3].map(i => room(x + 14 + i * 44, y + 54, 38, 26, { fill: C.dim })).join('') + beam(x + 121, y + 60, y + 108, c, 6) + circ(x + 121, y + 106, 3, `fill: ${C.text}`) + rect(x + 26, y + 96, 6, 12, 'fill: #b89668'));
    s += frame(3, 'Gold gets the widest beam', (x, y) => miniRoom(x, y) + beam(x + 134, y + 30, y + 116, C.gold, 18) + rays(x + 134, y + 106, 16, 30, C.gold, -160, -20, 7, 1.5) + shadow(x + 134, y + 119, 12) + gear('weapon', x + 134, y + 98, 0.8, C.text, 20));
  }
  if (kind === 'C') {
    s += frame(0, 'It pops out and hangs in the air', (x, y) => miniRoom(x, y) + crate(x + 136, y + 118, 22, true) + shadow(x + 120, y + 119, 6) + gear('head', x + 120, y + 78, 1.2, C.text) + chevUp(x + 142, y + 72, C.mute) + chevDown(x + 142, y + 86, C.mute));
    s += frame(1, 'A beat to see what it is', (x, y) => miniRoom(x, y) + circ(x + 120, y + 78, 22, st('#55627c', 3)) + path(`M ${x + 120} ${y + 56} a 22 22 0 0 1 22 22`, st(C.gold, 3)) + gear('head', x + 120, y + 80, 1.2, C.text));
    s += frame(2, 'Then it flies to Mara', (x, y) => miniRoom(x, y) + arc(x + 120, y + 78, x + 86, y + 50, x + 64, y + 88, C.text) + gear('head', x + 72, y + 80, 0.7, C.text, -20));
    s += frame(3, 'The Pack button answers', (x, y) => rect(x + 56, y + 62, 88, 34, `fill: ${C.panel}; stroke: ${C.gold}; stroke-width: 2`, 6) + text(x + 100, y + 84, 'Pack', `fill: ${C.text}; font-weight: 600; font-size: 13px`) + circ(x + 144, y + 62, 10, `fill: ${C.gold}`) + text(x + 144, y + 66, '+1', `fill: ${C.ink}; font-weight: 600`) + rect(x + 48, y + 54, 104, 50, st(C.gold, 1) + '; opacity: .5', 9) + rect(x + 40, y + 46, 120, 66, st(C.gold, 1) + '; opacity: .25', 12), true);
  }
  return svg(420, 330, 'Four moments of an item dropping onto the floor', s);
}
sizes.Loot = page('Loot.dc.html', '11. Loot on the floor',
  'From your note after P1.0: gear on the floor is barely visible, too small, at the side and sometimes overlapping, and it should feel physical and fun. Each option is the same drop in four moments. They are not exclusive; the recommendation combines them.', 1440, [
  card('A', 'It bursts out and lands', loot('A'), [
    ['How it reads', 'Loot flies out of the crate or the fallen enemy on an arc, lands, squashes and bounces once. It comes to rest at about the size of a container, each piece on its own spot across the middle of the floor, with a shadow under it and a slow glint. Pointing at it lifts it and names it.'],
    ['Seen in', 'Diablo: loot flips out of a dying monster with a whistle the sound team calls “the flippy sound”, kept from Diablo II because “it just made sense”. Most action role-playing games since. Shadows, squash and bounce are the usual tools for weight. (The last two sentences from memory.)'],
    ['Watch out', 'This is the physical part, and it works with stand-in art. It needs fixed landing spots so two pieces never overlap, and the arc must be short, since the dead-air clock is running.'],
  ]),
  card('B', 'A beam says how good it is', loot('B'), [
    ['How it reads', 'Anything better than ordinary stands in a thin column of light in its tier colour, tall enough to see from rooms away. Ordinary gear gets a soft halo and no beam. The best tier gets the widest one.'],
    ['Seen in', 'RuneScape’s loot beams: “a visual indicator that highlights valuable and rare drops”, shining until the item is picked up, in four sizes from “small but noticeable” to “grandiose”. Diablo III, Borderlands and Fortnite do the same in rarity colours. (Those three from memory.)'],
    ['Watch out', 'The strongest way to make a drop pop, and it reuses the grey, green, blue, purple and gold ladder you approved for crates. Ordinary items have no tier yet, so until they do only gift items would carry a beam.'],
  ], true),
  card('C', 'It comes to you', loot('C'), [
    ['How it reads', 'Loot pops out, hangs in the air for a beat so you can see what it is, then flies to Mara and into the pack by itself. The Pack button pulses and counts it.'],
    ['Seen in', 'Vampire Survivors and most survivor games pull pickups to the player. Hades sends rewards to the counter in the corner. (Both from memory.)'],
    ['Watch out', 'The least clicking, and it suits an idle game later. Today it fights the shape pack: gear has to be fitted in, and a full pack needs a decision. It could collect supplies and draughts by itself and leave gear on the floor.'],
  ]),
], 'Dropped materials lie on the floor tile as small pictures with no highlight; you find them by hovering or through the sweep order, and duplicants carry them away. It solves visibility with tools and lists, not with effects. (From memory.)',
  'A for everything, plus B’s beam for gift items now and for rare gear once ordinary items have tiers. From C, only the flight into the pack when you collect, which you already asked for. So: loot bursts out, bounces, and rests big and apart in the middle of the floor with a shadow; pointing lifts it; the good pieces stand in a coloured beam; collecting sends it flying to the Pack button. I would draw the pieces as filled pictures in their own colours, not one-colour outlines, so you can tell a helmet from a ring at a glance.');

// ---- 12. exhausted ----
const bigHero = (cx, fy, k, rot = 0) => g(`translate(${cx} ${fy}) rotate(${rot}) scale(${k})`, hero(0, 0));
const noBolt = (cx, cy, col, sc = 1) => g(`translate(${cx} ${cy}) scale(${sc})`, poly('1,-9 -5,1 -1,1 -2,9 5,-2 1,-2', `fill: ${col}`) + line(-8, 8, 8, -8, st(C.ink, 4)) + line(-8, 8, 8, -8, st(col, 1.8)));
const bars = (x, y, w, hp, stam, alarm) => rect(x, y, w, 8, `fill: ${C.ink}; stroke: ${C.line}; stroke-width: 1`, 2) + rect(x, y, Math.round(w * hp), 8, `fill: ${C.green}`, 2) + rect(x, y + 12, w, 8, `fill: ${C.ink}; stroke: ${alarm ? C.red : C.line}; stroke-width: ${alarm ? 2 : 1}`, 2) + (stam ? rect(x, y + 12, Math.round(w * stam), 8, `fill: ${C.amber}`, 2) : '');
function tired(kind) {
  let s = room(20, 40, 250, 230) + line(20, 262, 270, 262, st(C.strip, 3));
  if (kind === 'A') {
    s += bigHero(120, 258, 2.4) + bars(76, 96, 88, 0.6, 0, true) + noBolt(178, 112, C.red, 0.9);
    s += [70, 170].map(px => line(px, 112, px - 6, 112, st(C.red, 1.5))).join('');
    s += rect(284, 60, 128, 110, `fill: ${C.panel}; stroke: ${C.line}; stroke-width: 1`, 6) + lt(294, 80, 'Health', 'font-size: 10px') + rect(294, 86, 108, 7, `fill: ${C.green}`, 2) + lt(294, 114, 'Stamina', `font-size: 10px; fill: ${C.red}`) + lt(374, 114, '0 / 100', `font-size: 10px; fill: ${C.red}`) + rect(294, 120, 108, 7, `fill: ${C.ink}; stroke: ${C.red}; stroke-width: 2`, 2) + noBolt(300, 148, C.red, 0.8) + lt(312, 152, 'Exhausted', `fill: ${C.red}; font-weight: 600`);
    s += lt(20, 296, 'The empty bar flashes red, on her and in the panel', `fill: ${C.text}`);
  }
  if (kind === 'B') {
    s += bigHero(124, 258, 2.4, 9) + bars(76, 92, 88, 0.6, 0, false);
    s += [[160, 130], [172, 150], [166, 172]].map(([px, py]) => path(`M ${px} ${py} q 5 8 0 11 q -5 -3 0 -11 z`, `fill: ${C.teal}`)).join('');
    s += [[176, 196, 5], [190, 188, 7], [206, 178, 9]].map(([px, py, r]) => circ(px, py, r, st('#7b88a3', 1.4))).join('');
    s += [[52, 262], [74, 262], [96, 262]].map(([px, py]) => elli(px, py - 3, 6, 2.5, 'fill: #55627c')).join('') + lt(40, 250, '½ speed', 'font-size: 10px');
    s += rect(284, 60, 128, 96, `fill: ${C.panel}; stroke: ${C.line}; stroke-width: 1`, 6) + lt(294, 82, 'She stoops', `fill: ${C.text}`) + lt(294, 102, 'Sweat flies off', `fill: ${C.text}`) + lt(294, 122, 'Breath puffs', `fill: ${C.text}`) + lt(294, 142, 'Each step drags', `fill: ${C.text}`);
    s += lt(20, 296, 'Nothing is written: she looks spent', `fill: ${C.text}`);
  }
  if (kind === 'C') {
    s += bigHero(120, 258, 2.4) + bars(76, 96, 88, 0.6, 0, false) + circ(120, 68, 17, `fill: ${C.ink}; stroke: ${C.red}; stroke-width: 2`) + noBolt(120, 68, C.red, 1.1) + line(137, 68, 284, 100, st(C.line, 1));
    s += rect(284, 52, 130, 150, `fill: ${C.ink}; stroke: ${C.red}; stroke-width: 1.5`, 6) + lt(294, 74, 'Exhausted', `fill: ${C.red}; font-weight: 600; font-size: 13px`) + ['Walks at half speed', 'Each step costs health', 'Hits for half', 'Cannot scout, dig', 'or make camp'].map((t, i) => lt(294, 96 + i * 18, t, `fill: ${C.text}`)).join('') + lt(294, 192, 'Rest at a camp', `fill: ${C.green}`);
    s += lt(20, 296, 'A badge over her head; pointing at it says what it costs', `fill: ${C.text}`);
  }
  return svg(420, 330, 'Mara, exhausted', s);
}
sizes.Tired = page('Tired.dc.html', '12. Exhausted',
  'From your note after P1.0: the log says “Mara is exhausted”, and the character herself should say it more clearly. Three places it can live. They are not exclusive.', 1400, [
  card('A', 'The bar says it', tired('A'), [
    ['How it reads', 'The stamina bar over her head and the one in the side panel empty out, get a red outline that pulses, and gain a struck-through bolt. The word “Exhausted” sits under the panel bar.'],
    ['Seen in', 'Breath of the Wild’s stamina wheel turns red as it runs out, and Stardew Valley marks the energy bar when the farmer is exhausted. (Both from memory; I could not open the pages to confirm.)'],
    ['Watch out', 'The cheapest, and the bar is where you already look for stamina. A thin bar over a small figure is easy to miss on a wide floor, which is the problem you raised.'],
  ]),
  card('B', 'She shows it', tired('B'), [
    ['How it reads', 'Mara stoops, sweat flies off her, breath puffs trail behind, and her steps visibly drag at half speed. No icon and no word.'],
    ['Seen in', 'State of Decay 2: “we replace idle and walk animations to indicate significant injuries”, and limping starts only when a character is fully out of stamina. Zelda: with the wheel empty, “Link will perform a slow trot until the wheel replenishes”. Silent Hill’s Harry “will become winded and start panting when he stops”.'],
    ['Watch out', 'The most alive, and it fits “show, don’t write”. It leans on character animation, which is the part you plan to replace, and it says that she is spent but not what that costs.'],
  ]),
  card('C', 'A badge over her head', tired('C'), [
    ['How it reads', 'A round badge with a struck-through bolt sits over her head for as long as she is exhausted. Pointing at it lists what it costs and how to end it. The same badge sits beside her name in the side panel.'],
    ['Seen in', 'Status icons over or beside a character are the standard in role-playing and survival games: Darkest Dungeon’s tokens, the debuff icons of most online role-playing games, and Dead by Daylight, which has an Exhausted status icon of its own. (From memory.)'],
    ['Watch out', 'Clear at any zoom, survives a change of art, and gives every later condition (poisoned, bleeding, hunted) a place to live. It is one more thing over her head, beside two bars and, soon, viewer pills.'],
  ], true),
], 'A duplicant in trouble shows it twice: an animation (yawning, stumbling, holding its breath) and, for the urgent ones, an icon in a bubble over its head; the full list of statuses is in its panel. (From memory.)',
  'C as the sign, A with it, and the cheap half of B. A badge over her head that explains itself on hover; the stamina bar pulsing red with the same bolt; and sweat and breath puffs, which are particles and survive a change of art, without a new set of walk animations. One addition I would make, which you did not ask for: warn before it happens. The game’s real question is the point of no return, so the bar could turn amber when the walk to the nearest camp would cost more stamina than she has left.');

// ---- 13. the viewer popout ----
const chipTop = () => rect(232, 6, 180, 30, `fill: ${C.ink}; stroke: ${C.gold}; stroke-width: 1.5`, 10) + circ(246, 21, 4, `fill: ${LIVE}`) + lt(254, 25, 'LIVE', `fill: ${LIVE}; font-weight: 600; font-size: 10px`) + ic('eye', 296, 21, C.mute) + lt(308, 26, '1,404', `fill: ${C.text}; font-weight: 600; font-size: 14px`) + up(366, 21, C.green) + lt(376, 25, '+62', `fill: ${C.green}; font-weight: 600`);
const dimMap = () => [60, 138, 216].map((y) => [14, 146].map((x) => room(x, y, 128, 70, { fill: C.dim })).join('')).join('') + hero(80, 200);
const graph = (x, y, w, h, marks = true) => { const pts = [[0, .9], [.1, .88], [.2, .8], [.3, .82], [.4, .6], [.5, .62], [.6, .66], [.7, .4], [.8, .42], [.9, .2], [1, .14]].map(([px, py]) => [Math.round(x + px * w), Math.round(y + py * h)]); return rect(x, y, w, h, `fill: ${C.panel}`, 3) + pline(pts.map(p => p.join(',')).join(' '), st(C.green, 1.6)) + (marks ? circ(pts[4][0], pts[4][1], 3.5, `fill: ${C.green}`) + circ(pts[7][0], pts[7][1], 3.5, `fill: ${C.green}`) + circ(pts[6][0], pts[6][1], 3.5, `fill: ${C.red}`) + circ(pts[9][0], pts[9][1], 3.5, `fill: ${C.green}`) : ''); };
const vrow = (x, y, amt, t, w) => lt(x, y, amt, `fill: ${amt[0] === '+' ? C.green : C.red}; font-weight: 600`) + lt(x + 34, y, t, `fill: ${C.text}`) + line(x, y + 6, x + w, y + 6, st(C.line, 1));
function popout(kind) {
  let s = dimMap() + chipTop();
  if (kind === 'A') {
    s += rect(176, 42, 236, 280, `fill: ${C.ink}; stroke: ${C.line}; stroke-width: 1.2`, 8);
    s += lt(188, 68, '1,404', `fill: ${C.text}; font-weight: 600; font-size: 20px`) + lt(256, 68, 'watching', 'font-size: 11px') + lt(344, 68, 'peak 1,460', 'font-size: 10px');
    s += graph(188, 80, 212, 70) + cap(188, 164, 'THIS FLOOR') + ic('gift', 196, 180, C.gold, 0.5) + rect(208, 177, 192, 6, `fill: ${C.panel}; stroke: ${C.line}; stroke-width: 1`, 3) + rect(208, 177, 150, 6, `fill: ${C.gold}`, 3);
    s += cap(188, 206, 'LATEST') + [['+120', 'Won blind on low health'], ['+14', 'First of a kind'], ['−7', 'Quiet stretch'], ['+62', 'Beat one level above'], ['−140', 'Knocked out']].map(([a, t], i) => vrow(188, 224 + i * 20, a, t, 212)).join('');
  }
  if (kind === 'B') {
    s += rect(240, 0, 180, 330, `fill: ${C.ink}; stroke: ${C.line}; stroke-width: 1.2`);
    s += lt(252, 58, 'This floor', `fill: ${C.text}; font-weight: 600; font-size: 13px`) + lt(380, 58, '×', `fill: ${C.mute}; font-size: 16px`) + graph(252, 68, 156, 46, false);
    s += [['0:42', '+4', 'Won blind'], ['1:10', '+1', 'First of a kind'], ['1:58', '+9', 'Low-health win'], ['2:30', '−1', 'Quiet'], ['2:35', '−1', 'Quiet'], ['3:02', '+3', 'Passage found'], ['3:40', '−16', 'Knocked out'], ['4:12', '+2', 'Level up'], ['4:50', '+26', 'Gatekeeper']].map(([t, a, w], i) => lt(252, 136 + i * 20, t, 'font-size: 10px') + lt(284, 136 + i * 20, a, `fill: ${a[0] === '+' ? C.green : C.red}; font-weight: 600`) + lt(314, 136 + i * 20, w, `fill: ${C.text}`) + line(252, 142 + i * 20, 408, 142 + i * 20, st(C.line, 1))).join('');
  }
  if (kind === 'C') {
    s += rect(176, 42, 236, 280, `fill: ${C.ink}; stroke: ${C.line}; stroke-width: 1.2`, 8);
    s += rect(188, 52, 60, 22, `fill: ${C.panel}; stroke: ${C.line}; stroke-width: 1`, 4) + text(218, 67, 'Live', '') + rect(252, 52, 84, 22, `fill: ${C.gold}`, 4) + text(294, 67, 'What pays', `fill: ${C.ink}; font-weight: 600`);
    s += [['Win a fight', '+0.5%', 6], ['Walk in blind', '+3%', 4], ['Enemy above her', '+3% / +6%', 1], ['Win on low health', '+4% / +8%', 1], ['Find a passage', '+3%', 0], ['Knocked out', '−10%', 1], ['Retreat', '−3%', 0], ['Quiet for 15 s', '−0.5% / 5 s', 3]].map(([t, a, n], i) => (n ? tick(196, 96 + i * 26, C.green) : circ(196, 96 + i * 26, 4, st('#55627c', 1.4))) + lt(210, 100 + i * 26, t, `fill: ${n ? C.text : C.mute}`) + lt(318, 100 + i * 26, a, `fill: ${a[0] === '+' ? C.green : C.red}; font-weight: 600`) + (n ? lt(388, 100 + i * 26, '×' + n, 'font-size: 10px') : '') + line(188, 108 + i * 26, 400, 108 + i * 26, st(C.line, 1))).join('');
    s += lt(188, 314, 'Ticked: happened on this floor', 'font-size: 10px');
  }
  return svg(420, 330, 'The viewer chip opened into a larger panel', s);
}
sizes.Popout = page('Popout.dc.html', '13. The viewer popout',
  'From your note after P1.0: tapping the viewer widget should expand it. Three shapes for what opens. In all three the panel floats over the map and nothing moves underneath it, which also fixes the list pushing the map down today.', 1420, [
  card('A', 'A stats card under the chip', popout('A'), [
    ['How it reads', 'The chip opens downward into a card: the count large, the peak, a graph of the floor so far with a dot on every big bump, the bar to the next gift, and the latest changes with their reasons. Tap outside or press Escape to close. The game keeps running.'],
    ['Seen in', 'Twitch’s Stream Manager keeps the count in view and puts an Activity Feed beside it, “the live event log of follows, subs, gift subs, cheers, raids”; its mobile dashboard shows viewers with the three most recent events. Graphs of viewers over a stream are what streamers add with tools such as StreaMetrics.'],
    ['Watch out', 'Answers “how am I doing and why” in one glance and is the natural grown-up of today’s list. It does not teach what you could be doing that you are not.'],
  ], true),
  card('B', 'A drawer with the whole floor', popout('B'), [
    ['How it reads', 'A drawer slides over the side panel and lists every change of the floor in order, each with its time, under a small graph. It stays open while you play until you close it.'],
    ['Seen in', 'The full event logs of streaming dashboards, and the reports screens of colony games. (From memory.)'],
    ['Watch out', 'Best for reading a floor back afterwards, and it could become the end-of-floor review. During play it covers Mara’s own figures and repeats the log underneath the map.'],
  ]),
  card('C', 'A second tab: what pays', popout('C'), [
    ['How it reads', 'The card has two tabs. “Live” is option A. “What pays” is the table itself: every way to gain or lose viewers with its amount, a tick and a count beside the ones that have happened on this floor, and later the changes your gift items make.'],
    ['Seen in', 'Balatro’s Run Info lists every hand with what it scores now and how often you have played it. (From memory.)'],
    ['Watch out', 'The only one that teaches the rules, so the bold options stop being a secret. It shows the whole table from the first minute; if discovering what the audience likes should be part of the fun, the rows could start hidden and appear the first time each one happens.'],
  ]),
], 'The vital figures sit along the top of the screen and each opens a small breakdown on hover; the graphs over time live on a separate reports screen. That is A’s shape, with B kept for a full report. (From memory.)',
  'A, with C’s tab added and its rows hidden until each has happened once. The card answers “why did the number move”, the second tab answers “what else could I do”, and finding a new row becomes a small reward of its own. B I would keep for the end-of-floor screen. Under P1.1 the same card carries the bar to the next gift and the surge.');

// ---- 14 to 18. the look of the dungeon ----
const STONE = '#3a4150', STONE2 = '#4a5263', LIT = '#33405a', ROCK = '#2c2823', ROCK2 = '#3a342c';
const ladder = (x, y1, y2, col = C.gold) => line(x - 7, y1, x - 7, y2, st(col, 2)) + line(x + 7, y1, x + 7, y2, st(col, 2)) + Array.from({ length: Math.max(2, Math.floor((y2 - y1) / 10)) }, (_, i) => line(x - 7, y1 + 6 + i * 10, x + 7, y1 + 6 + i * 10, st(col, 2))).join('');
const floorLine = (x, y, w) => line(x, y, x + w, y, st(C.strip, 3));
const bricks = (x, y, w, h) => Array.from({ length: Math.floor(h / 10) }, (_, i) => line(x, y + 10 + i * 10, x + w, y + 10 + i * 10, st('#2c323e', 1))).join('');
const crackMark = (x, y, k = 1, col = '#c9d0dc') => g(`translate(${x} ${y}) scale(${k})`, pline('0,-16 3,-8 -2,-2 4,6 -1,14', st(col, 1.6)) + pline('3,-8 9,-11', st(col, 1.3)) + pline('-2,-2 -8,1', st(col, 1.3)));
const planks = (x, y, w, h) => [0.2, 0.5, 0.8].map((t, i) => g(`translate(${x + w / 2} ${y + h * t}) rotate(${i % 2 ? 7 : -6})`, rect(-w / 2 - 7, -4, w + 14, 8, `fill: ${C.wood}; stroke: ${C.woodL}; stroke-width: 1.2`, 1))).join('');
const spill = (x, fy, dir) => poly(`${x},${fy - 44} ${x + dir * 46},${fy} ${x},${fy}`, 'fill: #f0b64a; opacity: .14');
const dust = (cx, cy, n = 5) => Array.from({ length: n }, (_, i) => circ(cx + (i - n / 2) * 9, cy - (i % 2) * 7, 5 + (i % 3) * 2, 'fill: #8a92a3; opacity: .35')).join('');
const chips = (cx, cy) => [[-10, 4, 4], [-3, 12, 3], [6, 7, 5], [12, 15, 3], [1, 22, 4]].map(([dx, dy, r]) => poly(`${cx + dx},${cy + dy - r} ${cx + dx + r},${cy + dy} ${cx + dx - r},${cy + dy + 1}`, 'fill: #7d8596')).join('');
const fr = (i, capt, inner) => { const [x, y] = [[6, 6], [214, 6], [6, 150], [214, 150]][i]; return g(`translate(${x} ${y})`, rect(0, 0, 200, 136, `fill: #0e1016; stroke: ${C.line}; stroke-width: 1`, 6) + inner + lt(10, 128, capt, `fill: ${C.text}; font-size: 10.5px`)); };

function structure(kind) {
  let s = '';
  if (kind === 'A') {
    s += room(14, 60, 120, 90) + room(150, 60, 120, 90) + room(286, 60, 120, 90, { fill: C.dim }) + room(150, 174, 120, 90, { fill: C.dim });
    s += rect(134, 116, 16, 34, `fill: ${C.wood}`) + rect(270, 116, 16, 34, `fill: ${C.wood}`) + ladder(244, 140, 196);
    s += floorLine(14, 146, 120) + floorLine(150, 146, 120) + hero(60, 144) + crate(180, 144) + barrel(206, 144);
    s += lt(14, 296, 'Each room is its own box; the gaps between them are nothing', `fill: ${C.text}`);
  }
  if (kind === 'B') {
    s += rect(8, 50, 404, 222, `fill: ${STONE}; stroke: ${STONE2}; stroke-width: 2`, 4) + bricks(8, 50, 404, 222);
    s += rect(18, 60, 120, 84, `fill: ${LIT}`) + rect(150, 60, 120, 84, `fill: ${LIT}`) + rect(282, 60, 120, 84, `fill: ${C.dim}`) + rect(150, 160, 120, 84, `fill: ${C.dim}`);
    s += rect(138, 100, 12, 44, `fill: ${LIT}`) + spill(150, 144, 1) + rect(270, 100, 12, 44, 'fill: #141922');
    s += rect(232, 144, 26, 16, `fill: ${C.dim}`) + ladder(245, 132, 206);
    s += floorLine(18, 144, 120) + floorLine(150, 144, 82) + line(150, 244, 270, 244, st('#39455c', 3));
    s += hero(62, 142) + crate(176, 142) + barrel(200, 142) + crackMark(144, 200, 1.1) + lt(24, 206, 'solid', 'font-size: 10px') + lt(300, 206, 'solid', 'font-size: 10px');
    s += lt(14, 296, 'One building cut open: walls and floors have thickness', `fill: ${C.text}`);
  }
  if (kind === 'C') {
    s += rect(8, 50, 404, 222, `fill: ${ROCK}; stroke: ${ROCK2}; stroke-width: 2`, 14);
    s += [[40, 70], [120, 250], [300, 64], [372, 200], [60, 210], [330, 250]].map(([x, y]) => elli(x, y, 16, 8, `fill: ${ROCK2}`)).join('');
    s += line(120, 126, 180, 126, st('#262f40', 24)) + line(250, 120, 310, 130, st('#1b212c', 22)) + line(212, 150, 222, 190, st('#1b212c', 22));
    s += rect(22, 72, 110, 76, `fill: ${LIT}`, 26) + rect(158, 66, 108, 84, `fill: ${LIT}`, 30) + rect(294, 82, 104, 72, `fill: ${C.dim}`, 28) + rect(164, 180, 116, 72, `fill: ${C.dim}`, 30);
    s += hero(66, 146) + crate(196, 148) + ladder(218, 150, 186, C.woodL);
    s += lt(14, 296, 'Caves and tunnels dug out of rock; no straight walls', `fill: ${C.text}`);
  }
  return svg(420, 330, 'Four rooms of a floor, drawn as a ' + (kind === 'A' ? 'set of boxes' : kind === 'B' ? 'building cut open' : 'cave system'), s);
}

function doorState(x, label, inner) { return g(`translate(${x} 0)`, rect(0, 60, 124, 150, `fill: ${STONE}`) + rect(0, 70, 54, 110, `fill: ${LIT}`) + rect(70, 70, 54, 110, `fill: ${C.dim}`) + line(0, 180, 54, 180, st(C.strip, 3)) + line(70, 180, 124, 180, st('#39455c', 3)) + inner + text(62, 232, label, `fill: ${C.text}`)); }
function doors(kind) {
  let s = '';
  const gap = (fill) => rect(54, 126, 16, 54, `fill: ${fill}`);
  if (kind === 'A') {
    s += doorState(8, 'Closed', rect(58, 126, 8, 54, `fill: ${C.wood}; stroke: ${C.woodL}; stroke-width: 1.2`) + circ(56, 156, 2.5, `fill: ${C.gold}`));
    s += doorState(148, 'Open', gap(LIT) + poly('70,126 92,134 92,180 70,180', `fill: ${C.wood}; stroke: ${C.woodL}; stroke-width: 1.2`));
    s += doorState(288, 'Barricaded', rect(58, 126, 8, 54, `fill: ${C.wood}; stroke: ${C.woodL}; stroke-width: 1.2`) + [136, 152, 168].map((y) => rect(40, y, 26, 7, `fill: ${C.wood}; stroke: ${C.woodL}; stroke-width: 1`)).join('') + line(40, 178, 30, 190, st(C.woodL, 3)));
    s += lt(14, 296, 'A door leaf seen edge-on, in the wall between two rooms', `fill: ${C.text}`);
  }
  if (kind === 'B') {
    const arch = path('M 54 180 L 54 136 Q 62 120 70 136 L 70 180 Z', `fill: ${LIT}`);
    s += doorState(8, 'Open', arch + spill(70, 180, 1));
    s += doorState(148, 'Barricaded', arch + planks(54, 130, 16, 50));
    s += doorState(288, 'Rubble', arch + g('translate(62 180)', poly('-20,0 -12,-16 -3,-11 2,-24 11,-13 20,0', 'fill: #6c7280') + poly('-8,0 -2,-9 6,0', 'fill: #8a92a3')));
    s += lt(14, 296, 'Always an opening; what blocks it is a thing you can see', `fill: ${C.text}`);
  }
  if (kind === 'C') {
    const face = (cx, st2, extra = '') => rect(cx - 12, 136, 24, 44, `fill: ${st2}; stroke: ${C.woodL}; stroke-width: 1.5`, 2) + extra;
    s += doorState(8, 'Closed', face(34, C.wood, circ(41, 160, 2, `fill: ${C.gold}`)) + face(94, C.wood));
    s += doorState(148, 'Open', face(34, '#0c0e12') + face(94, '#0c0e12'));
    s += doorState(288, 'Barricaded', face(34, C.wood, line(22, 138, 46, 178, st(C.woodL, 4)) + line(46, 138, 22, 178, st(C.woodL, 4))) + face(94, C.wood));
    s += lt(14, 296, 'A door drawn face-on on the back wall of each room', `fill: ${C.text}`);
  }
  return svg(420, 330, 'A doorway between two rooms in three states', s);
}

function ladders(kind) {
  let s = rect(8, 40, 404, 232, `fill: ${STONE}; stroke: ${STONE2}; stroke-width: 2`, 4);
  if (kind === 'A') {
    s += rect(18, 50, 384, 96, `fill: ${LIT}`) + rect(18, 162, 384, 100, `fill: ${C.dim}`) + rect(196, 146, 30, 16, `fill: ${LIT}`) + ladder(211, 96, 260);
    s += rect(190, 143, 8, 6, `fill: ${C.woodL}`) + poly('226,146 252,132 254,136 228,150', `fill: ${C.wood}; stroke: ${C.woodL}; stroke-width: 1`);
    s += floorLine(18, 146, 178) + floorLine(226, 146, 176) + line(18, 262, 402, 262, st('#39455c', 3)) + hero(120, 144);
    s += rect(292, 146, 30, 16, `fill: ${STONE}`) + planks(292, 143, 30, 14) + lt(280, 136, 'barricaded hatch', 'font-size: 10px');
    s += lt(14, 296, 'A hatch in the floor with a ladder through it', `fill: ${C.text}`);
  }
  if (kind === 'B') {
    s += rect(18, 50, 384, 96, `fill: ${LIT}`) + rect(18, 162, 384, 100, `fill: ${C.dim}`) + poly('250,146 330,146 330,162 250,162', `fill: ${LIT}`);
    s += Array.from({ length: 8 }, (_, i) => rect(250 + i * 12, 150 + i * 14, 14, 5, `fill: ${C.woodL}`)).join('') + line(250, 150, 346, 262, st(C.wood, 3));
    s += floorLine(18, 146, 232) + floorLine(330, 146, 72) + line(18, 262, 402, 262, st('#39455c', 3)) + hero(120, 144);
    s += lt(14, 296, 'Stairs: she walks down, and they take a third of the room', `fill: ${C.text}`);
  }
  if (kind === 'C') {
    s += rect(18, 50, 160, 96, `fill: ${LIT}`) + rect(18, 162, 160, 100, `fill: ${C.dim}`) + rect(242, 50, 160, 96, `fill: ${C.dim}`) + rect(242, 162, 160, 100, `fill: ${C.dim}`);
    s += rect(190, 50, 40, 212, 'fill: #1d2330') + ladder(210, 56, 258) + rect(178, 102, 12, 44, `fill: ${LIT}`) + rect(230, 102, 12, 44, 'fill: #1d2330') + rect(178, 218, 12, 44, 'fill: #1d2330') + rect(230, 218, 12, 44, 'fill: #1d2330');
    s += floorLine(18, 146, 160) + line(18, 262, 178, 262, st('#39455c', 3)) + line(242, 146, 402, 146, st('#39455c', 3)) + line(242, 262, 402, 262, st('#39455c', 3)) + hero(100, 144);
    s += lt(14, 296, 'A shaft of its own between rooms, like a lift column', `fill: ${C.text}`);
  }
  return svg(420, 330, 'Two storeys joined by ' + (kind === 'A' ? 'a hatch and ladder' : kind === 'B' ? 'stairs' : 'a shaft'), s);
}

function breaking(kind) {
  const wall = (extra = '', hole = '') => rect(0, 14, 200, 100, `fill: ${STONE}`) + rect(8, 22, 84, 78, `fill: ${LIT}`) + rect(108, 22, 84, 78, 'fill: #10141b') + line(8, 100, 92, 100, st(C.strip, 3)) + hole + extra;
  const mara = (x = 62) => g(`translate(${x} 100) scale(.8)`, hero(0, 0)) + line(x + 10, 70, x + 24, 58, st(C.woodL, 2.5)) + path(`M ${x + 18} 54 q 8 -2 12 6`, st('#c9d0dc', 2.5));
  let s = '';
  if (kind === 'A') {
    s += fr(0, 'A cracked wall shows its crack', wall(crackMark(100, 62, 1) + g('translate(40 100) scale(.8)', hero(0, 0))));
    s += fr(1, 'Each blow spreads it; chips fall', wall(crackMark(100, 54, 1.5) + crackMark(98, 78, 1.1) + chips(92, 76) + mara()));
    s += fr(2, 'It gives way: dust, and a pile', wall(dust(104, 70, 6) + mara(), rect(92, 46, 16, 54, `fill: ${LIT}`) + poly('92,46 96,40 104,44 108,38 108,46', `fill: ${LIT}`) + g('translate(112 100)', poly('-14,0 -8,-10 0,-6 6,-14 14,0', 'fill: #6c7280'))));
    s += fr(3, 'The ragged hole stays for good', wall(g('translate(140 100) scale(.8)', hero(0, 0)), poly('92,100 92,50 96,40 100,46 104,36 108,48 108,100', `fill: ${LIT}`) + rect(108, 22, 84, 78, `fill: ${LIT}`) + line(108, 100, 192, 100, st(C.strip, 3)) + g('translate(84 100) scale(.6)', poly('-14,0 -8,-10 0,-6 6,-14 14,0', 'fill: #6c7280'))));
  }
  if (kind === 'B') {
    s += fr(0, 'She winds up; a ring fills on the wall', wall(circ(100, 60, 13, `fill: ${C.ink}; stroke: #55627c; stroke-width: 3`) + path('M 100 47 a 13 13 0 0 1 12.4 17', st(C.gold, 3)) + mara()));
    s += fr(1, 'One burst: the wall is thrown in', wall(dust(120, 64, 7) + [[118, 40], [134, 58], [126, 82], [150, 70]].map(([x, y]) => rect(x, y, 9, 7, 'fill: #7d8596')).join('') + [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => line(100 + a * 20, 60 + b * 16, 100 + a * 34, 60 + b * 28, st(C.gold, 2))).join('') + mara(), rect(92, 40, 16, 60, `fill: ${LIT}`)));
    s += fr(2, 'The room behind lights up at once', wall(foe(150, 100) + plate(150, 44, '3', C.red) + mara(40), rect(92, 40, 16, 60, `fill: ${LIT}`) + rect(108, 22, 84, 78, `fill: ${LIT}`) + line(108, 100, 192, 100, st(C.strip, 3))));
    s += fr(3, 'The crowd reacts to what was there', wall(eyePill(100, 30, '+4%', C.green) + foe(150, 100) + mara(40), rect(92, 40, 16, 60, `fill: ${LIT}`) + rect(108, 22, 84, 78, `fill: ${LIT}`) + line(108, 100, 192, 100, st(C.strip, 3))));
  }
  if (kind === 'C') {
    s += fr(0, 'Today: a marker and a countdown', wall(circ(100, 60, 12, `fill: ${C.ink}; stroke: ${C.gold}; stroke-width: 1.6`) + text(100, 64, '20', `fill: ${C.text}; font-size: 10px`) + g('translate(40 100) scale(.8)', hero(0, 0))));
    s += fr(1, 'The count runs down', wall(circ(100, 60, 12, `fill: ${C.ink}; stroke: ${C.gold}; stroke-width: 1.6`) + text(100, 64, '8', `fill: ${C.text}; font-size: 10px`) + g('translate(62 100) scale(.8)', hero(0, 0))));
    s += fr(2, 'The wall becomes a doorway', wall(g('translate(62 100) scale(.8)', hero(0, 0)), rect(92, 56, 16, 44, `fill: ${C.wood}`)));
    s += fr(3, 'It looks like any other door after', wall(g('translate(140 100) scale(.8)', hero(0, 0)), rect(92, 56, 16, 44, `fill: ${C.wood}`) + rect(108, 22, 84, 78, `fill: ${LIT}`) + line(108, 100, 192, 100, st(C.strip, 3))));
  }
  return svg(420, 296, 'Knocking through a wall in four steps', s);
}

function zoomed(kind) {
  const grid = [[0, 0, 'c'], [1, 0, 'c'], [2, 0, 'h'], [3, 0, 'e'], [4, 0, 'g'], [1, 1, 'c'], [2, 1, 'l'], [3, 1, 'g'], [4, 1, 'u'], [0, 2, 'u'], [1, 2, 'g'], [2, 2, 'g'], [3, 2, 'u'], [4, 2, 'x']];
  let s = '';
  const cell = (cx, cy, w, h, t, rich) => {
    const lit = 'chl'.includes(t), fill = t === 'u' ? '#12161e' : lit ? LIT : C.dim;
    let o = rect(cx, cy, w, h, `fill: ${fill}; stroke: ${t === 'h' ? C.gold : lit ? C.strip : '#2a3342'}; stroke-width: ${t === 'h' ? 2 : 1}`, 2);
    if (rich === 'tiny') o += (t === 'h' ? g(`translate(${cx + w / 2} ${cy + h - 2}) scale(.36)`, hero(0, 0)) : '') + (t === 'e' ? g(`translate(${cx + w / 2} ${cy + h - 2}) scale(.36)`, foe(0, 0)) : '') + (t === 'c' ? rect(cx + 8, cy + h - 8, 6, 6, 'fill: #7a5a34') + rect(cx + 18, cy + h - 7, 5, 5, 'fill: #7a5a34') : '') + (t === 'l' ? circ(cx + w / 2, cy + h - 5, 2.5, st(C.gold, 1)) : '');
    if (rich === 'icon') o += (t === 'h' ? circ(cx + w / 2, cy + h / 2, 7, `fill: ${C.gold}`) : '') + (t === 'e' ? rect(cx + w / 2 - 9, cy + h / 2 - 8, 18, 16, `fill: ${C.ink}; stroke: ${C.red}; stroke-width: 1.5`, 3) + text(cx + w / 2, cy + h / 2 + 4, '3', `fill: ${C.red}; font-weight: 600`) : '') + (t === 'l' ? spark(cx + w / 2, cy + h / 2, 8) : '') + (t === 'c' ? tick(cx + w / 2, cy + h / 2, '#6f7c96') : '') + (t === 'x' ? chevDown(cx + w / 2, cy + h / 2, C.teal) : '') + (t === 'g' ? text(cx + w / 2, cy + h / 2 + 4, '?', 'fill: #55627c') : '');
    return o;
  };
  if (kind === 'A') {
    s += rect(8, 44, 404, 226, `fill: #0e1016; stroke: ${C.line}; stroke-width: 1`, 6);
    s += grid.map(([c, r, t]) => cell(24 + c * 76, 76 + r * 58, 66, 44, t, 'tiny')).join('');
    s += lt(14, 296, 'The same drawing, smaller: figures and loot shrink to specks', `fill: ${C.text}`);
  }
  if (kind === 'B') {
    s += rect(8, 44, 404, 226, `fill: #0e1016; stroke: ${C.line}; stroke-width: 1`, 6) + rect(20, 90, 190, 130, `fill: ${LIT}`, 3) + rect(218, 90, 60, 130, `fill: ${C.dim}`, 3) + line(20, 216, 210, 216, st(C.strip, 3)) + g('translate(96 214) scale(1.6)', hero(0, 0)) + crate(150, 214, 26);
    s += rect(286, 52, 118, 84, `fill: ${C.ink}; stroke: ${C.gold}; stroke-width: 1.2`, 6) + grid.map(([c, r, t]) => { const x = 294 + c * 21, y = 62 + r * 22, lit = 'chl'.includes(t); return rect(x, y, 16, 14, `fill: ${t === 'u' ? '#12161e' : lit ? '#55627c' : '#2a3342'}; stroke: ${t === 'h' ? C.gold : 'none'}; stroke-width: 1.5`, 2) + (t === 'e' ? circ(x + 8, y + 7, 2.5, `fill: ${C.red}`) : '') + (t === 'x' ? circ(x + 8, y + 7, 2.5, `fill: ${C.teal}`) : ''); }).join('');
    s += lt(14, 296, 'The view stays close; a small map in the corner shows the floor', `fill: ${C.text}`);
  }
  if (kind === 'C') {
    s += rect(8, 44, 404, 226, `fill: #0e1016; stroke: ${C.line}; stroke-width: 1`, 6);
    s += grid.map(([c, r, t]) => cell(24 + c * 76, 76 + r * 58, 66, 44, t, 'icon')).join('');
    s += [[0, 0], [1, 0], [2, 0], [3, 0]].map(([c, r]) => rect(24 + c * 76 + 66, 76 + r * 58 + 16, 10, 12, `fill: ${C.gold}`)).join('') + rect(24 + 76 + 28, 76 + 44, 10, 14, `fill: ${C.gold}`);
    s += lt(14, 296, 'Zoomed out, each room becomes one tile with one sign', `fill: ${C.text}`);
  }
  return svg(420, 330, 'A whole floor seen from far out', s);
}

sizes.Structure = page('Structure.dc.html', '14. How the rooms sit together',
  'The first of five boards on the look of the dungeon. Today each room is a box floating in the dark with a block for a door. This choice comes first because doors, ladders and breaking through walls all follow from it.', 1440, [
  card('A', 'Boxes in the dark (today)', structure('A'), [
    ['How it reads', 'Every room is a separate rounded box. Doors and ladders are connectors drawn in the gap between boxes. What lies between rooms is empty.'],
    ['Seen in', 'Node maps: FTL’s ship is rooms and doors on a plain hull, and Darkest Dungeon’s map is “large grey squares at the end of a corridor” joined by “small, dark grey square tiles”.'],
    ['Watch out', 'Clear as a diagram, and cheap. A wall is nothing you can see, so knocking through one has nothing to break, and a cracked wall is a mark floating beside a box.'],
  ]),
  card('B', 'One building, cut open', structure('B'), [
    ['How it reads', 'The floor is one mass of masonry with the rooms cut out of it. Neighbours share a wall and a floor slab, both with thickness. A doorway is a gap in the wall; a hatch is a gap in the slab; where there is no room there is solid stone.'],
    ['Seen in', 'Fallout Shelter’s vault is “built on a 20x25 grid” of rooms that touch. XCOM: Enemy Unknown’s base is the “ant farm”, where you “watch their scientists and field officers wander XCOM’s halls”. This War of Mine and Oxygen Not Included are the same cut. (The last two from memory.)'],
    ['Watch out', 'The wall becomes a real thing: it can crack, be broken, and hide a secret room in what looked solid. It needs wall and slab thickness in the layout, and bigger rooms later must still tile.'],
  ], true),
  card('C', 'Dug out of rock', structure('C'), [
    ['How it reads', 'Caves and tunnels in rock. Rooms are irregular hollows, passages bend, and nothing is square.'],
    ['Seen in', 'SteamWorld Dig, where the grid uses “tiles about as large as the player” (Olle Håkansson), and Dome Keeper, built on “the most simple mining mechanic possible”. Terraria and Spelunky. (The last two from memory.)'],
    ['Watch out', 'The most atmospheric, and digging is native to it. Room families (stores, living, work) are hard to read in a cave, sight lines along a row stop being obvious, and it suits a mining game more than a built dungeon.'],
  ]),
], 'One continuous cross-section. Rooms are simply the spaces enclosed by tiles; a darker back wall sits behind everything, and natural rock fills whatever has not been dug. (From memory.)',
  'B. Dead Cells’ artist puts the rule plainly: “the background of the levels and the collisions have to contrast as much as possible”, with interactive things “somewhere between”. So: solid masonry darkest, the lit room interior a step lighter, the floor line and the openings brightest, and Mara and enemies brighter still. Adam Saltsman’s tile rule is the same from the other side: “just add a bright outline to the surfaces”. A room she has cleared is lit, one she has only seen is dim, an unknown one is solid dark, which is today’s fog drawn as light. It is all flat shapes and survives a change of art.');

sizes.Doors = page('Doors.dc.html', '15. Doors',
  'A door has to say three things at a glance: can I walk through, can I see through, and what is in the way. Today it is a mustard block between two boxes. Each option shows the same doorway open, barricaded and blocked.', 1420, [
  card('A', 'A door leaf in the wall', doors('A'), [
    ['How it reads', 'A wooden leaf seen edge-on in the gap of the wall. It swings open when she passes and stays open. A barricade is boards braced against it.'],
    ['Seen in', 'FTL: doors are short bars in the walls between rooms that the player opens and closes, and “Blast doors … impede intruders movement”. Barotrauma: “A sliding door”, and a hatch is “A door, but on the horizontal axis”.'],
    ['Watch out', 'Familiar, and a closed door is a clear “not yet”. Edge-on it is a thin sliver that is hard to click and hard to decorate, and a closed door contradicts our rule that sight runs through doors.'],
  ]),
  card('B', 'An open archway, and things that block it', doors('B'), [
    ['How it reads', 'Every doorway is an arch you can see through, with light spilling from a lit room into a dim one. Nothing swings. What stops her is an object standing in the arch: boards for a barricade, a rock pile for rubble.'],
    ['Seen in', 'This War of Mine: characters “automatically open any doors and climb a ladder”, and what costs time is the obstacle: “You can remove rubble since the beginning of the game, but it is far quicker and easier once you find or create a shovel.” Fallout Shelter rooms open straight onto each other. (Fallout Shelter from memory.)'],
    ['Watch out', 'Matches the rules we already have: sight passes, a walk passes, and only a barricade or rubble blocks. The light spill shows which side is lit. It gives up the small drama of a door opening.'],
  ], true),
  card('C', 'A door on the back wall', doors('C'), [
    ['How it reads', 'Each room has a door drawn face-on on its back wall near the side it leads to. Open is a dark rectangle, barricaded is crossed boards.'],
    ['Seen in', 'Side-scrolling adventure and platform games, where a door on the back wall is a way to somewhere else (Castlevania, Spelunky’s exit). (From memory.)'],
    ['Watch out', 'Big, easy to click and easy to dress. It breaks the cutaway: the door is no longer in the wall between the rooms, so neighbours stop reading as neighbours and sight through a door makes no sense.'],
  ]),
], 'A door is a thin building set in the line of a wall, one tile wide and two tall, and it can be turned to lie flat as a hatch. “You can set a door to be always open”, and “Dupes obey access restrictions even when doors are open!” Light passes through it.',
  'B, on top of board 14’s shared walls. The barricade and the rubble become the only “doors” in the game, each a physical thing with its own action marker, and a barricade under attack can shake and lose boards, which is your rule that an attack is clearly indicated. Clicking the arch walks her through, as today. If a later stage wants locked doors or keys, a portcullis in the arch is the same idea.');

sizes.Ladders = page('Ladders.dc.html', '16. Ladders and going between storeys',
  'Today a ladder is a yellow ladder drawn in the gap between two boxes. With shared floor slabs (board 14) the way up or down has to pass through the slab somewhere.', 1400, [
  card('A', 'A hatch and a ladder', ladders('A'), [
    ['How it reads', 'A hatch in the floor with a ladder standing through it, inside the room’s own width. An open hatch has its lid thrown back; a barricaded one is boarded over. She climbs in place.'],
    ['Seen in', 'Barotrauma’s hatch, “A door, but on the horizontal axis”. This War of Mine’s ladders, climbed without an action. Oxygen Not Included’s ladders through gaps in the floor. (The last from memory.)'],
    ['Watch out', 'Costs no extra space, and a hatch can be open, barricaded or broken exactly like a doorway, so sight up and down a column has an opening to pass through. The ladder stands in front of the room’s contents.'],
  ], true),
  card('B', 'Stairs', ladders('B'), [
    ['How it reads', 'A staircase runs down through a long opening in the floor. She walks it rather than climbs.'],
    ['Seen in', 'This War of Mine’s houses and most cutaway buildings with real architecture. (From memory.)'],
    ['Watch out', 'The most natural to watch. Stairs take a third of a small room, fix which end you arrive at, and make “straight up and down” sight lines false.'],
  ]),
  card('C', 'A shaft of its own', ladders('C'), [
    ['How it reads', 'A narrow column between rooms holds the ladder or a lift. Rooms open onto it through ordinary doorways.'],
    ['Seen in', 'Fallout Shelter: the elevator is a room of its own, one space wide, stacked on itself, and nothing below can be reached until it is built.'],
    ['Watch out', 'Very clear circulation, and a good home for a lift later. It spends a whole column of the floor on travel, and the generator must build floors around shafts.'],
  ]),
], 'Ladders are built tile by tile through gaps in the floor, one tile wide, and a fire pole beside one is the fast way down. Nothing is hidden behind them because rooms are tall. (From memory.)',
  'A. It is the doorway idea turned on its side, so one set of states (open, barricaded, rubble, broken through) serves walls and floors alike. Draw the ladder at one end of the room, never the middle, so it does not sit over the contents. C is worth keeping for the settlement or a floor exit, where a lift is a statement.');

sizes.Breaking = page('Breaking.dc.html', '17. Breaking through walls and ceilings',
  'Today a marker counts down on the wall and then a door block appears. With walls that have thickness (board 14) the wall itself can show the work. Each card is four moments of one knock-through.', 1400, [
  card('A', 'The wall shows every blow', breaking('A'), [
    ['How it reads', 'A cracked wall shows its crack before she starts. Each swing lands on a beat, widens the cracks and drops chips. At the end it gives way in dust, leaves a pile, and the hole stays ragged for the rest of the floor, so a broken wall never looks like a doorway.'],
    ['Seen in', 'Damage drawn on the thing in stages is the mining-game standard: Minecraft’s block cracks, Terraria, Dome Keeper’s “pfott pfott pfott” per bite. (Minecraft and Terraria from memory.)'],
    ['Watch out', 'Progress is read off the wall, so no countdown is needed, which fits your note on timers. It needs three or four crack stages drawn once and reused on any wall or slab.'],
  ], true),
  card('B', 'One wind-up, one burst', breaking('B'), [
    ['How it reads', 'A ring fills on the wall while she winds up, then the wall bursts inward in one frame with a flash and flying blocks. The room behind lights up at once, whatever is in it is revealed, and the crowd’s number jumps.'],
    ['Seen in', 'Breaching in action games, and bomb walls in Zelda and Spelunky: nothing, then everything. (From memory.)'],
    ['Watch out', 'The best single moment, and the natural place for your predictive spike to pay off. Twenty seconds of ring with nothing happening on the wall is the dead air you have been removing.'],
  ]),
  card('C', 'A marker and a countdown (today)', breaking('C'), [
    ['How it reads', 'The action marker counts down. At zero the wall segment is replaced by an ordinary door block.'],
    ['Seen in', 'Build timers in management games. (From memory.)'],
    ['Watch out', 'Nothing to draw. The wall never looks worked on, and afterwards nobody can tell a broken wall from a door.'],
  ]),
], 'A duplicant digs at a tile with its own animation, the tile crumbles away when done, and what it was made of drops as debris on the floor below. There is no countdown; the work is seen on the tile. (From memory.)',
  'A for the work and B’s last frame for the finish: cracks that grow with each blow, then one burst with dust, a short shake, the room behind lighting up, and the pile left on the floor. The crowd’s predictive jump from your note lands on the first blow, and the win or the fight lands on the burst. Ceilings and floors are the same four stages on the slab, with the debris falling into the room below and a rope or ladder dropped through the hole. A pickaxe makes fewer, heavier blows than bare hands, so the tool is seen as well as counted.');

sizes.Zoomed = page('Zoomed.dc.html', '18. The map from far out',
  'Floors are due to get bigger. Fourteen rooms across already shrinks figures and loot to specks when the whole floor is on screen. Three ways to keep the floor readable from a distance.', 1400, [
  card('A', 'One drawing, smaller (today)', zoomed('A'), [
    ['How it reads', 'The wheel zooms the same picture. Far out, everything is still there, only tiny.'],
    ['Seen in', 'Oxygen Not Included and Fallout Shelter both zoom one picture. (From memory.)'],
    ['Watch out', 'Nothing new to learn. Past a point Mara, enemies and loot cannot be told apart, and level plates and markers either vanish or crowd.'],
  ]),
  card('B', 'A small map in the corner', zoomed('B'), [
    ['How it reads', 'The view stays close on Mara. A corner map shows every known room as a square: lit for cleared, dim for seen, a dot for an enemy or the exit, a gold outline where she is. Clicking a square moves the view.'],
    ['Seen in', 'Darkest Dungeon: visited rooms get “a golden outline and a tick sign”, unknown ones a “Room unknown” icon, and a torch marks where the party is. Every exploration platformer since Super Metroid. (The second from memory.)'],
    ['Watch out', 'The close view can then be drawn large and rich. It is a second picture of the same floor to keep in step, and one more panel on a screen you want quiet.'],
  ]),
  card('C', 'The view simplifies as you pull back', zoomed('C'), [
    ['How it reads', 'Past a set zoom, each room turns into a flat tile with one sign: Mara, an enemy’s level plate, loot, a tick for cleared and searched, a question mark for seen and unknown, the exit. Doorways become bright notches. Zoom in and the furniture returns.'],
    ['Seen in', 'Map applications and strategy games that swap units for icons when zoomed out (Supreme Commander’s strategic zoom). Oxygen Not Included’s overlays do the same job by recolouring the map for one question. (From memory.)'],
    ['Watch out', 'One map, no extra panel, and the far view answers the planning question: where have I not been and what is in the way. It needs a rule for which single sign wins in a busy room.'],
  ], true),
], 'One picture at every zoom, plus overlays: press a key and the whole map is recoloured to answer one question (oxygen, power, temperature), with everything else greyed. (From memory.)',
  'C now, and B only if floors grow past what one screen can hold even as tiles. The sign that wins in a room, in order: Mara, a known enemy, loot, the exit, then the room’s state. Peter Angstadt’s test applies to both views: desaturate the screenshot, and the things that matter should still be the brightest, because “if everything is drawing attention, nothing will”.');

// ---- 14b: one section of a floor, drawn properly ----
const floorBoard = () => {
  const f = floorScene();
  const key = [
    ['1', 'Shared walls and slabs', 'Neighbouring rooms share one wall, and one storey’s ceiling is the next one’s floor. The lighter rim is the cut face of the stone. Nothing floats.'],
    ['2', 'A dining hall', 'Five cells wide and three storeys tall. Pillars, chandeliers, banners and one long table say what it is. No label.'],
    ['3', 'A short room', 'A storage loft one storey high over the hall. Same grid, so it still lines up with everything around it.'],
    ['4', 'A room that is a ladder', 'A well one cell wide and eight storeys tall, with a landing at each storey it serves. It is the fast way down and it is a room, so it can hold a fight.'],
    ['5', 'A doorway', 'An arched hole in the shared wall with a stone frame. Light from a cleared room spills onto the floor of the next one.'],
    ['6', 'A hatch and its ladder', 'A hole in the slab with the lid swung open. The ladder stands inside the lower room, so the room it belongs to is obvious.'],
    ['7', 'Rubble', 'The pile sits in the archway it blocks, not beside the room.'],
    ['8', 'A barricade', 'Boards nailed across the archway. The frame behind them still shows there is a way through.'],
    ['9', 'A cracked wall', 'The crack is drawn on the stone where she can break through: here into the ladder well, and on the cellar’s ceiling slab from below.'],
    ['10', 'A room she has not found', 'Still solid stone. The dashed line only shows where it is for this mock; in play it would appear when she learns of it.'],
    ['11', 'A tall room with levels', 'A cistern three cells wide and four storeys tall. A walkway crosses it at the middle storey, and the ladder from the hall lands on the walkway.'],
  ];
  const item = ([n, name, body]) => `<div style="display: flex; gap: 10px; align-items: flex-start"><div style="flex: 0 0 22px; height: 22px; border-radius: 11px; background: ${C.gold}; color: ${C.ink}; font-weight: 700; font-size: 12px; line-height: 22px; text-align: center">${n}</div><div style="min-width: 0"><b>${name}.</b> <span style="color: ${C.mute}">${body}</span></div></div>`;
  return `<div style="width: 1428px; display: flex; flex-direction: column; gap: 18px">
<svg role="img" aria-label="One section of a floor cut open: thirteen rooms of different sizes on one grid" width="${f.w}" height="${f.h}" viewBox="0 0 ${f.w} ${f.h}" style="display: block; width: ${f.w}px; height: ${f.h}px; border-radius: 8px; border: 1px solid ${C.line}">${f.svg}</svg>
<div style="display: flex; gap: 22px; font-size: 13px; color: ${C.mute}">
<div><span style="display: inline-block; width: 12px; height: 12px; border-radius: 2px; background: #4b3a3a; border: 2px solid #59657f; vertical-align: -2px"></span> Lit: a room she has cleared</div>
<div><span style="display: inline-block; width: 12px; height: 12px; border-radius: 2px; background: #1f1b1c; border: 2px solid #333a48; vertical-align: -2px"></span> Dim: seen, not cleared</div>
<div>Plates over enemies are today’s level plates. Mara is in the hall. All furniture is stand-in art.</div>
</div>
<div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px 28px">
${key.map(item).join('\n')}
</div>
</div>`;
};
sizes.Floor = page('Floor.dc.html', '14b. A floor cut open: option B drawn properly',
  'Asked for on board 14: “I need more fidelity. I want different room sizes, layout, taller rooms, shorter rooms, rooms with a ladder in them, rooms that are dining halls”. This is one section of a floor as one building cut open, thirteen rooms on one grid of cells. The numbers on the picture are explained underneath.', 1700,
  [floorBoard()],
  'Its world is one continuous grid of tiles, and a room is whatever space the walls and doors enclose, at any size. The game recognises what a room is from its size and what stands in it: a mess hall is an enclosed space of the right size with a mess table in it (memory, not checked today). That is the same idea as notes 2 and 3: the grid stays fixed, the footprint and the furniture make the room.',
  'This direction, in two steps, because it is two different sizes of work. <b>Step one</b> is drawing only: today’s equal rooms shown as one building with shared walls, archways, hatches and the light states. No rule changes. <b>Step two</b> is rooms of different footprints (the hall, the well, the cistern). That changes how a floor is generated, how far she walks, and what sees what, so it is a stage of its own and is the “bigger rooms” entry already on the roadmap. Doors, ladders and breaking through (boards 15 to 17) can be redrawn at this fidelity next if this is the direction.');

// ---- 14c: moving, seeing, hearing and fighting on the same floor ----
const moveBoard = () => {
  const f = floorScene({ mode: 'move' });
  const key = [
    ['1', 'Tap a thing', 'She finds the way and does it: along the hall, up the ladder into the loft, to the loot. The walk is counted in steps (the ticks on the floors), not rooms. Her way crosses what the kitchen creature can see (3), so the price of that loot shows before she sets off.'],
    ['2', 'Tap the floor', 'She walks to that step: here down the hatch and along the cistern walkway. Nothing else happens when she arrives.'],
    ['3', 'Sight has a reach', 'The creature in the kitchen sees ten steps along its storey, through the archway and into the hall. Mara stands just outside it. Inside it the eye over the creature fills, as in the watchers brief.'],
    ['4', 'Walls stop sight, noise passes through', 'The hound’s sight ends at the boards; the faint outline is where it would have reached. The circles are the noise of her running. The hound under the hall is inside them and turns to listen.'],
    ['5', 'A fight is where they meet', 'An enemy that has noticed her walks to her, and the fight is at that spot, not in the whole room. A blow reaches the next step. Standing in an archway, one can reach her at a time.'],
  ];
  const item = ([n, name, body]) => `<div style="display: flex; gap: 10px; align-items: flex-start"><div style="flex: 0 0 22px; height: 22px; border-radius: 11px; background: ${C.gold}; color: ${C.ink}; font-weight: 700; font-size: 12px; line-height: 22px; text-align: center">${n}</div><div style="min-width: 0"><b>${name}.</b> <span style="color: ${C.mute}">${body}</span></div></div>`;
  const sw = (col, dash) => `<span style="display: inline-block; width: 26px; height: 0; border-top: 3px ${dash} ${col}; vertical-align: 4px"></span>`;
  return `<div style="width: 1428px; display: flex; flex-direction: column; gap: 18px">
<svg role="img" aria-label="The floor of board 14b with paths, sight, noise and a fight drawn over it" width="${f.w}" height="${f.h}" viewBox="0 0 ${f.w} ${f.h}" style="display: block; width: ${f.w}px; height: ${f.h}px; border-radius: 8px; border: 1px solid ${C.line}">${f.svg}</svg>
<div style="display: flex; gap: 26px; font-size: 13px; color: ${C.mute}">
<div>${sw(C.teal, 'dotted')} Her path, and where the player tapped</div>
<div>${sw(C.red, 'solid')} What an enemy sees, and where it walks</div>
<div>${sw(C.gold, 'dashed')} Noise</div>
<div>Ticks on the floors are steps: a small room is 7, the dining hall 19.</div>
</div>
<div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px 28px">
${key.map(item).join('\n')}
</div>
</div>`;
};
sizes.Moves = page('Moves.dc.html', '14c. Moving, seeing and fighting on this floor',
  'Asked on board 14b: “How does movement work in this type of map? You tap to move anywhere? … That also allows range based perception triggers rather than room based … This will also require some change to the combat system”. The same floor, with a place inside the room for Mara and for every enemy. This is a proposal to react to, not a brief.', 1500,
  [moveBoard()],
  'You never move a duplicant by hand: you place errands on the tile grid and they find their own way (memory). It has no stealth and almost no combat: you “select the attack tool (press T) and drag a rectangle over the critter(s) you want to be attacked”, and “other critters will ignore the dupes unless attacked” (its wiki). The closer standard for this board is This War of Mine: “players click around to move characters and on icons to assign tasks”, noise is “denoted by emanating circles of sound”, and “NPCs that hear the sounds or spot you in their line of sight will investigate” (PC Gamer review). Fallout Shelter is what we have today: fights by room, automatic, and where a dweller stands in the room “doesn’t affect anything”.',
  'Whole steps along a floor, about one figure wide, so play stays exact and can be replayed; a tap snaps to the nearest step and nobody can tell. Fights stay automatic and happen where the two meet. <b>Order:</b> the redraw first (drawing only), then a place inside the room as a stage of its own, because walking time, stamina, scouting, sight and the automated players are all counted in rooms today. Then watchers on range, then rooms of different sizes, then weapon reach. <b>Keep in view:</b> tapping the floor is direct steering, which the game has avoided so far, so it should be something Mara can later do by herself.');

// ---- 19: acting on things in a room ----
const actBoard = () => {
  const f = floorScene({ mode: 'act' });
  const key = [
    ['1', 'Nothing at rest', 'No markers on containers, loot, doorways or walls. A room shows only what is in it. What can be used reads through its drawing: P1.4 gives loot a glint and a lift.'],
    ['2', 'Hover says what a click does', 'The thing under the pointer gets an outline and one line: the action, how long it takes with the walk, what it costs. The dotted line is the way she would take. A click sends her.'],
    ['3', 'Only a running job has a marker', 'The ring fills as she works and the × stops it, as today. This is the one marker that This War of Mine keeps too.'],
    ['4', 'More than one action: a small ring', 'A doorway can be walked through, looked through first, or boarded up. A plain click does the first (gold). A right click or a long press opens the ring; the choice under the pointer shows its line. Rubble offers hands or pickaxe the same way.'],
    ['5', 'Not yet, and why', 'A thing she cannot use still answers the pointer, in grey, and says what is missing. Nothing is hidden and nothing is a dead click.'],
    ['6', 'Touch and keys', 'A tap is the click. A long press shows the line and the ring, since a finger cannot hover. The shortcut numbers that appear after any key press today go away.'],
  ];
  const item = ([n, name, body]) => `<div style="display: flex; gap: 10px; align-items: flex-start"><div style="flex: 0 0 22px; height: 22px; border-radius: 11px; background: ${C.gold}; color: ${C.ink}; font-weight: 700; font-size: 12px; line-height: 22px; text-align: center">${n}</div><div style="min-width: 0"><b>${name}.</b> <span style="color: ${C.mute}">${body}</span></div></div>`;
  return `<div style="width: 1428px; display: flex; flex-direction: column; gap: 18px">
<svg role="img" aria-label="The floor of board 14b with five moments of acting on things drawn over it" width="${f.w}" height="${f.h}" viewBox="0 0 ${f.w} ${f.h}" style="display: block; width: ${f.w}px; height: ${f.h}px; border-radius: 8px; border: 1px solid ${C.line}">${f.svg}</svg>
<div style="font-size: 13px; color: ${C.mute}">Five moments shown at once on one floor. In play the pointer is in one place, so at most one outline and one line are ever on screen.</div>
<div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px 28px">
${key.map(item).join('\n')}
</div>
</div>`;
};
sizes.Acting = page('Acting.dc.html', '19. Acting on things in a room',
  'From the P1.3 play notes: “The room UI is still very messy. I also sometimes see a number next to each action for some reason? … I’m assuming you just hover over the thing you want to interact with and click it to engage with it instead of fixed buttons”. Today every action has a round marker drawn all the time. This is the proposal with the markers gone. A proposal to react to, not a brief.', 1500,
  [actBoard()],
  'It has no direct control: a click selects a thing and opens its panel, with its few commands as buttons there, and the map itself carries no buttons (memory). The closest relative is This War of Mine, which does what we do today: point and click, “supplemented with icons on all objects of interest”, where “the round icons are buttons, but also progress and amount indicators” and “any started task is illustrated with a round progress bar and can be canceled by pushing the x icon”. A published UX analysis of it finds the icons too many: “Removing some icons from the screen would make others more clear and easy to use.” The Sims puts the choices at the thing, as a ring: it “extensively utilized pie menus for player-directed interaction” (Wikipedia). In Darkest Dungeon a curio “can be interacted with directly by hand, or a provision item can be used” (its wiki).',
  'The thing is the button: nothing at rest, an outline and one line on hover, a click to walk there and do it, a small ring only where a thing has several actions, and a marker only on a running job. <b>Where it lands:</b> P1.5 already turns a tap on a thing into walk-then-act and its prompt has not been given, so this replaces its “markers stay” line. <b>Keep in view:</b> with no markers, a thing must look usable by its drawing alone, which is what P1.4 is building for loot; containers and cracked walls need the same care. On a phone there is no hover, so the long press carries the line.');

// ---- 19b: acting on things, after his four comments on 19 ----
const act2Board = () => {
  const f = floorScene({ mode: 'act2' });
  const key = [
    ['1', 'Nothing at rest', 'Unchanged. No markers on containers, loot, doors or walls.'],
    ['2', 'Hover says what it is', 'An outline and its name: “Barrel”. No time, no stamina, anywhere on the map. (Your comment: “we can lose the timers across the board … Same for Stamina cost.”)'],
    ['3', 'Click: she goes and does it', 'One click, no second confirmation, on a mouse and on a phone. While she works, the count runs down over the thing. There is no stop button: tap anywhere else and she walks off, which ends the work. (“Why? With tap to move this is unnecessary. Just move.”)'],
    ['4', 'No move action; a shut door stops her', 'Tap where she should go. If a shut door is in the way she walks up to it and stops there (the dotted path and the faded tap). A shut or locked door offers Open, Peep through the keyhole, and Board up. An open one offers Close and Board up.'],
    ['5', 'Why not, only for what she knows', 'A thing she has scouted or seen up close says what is missing: “Cracked wall · needs a pickaxe”. Anything else gives only its name.'],
    ['6', 'Still mine to check with you', 'A thing with one action acts on the click. A shut door has three, so a click on it walks her there and opens these three choices; that is a choice, not a confirmation. Rubble uses the pickaxe when she carries one and her hands when she does not.'],
  ];
  const item = ([n, name, body]) => `<div style="display: flex; gap: 10px; align-items: flex-start"><div style="flex: 0 0 22px; height: 22px; border-radius: 11px; background: ${C.gold}; color: ${C.ink}; font-weight: 700; font-size: 12px; line-height: 22px; text-align: center">${n}</div><div style="min-width: 0"><b>${name}.</b> <span style="color: ${C.mute}">${body}</span></div></div>`;
  return `<div style="width: 1428px; display: flex; flex-direction: column; gap: 18px">
<svg role="img" aria-label="The floor of board 19 redrawn after four comments: names on hover, no stop button, a shut door with three actions" width="${f.w}" height="${f.h}" viewBox="0 0 ${f.w} ${f.h}" style="display: block; width: ${f.w}px; height: ${f.h}px; border-radius: 8px; border: 1px solid ${C.line}">${f.svg}</svg>
<div style="font-size: 13px; color: ${C.mute}">Five moments shown at once on one floor. In play the pointer is in one place, so at most one outline and one name are ever on screen.</div>
<div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px 28px">
${key.map(item).join('\n')}
</div>
</div>`;
};
sizes.Acting2 = page('Acting2.dc.html', '19b. Acting on things, with your comments applied',
  'Board 19 again after your four comments on it: no times or stamina on hover, no stop button, no move action, doors that are shut or open, and a click that acts at once. Where a comment left something open, the last entry of the key says how I read it.', 1500,
  [act2Board()],
  'Nothing new since board 19: it has no direct control and no buttons on the map (memory). This War of Mine keeps a stop × on a running task and its UX analysis notes the cost: “The game does not explain that tasks can be interrupted without loosing progress by ordering the character to move.” Dropping the × and using the move, as you ask, is the cleaner of the two if the game says once that walking off stops the work.',
  'Build it this way. <b>What it changes in the plan:</b> doors that shut were a later stage; your comment makes the shut door the place where opening, peeping and boarding up happen, so the next question is whether doors arrive with P1.5 or right after it. That is one card in the thread. <b>Rules it touches, each to be put to you before briefing:</b> which doors start shut, whether enemies open doors, what a locked door needs (your keys), and whether work she walks away from keeps its progress (today a wall or rubble starts over, and a search keeps the containers already opened).');

// ---- 15b, 16b, 17b: doors, ladders and breaking through at the fidelity of 14b ----
const lookRow = (letter, name, body, shots, pick) => `<div style="display: flex; gap: 16px; align-items: flex-start; box-sizing: border-box; padding: 16px; background: ${C.panel}; border: 1px solid ${pick ? C.gold : C.line}; border-radius: 10px">
<div style="flex: 0 0 252px; display: flex; flex-direction: column; gap: 10px; font-size: 13px">
<div style="display: flex; align-items: baseline; gap: 10px"><span style="${H}; font-weight: 700; font-size: 22px; color: ${C.gold}">${letter}</span><span style="${H}; font-weight: 600; font-size: 18px; line-height: 1.2">${name}</span></div>
${pick ? `<div style="font-size: 11px; letter-spacing: .08em; text-transform: uppercase; color: ${C.gold}">My pick</div>` : ''}
${body.map(([l, b]) => para(l, b)).join('\n')}
</div>
${shots.map(([pic, cap]) => `<div style="flex: 0 0 270px">${pic}<div style="margin-top: 7px; font-size: 13px; color: ${C.mute}">${cap}</div></div>`).join('\n')}
</div>`;
const lookRows = (rows) => `<div style="width: 1428px; display: flex; flex-direction: column; gap: 16px">${rows.join('\n')}</div>`;

sizes.Doors2 = page('Doors2.dc.html', '15b. Doors, drawn properly',
  'Board 15 again at the fidelity of 14b: one doorway between a lit room and a dim one, in each state it can be in. Counting sight by range raises a question the first board did not have: can a doorway be shut?', 1500,
  [lookRows([
    lookRow('A', 'A door in every doorway', [
      ['How it reads', 'Each doorway has a wooden door, seen edge-on in the wall. Shut, it hides the next room until she opens it.'],
      ['Seen in', 'This War of Mine: doors seen from the side that open and shut, some of them locked (memory).'],
      ['Watch out', 'Every room starts behind a shut door, so the cut-open building turns back into closed boxes, and each door is one more thing to open.'],
    ], [
      [doorVig('leaf', 'closed'), 'Shut. What is behind stays unknown.'],
      [doorVig('leaf', 'open'), 'Open. The leaf swings back and stays there.'],
      [doorVig('leaf', 'barricade'), 'Barricaded: boards on her side of the door.'],
      [doorVig('leaf', 'rubble'), 'Rubble piled against it.'],
    ]),
    lookRow('B', 'Open archways, and things that block them', [
      ['How it reads', 'Every doorway is an open arch. Light and sight pass through. What stops her is a thing standing in the arch.'],
      ['Seen in', 'Fallout Shelter and the base in XCOM: rooms open onto each other with no doors (memory).'],
      ['Watch out', 'Nothing can be shut. With sight counted by range, an enemy looking down a row of arches sees a long way, and boards are her only way to cut its line.'],
    ], [
      [doorVig('arch', 'open'), 'Open. Light spills through and she sees who is there.'],
      [doorVig('arch', 'barricade'), 'Barricaded. The arch still shows there is a way.'],
      [doorVig('arch', 'attack'), 'Under attack: the boards jolt, splinters fly, a mark above.'],
      [doorVig('arch', 'rubble'), 'Rubble. The pile sits in the opening.'],
    ]),
    lookRow('C', 'Archways, and a door is one of the things that can stand in one', [
      ['How it reads', 'B, and some doorways also have a door. She can open it, and shut it behind her.'],
      ['Seen in', 'Mark of the Ninja and This War of Mine, where a door is a tool against being seen (memory).'],
      ['Watch out', 'Shutting a door is a new action with rules: who can open it, and whether it stops a chase. That belongs with the movement stage. The redraw would draw only arches, boards and rubble.'],
    ], [
      [doorVig('mixed', 'open'), 'Most doorways: an open arch, as in B.'],
      [doorVig('mixed', 'closed'), 'A door in the arch, shut. It stops sight both ways.'],
      [doorVig('mixed', 'barricade'), 'Barricaded, as in B.'],
      [doorVig('mixed', 'rubble'), 'Rubble, as in B.'],
    ], true),
  ])],
  'A door is a thin building set in the line of a wall, one tile wide and two tall, and it can be turned to lie flat as a hatch. “You can set a door to be always open”, and “Dupes obey access restrictions even when doors are open!” Light passes through it. Its doors decide who may pass, not what is seen.',
  'C. In the redraw it looks exactly like B: arches, boards and rubble, with a barricade that visibly takes a beating, which is your rule that an attack is clearly indicated. The door arrives with the movement stage, when cutting a line of sight starts to matter: a shut door is the cheap way to do it and boards are the strong way.');

sizes.Ladders2 = page('Ladders2.dc.html', '16b. Ladders and stairs, drawn properly',
  'Board 16 again at the fidelity of 14b: the same two storeys joined three ways. Once Mara has a place inside the room, the way between storeys is somewhere she has to walk to.', 1150, [
  card('A', 'A hatch and a ladder', climbVig('hatch'), [
    ['How it reads', 'A hole in the slab with its lid thrown back and a ladder standing in the room below. It is one step wide. The second hatch in the picture is boarded over.'],
    ['Seen in', 'Oxygen Not Included builds ladders through gaps in floors, and This War of Mine has ladders between floors (both memory).'],
    ['Watch out', 'Climbing is slow and she can do nothing else while on it. It belongs at one end of a room so it does not stand over the contents.'],
  ], true),
  card('B', 'Stairs', climbVig('stairs'), [
    ['How it reads', 'A flight through a long opening in the slab. She walks it at walking pace and never stops being on her feet.'],
    ['Seen in', 'The houses of This War of Mine (memory).'],
    ['Watch out', 'A flight takes six or seven steps of floor on both storeys. In today’s rooms that is the whole room. It suits a big room such as the dining hall, as a feature of that room.'],
  ]),
  card('C', 'A shaft of its own', climbVig('shaft'), [
    ['How it reads', 'A narrow room that is all ladder, with an archway onto each storey it passes. The well on board 14b is one of these.'],
    ['Seen in', 'The lifts of Fallout Shelter and of the base in XCOM (memory).'],
    ['Watch out', 'It spends a column of the floor on travel, and floors must be generated around it. In return it is the fast way across many storeys and a home for a lift later.'],
  ]),
], 'Ladders are built tile by tile through gaps in the floor, one tile wide, and a fire pole beside one is the fast way down. Nothing is hidden behind them because rooms are tall. (From memory.)',
  'A as the everyday way between two storeys, and C where a floor needs a long drop; board 14b already uses both. B waits for bigger rooms. With steps, a ladder has a foot and a head she must walk to, so where a ladder stands becomes part of every route, and a place an enemy can wait beside.');

sizes.Breaking2 = page('Breaking2.dc.html', '17b. Breaking through, drawn properly',
  'Board 17 again at the fidelity of 14b. Each row is four moments of one knock-through, left to right. The third row takes the recommended way down through a floor.', 1430,
  [lookRows([
    lookRow('A', 'The wall shows every blow', [
      ['How it reads', 'The work is seen on the wall itself. No countdown is needed.'],
      ['Seen in', 'Digging in Oxygen Not Included, and blocks that crack in stages in SteamWorld Dig and Dome Keeper (memory).'],
      ['Watch out', 'The finish is quiet. The wall is simply gone.'],
    ], [
      [wallVig('blows', 1), 'A crack says this wall can be broken.'],
      [wallVig('blows', 2), 'Each blow widens it and drops chips.'],
      [wallVig('blows', 3), 'A first hole. Dark, nothing known yet.'],
      [wallVig('blows', 4), 'It gives way. The hole stays ragged and the pile stays.'],
    ]),
    lookRow('B', 'One wind-up, one burst', [
      ['How it reads', 'The work is a ring that fills. The finish is an event: a flash, flying blocks, the room behind lit, the crowd’s number jumping.'],
      ['Seen in', 'A progress ring over the thing being worked on is how This War of Mine shows clearing rubble (memory).'],
      ['Watch out', 'The ring is a countdown by another name, and the wall looks untouched until the last moment.'],
    ], [
      [wallVig('burst', 1), 'A ring on the crack.'],
      [wallVig('burst', 2), 'The ring fills while she winds up.'],
      [wallVig('burst', 3), 'It bursts in one frame. The room lights and the crowd jumps.'],
      [wallVig('burst', 4), 'What was inside is known at once.'],
    ]),
    lookRow('A+B', 'Down through a floor', [
      ['How it reads', 'The blows of A with the burst of B, on a slab. The debris falls into the room below and lands as a heap.'],
      ['Open question', 'How she gets down and back up. A rope is drawn here, but a rope is gear she might not have, and your rule is that there is always a way that needs no tool. That is for the movement stage to settle, not this picture.'],
    ], [
      [slabVig(1), 'A crack in the floor.'],
      [slabVig(2), 'Blows widen it.'],
      [slabVig(3), 'It falls in. The room below shows as the dust clears.'],
      [slabVig(4), 'The heap stays below, and a rope hangs through the hole.'],
    ], true),
  ])],
  'A duplicant digs at a tile with its own animation, the tile crumbles away when done, and what it was made of drops as debris on the floor below. There is no countdown; the work is seen on the tile. (From memory.)',
  'A for the work and B’s burst for the finish, on walls and floors alike, as in the third row. The crowd’s predictive jump from your note lands on the first blow and the reveal lands on the burst. A hole made this way stays ragged and keeps its pile, so it never looks like a built doorway. A pickaxe makes fewer, heavier blows than bare hands, so the tool is seen as well as counted.');

// ---- 20: rooms of different sizes, as a seed would lay them out (a rules diagram, not the look) ----
const layoutBoard = () => {
  const today = JSON.parse(readFileSync(new URL('./today7.json', import.meta.url)));
  const tr = today.rooms.map((q) => ({ id: q.id, x: q.col * 2, y: (2 - q.row) * 2, w: 2, h: 2, entrance: q.entrance, gate: q.exit }));
  const tl = today.edges.filter((e) => e.kind !== 'wall').map((e) => { const A = tr[e.a], B = tr[e.b]; const [lo, hi] = A.y <= B.y ? [A, B] : [B, A]; return e.kind === 'door' ? { a: lo.id, b: hi.id, kind: 'arch', x: Math.max(A.x, B.x), y: A.y, rise: 0 } : { a: lo.id, b: hi.id, kind: 'hatch', x: lo.x + 1.5, y: hi.y, rise: 2 }; });
  const t0 = draw({ BW: 28, BH: 6, rooms: tr, links: tl, entrance: tr.find((q) => q.entrance), gate: tr.find((q) => q.gate) });
  const strip = (label, note, d) => `<div style="display: flex; flex-direction: column; gap: 6px"><div><b style="${H}; font-size: 17px">${label}</b> <span style="color: ${C.mute}">${note}</span></div>
<svg role="img" aria-label="${label}" width="${d.w}" height="${d.h}" viewBox="0 0 ${d.w} ${d.h}" style="display: block; width: ${d.w}px; height: ${d.h}px; border-radius: 6px; border: 1px solid ${C.line}">${d.svg}</svg></div>`;
  const say = (f, m) => `${f.BW * 4} steps wide, ${f.BH / 2} storeys. ${m.rooms} rooms, ${Math.round(m.route)} steps from the start to the gate. ${m.arch} doorways, ${m.hatch} hatches, ${m.stairs} stairs, ${m.wallLadder} ${m.wallLadder === 1 ? 'doorway' : 'doorways'} up a wall${m.shafts ? ', ' + m.shafts + (m.shafts === 1 ? ' shaft' : ' shafts') : ''}.`;
  const seeds = [7, 1, 4, 6, 5, 2].map((seed, i) => { const f = makeVaried(seed), m = measure(f); return strip(`Floor ${i + 1}`, say(f, m), draw(f, 34, 27)); });
  const sw = (col, name) => `<div><span style="display: inline-block; width: 14px; height: 14px; border-radius: 2px; background: ${col}; vertical-align: -2px"></span> ${name}</div>`;
  return `<div style="width: 1428px; display: flex; flex-direction: column; gap: 22px">
${strip('Today', 'Every floor: 112 steps wide, 3 storeys, 32 rooms of one size, the start on the left and the gate on the right, 112 steps apart. Seed 7 of the game, at this board’s scale.', draw({ BW: 28, BH: 6, rooms: tr, links: tl, entrance: tr.find((q) => q.entrance), gate: tr.find((q) => q.gate) }, 34, 27))}
${seeds.join('\n')}
<div style="display: flex; flex-wrap: wrap; gap: 10px 26px; font-size: 13px; color: ${C.mute}">
${sw('#2f4640', 'Start')}${sw('#4a2f2f', 'Gate hall')}${sw('#473a3a', 'Tall: a storey and a half or two')}${sw('#3c3a48', 'Long: 16 to 24 steps')}${sw('#333a4b', 'Ordinary: 8 to 12 steps')}${sw('#2c3340', 'Low: half a storey')}${sw('#20262f', 'Shaft: one ladder, many storeys')}${sw('#0d0f13', 'Solid rock')}
${sw('#8fa0c4', 'Doorway on one level (a door can stand in it)')}${sw('#f0b64a', 'Hatch with its ladder')}${sw('#5fd1c5', 'Stairs, or a doorway reached by a ladder up the wall')}
</div>
</div>`;
};
sizes.Layout = page('Layout.dc.html', '20. A floor generator: six floors from six seeds',
  'After your answer of 2026-12-12: “I don’t want a fixed number or fixed layout. I want a system that generated levels so each run feels new and unique.” These are rule diagrams, not the look: the look is board 14b. One throwaway sketch laid out all six. The seed picks how wide and how deep the building is, cuts solid rock out of it, sizes the rooms, joins them, and puts the start and the gate far apart. Over 30 seeds: 17 to 31 rooms, buildings from 56 to 148 steps wide and 2.5 to 6 storeys deep, 74 to 156 steps from the start to the gate.', 2290,
  [layoutBoard()],
  'Its world is one continuous grid, and a room is whatever space walls and doors enclose, at any size (memory, not checked today). Here the grid is the same idea, coarser: every room is a box of whole cells, 4 steps wide and half a storey high, so walls, floors and doorways always line up whatever the seed does.',
  'What the generator varies: the building’s proportions (long and low, deep with a shaft, a block, a warren of small rooms), its outline, where the start and the gate are, the mix of room sizes, and how rooms join. What it always keeps: a way from the start to the gate that needs no tool, a gate hall far from the start, a room count and a walk inside set bounds, and a floor the careful automated player can finish. The sketch does the first list and only the bounds of the second; the real generator is the stage.');

const boards = {
  'Main.dc.html': { x: 0, y: 0, w: 1520, h: 1250, title: '1. Enemy level above the enemy' },
  'Slots.dc.html': { x: 1600, y: 0, w: 1520, h: 1340, title: '2. Gear slots shaped like the gear' },
  'RoomState.dc.html': { x: 3200, y: 0, w: 1520, h: 1310, title: '3. Clutter and searched' },
  'Intuition.dc.html': { x: 0, y: 1460, w: 1520, h: 1250, title: '4. Intuition' },
  'RoomKinds.dc.html': { x: 1600, y: 1460, w: 1520, h: 1250, title: '5. Rooms without names' },
  'Levels2.dc.html': { x: 3200, y: 1460, w: 1520, h: 1340, title: '1b. A level plate per enemy, read by Perception' },
  'Actions.dc.html': { x: 0, y: 2920, w: 1520, h: 1480, title: '6. Room actions' },
  'Viewers.dc.html': { x: 1600, y: 2920, w: 1520, h: 1480, title: '7. Viewers' },
  'Viewers2.dc.html': { x: 3200, y: 2920, w: 1520, h: 1440, title: '7b. Viewers: the chip, big bumps and a surge' },
  'Triggers.dc.html': { x: 0, y: 4480, w: 1520, h: 1400, title: '8. What moves viewers' },
  'Chest.dc.html': { x: 1600, y: 4480, w: 1520, h: 1480, title: '9. Opening a gift' },
  'Tiers.dc.html': { x: 3200, y: 4480, w: 1520, h: 1340, title: '9b. Crate tiers' },
  'Gifts.dc.html': { x: 0, y: 6040, w: 1520, h: 1400, title: '10. Audience-only items' },
  'Loot.dc.html': { x: 1600, y: 6040, w: 1520, h: 1440, title: '11. Loot on the floor' },
  'Tired.dc.html': { x: 3200, y: 6040, w: 1520, h: 1400, title: '12. Exhausted' },
  'Popout.dc.html': { x: 0, y: 7560, w: 1520, h: 1420, title: '13. The viewer popout' },
  'Structure.dc.html': { x: 1600, y: 7560, w: 1520, h: 1440, title: '14. How the rooms sit together' },
  'Doors.dc.html': { x: 3200, y: 7560, w: 1520, h: 1420, title: '15. Doors' },
  'Ladders.dc.html': { x: 0, y: 9080, w: 1520, h: 1400, title: '16. Ladders and going between storeys' },
  'Breaking.dc.html': { x: 1600, y: 9080, w: 1520, h: 1400, title: '17. Breaking through walls and ceilings' },
  'Zoomed.dc.html': { x: 3200, y: 9080, w: 1520, h: 1400, title: '18. The map from far out' },
  'Floor.dc.html': { x: 0, y: 10560, w: 1520, h: 1560, title: '14b. A floor cut open' },
  'Moves.dc.html': { x: 1600, y: 10560, w: 1520, h: 1500, title: '14c. Moving, seeing and fighting' },
  'Doors2.dc.html': { x: 3200, y: 10560, w: 1520, h: 1500, title: '15b. Doors, drawn properly' },
  'Ladders2.dc.html': { x: 0, y: 12200, w: 1520, h: 1150, title: '16b. Ladders and stairs, drawn properly' },
  'Breaking2.dc.html': { x: 1600, y: 12200, w: 1520, h: 1430, title: '17b. Breaking through, drawn properly' },
  'Acting.dc.html': { x: 3200, y: 12200, w: 1520, h: 1500, title: '19. Acting on things in a room' },
  'Acting2.dc.html': { x: 0, y: 13800, w: 1520, h: 1500, title: '19b. Acting on things, with your comments applied' },
  'Layout.dc.html': { x: 1600, y: 13800, w: 1520, h: 2290, title: '20. A floor generator: six floors' },
};
writeFileSync(OUT + 'canvas.json', JSON.stringify({ v: 3, createdOnFiles: { v: 1, at: '2026-12-08T19:45:00Z' }, title: 'Map readability and gear slots: options', launch: { view: 'canvas' }, pages: [], boards, order: Object.keys(boards), notes: { head: { x: 0, y: -300, text: 'Showing it, not writing it: options', kind: 'title1', maxW: 4720 } }, designSystems: [] }));
console.log(sizes);
