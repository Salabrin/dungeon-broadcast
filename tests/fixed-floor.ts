// Frozen P1.7 layouts and rolls from 37228ac for historical checks of exact
// room numbers, fingerprints and timings. Never imported by the game or bot.
import {boxes,pouch,belt} from './boxes';
import {startFloor} from '../src/sim/game';
export function fixedFloor(seed:number) {
  const rng={s:seed};
  const floor=generateFloor(rng);
  // The door test fingerprints the raw records. Adapt only the playable copy.
  const rooms=floor.rooms.map(({mark,searchRoll,pouchCache,searchDraught,...record})=>{
    const room:Room={...record,containers:[]};
    const count={bare:0,ordinary:2,cluttered:5}[mark];
    boxes(room,count?record.containerSteps.slice(0,count):pouchCache?[4]:[]);
    if(count && searchRoll<chances[mark])room.containers[room.id%count].holds=belt;
    if(pouchCache)room.containers[0].holds=pouch;
    const free=room.containers.find(c=>!c.holds);
    if(free&&searchDraught)free.holds={kind:'draught',item:searchDraught};
    return room;
  });
  return startFloor(seed,rng,{...floor,rooms});
}
import { BOSS, FOES, ITEMS, ROOM_NAMES, foeAtk, foeHp, foeXp, type FoeDef } from '../src/sim/content';
import {fillTables} from '../src/sim/floorContent';
import {even,choose,draw,type Context} from '../src/sim/weighted';
import { next, type Rng } from '../src/sim/rng';
import { RULES } from '../src/sim/rules';
import type { Edge, Foe, Group, Passage, Room } from '../src/sim/types';

// Only this historical generator still uses the per-room rolls.
const away=({depth}:Context)=>depth>1;
const yes=(p:number)=>[{give:true,weight:p},{give:false,weight:1-p}];
const chances={bare:.1,ordinary:.3,cluttered:.6};
type FrozenRoom=Omit<Room,'containers'> & {
  mark:keyof typeof chances; searchRoll:number; pouchCache:boolean; searchDraught:string|null;
};
const tables={
  mark:even(['bare','ordinary','cluttered'] as const),search:yes(.3),
  ...fillTables,
  start:[{give:'find',weight:12,when:away},{give:'supplies',weight:12,when:away},{give:'enemies',weight:76}],
  bonusFind:yes(.5), bonusSupplies:yes(.2),
} as const;

function makeFoe(def: FoeDef, level: number, share: number): Foe {
  const hp = Math.max(4, Math.round(foeHp(level) * def.hp * share));
  return { kind: def.kind, level, hp, maxHp: hp, atk: Math.round(foeAtk(level) * def.atk * 10) / 10, xp: Math.round(foeXp(level) * share) };
}

/**
 * A floor is a wide, shallow band of rooms: a main route from the entrance on the left
 * to the exit on the right, side branches, a few loops and a few sealed dead ends.
 */
export function generateFloor(rng: Rng): { rooms: FrozenRoom[]; edges: Edge[]; groups: Group[]; passages: Passage[] } {
  const doors = {s:rng.s ^ 0x444f4f52};
  const { cols, rows } = RULES;
  const rooms: FrozenRoom[] = [];
  const edges: Edge[] = [];
  const inhabitants: Foe[][] = [];
  const names = [...ROOM_NAMES];

  const add = (col: number, row: number): FrozenRoom => {
    const name = names.length ? names.splice(choose(rng,names.map((_,i)=>i)), 1)[0]! : 'room';
    const room: FrozenRoom = {
      id: rooms.length, col, row, name, depth: 0, level: 1, visible: false, wallKnown: false, searchRoll: 0, visited: false, hunch: null, direction: null,
      stoodAt:0,campStep:5, gateStep:3, containerSteps:[1,2,4,6,7], wallSteps:{left:0,right:RULES.steps,vertical:RULES.steps},
      memory: { foes: [], present: false, kind: '', count: 0, lo: 0, hi: 0 }, loot: [], supplies: 0,
      knowledge: 'unknown', estLo: 0, estHi: 0, sealed: false, camp: false, mark: 'ordinary', opened: 0, searchFound: null, scouted: false, inSight: false, searched: false, draught: false, pouchCache: false, searchDraught: null, entrance: false, exit: false,
    };
    inhabitants.push([]);
    rooms.push(room);
    return room;
  };
  const link = (a: FrozenRoom, b: FrozenRoom): void => {
    edges.push({ a: a.id, b: b.id, kind: a.row === b.row ? 'door' : 'ladder' });
  };

  // Two independent detours alongside the middle storey. Only their ends have ladders.
  const mid = Math.floor(rows / 2);
  const spine = Array.from({ length: cols }, (_, col) => add(col, mid));
  spine.forEach((room, i) => { if (i) link(spine[i - 1]!, room); });
  spine[0]!.entrance = true;
  spine[0]!.name = 'entrance';
  const exit = spine[cols - 1]!;
  exit.exit = true;
  exit.name = 'gate';

  const rubble: Edge[] = [];
  const hard = new Set<FrozenRoom>();
  const stores = new Set<FrozenRoom>();
  const firstSpan = RULES.forkMinSpan + choose(rng,[0,1]);
  const spans = [firstSpan, RULES.forkMinSpan * 2 + 1 - firstSpan];
  let start = 1;
  for (const [index, span] of spans.entries()) {
    const end = start + span;
    rubble.push(edges[end - 2]!); // An interior door on the shorter, central branch.
    const side = mid + choose(rng,[-1,1]);
    const other = rows - 1 - side;
    let previous = spine[start]!;
    for (let col = start; col <= end; col++) {
      const room = add(col, side);
      link(previous, room);
      previous = room;
      if (col > start && col < end) hard.add(spine[col]!);
      if (col === start + 1) stores.add(room);
    }
    link(previous, spine[end]!);

    // Three treasure passages, all off the through routes. Only their tips are sealed.
    const passage = (col: number, direction: number, length: number): void => {
      let from = spine[col]!;
      for (let i = 0; i < length; i++) {
        const room = add(col + i * direction, other);
        link(from, room);
        if (index === 1 && i === 0) rubble.push(edges[edges.length - 1]!);
        if (i === length - 1) {
          room.sealed = true;
          edges[edges.length - 1]!.kind = 'wall';
        }
        from = room;
      }
    };
    if (index === 0) {
      passage(start, 1, 2);
      passage(end, -1, 2);
    } else {
      passage(end, -1, RULES.roomTarget - rooms.length);
    }
    start = end + 1;
  }

  const queue = [spine[0]!];
  const seen = new Set([spine[0]!.id]);
  for (const room of queue) {
    for (const edge of edges) {
      const id = edge.a === room.id ? edge.b : edge.b === room.id ? edge.a : -1;
      if (id < 0 || seen.has(id)) continue;
      seen.add(id);
      rooms[id]!.depth = room.depth + 1;
      queue.push(rooms[id]!);
    }
  }
  for (const room of rooms) {
    const base = 1 + Math.floor(room.col * RULES.levelPerDepth);
    room.level = Math.min(RULES.maxLevel, base + (hard.has(room) ? RULES.forkLevelPremium : 0));
  }

  // 6. Contents.
  const placed = new Set<string>();
  const lootFor = (level: number, bonus: number): string | null => {
    const tier = Math.max(1, Math.min(4, Math.floor(level / RULES.levelsPerGearTier) + (level % RULES.levelsPerGearTier)*draw(rng,tables.tier) + bonus));
    const options = Object.values(ITEMS).filter((i) => !i.giftTier && i.slot !== 'tool' && i.tier === tier && !placed.has(i.id));
    const fallback = Object.values(ITEMS).filter((i) => !i.giftTier && i.slot !== 'tool' && i.tier > 0 && i.tier <= tier && !placed.has(i.id));
    const choice = options.length ? choose(rng, options) : fallback.length ? choose(rng, fallback) : null;
    if (choice) placed.add(choice.id);
    return choice ? choice.id : null;
  };
  const open = rooms.filter((room) => !room.entrance && !room.exit && !room.sealed);
  for (const room of rooms) {
    if (room.entrance) continue;
    if (room.exit) {
      room.level = Math.min(RULES.maxLevel, room.level + 1);
      inhabitants[room.id]! = [makeFoe(BOSS, room.level, 1)];
      continue;
    }
    if (room.sealed) {
      const item = lootFor(room.level, 1);
      if (item) room.loot.push(item);
      room.supplies = 2;
      continue;
    }
    if (stores.has(room)) { room.supplies = RULES.campSupplies; continue; }
    const roll = draw(rng,tables.start,room);
    if (roll === 'find') {
      const item = lootFor(room.level, 0);
      if (item) room.loot.push(item);
    } else if (roll === 'supplies') {
      room.supplies = 2;
    } else {
      const def = draw(rng,tables.enemy,room);
      const count = room.level === 1 ? 1 : draw(rng,tables.size,room);
      for (let i = 0; i < count; i++) inhabitants[room.id]!.push(makeFoe(def, room.level, count === 1 ? 1 : RULES.groupShare));
      if (draw(rng,tables.bonusFind)) {
        const item = lootFor(room.level, 0);
        if (item) room.loot.push(item);
      }
      if (draw(rng,tables.bonusSupplies)) room.supplies = 1;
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
  (pickRooms.length ? choose(rng, pickRooms) : choose(rng, open)).loot.push('pickaxe');

  for (const room of rooms) room.mark = draw(rng,tables.mark);
  // Keep layout and starting content independent of movement and search rolls.
  const groups: Group[] = [];
  for (const room of rooms) {
    room.searchRoll = next(rng);
    const foes = inhabitants[room.id]!;
    if (!foes.length) continue;
    const behaviour = (FOES.find(def => def.kind === foes[0]!.kind) ?? BOSS).behaviour;
    const run = [room.id];
    if (behaviour === 'patrol') {
      const length = draw(rng,tables.patrol);
      while (run.length < length) {
        const last = run[run.length - 1]!;
        const options = edges.filter(e => e.kind !== 'wall' && (e.a === last || e.b === last))
          .map(e => rooms[e.a === last ? e.b : e.a]!)
          .filter(r => !r.entrance && !r.exit && !r.sealed && !run.includes(r.id));
        if (!options.length) break;
        run.push(choose(rng, options).id);
      }
    }
    groups.push({home: room.id, at: room.id, from: room.id, movedAt: -100, foes, behaviour, run, direction: 1,
      hunting: false, due: behaviour === 'hunt' ? RULES.huntTime : RULES.patrolTime, estimate: null});
  }
  const pouch = choose(rng, open);
  pouch.pouchCache = true;
  pouch.searchRoll = next(rng) * chances[pouch.mark];
  for (const room of open) {
    if (draw(rng,tables.loot)) room.loot.push(draw(rng,tables.draught));
    if (draw(rng,tables.search)) room.searchDraught = draw(rng,tables.draught);
  }
  const passages = placePassages(rooms, edges, { ...rng });
  for (const edge of rubble) edge.obstacle = 'rubble';
  for (const edge of edges) if (edge.kind!=='wall' && !edge.obstacle) {
    edge.door={state:(edge.kind==='ladder' ? draw({...doors},tables.hatch) : draw(doors,tables.shut))?'shut':'open', hp:RULES.doorHp};
  }
  // Open patrol routes after every original door draw, including shared stretches and routes past rubble.
  for (const group of groups) {
    if (group.behaviour !== 'patrol') continue;
    for (let i = 1; i < group.run.length; i++) {
      const a = group.run[i - 1], b = group.run[i];
      const edge = edges.find(e => e.a === a && e.b === b || e.a === b && e.b === a);
      if (edge?.door) edge.door.state = 'open';
    }
  }
  return { rooms, edges, groups, passages };
}

// Keep undiscovered links outside the traversable graph. Check each new shortcut
// against the graph with earlier shortcuts open, so finding both is worthwhile.
function placePassages(rooms: FrozenRoom[], edges: Edge[], rng: Rng): Passage[] {
  const graph = rooms.map(() => [] as number[]);
  for (const e of edges) {
    if (e.kind === 'wall') continue;
    graph[e.a]!.push(e.b);
    graph[e.b]!.push(e.a);
  }
  const passages: Passage[] = [];
  for (const need of RULES.passageNeeds) {
    const candidates: Passage[] = [];
    for (const a of rooms) {
      if (a.exit || a.sealed || passages.some(p => p.a === a.id || p.b === a.id)) continue;
      const near = new Set([a.id]);
      let frontier = [a.id];
      for (let step = 0; step < RULES.shortcutSaving; step++) {
        frontier = frontier.flatMap(id => graph[id]!).filter(id => !near.has(id));
        for (const id of frontier) near.add(id);
      }
      for (const b of rooms.slice(a.id + 1)) {
        if (b.exit || b.sealed || near.has(b.id) || passages.some(p => p.a === b.id || p.b === b.id)) continue;
        if (Math.abs(a.col-b.col) + Math.abs(a.row-b.row) === 1)
          candidates.push({a:a.id, b:b.id, need, found:false});
      }
    }
    if (!candidates.length) throw Error('Floor has no qualifying shortcut');
    const passage = choose(rng,candidates);
    graph[passage.a]!.push(passage.b);
    graph[passage.b]!.push(passage.a);
    passages.push(passage);
  }
  return passages;
}
