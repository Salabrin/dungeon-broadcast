import { placeGroup } from './positions';
import { edgeBetween } from './obstacles';
import { gearStat } from './pack';
import { ITEMS, BOSS, FOES, FAMILY } from './content';
import { int, next, pick } from './rng';
import { RULES } from './rules';
import type { Edge, Foe, GameEvent, GameState, Group, Room, RoomId } from './types';

export const perception = (s: GameState) => RULES.perception + gearStat(s,'sight');
export const groupAt = (s: GameState, id: number) => s.groups.find(g => g.at === id);
export const foesAt = (s: GameState, id: number) => groupAt(s, id)?.foes ?? [];

export const knowsContents = (room: Room) =>
  room.visited || !!room.readOnApproach || room.scouted || room.knowledge === 'cleared';

export function roomView(room: Room) {
  if (room.knowledge === 'unknown') return {look:'dark', family:null, contents:null} as const;
  const family = FAMILY[room.name as keyof typeof FAMILY] ?? room.name;
  if (!knowsContents(room)) return {look:'seen', family, contents:null} as const;
  const {mark, opened, searched, hunch, direction, draught, memory, camp} = room;
  return {look:room.inSight ? 'known' : 'remembered', family,
    contents:{mark, opened, searched, hunch, direction, draught, memory, camp}} as const;
}

export function knownFloorItems(s: GameState, roomId?: RoomId) {
  return s.hero.items.filter(i => i.place.type === 'floor' &&
    (roomId === undefined || roomId === i.place.room) && knowsContents(s.rooms[i.place.room]!));
}

export function neighbours(s: GameState, id: RoomId, throughWalls = false, throughBarricades = false): { room: Room; edge: Edge }[] {
  const out: { room: Room; edge: Edge }[] = [];
  for (const edge of s.edges) {
    if (!throughWalls && (edge.kind === 'wall' || edge.obstacle || (edge.barricade && !throughBarricades))) continue;
    if (edge.a === id) out.push({ room: s.rooms[edge.b]!, edge });
    else if (edge.b === id) out.push({ room: s.rooms[edge.a]!, edge });
  }
  return out;
}

function explore(s: GameState, start: number, limit: number, allowed = (_r: Room) => true, throughBarricades = false, stopAtDoors=false) {
  const queue = [{id:start, distance:0, first:start}];
  const seen = new Set([start]);
  for (const {id, distance, first} of queue) {
    if (distance >= limit) continue;
    for (const {room,edge} of neighbours(s, id, false, throughBarricades)) {
      if(stopAtDoors && edge.door?.state==='shut') continue;
      if (seen.has(room.id) || !allowed(room)) continue;
      seen.add(room.id);
      queue.push({id:room.id, distance:distance + 1, first:distance ? first : room.id});
    }
  }
  return queue;
}

export function hearExcavation(s: GameState) {
  const heard = new Set(explore(s,s.hero.at,RULES.excavationNoiseRange,undefined,false,true).map(n=>n.id));
  for (const g of s.groups) if (g.behaviour === 'hunt' && heard.has(g.at)) {
    g.hunting = true;
    g.trail = s.hero.at;
    delete g.searchRoom;delete g.lostBehindDoor;
  }
}

export const hearing = (s: GameState) => explore(s, s.hero.at, perception(s) + RULES.hearingBonus).map(n => n.id);
export const hiddenAt = (s: GameState, room: RoomId) => s.passages.find(p => !p.found && (p.a === room || p.b === room));

const openers=new Set([...FOES,BOSS].filter(f=>f.opensDoors).map(f=>f.kind));
const canOpen=(g:Group)=>g.foes.some(f=>f.hp>0 && openers.has(f.kind));
const difficulty = new Map([...FOES,BOSS].map(f => [f.kind,f.difficulty]));
export function readLevel(s: GameState, room: Room, foe: Foe): [number, number] | null {
  const skill = room.scouted || room.visited || room.readOnApproach ? s.hero.scoutSkill : 0;
  const margin = perception(s) + skill - difficulty.get(foe.kind)!;
  if (margin < 0) return null;
  if (margin >= 2) return [foe.level, foe.level];
  const width = Math.max(1, RULES.maxScoutSkill - skill);
  const lo = Math.max(1, foe.level - ((room.id + foe.level) % (width + 1)));
  return [lo, lo + width];
}

function sightLines(s: GameState): Room[] {
  const origin = s.rooms[s.hero.at]!;
  const rooms = [origin];
  const range = perception(s);
  for (const [dx, dy] of [[1,0], [-1,0], [0,1], [0,-1]] as const) {
    let current = origin;
    for (let step = 0; step < range; step++) {
      const opening = neighbours(s, current.id).find(({room, edge}) =>
        edge.door?.state!=='shut' && edge.kind === (dx ? 'door' : 'ladder') &&
        room.col === current.col + dx && room.row === current.row + dy);
      if (!opening) break;
      current = opening.room;
      rooms.push(current);
    }
  }
  return rooms;
}

/** Refresh the visible occupants without advancing time or drawing a scouting roll. */
export function readOccupants(s: GameState, room: Room, identify: boolean): void {
  const group = groupAt(s, room.id);
  if (group && identify && !group.estimate) {
    group.estimate = readLevel(s, room, group.foes[0]!) ?? [0, 0];
  }
  const known = room.id === s.hero.at || knowsContents(room) ? group?.estimate : null;
  const alive = known ? group!.foes.filter(f => f.hp > 0) : [];
  room.memory = {foes: alive.map(f => ({...f})), present: !!alive.length,
    kind: alive[0]?.kind ?? '', count: alive.length, lo: known?.[0] ?? 0, hi: known?.[1] ?? 0};
  if (known) {
    if (room.knowledge !== 'cleared') room.knowledge = 'scouted';
    [room.estLo, room.estHi] = known;
  }
}

export function observe(s: GameState): void {
  for (const room of s.rooms) { room.visible = false; room.inSight = false; }
  for (const room of sightLines(s)) {
    room.visible = room.inSight = true;
    room.readOnApproach=true;
    if (room.knowledge !== 'cleared') room.knowledge = 'scouted';
    for (const {room: other, edge} of neighbours(s, room.id, true)) if (edge.kind === 'wall') other.wallKnown = true;

    readOccupants(s, room, true);
  }
}

export function moveGroups(s: GameState, events: GameEvent[]): Group | undefined {
  let arrived: Group | undefined;
  let changed = false;
  let audible: Set<number> | undefined;
  const rustled = new Set<number>();
  function hearMove(group: Group, from: number, to: number) {
    if (to === s.hero.at) return;
    audible ??= new Set(hearing(s));
    for (const id of [from,to]) {
      if (audible.has(id) && !(group.estimate && knowsContents(s.rooms[id]!) && s.rooms[id]!.inSight) && !rustled.has(id)) {
        events.push({type:'rustle', room:id});
        rustled.add(id);
      }
    }
  }
  function cross(g:Group,dest:number) {
    hearMove(g,g.at,dest);
    g.from=g.at;
    g.at=dest;
    placeGroup(s,g);
    g.movedAt=s.time;
    changed=true;
    if(dest===s.hero.at && s.act.type!=='ko') {
      if(g.behaviour==='hunt') {
        g.hunting=true;
        g.trail=dest;
        delete g.searchRoom;
        delete g.lostBehindDoor;
      }
      arrived=g;
    }
  }
  const attacking=new Set<Group>();
  for(const edge of s.edges) {
    const layer=edge.barricade ?? edge.door;
    const attack=layer?.attack;
    if(!layer || !attack) continue;
    const hunter=s.groups.find(g=>g.home===attack.hunter);
    if(!hunter || !hunter.hunting || hunter.at!==attack.from || hunter.at===s.hero.at ||
        !hunter.foes.some(f=>f.hp>0)) {
      delete layer.attack;
      continue;
    }
    const dest=edge.a===hunter.at?edge.b:edge.a;
    if(hunter.due<=s.time+1e-8) {
      const notices=explore(s,hunter.at,RULES.giveUpRange,undefined,false,true).some(n=>n.id===s.hero.at);
      if(notices) {
        hunter.trail=s.hero.at;
        delete hunter.searchRoom;
        delete hunter.lostBehindDoor;
      }
      const goal=hunter.searchRoom ?? hunter.trail;
      const pass=(r:Room)=>!r.camp && !r.exit && !r.sealed && !groupAt(s,r.id);
      const route=explore(s,hunter.at,Infinity,pass,true).find(n=>n.id===goal);
      if(route && route.first!==dest) {delete layer.attack;continue;}
      hunter.due=s.time+RULES.huntTime;
    }
    attacking.add(hunter);
    const rate=hunter.foes.filter(f=>f.hp>0).length*RULES.breachDamagePerSecond;
    layer.hp=Math.max(0,(layer.hp ?? RULES.boardHp)-rate*RULES.step);
    attack.remaining=layer.hp/rate;
    if(layer.hp>1e-8) continue;
    delete layer.attack;
    if(edge.barricade) {
      delete edge.barricade;
      events.push({type:'barricadeBroken',room:hunter.at});
      refreshDirections(s);
      if(edge.door?.state==='shut' && !canOpen(hunter)) {
        edge.door.attack={...attack,remaining:edge.door.hp/rate};
        continue;
      }
      if(edge.door?.state==='shut') edge.door.state='open';
    } else if(edge.door) {
      edge.door.state='broken';
      edge.door.hp=0;
    }
    changed=true;
    if(!groupAt(s,dest) && !s.rooms[dest]!.camp) cross(hunter,dest);
    hunter.due=s.time+RULES.huntTime;
  }
  for (const g of s.groups) {
    if (attacking.has(g) || g.behaviour === 'sit' || g.due > s.time + 1e-8) continue;
    g.due = s.time + (g.behaviour === 'hunt' ? RULES.huntTime : RULES.patrolTime);
    if (g.at === s.hero.at) continue;
    const pass = (r: Room) => !r.camp && !r.exit && !r.sealed && !groupAt(s, r.id);
    let dest: number | undefined;
    if (g.behaviour === 'patrol') {
      const index = g.run.indexOf(g.at);
      if (index + g.direction >= g.run.length || index + g.direction < 0) g.direction *= -1;
      dest = g.run[index + g.direction];
      const edge=dest===undefined?undefined:edgeBetween(s,g.at,dest);
      if (dest !== undefined && (!neighbours(s,g.at).some(n => n.room.id === dest) ||
          edge?.door?.state==='shut' && !canOpen(g))) {
        g.direction *= -1;
        if ((edge?.barricade || edge?.door?.state==='shut') && g.estimate && knowsContents(s.rooms[g.at]!) && s.rooms[g.at]!.visible) {
          events.push({type:'patrolTurn',room:g.at,face:edge.barricade ? undefined : edge.kind === 'ladder' ? 'hatch' : 'door'});
        }
        continue;
      }
    } else {
      const range=g.hunting?RULES.giveUpRange:RULES.huntRange;
      const notices=explore(s,g.at,range,undefined,false,true).some(n=>n.id===s.hero.at);
      if(notices) {
        g.hunting=true;
        g.trail=s.hero.at;
        delete g.searchRoom;
        delete g.lostBehindDoor;
      } else if(g.hunting) {
        if(!g.lostBehindDoor && explore(s,g.at,range).some(n=>n.id===s.hero.at)) {
          s.stats.lostChases=(s.stats.lostChases ?? 0)+1;
          g.lostBehindDoor=true;
        }
        if(g.at===g.trail && g.searchRoom===undefined) {
          const exits=neighbours(s,g.at,false,true).filter(n=>n.room.id!==g.from && pass(n.room));
          if(exits.length) g.searchRoom=pick(s.rng,exits).room.id;
          else g.hunting=false;
        } else if(g.at===g.searchRoom || g.trail===undefined) g.hunting=false;
        if(!g.hunting) {
          delete g.searchRoom;
          delete g.trail;
          delete g.lostBehindDoor;
        }
      }
      const goal=g.hunting?(g.searchRoom ?? g.trail!):g.home;
      if (goal !== g.at) dest = explore(s, g.at, Infinity, pass,true).find(n => n.id === goal)?.first;
    }
    if (dest === undefined || !pass(s.rooms[dest]!)) continue;
    const edge=edgeBetween(s,g.at,dest)!;
    const shut=edge.door?.state==='shut';
    if(shut && g.behaviour==='hunt' && !g.hunting && !canOpen(g)) continue;
    const barrier=edge.barricade ?? (shut && !canOpen(g)?edge.door:undefined);
    if(barrier) {
      if(g.hunting && !barrier.attack) {
        const rate=g.foes.filter(f=>f.hp>0).length*RULES.breachDamagePerSecond;
        if(rate>0) {
          barrier.attack={hunter:g.home,from:g.at,remaining:(barrier.hp ?? RULES.boardHp)/rate};
          events.push({type:'attackStart',room:g.at,...(!edge.barricade?{face:edge.kind==='ladder'?'hatch' as const:'door' as const}:{})});
        }
      }
      continue;
    }
    if(shut) edge.door!.state='open';
    cross(g,dest);
  }
  if (changed) observe(s);
  return arrived;
}

function thought(s: GameState, room: Room, kind: 'worth' | 'empty' | 'direction', events: GameEvent[]) {
  if (next(s.rng) >= RULES.hunchChance[s.hero.intuition]!) return false;
  if(!room.hunchLogged) events.push({type:'hunch', room:room.id, thought:kind});
  room.hunchLogged=true;
  practiseHunch(s);
  return true;
}

function practiseHunch(s:GameState) {
  s.hero.hunches++;
  s.hero.intuition = Math.min(RULES.hunchChance.length - 1, Math.floor(s.hero.hunches / RULES.hunchesPerSkill));
}

export function roomThought(s: GameState, room: Room, events: GameEvent[]) {
  const base = RULES.searchChance[room.mark];
  const kind = room.searchRoll < base + s.hero.searchSkill * RULES.searchSkillBonus ? 'worth'
    : room.searchRoll >= base + RULES.maxSearchSkill * RULES.searchSkillBonus ? 'empty' : null;
  const count=RULES.containers[room.mark];
  const legacyRoll=kind && !(kind==='empty' && hiddenAt(s,room.id));
  if(!count) {
    if(legacyRoll && thought(s,room,kind!,events)) room.hunch=kind;
    return;
  }
  if(room.containerChecks) return;
  // Reserve the old room roll so independent container checks cannot shift loot or combat.
  if(legacyRoll) next(s.rng);
  const rng={s:(s.seed ^ Math.imul(room.id+1,0x9e3779b1))|0};
  const target=1+RULES.dieSides-Math.round(RULES.dieSides*RULES.hunchChance[s.hero.intuition]);
  const indices=Array.from({length:count},(_,i)=>i).sort((a,b)=>
    Math.abs(room.containerSteps[a]-s.hero.step)-Math.abs(room.containerSteps[b]-s.hero.step) || a-b);
  const rolls=indices.map(index=>{
    const face=int(rng,1,RULES.dieSides);
    const reward=index===room.id%count || (index===0 && room.pouchCache) || (index===Math.min(1,count-1) && !!room.searchDraught);
    const mark:Room['hunch']=face<target ? null : reward ? kind : 'empty' as const;
    return {index,face,mark};
  });
  room.containerChecks={at:s.time,rolls};
  if(rolls.some(r=>r.face>=target)) practiseHunch(s);
  const message=rolls.find(r=>r.mark==='worth') ?? rolls.find(r=>r.mark);
  if(message?.mark && !room.hunchLogged) {
    events.push({type:'hunch',room:room.id,thought:message.mark});room.hunchLogged=true;
  }
}

export function arrive(s: GameState, room: Room, events: GameEvent[]) {
  const firstVisit = !room.visited;
  room.visited = true;
  observe(s);
  if (!firstVisit) return;
  if (neighbours(s, room.id).length < 3) return;
  const gate = s.rooms.find(r => r.exit)!;
  const distances = new Map(explore(s, gate.id, Infinity).map(n => [n.id,n.distance]));
  const range = perception(s) + RULES.hunchRangeBonus;
  const candidates = [];
  for (const n of explore(s, room.id, range)) {
    if (!n.distance || distances.get(n.first)! < distances.get(room.id)!) continue;
    const target = s.rooms[n.id]!;
    const score = target.loot.includes('pickaxe') ? 3 : target.loot.some(id => ITEMS[id]!.slot !== 'draught') ? 2 :
      n.distance < range && neighbours(s, n.id, true).some(p => p.edge.kind === 'wall') ? 1 : 0;
    if (score) candidates.push({...n,score});
  }
  candidates.sort((a,b) => b.score - a.score || a.distance - b.distance);
  const best=candidates[0];
  if (best && thought(s, room, 'direction', events)) {
    room.direction=best.first;
    room.directionTarget={room:best.id,wall:best.score===1};
  }
}

// A remembered direction stops pointing once Mara takes the prize. Re-route
// it when Mara opens or blocks an edge, without rolling a second hunch.
export function refreshDirections(s:GameState) {
  for(const room of s.rooms) {
    const goal=room.directionTarget;
    if(!goal) continue;
    const target=s.rooms[goal.room]!;
    const remains=goal.wall ? neighbours(s,target.id,true).some(n=>n.edge.kind==='wall') :
      target.loot.some(id=>ITEMS[id]!.slot!=='draught');
    room.direction=remains ? explore(s,room.id,Infinity).find(n=>n.id===target.id)?.first ?? null : null;
    if(!remains) delete room.directionTarget;
  }
}

