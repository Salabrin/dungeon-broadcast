import {positionFixtures} from './positions';
import {catalogOf,gameCatalog} from './catalog';
import { foeAtk, foeHp, foeXp, type FoeDef } from './content';
import {defaults,type FloorData} from './floorData';
import {width} from './geometry';
import {choose,draw} from './weighted';
import { next, type Rng } from './rng';
import { RULES } from './rules';
import type { Edge, Foe, Group, Passage, Room } from './types';

export function makeFoe(def: FoeDef, level: number, share: number,c=gameCatalog): Foe {
  const hp = Math.max(4, Math.round(foeHp(level,c.enemy) * def.hp * share));
  return { kind: def.kind, level, hp, maxHp: hp, atk: Math.round(foeAtk(level,c.enemy) * def.atk * 10) / 10, xp: Math.round(foeXp(level,c.enemy) * share) };
}


export function emptyRoom(id:number,col:number,row:number,height:number,width:number):Room {
  return {
    id, col, row, height, name:'', depth: 0, level: 1, visible: false, wallKnown: false, searchRoll: 0, visited: false, hunch: null, direction: null,
      stoodAt:0,campStep:5, gateStep:width/2, containerSteps:[1,2,4,6,7], wallSteps:{left:0,right:width,vertical:2},
      memory: { foes: [], present: false, kind: '', count: 0, lo: 0, hi: 0 }, loot: [], supplies: 0,
      knowledge: 'unknown', estLo: 0, estHi: 0, sealed: false, camp: false, mark: 'ordinary', opened: 0, searchFound: null, scouted: false, inSight: false, searched: false, draught: false, pouchCache: false, searchDraught: null, entrance: false, exit: false,
    };

}

export function fill(rng:Rng,rooms:Room[],edges:Edge[],passages:Passage[],steps:number[],gate:number,config:FloorData=defaults) {
  const catalog=catalogOf(config),{items:ITEMS,foes:FOES,boss:BOSS}=catalog;
  const tables=config.fill;
  const doors={s:rng.s ^ 0x444f4f52};
  const inhabitants:Foe[][]=rooms.map(()=>[]);
  // 6. Contents.
  const earlyItems=['cleaver','pot','vest'];
  const placed = new Set<string>(earlyItems);
  const lootFor = (level: number, bonus: number): string | null => {
    const tier = Math.max(1, Math.min(4, Math.floor(level / config.levelsPerGearTier) + (level % config.levelsPerGearTier)*draw(rng,tables.tier) + bonus));
    const options = Object.values(ITEMS).filter((i) => !i.giftTier && i.slot !== 'tool' && i.tier === tier && !placed.has(i.id));
    const fallback = Object.values(ITEMS).filter((i) => !i.giftTier && i.slot !== 'tool' && i.tier > 0 && i.tier <= tier && !placed.has(i.id));
    const choice = options.length ? choose(rng, options) : fallback.length ? choose(rng, fallback) : null;
    if (choice) placed.add(choice.id);
    return choice ? choice.id : null;
  };
  const open = rooms.filter((room) => !room.entrance && !room.exit && !room.sealed && room.name!=='shaft');
  for (const room of rooms) {
    if (room.entrance || room.name==='shaft') continue;
    if (room.exit) {
      room.level = Math.max(BOSS.minLevel,Math.min(BOSS.maxLevel,config.maxLevel, room.level + 1));
      inhabitants[room.id]! = [makeFoe(BOSS, room.level, 1,catalog)];
      continue;
    }
    if (room.sealed) {
      const item = lootFor(room.level, 1);
      if (item) room.loot.push(item);
      room.supplies = 2;
      continue;
    }
    if (room.name==='store room') { room.supplies = config.campSupplies; continue; }
    const roll = draw(rng,tables.start,room);
    if (roll === 'find') {
      const item = lootFor(room.level, 0);
      if (item) room.loot.push(item);
    } else if (roll === 'supplies') {
      room.supplies = 2;
    } else {
      const kind=draw(rng,tables.enemy,room).kind;
      const def=FOES.find(f=>f.kind===kind)!;
      const count = room.level === 1 ? 1 : draw(rng,tables.size,room);
      for (let i = 0; i < count; i++) inhabitants[room.id]!.push(makeFoe(def, room.level, count === 1 ? 1 : catalog.enemy.groupShare,catalog));
      if (draw(rng,tables.bonusFind)) {
        const item = lootFor(room.level, 0);
        if (item) room.loot.push(item);
      }
      if (draw(rng,tables.bonusSupplies)) room.supplies = 1;
    }
  }
  // The first rooms always hand over a weapon and some armour so the opening is not luck.
  const early = open.filter((room) => room.depth <= 3).sort((a, b) => a.depth - b.depth);
  for (const id of earlyItems) {
    const room = early.find((r) => r.loot.length === 0) ?? choose(rng,early);
    if (room) { room.loot.push(id); placed.add(id); }
  }
  // The pickaxe sits somewhere in the first half of the floor.
  const pickRooms = open.filter((room) => steps[room.id]<=gate/2);
  (pickRooms.length ? choose(rng, pickRooms) : choose(rng, open)).loot.push('pickaxe');

  for (const room of rooms) room.mark = room.name==='shaft'?'bare':draw(rng,tables.mark);
  for(const r of rooms) {
    if(config.containerLimit!==RULES.containerLimit || config.containers[r.mark]!==RULES.containers[r.mark])
      r.tunedContainers=Math.min(config.containerLimit,Math.floor(config.containers[r.mark]*width(r)/RULES.steps));
    positionFixtures(r);
  }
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
  pouch.searchRoll = next(rng) * RULES.searchChance[pouch.mark];
  for (const room of open) {
    if (draw(rng,tables.loot)) room.loot.push(draw(rng,tables.draught));
    if (draw(rng,tables.search)) room.searchDraught = draw(rng,tables.draught);
  }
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
