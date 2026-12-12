// A sketch to count and draw with. It is NOT the game's generator: it only packs
// boxes on the grid of board 14b (a cell is 4 steps wide and half a storey high)
// so the planner can put numbers and a picture beside the layout questions.
export const rng = (seed) => { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const pickW = (r, list) => { const total = list.reduce((a, [, w]) => a + w, 0); let x = r() * total; for (const [v, w] of list) { if ((x -= w) < 0) return v; } return list[list.length - 1][0]; };

const heightsFor = (w) => w === 2 ? [[2, 6], [1, 1]] : w === 3 ? [[2, 5], [4, 1], [1, 0.6]] : [[2, 4], [3, 3], [1, 2], [4, 1]];
function stack(r, w, BH, bottom) {
  for (let tries = 0; tries < 200; tries++) {
    const hs = bottom ? [bottom] : []; let sum = bottom || 0;
    while (sum < BH) { const h = pickW(r, heightsFor(w)); hs.push(h); sum += h; }
    if (sum === BH && !hs.some((h, i) => h === 1 && hs[i + 1] === 1)) return hs;
  }
  return Array(BH / 2 | 0).fill(2).concat(BH % 2 ? [1] : []);
}

export function makeFloor(seed, BW = 28, BH = 6, opt = {}) {
  const r = rng(seed * 7919 + 13);
  // 1. Bays from left to right. The first is the entrance bay, the last holds the gate hall.
  const bays = [2]; let used = 2, shafts = 0;
  while (used < BW - 6) {
    let w = pickW(r, [[1, shafts < (opt.shafts ?? 2) && bays[bays.length - 1] !== 1 && used > 4 ? 2.5 : 0], [2, 3], [3, 3], [4, 3], [5, 2], [6, 1.5]]);
    if (used + w > BW - 6) w = BW - 6 - used;
    if (w === 1 && (bays[bays.length - 1] === 1 || used + w === BW - 6)) { bays[bays.length - 1] += 1; used += 1; continue; }
    if (w === 1) shafts++;
    bays.push(w); used += w;
  }
  bays.push(6);
  // 2. Each bay is a stack of slabs; a long ordinary slab may be two rooms.
  const rooms = []; let x = 0;
  bays.forEach((w, bi) => {
    const last = bi === bays.length - 1, first = bi === 0;
    const hs = w === 1 ? [BH] : first ? Array(BH / 2 | 0).fill(2).concat(BH % 2 ? [1] : []) : stack(r, w, BH, last ? 3 : 0);
    let y = 0;
    hs.forEach((h) => {
      const parts = (h === 2 && w >= 4 && r() < 0.5) ? (w === 6 ? pickW(r, [[[3, 3], 1], [[2, 4], 1], [[4, 2], 1]]) : r() < 0.5 ? [2, w - 2] : [w - 2, 2]) : [w];
      let px = x;
      for (const pw of parts) { rooms.push({ id: rooms.length, bay: bi, x: px, y, w: pw, h, shaft: w === 1 }); px += pw; }
      y += h;
    });
    x += w;
  });
  const entrance = rooms.filter((q) => q.bay === 0).sort((a, b) => Math.abs(a.y - BH / 2 + 1) - Math.abs(b.y - BH / 2 + 1))[0];
  const gate = rooms.find((q) => q.bay === bays.length - 1 && q.y === 0);
  entrance.entrance = true; gate.gate = true;
  // 3. Every place two rooms could be joined.
  const cand = [];
  for (const a of rooms) for (const b of rooms) {
    if (a.id >= b.id) continue;
    const [lo, hi] = a.y <= b.y ? [a, b] : [b, a];
    if (a.x + a.w === b.x || b.x + b.w === a.x) {
      const d = hi.y - lo.y, wallX = a.x + a.w === b.x ? b.x : a.x;
      if (hi.y + 1 > lo.y + lo.h) continue; // no headroom for a doorway
      cand.push({ a: lo.id, b: hi.id, kind: d === 0 ? 'arch' : d === 1 ? 'stairs' : 'wall-ladder', x: wallX, y: hi.y, rise: d });
    } else if (lo.y + lo.h === hi.y) {
      const x0 = Math.max(a.x, b.x), x1 = Math.min(a.x + a.w, b.x + b.w);
      if (x1 - x0 < 1) continue;
      const hx = x0 + (x1 - x0 === 1 ? 0.5 : 0.5 + Math.floor(r() * (x1 - x0 - 0.5)));
      cand.push({ a: lo.id, b: hi.id, kind: 'hatch', x: hx, y: hi.y, rise: lo.h });
    }
  }
  // 4. Openings: enough to reach every room, arches first, then a share of the rest as loops.
  const pref = { arch: 0, stairs: 0.25, hatch: 0.45, 'wall-ladder': 0.5 };
  const order = cand.map((c) => ({ c, k: r() + pref[c.kind] })).sort((p, q) => p.k - q.k).map((p) => p.c);
  const root = rooms.map((q) => q.id); const find = (i) => root[i] === i ? i : (root[i] = find(root[i]));
  const links = [];
  for (const c of order) { const ra = find(c.a), rb = find(c.b); if (ra !== rb) { root[ra] = rb; c.open = true; links.push(c); } }
  for (const c of order) if (!c.open && r() < (c.kind === 'arch' ? 0.45 : 0.2)) { c.open = true; links.push(c); }
  return { BW, BH, bays, rooms, links, walls: cand.filter((c) => !c.open), entrance, gate, connected: new Set(rooms.map((q) => find(q.id))).size === 1 };
}

// ---- counts ----
const STEP = 4, CLIMB = 4; // steps a cell, and the walking cost of climbing half a storey (today a storey costs 8)
export function measure(f) {
  const steps = f.rooms.reduce((a, q) => a + (q.shaft ? 0 : q.w * STEP), 0);
  // shortest walk from the entrance to the gate, through openings
  const nodes = [{ room: f.entrance.id, x: f.entrance.x + 0.5, up: 0 }];
  const linkNodes = f.links.map((l) => {
    const A = f.rooms[l.a], B = f.rooms[l.b];
    const na = { room: A.id, x: l.x, up: l.kind === 'hatch' ? A.h : l.rise, l }, nb = { room: B.id, x: l.x, up: 0, l };
    nodes.push(na, nb); return [na, nb];
  });
  nodes.push({ room: f.gate.id, x: f.gate.x + f.gate.w / 2, up: 0, goal: true });
  const dist = nodes.map(() => Infinity); dist[0] = 0; const done = new Set();
  for (;;) {
    let u = -1; nodes.forEach((n, i) => { if (!done.has(i) && (u < 0 || dist[i] < dist[u])) u = i; });
    if (u < 0 || dist[u] === Infinity) break; done.add(u);
    nodes.forEach((n, i) => {
      if (done.has(i)) return;
      let c = Infinity;
      if (n.room === nodes[u].room) c = Math.abs(n.x - nodes[u].x) * STEP + (n.up + nodes[u].up) * CLIMB;
      if (n.l && n.l === nodes[u].l) c = 0;
      if (dist[u] + c < dist[i]) dist[i] = dist[u] + c;
    });
  }
  // longest run of floor at one level joined by open arches
  const seen = new Set(); let line = 0;
  for (const q of f.rooms) {
    if (seen.has(q.id) || q.shaft) continue;
    let total = 0; const todo = [q];
    while (todo.length) { const c = todo.pop(); if (seen.has(c.id)) continue; seen.add(c.id); total += c.w * STEP; for (const l of f.links) if (l.kind === 'arch' && (l.a === c.id || l.b === c.id)) { const o = f.rooms[l.a === c.id ? l.b : l.a]; if (!o.shaft) todo.push(o); } }
    line = Math.max(line, total);
  }
  const n = (k) => f.links.filter((l) => l.kind === k).length;
  return { rooms: f.rooms.length, steps, route: dist[nodes.length - 1], line, arch: n('arch'), stairs: n('stairs'), hatch: n('hatch'), wallLadder: n('wall-ladder'), shafts: f.rooms.filter((q) => q.shaft).length,
    wide: f.rooms.filter((q) => q.w >= 4).length, tall: f.rooms.filter((q) => q.h >= 3 && !q.shaft).length, low: f.rooms.filter((q) => q.h === 1).length, connected: f.connected };
}

// ---- drawing: a plain cut-open diagram, one cell = U by V pixels ----
export function draw(f, U = 46, V = 37) {
  const W = f.BW * U, Hh = f.BH * V, Y = (y) => Hh - y * V;
  const fill = (q) => q.shaft ? '#20262f' : q.gate ? '#4a2f2f' : q.entrance ? '#2f4640' : q.h >= 3 ? '#473a3a' : q.h === 1 ? '#2c3340' : q.w >= 4 ? '#3c3a48' : '#333a4b';
  let s = `<rect x="0" y="0" width="${W}" height="${Hh}" style="fill: #0d0f13"/>`;
  for (const q of f.rooms) {
    s += `<rect x="${q.x * U + 2}" y="${Y(q.y + q.h) + 2}" width="${q.w * U - 4}" height="${q.h * V - 4}" style="fill: ${fill(q)}"/>`;
    s += `<rect x="${q.x * U + 2}" y="${Y(q.y) - 7}" width="${q.w * U - 4}" height="5" style="fill: #6a7388; opacity: .55"/>`;
  }
  const ladder = (x, y0, y1) => { let t = `<line x1="${x - 5}" y1="${y0}" x2="${x - 5}" y2="${y1}" style="stroke: #b08a52; stroke-width: 2"/><line x1="${x + 5}" y1="${y0}" x2="${x + 5}" y2="${y1}" style="stroke: #b08a52; stroke-width: 2"/>`; for (let y = Math.min(y0, y1) + 5; y < Math.max(y0, y1); y += 7) t += `<line x1="${x - 5}" y1="${y}" x2="${x + 5}" y2="${y}" style="stroke: #b08a52; stroke-width: 1.5"/>`; return t; };
  for (const q of f.rooms) if (q.shaft) s += ladder(q.x * U + U / 2, Y(q.y) - 4, Y(q.y + q.h) + 6);
  for (const l of f.links) {
    const A = f.rooms[l.a], B = f.rooms[l.b], x = l.x * U, fy = Y(l.y);
    if (l.kind === 'hatch') {
      s += `<rect x="${x - 9}" y="${fy - 2}" width="18" height="8" style="fill: #0d0f13"/><rect x="${x - 10}" y="${fy - 4}" width="20" height="4" style="fill: #f0b64a"/>` + ladder(x, fy + 4, Y(A.y) - 4);
    } else {
      s += `<rect x="${x - 3}" y="${fy - 7 - Math.round(V * 0.62)}" width="6" height="${Math.round(V * 0.62)}" style="fill: ${l.kind === 'arch' ? '#8fa0c4' : '#5fd1c5'}"/>`;
      if (l.kind === 'stairs') { const dir = A.x + A.w === l.x ? -1 : 1, dx = U * 0.2, dy = V / 3, base = Y(A.y) - 2; s += `<polyline points="${x},${fy - 2} ${x + dir * dx},${fy - 2} ${x + dir * dx},${fy - 2 + dy} ${x + dir * 2 * dx},${fy - 2 + dy} ${x + dir * 2 * dx},${fy - 2 + 2 * dy} ${x + dir * 3 * dx},${fy - 2 + 2 * dy} ${x + dir * 3 * dx},${base}" style="fill: none; stroke: #5fd1c5; stroke-width: 3"/>`; }
      if (l.kind === 'wall-ladder' && !A.shaft) { const dir = A.x + A.w === l.x ? -1 : 1; s += ladder(x + dir * 10, fy - 2, Y(A.y) - 4); }
    }
  }
  for (const q of [f.entrance, f.gate]) s += `<text x="${(q.x + q.w / 2) * U}" y="${Y(q.y) - 14}" style="fill: #e9ecf2; font: 600 12px 'IBM Plex Sans', sans-serif; text-anchor: middle">${q.gate ? 'gate' : 'start'}</text>`;
  return { svg: s, w: W, h: Hh };
}

if (process.argv[1] && process.argv[1].endsWith('layout.mjs')) {
  const sizes = [['same building, 112 steps by 3 storeys', 28, 6], ['4.5 storeys', 28, 9], ['wider, 160 steps by 3 storeys', 40, 6]];
  for (const [name, BW, BH] of sizes) {
    const ms = []; for (let seed = 1; seed <= 30; seed++) ms.push(measure(makeFloor(seed, BW, BH)));
    const avg = (k) => (ms.reduce((a, m) => a + m[k], 0) / ms.length).toFixed(1), rangeOf = (k) => `${Math.min(...ms.map((m) => m[k]))}-${Math.max(...ms.map((m) => m[k]))}`;
    console.log(name, '| rooms', avg('rooms'), rangeOf('rooms'), '| floor steps', avg('steps'), '| route', avg('route'), rangeOf('route'), '| longest line', avg('line'), rangeOf('line'),
      '| arch', avg('arch'), 'stairs', avg('stairs'), 'hatch', avg('hatch'), 'wall ladder', avg('wallLadder'), 'shafts', avg('shafts'), '| wide', avg('wide'), 'tall', avg('tall'), 'low', avg('low'), '| all connected', ms.every((m) => m.connected));
  }
}

// ---- a second sketch, after his answer of 2026-12-12: no fixed size, shape or room count ----
// One generator; the seed picks the building's proportions, cuts solid rock out of its outline,
// and puts the start and the gate far apart. Still a sketch to draw and count with.
export function makeVaried(seed) {
  for (let attempt = 0; attempt < 200; attempt++) {
    const r = rng(seed * 104729 + attempt * 31 + 7);
    const plan = pickW(r, [['long', 3], ['deep', 2], ['block', 3], ['warren', 2]]);
    const BW = plan === 'long' ? 30 + Math.floor(r() * 9) : plan === 'deep' ? 14 + Math.floor(r() * 7) : 20 + Math.floor(r() * 9);
    const BH = plan === 'long' ? 4 + Math.floor(r() * 3) : plan === 'deep' ? 9 + Math.floor(r() * 4) : 6 + Math.floor(r() * 3);
    const small = plan === 'warren';
    const bays = []; let used = 0, shafts = 0;
    while (used < BW) {
      let w = pickW(r, [[1, shafts < (plan === 'deep' ? 2 : 1) && used > 2 && bays[bays.length - 1] !== 1 ? (plan === 'deep' ? 4 : 2) : 0], [2, small ? 6 : 3], [3, small ? 5 : 3], [4, small ? 1.5 : 3], [5, small ? 0.5 : 2], [6, small ? 0.3 : 1.5]]);
      if (BW - used - w === 1) w += 1;
      if (used + w > BW) w = BW - used;
      if (w === 1 && used + 1 === BW) { bays[bays.length - 1] += 1; used += 1; continue; }
      if (w === 1) shafts++;
      bays.push(w); used += w;
    }
    const rooms = []; let x = 0;
    bays.forEach((w, bi) => {
      const hs = w === 1 ? [BH] : stack(r, Math.min(w, 6), BH, 0);
      let y = 0;
      hs.forEach((h, si) => {
        const edge = si === 0 || si === hs.length - 1;
        const rock = w > 1 && hs.length > 1 && edge && r() < 0.28;
        const parts = (h === 2 && w >= 4 && r() < (small ? 0.8 : 0.5)) ? (w === 6 ? pickW(r, [[[3, 3], 1], [[2, 4], 1], [[4, 2], 1]]) : r() < 0.5 ? [2, w - 2] : [w - 2, 2]) : [w];
        let px = x;
        for (const pw of parts) { if (!rock) rooms.push({ id: rooms.length, bay: bi, x: px, y, w: pw, h, shaft: w === 1 }); px += pw; }
        y += h;
      });
      x += w;
    });
    const cand = [];
    for (const a of rooms) for (const b of rooms) {
      if (a.id >= b.id) continue;
      const [lo, hi] = a.y <= b.y ? [a, b] : [b, a];
      if (a.x + a.w === b.x || b.x + b.w === a.x) {
        const d = hi.y - lo.y, wallX = a.x + a.w === b.x ? b.x : a.x;
        if (hi.y + 1 > lo.y + lo.h) continue;
        cand.push({ a: lo.id, b: hi.id, kind: d === 0 ? 'arch' : d === 1 ? 'stairs' : 'wall-ladder', x: wallX, y: hi.y, rise: d });
      } else if (lo.y + lo.h === hi.y) {
        const x0 = Math.max(a.x, b.x), x1 = Math.min(a.x + a.w, b.x + b.w);
        if (x1 - x0 < 1) continue;
        cand.push({ a: lo.id, b: hi.id, kind: 'hatch', x: x0 + (x1 - x0 === 1 ? 0.5 : 0.5 + Math.floor(r() * (x1 - x0 - 0.5))), y: hi.y, rise: lo.h });
      }
    }
    const pref = { arch: 0, stairs: 0.25, hatch: 0.45, 'wall-ladder': 0.5 };
    const order = cand.map((c) => ({ c, k: r() + pref[c.kind] })).sort((p, q) => p.k - q.k).map((p) => p.c);
    const root = rooms.map((q) => q.id); const find = (i) => root[i] === i ? i : (root[i] = find(root[i]));
    const links = [];
    for (const c of order) { const ra = find(c.a), rb = find(c.b); if (ra !== rb) { root[ra] = rb; c.open = true; links.push(c); } }
    if (new Set(rooms.map((q) => find(q.id))).size !== 1) continue; // the rock cut a part off: try again
    for (const c of order) if (!c.open && r() < (c.kind === 'arch' ? 0.45 : 0.2)) { c.open = true; links.push(c); }
    // start: at the top of a deep building, else at one end; the gate is the big room farthest away
    const plain = rooms.filter((q) => !q.shaft);
    const entrance = plan === 'deep' ? plain.filter((q) => q.y + q.h === BH).sort((a, b) => a.x - b.x)[Math.floor(r() * 2)] ?? plain[0]
      : plain.filter((q) => q.x === Math.min(...plain.map((p) => p.x))).sort((a, b) => Math.abs(a.y - BH / 2 + 1) - Math.abs(b.y - BH / 2 + 1))[0];
    const hop = new Map([[entrance.id, 0]]); const todo = [entrance.id];
    while (todo.length) { const c = todo.shift(); for (const l of links) if (l.a === c || l.b === c) { const o = l.a === c ? l.b : l.a; if (!hop.has(o)) { hop.set(o, hop.get(c) + 1); todo.push(o); } } }
    const big = plain.filter((q) => q.w >= 4 && q.h >= 2 && q !== entrance);
    const gate = (big.length ? big : plain).sort((a, b) => hop.get(b.id) - hop.get(a.id) || b.w * b.h - a.w * a.h)[0];
    entrance.entrance = true; gate.gate = true;
    if (r() < 0.5) { for (const q of rooms) q.x = BW - q.x - q.w; for (const l of links) l.x = BW - l.x; } // start on the right as often as the left
    const f = { BW, BH, plan, bays, rooms, links, entrance, gate, connected: true };
    const m = measure(f);
    if (m.rooms < 16 || m.rooms > 34 || m.route < 72) { delete entrance.entrance; delete gate.gate; continue; } // the bounds a brief would set
    return f;
  }
  throw Error('no floor for seed ' + seed);
}

if (process.argv[2] === 'varied') {
  const ms = []; const plans = {};
  for (let seed = 1; seed <= 30; seed++) { const f = makeVaried(seed), m = measure(f); ms.push({ ...m, w: f.BW * 4, h: f.BH / 2 }); plans[f.plan] = (plans[f.plan] || 0) + 1; }
  const rangeOf = (k) => `${Math.min(...ms.map((m) => m[k]))} to ${Math.max(...ms.map((m) => m[k]))}`, avg = (k) => (ms.reduce((a, m) => a + m[k], 0) / ms.length).toFixed(1);
  console.log('plans', JSON.stringify(plans));
  for (const k of ['rooms', 'steps', 'route', 'w', 'h', 'arch', 'hatch', 'stairs', 'wallLadder', 'shafts', 'wide', 'tall', 'low']) console.log(k, avg(k), '|', rangeOf(k));
}
