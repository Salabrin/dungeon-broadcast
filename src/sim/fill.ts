import {deal} from './deal';
import {resolveSpots} from './layout';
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
  const catalog=catalogOf(config),{foes:FOES,boss:BOSS}=catalog;
  const tables=config.fill;
  const doors={s:rng.s ^ 0x444f4f52};
  // Separate streams as for DOOR above. A different number of placements or
  // patrol steps must not reroll the fixtures, search, pickaxe, pouch or draughts.
  const contents={s:rng.s ^ 0x4445414c}; // DEAL
  const patrol={s:rng.s ^ 0x5054524c}; // PTRL
  const inhabitants:Foe[][]=rooms.map(()=>[]);
  const exit=rooms.find(r=>r.exit)!;
  exit.level=Math.max(BOSS.minLevel,Math.min(BOSS.maxLevel,config.maxLevel,exit.level+1));
  inhabitants[exit.id]=[makeFoe(BOSS,exit.level,1,catalog)];
  for(const room of rooms){
    const type=catalog.rooms.find(t=>t.id===room.name)!;
    const seed=rng.s ^ 0x53504f54 ^ Math.imul(room.id+1,0x9e3779b1);
    const layout=resolveSpots(type.spots,width(room),seed);
    room.containers=layout.map(({spot})=>({spot:spot.id,drawing:spot.drawing}));
    room.containerSteps=layout.map(x=>x.step);
    room.campStep=width(room)/2+1;
  }
  const {open,enemies,report,hidden}=deal(contents,rooms,config);
  for(const [id,{kind,count}] of enemies){
    const def=FOES.find(f=>f.kind===kind)!;
    for(let i=0;i<count;i++)inhabitants[id].push(makeFoe(def,rooms[id].level,count===1?1:catalog.enemy.groupShare,catalog));
  }
  // The pickaxe sits somewhere in the first half of the floor.
  const pickRooms = open.filter((room) => steps[room.id]<=gate/2);
  (pickRooms.length ? choose(rng, pickRooms) : choose(rng, open)).loot.push('pickaxe');

  // Preserve P1.14 stream offsets for loose draughts and subsequent play.
  // Skip retired clutter, room rolls and the old pouch draws.
  for(const room of rooms)if(room.name!=='shaft')next(rng);
  const groups: Group[] = [];
  for (const room of rooms) {
    next(rng);
    const foes = inhabitants[room.id]!;
    if (!foes.length) continue;
    const behaviour = (FOES.find(def => def.kind === foes[0]!.kind) ?? BOSS).behaviour;
    const run = [room.id];
    if (behaviour === 'patrol') {
      const length = draw(patrol,tables.patrol);
      while (run.length < length) {
        const last = run[run.length - 1]!;
        const options = edges.filter(e => e.kind !== 'wall' && (e.a === last || e.b === last))
          .map(e => rooms[e.a === last ? e.b : e.a]!)
          .filter(r => !r.entrance && !r.exit && !r.sealed && !run.includes(r.id));
        if (!options.length) break;
        run.push(choose(patrol, options).id);
      }
    }
    groups.push({home: room.id, at: room.id, from: room.id, movedAt: -100, foes, behaviour, run, direction: 1,
      hunting: false, due: behaviour === 'hunt' ? RULES.huntTime : RULES.patrolTime, estimate: null});
  }
  next(rng);next(rng);
  for (const room of open) {
    if (draw(rng,tables.loot)) room.loot.push(draw(rng,tables.draught));
    if(next(rng)<0.30)next(rng); // retired hidden draught + its type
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
  return { rooms, edges, groups, passages, deal:report, hidden };
}
