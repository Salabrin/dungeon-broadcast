import { placeGroup } from './positions';
import { edgeBetween } from './obstacles';
import { gearStat } from './pack';
import { ITEMS, BOSS, FOES, FAMILY } from './content';
import { next } from './rng';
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

function explore(s: GameState, start: number, limit: number, allowed = (_r: Room) => true, throughBarricades = false) {
  const queue = [{id:start, distance:0, first:start}];
  const seen = new Set([start]);
  for (const {id, distance, first} of queue) {
    if (distance >= limit) continue;
    for (const {room} of neighbours(s, id, false, throughBarricades)) {
      if (seen.has(room.id) || !allowed(room)) continue;
      seen.add(room.id);
      queue.push({id:room.id, distance:distance + 1, first:distance ? first : room.id});
    }
  }
  return queue;
}

export function hearExcavation(s: GameState) {
  const heard = new Set(explore(s,s.hero.at,RULES.excavationNoiseRange).map(n=>n.id));
  for (const g of s.groups) if (g.behaviour === 'hunt' && heard.has(g.at)) {
    g.hunting = true;
    g.trail = s.hero.at;
  }
}

export const hearing = (s: GameState) => explore(s, s.hero.at, perception(s) + RULES.hearingBonus).map(n => n.id);
export const hiddenAt = (s: GameState, room: RoomId) => s.passages.find(p => !p.found && (p.a === room || p.b === room));

const difficulty = new Map([...FOES,BOSS].map(f => [f.kind,f.difficulty]));
export function readLevel(s: GameState, room: Room, foe: Foe): [number, number] | null {
  const skill = room.scouted ? s.hero.scoutSkill : 0;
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
        edge.kind === (dx ? 'door' : 'ladder') &&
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
    room.scouted = true;
    group.estimate = readLevel(s, room, group.foes[0]!) ?? [0, 0];
  }
  const known = room.id === s.hero.at || knowsContents(room) ? group?.estimate : null;
  const alive = known ? group!.foes.filter(f => f.hp > 0) : [];
  room.memory = {foes: alive.map(f => ({...f})), present: !!alive.length,
    kind: alive[0]?.kind ?? '', count: alive.length, lo: known?.[0] ?? 0, hi: known?.[1] ?? 0};
  if (known) {
    room.scouted = true;
    if (room.knowledge !== 'cleared') room.knowledge = 'scouted';
    [room.estLo, room.estHi] = known;
  }
}

export function observe(s: GameState): void {
  for (const room of s.rooms) { room.visible = false; room.inSight = false; }
  for (const room of sightLines(s)) {
    room.visible = room.inSight = true;
    if (room.knowledge === 'unknown') room.knowledge = 'detected';
    for (const {room: other, edge} of neighbours(s, room.id, true)) if (edge.kind === 'wall') other.wallKnown = true;

    readOccupants(s, room, room.id === s.hero.at);
  }
}

export function moveGroups(s: GameState, events: GameEvent[]): Group | undefined {
  // Groups still avoid camps, except the tent where Mara is currently resting.
  const campBlocks=(id:number)=>s.rooms[id]!.camp && !(s.act.type==='rest' && s.hero.at===id);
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
  // An attack belongs to a particular hunter standing at a particular face.
  for (const edge of s.edges) {
    const attack = edge.barricade?.attack;
    if (!attack) continue;
    const hunter = s.groups.find(g => g.home === attack.hunter);
    if (!hunter || hunter.behaviour !== 'hunt' || hunter.at !== attack.from || hunter.at === s.hero.at) {
      delete edge.barricade!.attack;
    } else {
      attack.remaining = Math.max(0,attack.remaining - RULES.step);
      if (attack.remaining > 1e-8) continue;
      delete edge.barricade;
      refreshDirections(s);
      const dest = edge.a === hunter.at ? edge.b : edge.a;
      events.push({type:'barricadeBroken',room:attack.from});
      if (!groupAt(s,dest) && !campBlocks(dest)) {
        hearMove(hunter,hunter.at,dest);
        hunter.from = hunter.at;
        hunter.at = dest;
        placeGroup(s,hunter);
        hunter.movedAt = s.time;
        if (dest === s.hero.at && s.act.type !== 'ko') arrived = hunter;
      }
      hunter.due = s.time + RULES.huntTime;
      changed = true;
    }
  }
  for (const g of s.groups) {
    if (g.behaviour === 'sit' || g.due > s.time + 1e-8) continue;
    g.due = s.time + (g.behaviour === 'hunt' ? RULES.huntTime : RULES.patrolTime);
    if (g.at === s.hero.at && (s.act.type === 'fight' || s.act.type === 'walk' || s.act.type === 'ko')) continue;
    const pass = (r: Room) => !campBlocks(r.id) && !r.exit && !r.sealed && !groupAt(s, r.id);
    let dest: number | undefined;
    if (g.behaviour === 'patrol') {
      const index = g.run.indexOf(g.at);
      if (index + g.direction >= g.run.length || index + g.direction < 0) g.direction *= -1;
      dest = g.run[index + g.direction];
      if (dest !== undefined && !neighbours(s,g.at).some(n => n.room.id === dest)) {
        g.direction *= -1;
        if (edgeBetween(s,g.at,dest)?.barricade && g.estimate && knowsContents(s.rooms[g.at]!) && s.rooms[g.at]!.visible) events.push({type:'patrolTurn',room:g.at});
        continue;
      }
    } else {
      const near = explore(s, g.at, RULES.giveUpRange).find(n => n.id === s.hero.at);
      if (near && (near.distance <= RULES.huntRange || g.hunting)) {
        g.hunting = true;
        g.trail = s.hero.at;
      } else if (g.at === g.trail || g.trail === undefined) {
        g.hunting = false;
        delete g.trail;
      }
      const goal = g.hunting ? g.trail! : g.home;
      if (goal !== g.at) dest = explore(s, g.at, Infinity, pass,true).find(n => n.id === goal)?.first;
    }
    if (dest === undefined || !pass(s.rooms[dest]!)) continue;
    const barrier = edgeBetween(s,g.at,dest)?.barricade;
    if (barrier) {
      if (g.behaviour === 'hunt' && !barrier.attack) {
        barrier.attack = {hunter:g.home, from:g.at, remaining:RULES.breachTime};
        g.due = s.time + RULES.breachTime;
        events.push({type:'attackStart',room:g.at});
      }
      continue;
    }
    hearMove(g,g.at,dest);
    g.from = g.at;
    g.at = dest;
    placeGroup(s,g);
    g.movedAt = s.time;
    changed = true;
    if (dest === s.hero.at && s.act.type !== 'ko') arrived = g;
  }
  if (changed) observe(s);
  return arrived;
}

function thought(s: GameState, room: Room, kind: 'worth' | 'empty' | 'direction', events: GameEvent[]) {
  if (next(s.rng) >= RULES.hunchChance[s.hero.intuition]!) return false;
  events.push({type:'hunch', room:room.id, thought:kind});
  s.hero.hunches++;
  s.hero.intuition = Math.min(RULES.hunchChance.length - 1, Math.floor(s.hero.hunches / RULES.hunchesPerSkill));
  return true;
}

export function roomThought(s: GameState, room: Room, events: GameEvent[]) {
  const base = RULES.searchChance[room.mark];
  const kind = room.searchRoll < base + s.hero.searchSkill * RULES.searchSkillBonus ? 'worth'
    : room.searchRoll >= base + RULES.maxSearchSkill * RULES.searchSkillBonus ? 'empty' : null;
  if (kind === 'empty' && hiddenAt(s, room.id)) return;
  if (kind && thought(s, room, kind, events)) room.hunch = kind;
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

