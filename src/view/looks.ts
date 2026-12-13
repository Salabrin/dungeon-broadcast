/**
 * How characters look, as plain shapes. The map and the side panel both draw from these lists,
 * so gear shows the same everywhere. Origin is the middle of the feet; y goes up as it gets smaller.
 * These are stand-ins until real art exists: one entry here is the whole cost of a new item.
 */
import type { Slot } from '../sim';

export type Part =
  | { t: 'rect'; x: number; y: number; w: number; h: number; c: number; r?: number }
  | { t: 'circ'; x: number; y: number; r: number; c: number }
  | { t: 'ell'; x: number; y: number; w: number; h: number; c: number };

const SKIN = 0xe3b68f, STEEL = 0xc7ced9, WOOD = 0x8a6540;
const rect = (x: number, y: number, w: number, h: number, c: number, r = 0): Part => ({ t: 'rect', x, y, w, h, c, r });
const circ = (x: number, y: number, r: number, c: number): Part => ({ t: 'circ', x, y, r, c });
const ell = (x: number, y: number, w: number, h: number, c: number): Part => ({ t: 'ell', x, y, w, h, c });

const BODY: Record<string, Part[]> = {
  '': [rect(-9, -34, 18, 22, 0x7a5a3c, 3)],
  vest: [rect(-9, -34, 18, 22, 0xc9a878, 3), rect(-1, -34, 2, 22, 0x8a6a3c)],
  apron: [rect(-9, -34, 18, 22, 0x6f7f8c, 3), rect(-6, -30, 12, 18, 0xe7e2d2, 2)],
  plate: [rect(-10, -35, 20, 23, 0x5d6778, 3), rect(-8, -33, 16, 19, 0xaab4c4, 2)],
  boilersuit: [rect(-10, -35, 20, 23, 0x3f78b0, 3), rect(-10, -24, 20, 3, 0xf0b64a)],
};
const HEAD: Record<string, Part[]> = {
  '': [rect(-7, -51, 14, 5, 0x4b2f22, 2)],
  pot: [rect(-9, -53, 18, 9, 0x8f98a8, 4), rect(9, -50, 6, 2, 0x8f98a8)],
  lampcap: [rect(-8, -52, 16, 7, 0xc9a23a, 3), circ(0, -54, 3.5, 0xfff3b0)],
  colander: [rect(-14, -56, 28, 12, 0xd5dbe4, 6), rect(-16, -45, 32, 2.5, 0x8f98a8), circ(-7, -50, 1, 0x59627a), circ(0, -51, 1, 0x59627a), circ(7, -50, 1, 0x59627a)],
};
const HANDS: Record<string, Part[]> = {
  '': [circ(-12, -22, 3, SKIN), circ(12, -22, 3, SKIN)],
  gloves: [circ(-12, -22, 4.5, 0xe8d44d), circ(12, -22, 4.5, 0xe8d44d)],
  mitts: [circ(-13, -22, 6, 0xd9534f), circ(13, -22, 6, 0xd9534f)],
  gauntlets: [rect(-17, -27, 9, 9, 0xaab4c4, 2), rect(8, -27, 9, 9, 0xaab4c4, 2)],
};
const WEAPON: Record<string, Part[]> = {
  '': [],
  ladle: [rect(12, -44, 2, 24, 0xb9c0cc), circ(13, -46, 4, 0xb9c0cc)],
  cleaver: [rect(12, -34, 3, 12, 0x6b4a2e), rect(11, -49, 9, 15, STEEL, 1)],
  shovel: [rect(12, -58, 3, 38, WOOD), rect(8, -69, 11, 13, STEEL, 3)],
  fireaxe: [rect(12, -62, 3, 42, 0xb03a2e), rect(14, -63, 12, 10, STEEL, 2)],
  halberd: [rect(12, -74, 3, 54, WOOD), rect(14, -75, 11, 17, STEEL, 2), rect(12, -82, 3, 8, STEEL)],
};

export function heroParts(gear: Record<Slot, string | null>,c?:import('../sim/catalog').Catalog): Part[] {
  if(c)gear=Object.fromEntries(Object.entries(gear).map(([slot,id])=>[slot,id&&c.items[id].art||id])) as typeof gear;
  return [
    rect(-6, -12, 12, 12, 0x55607a),
    ...(BODY[gear.body ?? ''] ?? BODY['']!),
    circ(0, -42, 7.5, SKIN),
    ...(HEAD[gear.head ?? ''] ?? HEAD['']!),
    ...(WEAPON[gear.weapon ?? ''] ?? []),
    ...(HANDS[gear.hands ?? ''] ?? HANDS['']!),
  ];
}

// Front-facing equipment figure. Coordinates share the socket layout's 100 x 100 grid.
export const equipmentFigure:Part[]=[
  rect(40,53,6.5,32,0x546178,3), rect(48,53,6.5,32,0x546178,3),
  rect(38,82,8.5,10,0x765d4b,2), rect(48,82,8.5,10,0x765d4b,2),
  rect(24,27,7,30,0x826d59,3), rect(63,27,7,30,0x826d59,3),
  ell(27,57,7,10,SKIN), ell(66,57,7,10,SKIN),
  rect(26,24,42,10,0x95734e,4), rect(35,25,24,30,0x977653,5),
  rect(35,52,24,4,0x5c483b,1), rect(44,16,6,9,SKIN,2),
  ell(47,11,13,15,SKIN), rect(40.5,4,13,5,0x4b2f22,2),
];

const EYE = 0x101319;
const FOE: Record<string, Part[]> = {
  rat: [ell(0, -7, 26, 14, 0xb5564b), rect(12, -6, 10, 2, 0xb5564b), circ(-7, -9, 1.3, EYE)],
  squatter: [rect(-8, -30, 16, 30, 0x7d8f5a, 6), circ(-3, -23, 1.4, EYE), circ(3, -23, 1.4, EYE)],
  bat: [ell(0, -34, 30, 10, 0x8672b0), circ(0, -34, 6, 0x6b5a94), circ(-2, -35, 1.2, EYE), circ(2, -35, 1.2, EYE)],
  slime: [rect(-17, -22, 34, 22, 0x5fb7a6, 10), circ(-5, -14, 1.6, EYE), circ(5, -14, 1.6, EYE)],
  armour: [rect(-11, -42, 22, 42, 0x5d6778, 5), rect(-9, -40, 18, 38, 0x9aa6b8, 4), rect(-6, -34, 12, 3, EYE)],
  imp: [rect(-9, -26, 18, 26, 0xe07b39, 8), rect(-9, -32, 4, 8, 0xe07b39), rect(5, -32, 4, 8, 0xe07b39), circ(-3, -18, 1.5, EYE), circ(3, -18, 1.5, EYE)],
  hound: [ell(0, -11, 34, 18, 0xa04b3a), circ(-15, -18, 8, 0xa04b3a), circ(-18, -19, 1.5, EYE), rect(14, -16, 9, 3, 0xa04b3a)],
  warden: [rect(-16, -48, 32, 48, 0xc9b458, 7), rect(-14, -46, 28, 44, 0x5a4a78, 6), circ(-5, -36, 2, 0xf0d58a), circ(5, -36, 2, 0xf0d58a)],
  gatekeeper: [rect(-24, -66, 48, 66, 0xc9b458, 9), rect(-22, -64, 44, 62, 0x3d5a80, 8), rect(-12, -52, 24, 5, 0xf0d58a), rect(-3, -40, 6, 26, 0xc9b458)],
};
export const foeParts = (kind: string): Part[] => FOE[kind] ?? FOE['squatter']!;
export const foeHeight = (kind: string): number => Math.max(...foeParts(kind).map((p) => (p.t === 'circ' ? -p.y + p.r : p.t === 'ell' ? -p.y + p.h / 2 : -p.y)));

/** Draw parts on an ordinary 2D canvas (used by the side panel portrait). */
export function drawParts2d(ctx: CanvasRenderingContext2D, parts: Part[], ox: number, oy: number, scale: number): void {
  for (const p of parts) {
    ctx.fillStyle = '#' + p.c.toString(16).padStart(6, '0');
    ctx.beginPath();
    if (p.t === 'rect') ctx.roundRect(ox + p.x * scale, oy + p.y * scale, p.w * scale, p.h * scale, (p.r ?? 0) * scale);
    else if (p.t === 'circ') ctx.arc(ox + p.x * scale, oy + p.y * scale, p.r * scale, 0, Math.PI * 2);
    else ctx.ellipse(ox + p.x * scale, oy + p.y * scale, (p.w / 2) * scale, (p.h / 2) * scale, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}
