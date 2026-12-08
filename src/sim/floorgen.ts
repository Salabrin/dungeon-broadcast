import { BOSS, FOES, ITEMS, ROOM_NAMES, foeAtk, foeHp, foeXp, type FoeDef } from './content';
import { chance, int, next, pick, type Rng } from './rng';
import { RULES } from './rules';
import type { Edge, Foe, Room } from './types';

const key = (c: number, r: number): string => c + ',' + r;

function makeFoe(def: FoeDef, level: number, share: number): Foe {
  const hp = Math.max(4, Math.round(foeHp(level) * def.hp * share));
  return { kind: def.kind, level, hp, maxHp: hp, atk: Math.round(foeAtk(level) * def.atk * 10) / 10, xp: Math.round(foeXp(level) * share) };
}

/**
 * A floor is a wide, shallow band of rooms: a main route from the entrance on the left
 * to the exit on the right, side branches, a few loops and a few sealed dead ends.
 */
export function generateFloor(rng: Rng): { rooms: Room[]; edges: Edge[] } {
  const { cols, rows } = RULES;
  const at = new Map<string, Room>();
  const rooms: Room[] = [];
  const edges: Edge[] = [];
  const names = [...ROOM_NAMES];

  const add = (col: number, row: number): Room => {
    const name = names.length ? names.splice(Math.floor(next(rng) * names.length), 1)[0]! : 'room';
    const room: Room = {
      id: rooms.length, col, row, name, depth: 0, level: 1, foes: [], loot: [], supplies: 0,
      knowledge: 'unknown', estLo: 0, estHi: 0, sealed: false, camp: false, entrance: false, exit: false,
    };
    rooms.push(room);
    at.set(key(col, row), room);
    return room;
  };
  const link = (a: Room, b: Room): void => {
    edges.push({ a: a.id, b: b.id, kind: a.row === b.row ? 'door' : 'ladder' });
  };

  // 1. Main route, left to right, with the odd step up or down.
  let cur = add(0, Math.floor(rows / 2));
  cur.entrance = true;
  cur.name = 'entrance';
  let lastVertical = true;
  while (cur.col < cols - 1) {
    const ups = [-1, 1].filter((d) => cur.row + d >= 0 && cur.row + d < rows && !at.has(key(cur.col, cur.row + d)));
    let nextRoom: Room;
    if (!lastVertical && ups.length && cur.col > 0 && cur.col < cols - 2 && chance(rng, 0.3)) {
      nextRoom = add(cur.col, cur.row + pick(rng, ups));
      lastVertical = true;
    } else {
      nextRoom = add(cur.col + 1, cur.row);
      lastVertical = false;
    }
    link(cur, nextRoom);
    cur = nextRoom;
  }
  const exit = cur;
  exit.exit = true;
  exit.name = 'gate';

  // 2. Side branches. Sideways growth is three times as likely as up or down.
  let tries = 0;
  while (rooms.length < RULES.roomTarget && tries++ < 4000) {
    const from = pick(rng, rooms);
    if (from.exit) continue;
    const dirs: [number, number][] = [[1, 0], [-1, 0], [1, 0], [-1, 0], [1, 0], [-1, 0], [0, 1], [0, -1]];
    const [dc, dr] = pick(rng, dirs);
    const c = from.col + dc, r = from.row + dr;
    if (c < 0 || c >= cols || r < 0 || r >= rows || at.has(key(c, r))) continue;
    link(from, add(c, r));
  }

  // 3. A few loops so there is more than one way round.
  const linked = (a: Room, b: Room): boolean => edges.some((e) => (e.a === a.id && e.b === b.id) || (e.a === b.id && e.b === a.id));
  for (const a of rooms) {
    for (const [dc, dr, p] of [[1, 0, 0.22], [0, 1, 0.08]] as const) {
      const b = at.get(key(a.col + dc, a.row + dr));
      if (b && !a.exit && !b.exit && !linked(a, b) && chance(rng, p)) link(a, b);
    }
  }

  // 4. Depth from the entrance, then levels.
  const degree = (room: Room): number => edges.filter((e) => e.a === room.id || e.b === room.id).length;
  const queue = [rooms[0]!];
  const seen = new Set([0]);
  while (queue.length) {
    const a = queue.shift()!;
    for (const e of edges) {
      const other = e.a === a.id ? e.b : e.b === a.id ? e.a : -1;
      if (other >= 0 && !seen.has(other)) {
        seen.add(other);
        rooms[other]!.depth = a.depth + 1;
        queue.push(rooms[other]!);
      }
    }
  }
  for (const room of rooms) room.level = Math.min(RULES.maxLevel, 1 + Math.floor(room.depth * RULES.levelPerDepth));

  // 5. Sealed dead ends behind cracked walls.
  const leaves = rooms.filter((room) => degree(room) === 1 && !room.entrance && !room.exit && room.depth >= 3);
  for (let i = 0; i < RULES.sealedRooms && leaves.length; i++) {
    const room = leaves.splice(Math.floor(next(rng) * leaves.length), 1)[0]!;
    room.sealed = true;
    edges.find((e) => e.a === room.id || e.b === room.id)!.kind = 'wall';
  }

  // 6. Contents.
  const placed = new Set<string>();
  const lootFor = (level: number, bonus: number): string | null => {
    const tier = Math.max(1, Math.min(4, Math.round(level / 2 + next(rng) - 0.5) + bonus));
    const options = Object.values(ITEMS).filter((i) => i.slot !== 'tool' && i.tier === tier && !placed.has(i.id));
    const fallback = Object.values(ITEMS).filter((i) => i.slot !== 'tool' && i.tier > 0 && i.tier <= tier && !placed.has(i.id));
    const choice = options.length ? pick(rng, options) : fallback.length ? pick(rng, fallback) : null;
    if (choice) placed.add(choice.id);
    return choice ? choice.id : null;
  };
  const open = rooms.filter((room) => !room.entrance && !room.exit && !room.sealed);
  for (const room of rooms) {
    if (room.entrance) continue;
    if (room.exit) {
      room.level = Math.min(RULES.maxLevel, room.level + 1);
      room.foes = [makeFoe(BOSS, room.level, 1)];
      continue;
    }
    if (room.sealed) {
      const item = lootFor(room.level, 1);
      if (item) room.loot.push(item);
      room.supplies = 2;
      continue;
    }
    const roll = next(rng);
    if (roll < 0.12 && room.depth > 1) {
      const item = lootFor(room.level, 0);
      if (item) room.loot.push(item);
    } else if (roll < 0.24 && room.depth > 1) {
      room.supplies = 2;
    } else {
      const pool = FOES.filter((f) => room.level >= f.minLevel && room.level <= f.maxLevel);
      const def = pick(rng, pool);
      const count = room.level === 1 ? 1 : int(rng, 1, 2);
      for (let i = 0; i < count; i++) room.foes.push(makeFoe(def, room.level, count === 1 ? 1 : 0.65));
      if (chance(rng, 0.5)) {
        const item = lootFor(room.level, 0);
        if (item) room.loot.push(item);
      }
      if (chance(rng, 0.2)) room.supplies = 1;
    }
  }
  // The first rooms always hand over a weapon and some armour so the opening is not luck.
  const early = open.filter((room) => room.depth <= 3).sort((a, b) => a.depth - b.depth);
  for (const id of ['cleaver', 'pot', 'vest']) {
    if (placed.has(id)) continue;
    const room = early.find((r) => r.loot.length === 0);
    if (room) { room.loot.push(id); placed.add(id); }
  }
  // The pickaxe sits somewhere in the first half of the floor.
  const pickRooms = open.filter((room) => room.depth >= 3 && room.depth <= 8);
  (pickRooms.length ? pick(rng, pickRooms) : pick(rng, open)).loot.push('pickaxe');

  return { rooms, edges };
}
