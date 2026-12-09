import { createGifts, openCrate, releaseCrates } from './gifts';
import { wallSpike, createViewers, resetQuiet, onRetreat, updateViewers } from './viewers';
import { obstacleAt, checkEdge, edgeCost, finishEdge } from './obstacles';
import { knowsContents, readOccupants, hearExcavation, arrive, foesAt, groupAt, moveGroups, refreshDirections, hiddenAt, perception, neighbours, observe, roomThought } from './living';
import { applyItem, checkItem, gearStat, grant, staminaLimit, toolsInPack, usablePickaxe } from './pack';
import { ITEMS } from './content';
import { generateFloor } from './floorgen';
import { int, next, pick } from './rng';
import { RULES, maxHp, maxStamina, xpNeed } from './rules';
import type { After, EdgeWork, GameEvent, GameState, Order, Refusal, Room, RoomId } from './types';

/**
 * The one authoritative simulation. It knows nothing about the screen.
 * The view reads state and sends orders; it never awards anything itself.
 */
export function createGame(seed: number): GameState {
  const rng = { s: seed | 0 };
  const { rooms, edges, groups, passages } = generateFloor(rng);
  const start = rooms.find((r) => r.entrance)!;
  start.knowledge = 'cleared';
  start.camp = true;
  const state: GameState = {
    gifts:createGifts(seed), viewers: createViewers(), seed, rng, time: 0, carry: 0, rooms, edges, groups, passages,
    hero: {
      level: 1, xp: 0, hp: maxHp(1), stamina: maxStamina(1), at: start.id,
      items: [{id:1, def:'ladle',level:0,count:1,usesLeft:0,turn:0,place:{type:'body',slot:'weapon'}}], nextItem:2, pouch:false,
      supplies: RULES.startSupplies, scoutSkill: 0, scoutUses: 0,
      intuition: 0, hunches: 0, searchSkill: 0, searchUses: 0, foundSparePickaxe: false,
    },
    act: { type: 'idle' },
    won: false,
    stats: { drunk:0, kills: 0, knockouts: 0, cleared: 0, scouted: 0, blind: 0 },
  };
  arrive(state, start, []);
  roomThought(state, start, []);
  return state;
}

// ---------- queries ----------

export const heroAtk = (s: GameState): number => 4 + 2 * s.hero.level + gearStat(s,'atk');
export const heroDef = (s: GameState): number => gearStat(s,'def');
export const heroPower = (s: GameState): number => heroAtk(s) * 3 + heroDef(s) * 4 + maxHp(s.hero.level);
export const exhausted = (s: GameState): boolean => s.hero.stamina <= 0;
export const fighting = (s: GameState): boolean => s.act.type === 'fight';

export const searchChance = (s: GameState, room: Room): number =>
  RULES.searchChance[room.mark] + s.hero.searchSkill * RULES.searchSkillBonus;

export const containerCount = (room: Room) => RULES.containers[room.mark];
const searchSteps = (room: Room) => Math.max(1, containerCount(room));
export function searchHunch(room:Room) {
  if(room.searched) return null;
  if(room.hunch!=='worth' || !room.opened) return room.hunch;
  const steps=searchSteps(room);
  return room.id%steps>=room.opened || (room.searchDraught && room.opened<=Math.min(1,steps-1)) ? 'worth' : null;
}

export { usablePickaxe } from './pack';

/** Where the hero stands for planning: the room being walked into, if any. */
function planFrom(s: GameState): RoomId {
  return s.act.type === 'walk' && s.act.path.length ? s.act.path[0]! : s.hero.at;
}

/**
 * Shortest route from `from` to `to`. Only cleared rooms may be walked through;
 * the last step may enter a room that is not cleared.
 */
export function route(s: GameState, from: RoomId, to: RoomId): RoomId[] | null {
  return findRoute(s, from, to, true) ?? findRoute(s, from, to, false);
}

function findRoute(s: GameState, from: number, to: number, avoid: boolean): number[] | null {
  if (from === to) return [];
  const prev = new Map<RoomId, RoomId | null>([[from, null]]);
  const queue = [from];
  while (queue.length) {
    const a = queue.shift()!;
    if (a === to) break;
    if (a !== from && s.rooms[a]!.knowledge !== 'cleared') continue;
    for (const { room } of neighbours(s, a)) {
      if (avoid && room.id !== to && room.memory.present) continue;
      if (!prev.has(room.id) && room.knowledge !== 'unknown') {
        prev.set(room.id, a);
        queue.push(room.id);
      }
    }
  }
  if (!prev.has(to)) return null;
  const path: RoomId[] = [];
  for (let a: RoomId | null = to; a !== null && a !== from; a = prev.get(a) ?? null) path.unshift(a);
  return path;
}

/** The nearest cleared room next to `target`, for scouting and digging. */
function standNextTo(s: GameState, from: RoomId, target: RoomId, throughWalls: boolean): RoomId[] | null {
  let best: RoomId[] | null = null;
  for (const { room } of neighbours(s, target, throughWalls)) {
    if (room.knowledge !== 'cleared') continue;
    const path = route(s, from, room.id);
    if (path && (!best || path.length < best.length)) best = path;
  }
  return best;
}

function pickupRoom(s: GameState, order: Order): RoomId | null {
  if (order.type !== 'pickUp') return null;
  const place = s.hero.items.find(i => i.id === order.item)?.place;
  return place?.type === 'floor' && (place.room !== s.hero.at || s.act.type === 'walk') ? place.room : null;
}

/** Null when the order would be accepted, otherwise the reason it would be refused. */
export function check(s: GameState, order: Order): Refusal | null {
  if (order.type === 'openCrate') {
    const crate = s.gifts.crates[order.crate];
    if (!crate || crate.opened || crate.pending || crate.room !== s.hero.at) return 'outOfReach';
    return s.act.type === 'idle' ? null : 'committed';
  }
  if (s.won) return 'won';
  if (s.act.type === 'ko') return 'knockedOut';
  if (order.type === 'stop') {
    if (s.act.type === 'idle') return 'nothingRunning';
    if (fighting(s)) return 'busyFighting';
    if (s.act.type === 'walk' && s.rooms[planFrom(s)]!.knowledge !== 'cleared') return 'committed';
    return null;
  }
  if ('item' in order) {
    const target = pickupRoom(s, order);
    if (target === null) return checkItem(s,order);
    if (!knowsContents(s.rooms[target]!)) return 'outOfReach';
    if (fighting(s)) return 'busyFighting';
    return check(s,{type:'go',room:target});
  }
  if (order.type === 'edge') return checkEdge(s,order);
  const room = s.rooms[order.room];
  if (!room || (room.knowledge === 'unknown' && !(order.type === 'dig' && room.wallKnown))) return 'unknownRoom';
  const from = planFrom(s);
  if (s.act.type === 'walk' && s.rooms[from]!.knowledge !== 'cleared') return 'committed';
  switch (order.type) {
    case 'go':
      if (room.sealed) return 'sealed';
      if (room.id === from && s.act.type !== 'walk') return 'alreadyThere';
      if (fighting(s) && room.knowledge !== 'cleared') return 'fightFirst';
      return route(s, from, room.id) ? null : 'noRoute';
    case 'scout':
      if (fighting(s)) return 'fightFirst';
      if (room.sealed) return 'sealed';
      if (room.knowledge === 'cleared' && !room.memory.present) return 'alreadyCleared';
      if (exhausted(s)) return 'tooTired';
      return standNextTo(s, from, room.id, false) ? null : 'noRoute';
    case 'dig':
      if (fighting(s)) return 'fightFirst';
      if (!room.sealed) return 'notSealed';
      if (!toolsInPack(s).length) return 'noPickaxe';
      if (!usablePickaxe(s)) return 'pickaxeBroken';
      const approach = standNextTo(s, from, room.id, true);
      if (!approach) return 'noRoute';
      return s.hero.stamina >= RULES.digCost + RULES.walkCost * (approach.length + (s.act.type==='walk' ? 1 : 0)) ? null : 'tooTired';
    case 'search': {
      if (fighting(s)) return 'fightFirst';
      if (room.knowledge !== 'cleared') return 'notCleared';
      if (room.draught && perception(s) < (hiddenAt(s,room.id)?.need ?? 0)) return 'sharperSenses';
      if (room.searched && !room.draught) return 'alreadySearched';
      if (s.act.type === 'search' && s.hero.at === room.id) return 'searchUnderway';
      const path = route(s, from, room.id);
      if (!path) return 'noRoute';
      const steps = path.length + (s.act.type === 'walk' ? 1 : 0);
      const left = room.searched ? 1 : 1 - room.opened / searchSteps(room);
      return s.hero.stamina + 1e-8 >= RULES.searchCost * left + steps * RULES.walkCost ? null : 'searchStamina';
    }
    case 'camp':
      if (fighting(s)) return 'fightFirst';
      if (room.knowledge !== 'cleared') return 'notCleared';
      if (room.camp) return 'alreadyCamp';
      if (s.hero.supplies < RULES.campSupplies) return 'noSupplies';
      if (exhausted(s)) return 'tooTired';
      return route(s, from, room.id) ? null : 'noRoute';
  }
}

// ---------- orders ----------

export function issue(s: GameState, order: Order, events: GameEvent[] = []): Refusal | null {
  const refusal = check(s, order);
  if (refusal) return refusal;
  if (order.type === 'openCrate') { openCrate(s,order.crate,events); return null; }
  if (order.type === 'stop') {
    if (s.act.type === 'walk') {
      s.act.path = s.act.path.slice(0, 1);
      s.act.after = null;
    } else {
      s.act = { type: 'idle' };
    }
    return null;
  }
  if ('item' in order) {
    const target = pickupRoom(s, order);
    if (target !== null && order.type === 'pickUp') {
      issue(s,{type:'go',room:target},events);
      if (s.act.type === 'walk') s.act.after = {type:'pickUp',item:order.item};
      return null;
    }
    const item = s.hero.items.find(i => i.id === order.item)!;
    const onFloor = item.place.type === 'floor';
    const intoCarriedStack = order.type === 'merge' &&
      s.hero.items.find(i => i.id === order.target)?.place.type !== 'floor';
    const count = item.count;
    applyItem(s,order,events);
    if (onFloor && (order.type !== 'merge' || intoCarriedStack) &&
        (item.place.type !== 'floor' || !s.hero.items.includes(item) || count > item.count)) {
      resetQuiet(s);
      events.push({type:'pickedUp',room:s.hero.at});
    }
    observe(s);
    return null;
  }
  if (order.type === 'edge') {
    const cost = edgeCost(s,order)!;
    spend(s,cost.stamina,events);
    const obstacle = obstacleAt(s,order.from,order.to);
    if (obstacle === 'wall' || obstacle === 'cracked') wallSpike(s,events,order.from,order.to);
    if (obstacle) hearExcavation(s);
    if (order.method === 'build') s.hero.supplies -= RULES.barricadeCost;
    const work: EdgeWork = {type:'work',order:{...order},duration:cost.time,t:0,
      ...(order.method==='pickaxe' ? {toolId:usablePickaxe(s)!.id} : {})};
    if (s.act.type === 'fight') s.act.removal = work;
    else s.act = work;
    return null;
  }
  const from = planFrom(s);
  const target = s.rooms[order.room]!;
  let path: RoomId[];
  let after: After = null;
  if (order.type === 'go') path = route(s, from, target.id)!;
  else if (order.type === 'scout') { path = standNextTo(s, from, target.id, false)!; after = { type: 'scout', room: target.id }; }
  else if (order.type === 'dig') { path = standNextTo(s, from, target.id, true)!; after = { type: 'dig', room: target.id }; }
  else { path = route(s, from, target.id)!; after = { type: order.type }; }

  if (fighting(s)) {
    for (const foe of foesAt(s, s.hero.at)) if (foe.hp > 0) foe.hp = foe.maxHp;
    events.push({ type: 'retreat', room: s.hero.at });
    onRetreat(s, events);
    releaseCrates(s);
  }
  if (s.act.type === 'walk' && s.act.path.length) {
    // Finish the step already under way, then follow the new route.
    s.act.path = [s.act.path[0]!, ...path];
    s.act.after = after;
  } else if (path.length) {
    s.act = { type: 'walk', path, via: null, t: 0, after };
    readCrossing(s);
  } else {
    begin(s, after, events);
  }
  return null;
}

function readCrossing(s: GameState): void {
  if (s.act.type !== 'walk') return;
  const room = s.rooms[s.act.path[0]!]!;
  const group = groupAt(s, room.id);
  s.act.blind = !!group && !group.estimate;
  if (!room.visited) {
    room.readOnApproach = true;
    readOccupants(s, room, true);
  }
}

function begin(s: GameState, after: After, events: GameEvent[]): void {
  const h = s.hero;
  if (!after) { s.act = { type: 'idle' }; return; }
  if (after.type === 'pickUp') {
    s.act = {type:'idle'};
    if (issue(s,after,events) === 'noFit') events.push({type:'noRoom',item:after.item});
    return;
  }
  if (exhausted(s)) { s.act = { type: 'idle' }; events.push({ type: 'exhausted' }); return; }
  if (after.type === 'search') {
    const room = s.rooms[h.at]!;
    room.searchFound ??= room.searchRoll < searchChance(s, room);
    s.act = { type: 'search', t: room.searched ? 0 : room.opened * RULES.searchTime / searchSteps(room) };
  } else if (after.type === 'scout') { spend(s, RULES.scoutCost, events); s.act = { type: 'scout', room: after.room, t: 0 }; }
  else if (after.type === 'dig') {
    s.act = {type:'idle'};
    const order = {type:'edge', from:h.at, to:after.room, method:'pickaxe'} as const;
    if (issue(s,order,events) === null) events.push({type:'digStart',room:after.room});
  }
  else if (h.supplies >= RULES.campSupplies && !s.rooms[h.at]!.camp) { spend(s, RULES.campCost, events); h.supplies -= RULES.campSupplies; s.act = { type: 'camp', t: 0 }; }
  else s.act = { type: 'idle' };
}

function spend(s: GameState, cost: number, events: GameEvent[]): void {
  const before = s.hero.stamina;
  s.hero.stamina = before - cost < 1e-8 ? 0 : before - cost;
  if (before > 0 && s.hero.stamina === 0) events.push({ type: 'exhausted' });
}

// ---------- time ----------

/** Move the world forward. Returns what happened, in order, for the log and the view. */
export function advance(s: GameState, seconds: number): GameEvent[] {
  const events: GameEvent[] = [];
  // Time is banked and spent in whole steps, so a 16 ms frame and a 500 ms call add up the same.
  s.carry += seconds;
  while (s.carry >= RULES.step - 1e-9 && !s.won) {
    s.carry -= RULES.step;
    s.time += RULES.step;
    const first = events.length;
    const inFight = fighting(s), walking=s.act.type==='walk';
    tick(s, RULES.step, events);
    updateViewers(s, events, first, inFight, walking);
    if (!fighting(s) && (inFight || s.act.type==='ko')) releaseCrates(s);
  }
  return events;
}

function stepWork(s: GameState, work: EdgeWork, dt: number, events: GameEvent[]) {
  work.t += dt;
  if (work.t + 1e-9 < work.duration) return false;
  finishEdge(s,work.order,events,work.toolId);
  refreshDirections(s);
  observe(s);
  return true;
}

function tick(s: GameState, dt: number, events: GameEvent[]): void {
  const h = s.hero;
  const arrival = moveGroups(s, events);
  if (arrival) {
    const interrupted = ['scout','search','dig','camp','work'].includes(s.act.type);
    const removal = s.act.type === 'work' && s.act.order.method === 'remove' ? s.act : undefined;
    s.act = removal ? {type:'fight',t:0,removal} : {type:'fight',t:0};
    events.push({type:'walkIn', room:h.at});
    if (interrupted) enemyStrike(s, s.rooms[h.at]!, events);
    return;
  }
  const act = s.act;
  switch (act.type) {
    case 'work':
      if (stepWork(s,act,dt,events)) s.act = {type:'idle'};
      return;
    case 'idle': {
      const room = s.rooms[h.at]!;
      if (room.camp) {
        h.stamina = Math.min(staminaLimit(s), h.stamina + RULES.campStaminaPerSec * dt);
        h.hp = Math.min(maxHp(h.level), h.hp + maxHp(h.level) * RULES.campHealPerSec * dt);
      }
      return;
    }
    case 'walk': {
      if (act.blind === undefined) readCrossing(s); // Resume a crossing from an older save.
      act.t += dt;
      if (act.t < RULES.walkTime * (exhausted(s) ? 2 : 1)) return;
      if (exhausted(s)) h.hp = Math.max(1, h.hp - RULES.exhaustedWalkHp);
      else spend(s, RULES.walkCost, events);
      act.via = h.at;
      h.at = act.path.shift()!;
      act.t = 0;
      const room = s.rooms[h.at]!;
      // A different, unread group can move in after the door opened.
      const occupant = groupAt(s, room.id);
      const blind = !!act.blind || (!!occupant && !occupant.estimate);
      delete room.readOnApproach;
      arrive(s, room, events);
      if (room.knowledge !== 'cleared' || groupAt(s, room.id)) {
        const alive = foesAt(s, room.id).filter((f) => f.hp > 0);
        if (blind) s.stats.blind++;
        if (alive.length) {
          events.push({ type: 'enter', room: room.id, foes: alive.length, kind: alive[0]!.kind, blind });
          s.act = { type: 'fight', t: 0 };
        } else {
          clearRoom(s, room, events);
          s.act = { type: 'idle' };
        }
      } else if (!act.path.length) {
        begin(s, act.after, events);
      } else {
        readCrossing(s);
      }
      return;
    }
    case 'scout': {
      act.t += dt;
      if (act.t < RULES.scoutTime) return;
      const room = s.rooms[act.room]!;
      if (foesAt(s, room.id).some((foe) => foe.hp > 0) && next(s.rng) < RULES.scoutNotice[h.scoutSkill]) {
        h.at = room.id;
        arrive(s, room, events);
        s.act = { type: 'fight', t: 0 };
        events.push({ type: 'noticed', room: room.id });
        enemyStrike(s, room, events);
        return;
      }
      const width = Math.max(0, RULES.maxScoutSkill - h.scoutSkill);
      room.estLo = Math.max(1, (foesAt(s, room.id)[0]?.level ?? room.level) - int(s.rng, 0, width));
      room.estHi = room.estLo + width;
      const group = groupAt(s, room.id);
      if (group) group.estimate = [room.estLo, room.estHi];
      room.scouted = true;
      if (room.knowledge !== 'cleared') room.knowledge = 'scouted';
      observe(s);
      s.stats.scouted++;
      events.push({ type: 'scouted', room: room.id, lo: room.estLo, hi: room.estHi, foes: foesAt(s, room.id).length, kind: foesAt(s, room.id)[0]?.kind ?? '' });
      h.scoutUses++;
      if (h.scoutSkill < RULES.maxScoutSkill && h.scoutUses % RULES.scoutsPerSkill === 0) {
        h.scoutSkill++;
        events.push({ type: 'scoutSkill', skill: h.scoutSkill });
      }
      s.act = { type: 'idle' };
      return;
    }
    case 'search': {
      act.t += dt;
      const room = s.rooms[h.at]!;
      const steps = searchSteps(room);
      if (!room.searched && act.t + 1e-9 >= (room.opened + 1) * RULES.searchTime / steps) {
        const index = room.opened;
        if (containerCount(room)) room.opened++;
        spend(s, RULES.searchCost / steps, events);
        if (room.searchFound) {
          const drops:GameEvent[]=[];
          openFinds(s, room, index, steps, drops);
          for(const event of drops) {
            if(event.type==='loot') {
              const item=s.hero.items.find(i=>i.id===event.id)!;
              if (containerCount(room)) {
                event.container=index;
                item.source={kind:'container',index};
              } else item.source={kind:'feet'};
            }
            events.push(event);
          }
        }
      }
      if (act.t + 1e-9 < RULES.searchTime) return;
      if (room.searched) spend(s, RULES.searchCost, events);
      finishSearch(s, room, events);
      s.act = { type: 'idle' };
      return;
    }
    case 'camp': {
      act.t += dt;
      if (act.t < RULES.campTime) return;
      s.rooms[h.at]!.camp = true;
      events.push({ type: 'campBuilt', room: h.at });
      s.act = { type: 'idle' };
      return;
    }
    case 'fight': {
      if (act.removal && stepWork(s,act.removal,dt,events)) delete act.removal;
      act.t += dt;
      if (act.t < RULES.roundTime) return;
      act.t = 0;
      fightRound(s, events);
      if (s.act.type === 'fight') observe(s);
      if (act.removal && !groupAt(s,h.at) && h.hp > 0) s.act = act.removal;
      return;
    }
    case 'ko': {
      act.t += dt;
      if (act.t < RULES.koTime) return;
      h.at = nearestCamp(s, h.at);
      observe(s);
      h.hp = Math.ceil(maxHp(h.level) * RULES.wakeHp);
      h.stamina = Math.max(h.stamina, Math.ceil(staminaLimit(s) * RULES.wakeStamina));
      events.push({ type: 'wake', room: h.at });
      s.act = { type: 'idle' };
      return;
    }
  }
}

const swing = (s: GameState): number => 0.8 + next(s.rng) * 0.4;

function fightRound(s: GameState, events: GameEvent[]): void {
  const h = s.hero;
  const room = s.rooms[h.at]!;
  const index = foesAt(s, room.id).findIndex((f) => f.hp > 0);
  const target = foesAt(s, room.id)[index]!;
  const tired = exhausted(s);
  const dmg = Math.max(1, Math.round(heroAtk(s) * swing(s) * (tired ? 0.5 : 1)));
  if (!tired) spend(s, RULES.roundCost, events);
  target.hp = Math.max(0, target.hp - dmg);
  if (target.hp === 0) {
    s.stats.kills++;
    events.push({ type: 'kill', kind: target.kind, dmg, xp: target.xp, index });
    gainXp(s, target.xp, events);
  } else {
    events.push({ type: 'hit', kind: target.kind, dmg, index });
  }
  enemyStrike(s, room, events);
  if (h.hp > 0 && !foesAt(s, room.id).some((f) => f.hp > 0)) {
    const defeated = groupAt(s, room.id)!;
    s.groups.splice(s.groups.indexOf(defeated), 1);
    observe(s);
    events.push({type:'fightWon', room:room.id});
    clearRoom(s, room, events, false, index);
    s.act = { type: 'idle' };
  }
}

function enemyStrike(s: GameState, room: Room, events: GameEvent[]): void {
  const h = s.hero;
  let taken = 0;
  for (const foe of foesAt(s, room.id)) if (foe.hp > 0) taken += Math.max(1, Math.round((foe.atk - heroDef(s)) * swing(s)));
  if (taken) {
    h.hp = Math.max(0, h.hp - taken);
    events.push({ type: 'hurt', dmg: taken });
  }
  if (h.hp === 0) {
    for (const foe of foesAt(s, room.id)) if (foe.hp > 0) foe.hp = foe.maxHp;
    s.stats.knockouts++;
    s.act = { type: 'ko', t: 0 };
    events.push({ type: 'ko' });
  }
}

function gainXp(s: GameState, xp: number, events: GameEvent[]): void {
  const h = s.hero;
  h.xp += xp;
  while (h.xp >= xpNeed(h.level)) {
    h.xp -= xpNeed(h.level);
    h.level++;
    h.hp = Math.min(maxHp(h.level), h.hp + 8);
    events.push({ type: 'levelup', level: h.level });
  }
}

function giveItem(s: GameState, item: string, events: GameEvent[]): void {
  grant(s,item,events);
}

// The legacy find roll still buys one main reward. Its position and the two
// optional extras cost no additional random draws.
function openFinds(s: GameState, room: Room, index: number, steps: number, events: GameEvent[]) {
  if (index === 0 && room.pouchCache) grant(s,'pouch',events);
  if (index === Math.min(1, steps-1) && room.searchDraught) grant(s,room.searchDraught,events);
  if (index !== room.id % steps) return;
  const roll = next(s.rng);
  if (roll < RULES.searchGearShare) {
    const tier = Math.ceil(room.level / RULES.levelsPerGearTier);
    const options = Object.values(ITEMS).filter(i => !i.giftTier && i.slot !== 'tool' && i.tier === tier);
    giveItem(s, pick(s.rng, options).id, events);
  } else if (roll < RULES.searchGearShare + RULES.sparePickaxeShare && !s.hero.foundSparePickaxe) {
    giveItem(s, 'pickaxe', events);
    s.hero.foundSparePickaxe = true;
  } else {
    s.hero.supplies += RULES.searchSupplyCrates;
    events.push({ type: 'supplies', n: RULES.searchSupplyCrates });
  }
}

function finishSearch(s: GameState, room: Room, events: GameEvent[]): void {
  const passage = hiddenAt(s,room.id);
  if (passage) {
    if (perception(s) >= passage.need) {
      passage.found = true;
      const a = s.rooms[passage.a]!, b = s.rooms[passage.b]!;
      a.draught = b.draught = false;
      s.edges.push({a:a.id,b:b.id,kind:a.row === b.row ? 'door' : 'ladder',passage:true});
      refreshDirections(s);
      events.push({type:'passage',room:room.id});
      observe(s);
    } else {
      room.draught = true;
      events.push({type:'draught',room:room.id});
    }
  }
  if (room.searched) return;
  room.searched = true;
  events.push({ type: 'searched', room: room.id, found: room.searchFound! });
  s.hero.searchUses++;
  if (s.hero.searchSkill < RULES.maxSearchSkill && s.hero.searchUses % RULES.searchesPerSkill === 0) {
    s.hero.searchSkill++;
    events.push({ type: 'searchSkill', skill: s.hero.searchSkill });
  }
}

function clearRoom(s: GameState, room: Room, events: GameEvent[], empty = true, foeIndex = 0): void {
  if (room.knowledge === 'cleared') return;
  room.knowledge = 'cleared';
  s.stats.cleared++;
  events.push({ type: 'clear', room: room.id, empty });
  for (const def of room.loot) {
    const item = grant(s,def,events);
    item.source = empty ? {kind:'feet'} : {kind:'foe',index:foeIndex};
  }
  room.loot = [];
  refreshDirections(s);
  if (room.supplies) {
    s.hero.supplies += room.supplies;
    events.push({ type: 'supplies', n: room.supplies });
    room.supplies = 0;
  }
  roomThought(s, room, events);
  if (room.exit) {
    s.won = true;
    events.push({ type: 'win' });
  }
}

function nearestCamp(s: GameState, from: RoomId): RoomId {
  const seen = new Set([from]);
  const queue = [from];
  while (queue.length) {
    const a = queue.shift()!;
    if (s.rooms[a]!.camp) return a;
    for (const { room } of neighbours(s, a)) {
      if (!seen.has(room.id) && room.knowledge === 'cleared') { seen.add(room.id); queue.push(room.id); }
    }
  }
  return s.rooms.find((r) => r.entrance)!.id;
}
