// Art face lift, direction mocks. One room, drawn three ways from the same layout.
// Logical scene is 960 x 520 units. Everything here is a planner's sketch, not game code.
const W = 960, H = 520;
const LANTERN = { x: 330, y: 182, r: 350 };
const GRATE = { x: 874, y: 112, r: 210 };

const PAL = {
  rock: '#22242e', rockEdge: '#767b93', back: '#4c5167', back2: '#454a5f', mortar: '#383c4e',
  slab: '#6f7489', slabTop: '#8e94aa', wood: '#8a5a36', woodDark: '#5e3b24', woodLight: '#a8733f',
  iron: '#5b6170', ironLight: '#8b93a6', rope: '#b79a63', coat: '#a05f3d', coatDark: '#74432e',
  skin: '#e2b48c', hair: '#3b2a25', trousers: '#2f3a5c', boots: '#2e2a2c', pack: '#6f7a4a',
  scarf: '#c9803a', slime: '#49c6b0', slimeDark: '#2f8f86', slimeLight: '#a5f0df', ink: '#15131c',
  gob: '#8fae4e', gobDark: '#5f7d38', gobCloth: '#7b3f4a', bone: '#c9c2a8', gold: '#e6b450',
  glass: '#ffd98a', flame: '#fff3c4', jarBlue: '#6aa0c8', jarRed: '#c86a6a', banner: '#7b2f3a',
  void: '#0d0e15', eye: '#ffe066', sky: '#9fb6d8'
};
const EMISSIVE = new Set([PAL.glass, PAL.flame, PAL.eye]);

const hex = c => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
const toHex = a => '#' + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const mix = (a, b, t) => { const x = hex(a), y = hex(b); return toHex(x.map((v, i) => v + (y[i] - v) * t)); };
const shadeOf = c => mix(c, '#141626', 0.38);
const lightOf = c => mix(c, '#fff1d6', 0.16);
const jit = (x, y, k) => { const s = Math.sin(x * 12.9898 + y * 78.233 + k * 37.7) * 43758.5453; return (s - Math.floor(s)) - 0.5; };

const rect = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
const ell = (cx, cy, rx, ry, n = 14) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });

function tracePath(ctx, pts, round) {
  ctx.beginPath();
  if (round) {
    const n = pts.length, m = i => [(pts[i][0] + pts[(i + 1) % n][0]) / 2, (pts[i][1] + pts[(i + 1) % n][1]) / 2];
    const s = m(n - 1); ctx.moveTo(s[0], s[1]);
    for (let i = 0; i < n; i++) { const e = m(i); ctx.quadraticCurveTo(pts[i][0], pts[i][1], e[0], e[1]); }
  } else { ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); }
  ctx.closePath();
}

// A pen draws the same shapes in one of three manners.
function makePen(ctx, style, lightOn, used) {
  const L = lightOn ? LANTERN : GRATE;
  const use = c => { used.add(c); return c; };
  function shape(pts0, c, o = {}) {
    const w = o.w ?? 1, flat = o.flat || EMISSIVE.has(c);
    let pts = pts0;
    if (style === 'ink' && !o.still) pts = pts0.map(([x, y], i) => [x + jit(x, y, i) * 2.6, y + jit(y, x, i + 3) * 2.6]);
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const [x, y] of pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, dx = L.x - cx, dy = L.y - cy, d = Math.hypot(dx, dy) || 1;
    const ux = dx / d, uy = dy / d, size = Math.min(x1 - x0, y1 - y0);
    if (style === 'paint') {
      const half = (Math.abs(ux) * (x1 - x0) + Math.abs(uy) * (y1 - y0)) / 2;
      const g = ctx.createLinearGradient(cx + ux * half, cy + uy * half, cx - ux * half, cy - uy * half);
      if (flat) { g.addColorStop(0, c); g.addColorStop(1, c); }
      else { g.addColorStop(0, lightOf(c)); g.addColorStop(0.45, c); g.addColorStop(1, shadeOf(c)); }
      tracePath(ctx, pts, o.round); ctx.fillStyle = g; ctx.fill();
      if (!flat && size > 16 && o.w !== 0) { ctx.save(); ctx.clip(); ctx.translate(-ux * 2.5, -uy * 2.5); tracePath(ctx, pts, o.round); ctx.strokeStyle = 'rgba(255,236,200,0.22)'; ctx.lineWidth = 3; ctx.stroke(); ctx.restore(); }
      return;
    }
    // ink and pixel: two flat tones, the lit tone slid toward the light
    tracePath(ctx, pts, o.round);
    if (flat || size < 7) { ctx.fillStyle = use(c); ctx.fill(); }
    else {
      ctx.fillStyle = use(shadeOf(c)); ctx.fill();
      ctx.save(); ctx.clip();
      let k = Math.max(style === 'pixel' ? 3 : 3.5, Math.min(14, size * 0.2));
      if (style === 'pixel') k = Math.round(k / 3) * 3;
      const ox = style === 'pixel' ? Math.round(ux * k / 3) * 3 : ux * k, oy = style === 'pixel' ? Math.round(uy * k / 3) * 3 : uy * k;
      ctx.translate(ox, oy); tracePath(ctx, pts, o.round); ctx.fillStyle = use(c); ctx.fill();
      ctx.restore();
    }
    if (w > 0) {
      tracePath(ctx, pts, o.round);
      ctx.strokeStyle = use(PAL.ink); ctx.lineJoin = 'round';
      ctx.lineWidth = style === 'pixel' ? 3 : (2.2 + w * 1.5);
      if (style === 'pixel' && w < 1) return;
      ctx.stroke();
    }
  }
  function line(pts, c, width, o = {}) {
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (style === 'ink' && !o.bare) { ctx.strokeStyle = use(PAL.ink); ctx.lineWidth = width + 3.4; ctx.stroke(); }
    ctx.strokeStyle = use(c); ctx.lineWidth = style === 'pixel' ? Math.max(3, Math.round(width / 3) * 3) : width; ctx.stroke();
  }
  return { shape, line, style, ctx, use };
}

function drawScene(p, lightOn) {
  const { shape, line, style, ctx } = p, R = rect;
  // rock all round, then the room's back wall
  ctx.fillStyle = p.use(PAL.rock); ctx.fillRect(0, 0, W, H);
  shape(R(60, 50, 840, 400), PAL.back, { w: 0, flat: true, still: true, round: false });
  // bricks: dense in pixel, sparse clusters in ink, soft in paint
  for (let row = 0; row < 20; row++) for (let col = -1; col < 18; col++) {
    const x = 60 + col * 50 + (row % 2) * 25, y = 50 + row * 20, r = jit(col, row, 1);
    if (x + 48 < 62 || x > 898) continue;
    const bx = Math.max(60, x), bw = Math.min(900, x + 48) - bx;
    if (style === 'pixel') { ctx.fillStyle = p.use(r > 0.1 ? PAL.back2 : PAL.back); ctx.fillRect(bx, y, bw, 18); ctx.fillStyle = p.use(PAL.mortar); ctx.fillRect(bx, y + 17, bw + 3, 3); ctx.fillRect(bx + bw - 1, y, 3, 18); }
    else if (style === 'paint') { if (r > 0.05) { ctx.fillStyle = r > 0.3 ? 'rgba(20,22,38,0.16)' : 'rgba(255,255,255,0.035)'; ctx.fillRect(bx + 1, y + 1, bw - 2, 18); } }
    else if (r > 0.27) { ctx.fillStyle = PAL.back2; ctx.fillRect(bx, y, bw, 19); ctx.strokeStyle = PAL.ink; ctx.lineWidth = 1.6; ctx.strokeRect(bx + jit(x, y, 2) * 2, y + jit(y, x, 2) * 2, bw, 19); }
  }
  // back wall dressing: banner, shelf with jars, pipe, grate
  shape([[176, 104], [222, 104], [222, 196], [199, 178], [176, 196]], PAL.banner, { w: 0.5 });
  shape(ell(199, 138, 9, 9, 8), PAL.gold, { w: 0.2, round: true });
  shape(R(440, 286, 112, 8), PAL.woodDark, { w: 0.4 });
  shape(R(446, 294, 6, 20), PAL.woodDark, { w: 0.2 }); shape(R(540, 294, 6, 20), PAL.woodDark, { w: 0.2 });
  shape([[452, 286], [452, 262], [458, 256], [468, 256], [474, 262], [474, 286]], PAL.jarBlue, { w: 0.4 });
  shape([[482, 286], [482, 270], [500, 270], [500, 286]], PAL.jarRed, { w: 0.4 });
  shape([[510, 286], [510, 258], [516, 250], [524, 250], [530, 258], [530, 286]], PAL.bone, { w: 0.4 });
  line([[430, 78], [900, 78]], PAL.iron, 9); line([[600, 78], [600, 130], [640, 130]], PAL.iron, 9);
  shape(ell(640, 130, 9, 9, 8), PAL.ironLight, { w: 0.3, round: true });
  shape(R(852, 92, 44, 40), lightOn ? PAL.rock : PAL.sky, { w: 0.6, flat: true });
  for (let i = 1; i < 4; i++) line([[852 + i * 11, 92], [852 + i * 11, 132]], PAL.iron, 3.2, { bare: true });
  // door in the left wall, standing ajar
  shape([[18, 450], [18, 356], [28, 338], [50, 334], [60, 340], [60, 450]], PAL.void, { w: 0, flat: true });
  shape([[60, 340], [96, 350], [96, 450], [60, 450]], PAL.wood, { w: 1 });
  line([[62, 372], [95, 378]], PAL.iron, 5, { bare: style !== 'ink' }); line([[62, 422], [95, 424]], PAL.iron, 5, { bare: style !== 'ink' });
  shape(ell(88, 402, 4, 4, 8), PAL.ironLight, { w: 0.2, round: true });
  // support post
  shape(R(392, 50, 20, 400), PAL.woodDark, { w: 0.8 });
  shape([[392, 86], [362, 50], [378, 50], [392, 68]], PAL.woodDark, { w: 0.6 });
  shape([[412, 86], [442, 50], [426, 50], [412, 68]], PAL.woodDark, { w: 0.6 });
  // hatch and ladder
  shape(R(790, 14, 56, 40), PAL.void, { w: 0, flat: true });
  line([[802, 16], [802, 450]], PAL.woodLight, 6); line([[834, 16], [834, 450]], PAL.woodLight, 6);
  for (let y = 40; y < 446; y += 24) line([[802, y], [834, y]], PAL.woodLight, 5);
  // slabs and the cut walls
  shape(R(0, 450, W, 40), PAL.slab, { w: 0, still: true, round: false, flat: true });
  ctx.fillStyle = p.use(PAL.slabTop); ctx.fillRect(0, 450, W, 6);
  ctx.fillStyle = p.use(PAL.rock); ctx.fillRect(0, 484, W, 36); ctx.fillRect(0, 0, 790, 50); ctx.fillRect(846, 0, 114, 50); ctx.fillRect(0, 0, 60, 334); ctx.fillRect(900, 0, 60, 450); ctx.fillRect(0, 334, 18, 116);
  ctx.fillStyle = p.use(PAL.rockEdge); ctx.fillRect(60, 47, 730, 3); ctx.fillRect(846, 47, 54, 3); ctx.fillRect(57, 50, 3, 284); ctx.fillRect(900, 50, 3, 400); ctx.fillRect(0, 484, W, 3);
  if (style === 'ink') { ctx.strokeStyle = PAL.ink; ctx.lineWidth = 5; ctx.strokeRect(60, 50, 840, 400); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 487); ctx.lineTo(W, 487); ctx.stroke(); }
  // chest by the door
  shape(R(124, 418, 54, 32), PAL.wood, { w: 1 });
  shape([[122, 420], [126, 404], [176, 404], [180, 420]], PAL.woodLight, { w: 1 });
  shape(R(146, 414, 10, 12), PAL.gold, { w: 0.3 });
  // crates and a barrel
  const crate = (x, y, s) => { shape(R(x, y, s, s), PAL.woodLight, { w: 1 }); shape(R(x + 6, y + 6, s - 12, s - 12), PAL.wood, { w: 0.3 }); line([[x + 8, y + 8], [x + s - 8, y + s - 8]], PAL.woodLight, 5, { bare: style !== 'ink' }); };
  crate(566, 390, 60); crate(626, 404, 46); crate(578, 356, 34);
  shape([[684, 450], [680, 424], [684, 398], [716, 398], [720, 424], [716, 450]], PAL.wood, { w: 1 });
  line([[682, 412], [718, 412]], PAL.iron, 4, { bare: true }); line([[682, 438], [718, 438]], PAL.iron, 4, { bare: true });
  // slime
  shape([[432, 451], [434, 426], [450, 408], [474, 400], [498, 410], [510, 430], [512, 451]], PAL.slime, { w: 1, round: true });
  shape(ell(458, 416, 9, 5, 8), PAL.slimeLight, { w: 0, flat: true, round: true });
  shape(ell(462, 432, 4, 6, 8), PAL.ink, { w: 0, flat: true, round: true }); shape(ell(484, 432, 4, 6, 8), PAL.ink, { w: 0, flat: true, round: true });
  // goblin guard, facing left, with a spear
  line([[737, 356], [727, 450]], PAL.bone, 4);
  shape([[733, 356], [739, 338], [745, 356]], PAL.ironLight, { w: 0.5 });
  shape(R(752, 426, 10, 24), PAL.gobDark, { w: 0.6 }); shape(R(768, 426, 10, 24), PAL.gobDark, { w: 0.6 });
  shape([[746, 392], [782, 388], [788, 430], [744, 432]], PAL.gobCloth, { w: 1 });
  line([[752, 402], [734, 412]], PAL.gob, 7);
  shape([[730, 372], [746, 358], [770, 356], [784, 368], [800, 360], [788, 384], [770, 394], [748, 392], [738, 384], [722, 380]], PAL.gob, { w: 1 });
  shape(ell(748, 374, 4, 3, 8), PAL.eye, { w: 0, round: true }); shape(ell(764, 373, 4, 3, 8), PAL.eye, { w: 0, round: true });
  // Mara, facing right
  line([[310, 334], [310, 450]], PAL.rope, 4);
  shape(ell(310, 328, 8, 8, 8), PAL.ironLight, { w: 0.6, round: true });
  shape(R(260, 404, 13, 40), PAL.trousers, { w: 1 }); shape(R(276, 404, 13, 40), PAL.trousers, { w: 1 });
  shape(R(256, 440, 20, 10), PAL.boots, { w: 0.6 }); shape(R(274, 440, 22, 10), PAL.boots, { w: 0.6 });
  shape([[234, 366], [258, 362], [260, 402], [236, 402]], PAL.pack, { w: 1, round: style === 'paint' });
  shape(R(236, 354, 24, 10), PAL.rope, { w: 0.6 });
  shape([[254, 362], [290, 358], [296, 410], [286, 418], [252, 412]], PAL.coat, { w: 1 });
  shape(R(253, 396, 42, 6), PAL.boots, { w: 0.2 });
  line([[284, 370], [296, 388], [308, 386]], PAL.coatDark, 8);
  shape(ell(309, 386, 4.5, 4.5, 8), PAL.skin, { w: 0.2, round: true });
  shape([[262, 356], [290, 354], [292, 364], [260, 366]], PAL.scarf, { w: 0.6 });
  shape(ell(276, 340, 13, 14, 12), PAL.skin, { w: 1, round: true });
  shape([[262, 342], [260, 330], [268, 322], [282, 322], [290, 330], [282, 332], [270, 334], [266, 350], [256, 356]], PAL.hair, { w: 0.5 });
  shape(ell(283, 340, 1.8, 2.4, 6), PAL.ink, { w: 0, flat: true, round: true });
  // the lantern
  line([[330, 50], [330, 164]], PAL.iron, 3, { bare: true });
  shape([[320, 166], [340, 166], [344, 172], [316, 172]], PAL.iron, { w: 0.6 });
  shape([[318, 172], [342, 172], [338, 196], [322, 196]], lightOn ? PAL.glass : PAL.iron, { w: 0.6 });
  if (lightOn) shape(ell(330, 185, 4, 7, 8), PAL.flame, { w: 0, round: true });
  shape(R(320, 196, 20, 5), PAL.iron, { w: 0.6 });
}

function wobbleCircle(ctx, cx, cy, r, seed) {
  const pts = Array.from({ length: 18 }, (_, i) => { const a = i / 18 * Math.PI * 2, rr = r * (1 + jit(i, seed, 5) * 0.07); return [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.92]; });
  tracePath(ctx, pts, true);
}

function layer(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

// A: inked storybook. Hard-edged pools of light, heavy outlines, flat tones.
function renderInk(canvas, lightOn) {
  const S = canvas.width / W, ctx = canvas.getContext('2d');
  ctx.setTransform(S, 0, 0, S, 0, 0);
  drawScene(makePen(ctx, 'ink', lightOn, new Set()), lightOn);
  const dark = layer(canvas.width, canvas.height), d = dark.getContext('2d');
  d.setTransform(S, 0, 0, S, 0, 0);
  const L = lightOn ? LANTERN : GRATE, r = lightOn ? L.r : 150;
  d.fillStyle = '#3f4676'; d.fillRect(0, 0, W, H);
  d.fillStyle = lightOn ? '#9a94b4' : '#6c79a6'; wobbleCircle(d, L.x, L.y + 40, r * 0.98, 1); d.fill();
  if (lightOn) { d.fillStyle = '#fff6e6'; wobbleCircle(d, L.x, L.y + 30, r * 0.62, 2); d.fill(); }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = 'multiply'; ctx.drawImage(dark, 0, 0); ctx.globalCompositeOperation = 'source-over';
  ctx.setTransform(S, 0, 0, S, 0, 0);
  // eyes and flame stay bright in the dark
  ctx.fillStyle = PAL.eye; for (const x of [748, 764]) { ctx.beginPath(); ctx.ellipse(x, 374, 3.4, 2.4, 0, 0, 7); ctx.fill(); }
  if (lightOn) { ctx.fillStyle = PAL.flame; ctx.beginPath(); ctx.ellipse(330, 185, 4, 7, 0, 0, 7); ctx.fill(); }
}

// C: soft painted light. No outlines, gradients, glow, haze.
function renderPaint(canvas, lightOn) {
  const S = canvas.width / W, ctx = canvas.getContext('2d');
  ctx.setTransform(S, 0, 0, S, 0, 0);
  drawScene(makePen(ctx, 'paint', lightOn, new Set()), lightOn);
  const lit = layer(canvas.width, canvas.height), d = lit.getContext('2d');
  d.setTransform(S, 0, 0, S, 0, 0);
  d.fillStyle = '#3d4370'; d.fillRect(0, 0, W, H);
  d.globalCompositeOperation = 'lighter';
  const glow = (x, y, r, c0, c1) => { const g = d.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, c0); g.addColorStop(0.55, c1); g.addColorStop(1, 'rgba(0,0,0,0)'); d.fillStyle = g; d.fillRect(0, 0, W, H); };
  if (lightOn) glow(LANTERN.x, LANTERN.y + 20, LANTERN.r * 1.15, 'rgba(255,226,170,1)', 'rgba(190,130,80,0.55)');
  else { glow(GRATE.x, GRATE.y, 330, 'rgba(150,180,230,0.9)', 'rgba(70,90,150,0.35)'); }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = 'multiply'; ctx.drawImage(lit, 0, 0);
  ctx.globalCompositeOperation = 'screen'; ctx.setTransform(S, 0, 0, S, 0, 0);
  const g2 = (x, y, r, c) => { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, c); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); };
  if (lightOn) { g2(330, 186, 120, 'rgba(255,200,120,0.55)'); g2(330, 186, 30, 'rgba(255,245,210,0.9)'); }
  else { ctx.fillStyle = 'rgba(150,180,230,0.10)'; ctx.beginPath(); ctx.moveTo(852, 92); ctx.lineTo(896, 92); ctx.lineTo(760, 450); ctx.lineTo(560, 450); ctx.closePath(); ctx.fill(); }
  g2(748, 374, 12, 'rgba(255,224,102,0.8)'); g2(764, 373, 12, 'rgba(255,224,102,0.8)');
  const fog = ctx.createLinearGradient(0, 380, 0, 452); fog.addColorStop(0, 'rgba(120,140,190,0)'); fog.addColorStop(1, 'rgba(120,140,190,0.13)');
  ctx.fillStyle = fog; ctx.fillRect(60, 380, 840, 72);
  ctx.globalCompositeOperation = 'source-over';
  const v = ctx.createRadialGradient(W / 2, H / 2, 260, W / 2, H / 2, 620); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(5,6,14,0.55)');
  ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
}

// B: lit pixel art. Drawn at a third of the size, snapped to a palette, lit in bands.
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function renderPixel(canvas, lightOn) {
  const lw = W / 3, lh = Math.ceil(H / 3), low = layer(lw, lh), lc = low.getContext('2d');
  lc.setTransform(1 / 3, 0, 0, 1 / 3, 0, 0);
  const used = new Set();
  drawScene(makePen(lc, 'pixel', lightOn, used), lightOn);
  const pal = [...used].map(c => ({ c, rgb: hex(c), em: EMISSIVE.has(c) }));
  const img = lc.getImageData(0, 0, lw, lh), px = img.data;
  const band = [0.34, 0.5, 0.68, 0.86, 1.04], tint = [[0.7, 0.82, 1.3], [0.78, 0.86, 1.2], [0.92, 0.94, 1.04], [1.04, 1, 0.92], [1.1, 1.02, 0.86]];
  const cold = [[0.7, 0.82, 1.3], [0.76, 0.88, 1.28], [0.84, 0.94, 1.22], [0.9, 0.98, 1.18], [0.95, 1, 1.15]];
  for (let y = 0; y < lh; y++) for (let x = 0; x < lw; x++) {
    const i = (y * lw + x) * 4; let best = 0, bd = 1e9;
    for (let k = 0; k < pal.length; k++) { const q = pal[k].rgb, dd = (px[i] - q[0]) ** 2 + (px[i + 1] - q[1]) ** 2 + (px[i + 2] - q[2]) ** 2; if (dd < bd) { bd = dd; best = k; } }
    const q = pal[best]; if (q.em) { px[i] = q.rgb[0]; px[i + 1] = q.rgb[1]; px[i + 2] = q.rgb[2]; continue; }
    const X = x * 3, Y = y * 3; let l = 0.1, t = tint;
    if (lightOn) l += Math.max(0, 1 - Math.hypot(X - LANTERN.x, (Y - LANTERN.y - 20) * 1.1) / (LANTERN.r * 1.2)) * 1.3;
    else { l += Math.max(0, 1 - Math.hypot(X - GRATE.x, Y - GRATE.y) / 330) * 0.62; t = cold; }
    let b = Math.min(4, Math.max(0, Math.floor(l * 5 + (BAYER[(y % 4) * 4 + (x % 4)] / 16 - 0.5) * 0.3)));
    px[i] = Math.min(255, q.rgb[0] * band[b] * t[b][0]); px[i + 1] = Math.min(255, q.rgb[1] * band[b] * t[b][1]); px[i + 2] = Math.min(255, q.rgb[2] * band[b] * t[b][2]);
  }
  lc.putImageData(img, 0, 0);
  const ctx = canvas.getContext('2d'); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false;
  ctx.drawImage(low, 0, 0, lw, lh, 0, 0, canvas.width, canvas.width * lh / lw);
}

const RENDER = { ink: renderInk, pixel: renderPixel, paint: renderPaint };
if (typeof module !== 'undefined') module.exports = { RENDER, W, H };

// D: painterly low resolution. Big quiet shapes, no outlines, tiny tall figures, light as soft steps.
function renderHaze(canvas, lightOn) {
  const lw = 384, lh = 208, low = layer(lw, lh), c = low.getContext('2d');
  const R = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  // rock and the room's back wall, in broad vertical steps of colour
  R(0, 0, lw, lh, '#0e1118');
  const wallSteps = ['#27303a', '#2a3440', '#2d3845', '#2f3b48', '#2d3845', '#2a3440'];
  for (let i = 0; i < 6; i++) R(24, 20 + i * 27, 336, 27, wallSteps[i]);
  // large masonry blocks, barely there
  for (let row = 0; row < 9; row++) for (let col = 0; col < 12; col++) {
    const r = jit(col, row, 9); if (r < 0.12) continue;
    R(24 + col * 28 + (row % 2) * 14, 20 + row * 18, 27, 17, r > 0.34 ? 'rgba(10,14,22,0.13)' : 'rgba(150,170,190,0.02)');
  }
  R(0, 0, 24, lh, '#0e1118'); R(360, 0, 24, lh, '#0e1118'); R(0, 0, lw, 20, '#0e1118');
  // arches in the back wall, a far doorway, a banner
  for (const x of [124, 248]) { R(x, 96, 34, 86, '#1e2630'); R(x + 3, 92, 28, 4, '#1e2630'); R(x + 7, 89, 20, 3, '#1e2630'); }
  R(70, 52, 9, 30, '#5a2f3a'); R(70, 82, 3, 4, '#5a2f3a'); R(76, 82, 3, 4, '#5a2f3a'); R(73, 60, 3, 3, '#b08a4a');
  // grate, with a shaft of cold light
  R(322, 40, 16, 14, lightOn ? '#151b24' : '#9fb4c8'); for (let i = 0; i < 3; i++) R(325 + i * 5, 40, 1, 14, '#0e1118');
  if (!lightOn) for (let i = 0; i < 128; i++) R(322 - i * 0.62, 54 + i, 16 + i * 0.36, 1, 'rgba(160,185,210,0.085)');
  // floor, ladder, door, post
  R(0, 182, lw, 6, '#46505a'); R(0, 188, lw, 20, '#11151c'); R(24, 182, 336, 1, '#66727c');
  R(306, 8, 14, 12, '#06080c'); R(308, 8, 1, 174, '#5a4630'); R(317, 8, 1, 174, '#5a4630'); for (let y = 14; y < 182; y += 7) R(308, y, 10, 1, '#5a4630');
  R(14, 146, 10, 36, '#06080c'); R(24, 148, 6, 34, '#4a3524'); R(24, 160, 6, 1, '#2a2f38');
  R(176, 20, 4, 162, '#33291f');
  // chest, crates, barrel: plain dark shapes with one lit edge
  R(44, 174, 13, 8, '#4a3524'); R(44, 174, 13, 1, '#6a5038'); R(50, 177, 2, 2, '#b08a4a');
  R(206, 166, 16, 16, '#4a3a28'); R(206, 166, 16, 1, '#6a5438'); R(222, 171, 11, 11, '#43341f'); R(222, 171, 11, 1, '#5a4830'); R(210, 157, 9, 9, '#43341f'); R(210, 157, 9, 1, '#6a5438');
  R(238, 170, 9, 12, '#3f3022'); R(238, 173, 9, 1, '#2a2f38'); R(238, 170, 9, 1, '#5a4830');
  // light: soft steps round the lantern
  if (lightOn) for (const [r, a] of [[112, 0.04], [92, 0.045], [74, 0.05], [58, 0.05], [44, 0.055], [31, 0.06], [20, 0.07], [10, 0.09]]) {
    c.save(); c.beginPath(); c.rect(24, 20, 336, 168); c.clip(); c.fillStyle = `rgba(255,214,150,${a})`; c.beginPath(); c.ellipse(102, 80, r * 1.15, r * 1.05, 0, 0, 7); c.fill(); c.restore();
  }
  R(102, 20, 1, 48, '#3a4048'); R(100, 68, 5, 6, lightOn ? '#ffe2a0' : '#3a4048'); if (lightOn) R(101, 69, 3, 4, '#fff6d8');
  // slime: a low mound with two dark eyes and one light pixel
  R(150, 176, 14, 6, '#3f9c8e'); R(152, 174, 10, 2, '#3f9c8e'); R(154, 173, 6, 1, '#3f9c8e'); R(153, 175, 2, 1, '#8fd8c8'); R(155, 178, 1, 2, '#0e1c1c'); R(159, 178, 1, 2, '#0e1c1c');
  // goblin guard: hunched, long ears, spear, two bright eyes
  R(276, 150, 1, 32, '#8c8672'); R(275, 148, 3, 2, '#aab0b8');
  R(280, 174, 1, 8, '#3c4a2a'); R(284, 174, 1, 8, '#3c4a2a'); R(279, 164, 7, 10, '#4a2c34'); R(278, 158, 8, 6, '#55693a'); R(286, 157, 3, 2, '#55693a'); R(276, 159, 2, 1, '#55693a');
  R(279, 160, 1, 1, '#ffe066'); R(282, 160, 1, 1, '#ffe066');
  // Mara: tall and thin, read by silhouette and one warm colour
  R(92, 156, 1, 26, '#9a8050'); R(91, 154, 3, 2, '#c8d4dc');
  R(84, 168, 1, 14, '#232a3c'); R(87, 168, 1, 14, '#232a3c'); R(83, 181, 2, 1, '#1a1614'); R(87, 181, 2, 1, '#1a1614');
  R(83, 156, 6, 12, '#a2583a'); R(80, 157, 3, 8, '#5c6840'); R(80, 155, 3, 2, '#a89060'); R(88, 160, 4, 1, '#a2583a');
  R(84, 150, 4, 5, '#d8a880'); R(83, 149, 5, 2, '#2e201c'); R(82, 150, 2, 4, '#2e201c'); R(84, 155, 4, 1, '#b8742e');
  // dark falls off toward the unlit side, and a vignette
  const g = c.createLinearGradient(lightOn ? 150 : 250, 0, lightOn ? 384 : 0, 0); g.addColorStop(0, 'rgba(8,10,18,0)'); g.addColorStop(1, 'rgba(8,10,18,0.5)');
  c.fillStyle = g; c.fillRect(0, 0, lw, lh);
  R(279, 160, 1, 1, '#ffe066'); R(282, 160, 1, 1, '#ffe066');
  // snap the soft blends to a few steps so it stays pixel art
  const img = c.getImageData(0, 0, lw, lh), px = img.data;
  for (let i = 0; i < px.length; i += 4) { px[i] = Math.round(px[i] / 7) * 7; px[i + 1] = Math.round(px[i + 1] / 7) * 7; px[i + 2] = Math.round(px[i + 2] / 7) * 7; }
  c.putImageData(img, 0, 0);
  const ctx = canvas.getContext('2d'); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false;
  ctx.drawImage(low, 0, 0, lw, lh, 0, 0, canvas.width, canvas.height);
}
RENDER.haze = renderHaze;
