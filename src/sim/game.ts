import {fallCost,flies} from './holes';
import {lootRows} from './deal';
import {draw} from './weighted';
import {center,climb,width,link,way} from './geometry';
import { containerCount, edgeStep, nextStride, placeGroup, walkDistance } from './positions';
import { createGifts, openCrate, releaseCrates } from './gifts';
import { wallSpike, createViewers, resetQuiet, onRetreat, updateViewers } from './viewers';
import { edgeBetween, obstacleAt, checkEdge, edgeCost, finishEdge } from './obstacles';
import { advanceHunches,scanHunches,alertRoom,pathTo,resetChase,readOccupants, knowsContents, hearExcavation, arrive, foesAt, groupsAt, moveGroups, refreshDirections, hiddenAt, perception, neighbours, observe, clearThought } from './living';
import { applyItem, checkItem, gearStat, grant, staminaLimit, toolsInPack, usablePickaxe } from './pack';
import { lead,inReach,lineDistance } from './sight';
import {catalogOf,snapshot,gameCatalog,type Catalog} from './catalog';
import {withCatalog,defaults} from './floorData';
import {checkFloorData} from './checkFloorData';
import type {FloorData} from './floorData';
import { generate,generateFloor } from './floorgen';
import { int, next } from './rng';
import { RULES, maxHp, maxStamina, xpNeed } from './rules';
import type { After, EdgeWork, GameEvent, GameState, Group, Order, Refusal, Room, RoomId } from './types';

/**
 * The one authoritative simulation. It knows nothing about the screen.
 * The view reads state and sends orders; it never awards anything itself.
 */
export function createGame(seed: number, data?:FloorData): GameState {
  const rng = { s: seed | 0 };
  if(data?.catalog){
    data=withCatalog(data,snapshot(data.catalog));
    // withCatalog checks global feasibility. A particular floor may exclude
    // some room sizes, which the workbench lists as layout conflicts.
    checkFloorData(data,{},[]);
  }
  const floor=data?generate(rng,data):generateFloor(rng);
  const state=startFloor(seed,rng,floor,data?.catalog);
  state.budget=structuredClone((data??defaults).budget);
  state.building={plan:floor.plan,width:floor.width,depth:floor.depth,walk:floor.walk,
    direction:floor.plan==='deep'?'below':floor.rooms[0].col===0?'right':'left'};
  return state;
}

export function startFloor(seed:number,rng:{s:number},{rooms,edges,groups,passages}:Pick<GameState,'rooms'|'edges'|'groups'|'passages'>,catalog?:Catalog) {
  const {mara}=catalog??gameCatalog;
  const start = rooms.find((r) => r.entrance)!;
  start.knowledge = 'cleared';
  start.camp = true;
  const state: GameState = {
    ...(catalog?{catalog}:{}),gifts:createGifts(seed), viewers: createViewers(), seed, rng, time: 0, carry: 0, rooms, edges, groups, passages,
    hero: {
      step: center(start), level: 1, xp: 0, hp: maxHp(1,catalog), stamina: maxStamina(1,catalog), at: start.id,
      items: [{id:1, def:mara.weapon,level:0,count:1,usesLeft:0,turn:0,place:{type:'body',slot:'weapon'}}], nextItem:2, pouch:false,
      supplies: mara.supplies, scoutSkill: 0, scoutUses: 0,
      intuition: 0, hunches: 0, searchSkill: 0, searchUses: 0, foundSparePickaxe: false,
    },
    act: { type: 'idle' },
    won: false,
    stats: { drunk:0, kills: 0, knockouts: 0, cleared: 0, scouted: 0, blind: 0 },
  };
  start.stoodAt |= 1<<state.hero.step;
  groups.forEach(g=>placeGroup(state,g));
  arrive(state, start, []);
  clearThought(state, start, []);
  return state;
}

// An older v12 save stored completed rungs on the walk and banked the rest in t.
export function resumeRoomSave(s:GameState) {
  const act=s.act;
  if(act.type==='walk' && !s.hero.ladder && !s.hero.stride) {
    const stride=nextStride(s,act.path,act.targetStep ?? RULES.steps/2);
    if(stride && stride.units>1) {
      const partial=act.t/(RULES.walkTime/RULES.steps*(exhausted(s)?2:1));
      s.hero.ladder={to:stride.room,rung:(act.ladderProgress ?? 0)+partial,travelled:partial};
      act.t=0;delete act.ladderProgress;
    }
  }
  // This saved engagement already had its blind portion paid on entry.
  if(s.act.type==='fight' && s.viewers.fight) s.viewers.fight.blind=false;
}

// ---------- queries ----------

export const heroAtk = (s: GameState): number => 4 + 2 * s.hero.level + gearStat(s,'atk');
export const heroDef = (s: GameState): number => gearStat(s,'def');
export const heroPower = (s: GameState): number => heroAtk(s) * 3 + heroDef(s) * 4 + maxHp(s.hero.level,s.catalog);
export const exhausted = (s: GameState): boolean => s.hero.stamina <= 0;
export const fighting = (s: GameState): boolean => s.act.type === 'fight';



export function searchPrice(s:GameState){
  const factor=1-s.hero.searchSkill*catalogOf(s).mara.searchSaving/100;
  return {time:RULES.searchTime*factor,cost:RULES.searchCost*factor};
}
const searchSteps = (room: Room) => Math.max(1, containerCount(room));
export function searchHunch(room:Room,index?:number) {
  if(room.searched) return null;
  if(room.containerChecks) {
    const opened=room.openOrder ?? Array.from({length:room.opened},(_,i)=>i);
    const remaining=room.containerChecks.filter(r=>!opened.includes(r.index));
    if(index!==undefined) return remaining.find(r=>r.index===index)?.mark ?? null;
    return remaining.find(r=>r.mark==='worth')?.mark ?? remaining.find(r=>r.mark)?.mark ?? null;
  }
  return room.hunch;
}

export { usablePickaxe } from './pack';

/**
 * Shortest route from `from` to `to`. Only cleared rooms may be walked through;
 * the last step may enter a room that is not cleared.
 */
export function route(s: GameState, from: RoomId, to: RoomId): RoomId[] | null {
  return findRoute(s, from, to, true) ?? findRoute(s, from, to, false);
}

function findRoute(s: GameState, from: number, to: number, avoid: boolean, drawn=false): number[] | null {
  return pathTo(s,from,to,(a,room)=>
    (drawn || a===from || s.rooms[a].knowledge==='cleared') && room.knowledge!=='unknown' &&
    (!avoid || room.id===to || !room.memory.present));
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

type Destination = {path:RoomId[]; step:number; after:After; top?:RoomId};
function destination(s:GameState,o:Order):Destination|null {
  let room=s.hero.at, step=s.hero.step, after:After=null, top:number|undefined;
  if(o.type==='go') {
    room=o.room; step=o.step ?? center(s.rooms[room]);
    if(o.hatch!==undefined && isUpperHatch(s,room,o.hatch)) top=o.hatch;
    if(o.through!==undefined) {
      if(s.hero.at===o.room) return {path:[],step,after};
      const path=route(s,s.hero.at,o.through);
      return path && neighbours(s,o.through,false,true).some(n=>n.room.id===room) ? {path:[...path,room],step,after} : null;
    }
  } else if(o.type==='edge') {
    room=o.from;
    const a=s.rooms[room],b=s.rooms[o.to];
    step=o.method==='pickaxe'&&obstacleAt(s,room,o.to)==='wall'&&way(a,b)==='ladder'?o.step!:edgeStep(a,b);
    after=o;
    if(isUpperHatch(s,room,o.to)) top=o.to;
    if(o.method==='open' && o.unreadGroup===undefined && !o.unreadHomes) {
      after={...o,unreadHomes:groupsAt(s,o.to).filter(g=>!g.estimate).map(g=>g.home)};
    }
  } else if(o.type==='scout' || o.type==='dig') {
    const path=o.type==='scout' && o.from!==undefined
      ? (neighbours(s,o.from).some(n=>n.room.id===o.room)?route(s,s.hero.at,o.from):null)
      : standNextTo(s,s.hero.at,o.room,o.type==='dig');
    if(!path) return null;
    room=path.at(-1) ?? s.hero.at;
    return {path,step:edgeStep(s.rooms[room]!,s.rooms[o.room]!),after:{type:o.type,room:o.room},top:o.type==='scout' && isUpperHatch(s,room,o.room)?o.room:undefined};
  } else if(o.type==='openCrate') {
    const c=s.gifts.crates[o.crate]; if(!c || c.opened || c.pending) return null;
    room=c.room; step=c.step ?? s.hero.step; after=o;
  } else if(o.type==='pickUp') {
    const i=s.hero.items.find(i=>i.id===o.item); if(i?.place.type!=='floor') return null;
    room=i.place.room; step=i.step ?? s.hero.step; after={type:'pickUp',item:o.item};
  } else if(o.type==='camp' || o.type==='rest' || o.type==='search') {
    room=o.room; const r=s.rooms[room]!;
    step=o.type==='camp'?s.hero.step:o.type==='rest'?r.campStep:r.containerSteps[o.container ?? nextContainer(r,r.containerSteps[0])] ?? r.containerSteps[0] ?? (r.id===s.hero.at?s.hero.step:center(r));
    if(o.type==='search' && r.draught) {
      const passage=hiddenAt(s,r.id);
      if(passage) step=edgeStep(r,s.rooms[passage.a===r.id?passage.b:passage.a]!);
    }
    after=o.type!=='search'?{type:o.type}:{type:'search',container:o.container ?? nextContainer(r,r.containerSteps[0])};
  } else return null;
  const path=route(s,s.hero.at,room) ?? (o.type==='go' && o.step!==undefined?findRoute(s,s.hero.at,room,false,true):null);
  return path ? {path,step,after,top} : null;
}
export function isUpperHatch(s:GameState,from:number,to:number) {
  const e=edgeBetween(s,from,to);
  return e?.kind==='ladder' && !e.hole && !e.obstacle && s.rooms[to].row<s.rooms[from].row;
}
export function atTop(s:GameState,to:number) {
  return s.hero.ladder?.to===to && Math.abs(s.hero.ladder.rung-(climb(s.rooms[s.hero.at],s.rooms[to])-1))<1e-8;
}

export function nextContainer(r:Room,step:number,opened=r.openOrder ?? Array.from({length:r.opened},(_,i)=>i)) {
  let best=-1;
  for(const [i,x] of r.containerSteps.entries()) {
    if(opened.includes(i)) continue;
    const d=Math.abs(x-step), old=Math.abs(r.containerSteps[best]-step);
    if(best<0 || d<old || d===old && x<r.containerSteps[best]) best=i;
  }
  return best;
}

export function campOpening(s:GameState,room:Room,step:number) {
  return s.edges.some(e=>e.kind!=='wall' && (e.a===room.id || e.b===room.id) &&
    edgeStep(room,s.rooms[e.a===room.id?e.b:e.a])===step);
}

export function check(s: GameState, order: Order): Refusal | null {
  if (s.won && order.type!=='openCrate') return 'won';
  if (s.act.type==='ko') return 'knockedOut';
  if(stunned(s,s.hero)) return 'stunned';
  if(s.act.type==='work'&&s.act.order.method==='drop')return 'committed';
  // The existing fight retains its belt drink and in-progress dismantling rules.
  const toggle=order.type==='edge' && (order.method==='open' || order.method==='close');
  if(toggle && (fighting(s) || s.groups.some(g=>g.at===s.hero.at))) {
    if(order.from!==s.hero.at || !s.rooms[order.to] || (isUpperHatch(s,order.from,order.to)?!atTop(s,order.to):!!s.hero.ladder) ||
        s.hero.step!==edgeStep(s.rooms[s.hero.at],s.rooms[order.to])) return 'fightFirst';
    return checkEdge(s,order);
  }
  if (s.groups.some(g=>g.at===s.hero.at) && order.type!=='go' && order.type!=='stop' && !fighting(s)) return 'fightFirst';
  if (order.type==='stop') {
    if (s.act.type==='idle') return 'nothingRunning';
    return fighting(s)?'busyFighting':null;
  }
  if ('item' in order && order.type!=='pickUp') return checkItem(s,order);
  if (fighting(s) && order.type==='edge' && order.method==='remove' && order.from===s.hero.at) return checkEdge(s,order);
  if (fighting(s) && order.type!=='go') return order.type==='pickUp'?'busyFighting':'fightFirst';
  if ('room' in order) {
    const r=s.rooms[order.room];
    if(!r) return 'unknownRoom';
    const entrance=order.type==='go'?order.through:order.type==='scout'?order.from:undefined;
    if(r.knowledge==='unknown' && !(order.type==='dig' && r.wallKnown) && entrance===undefined) return 'unknownRoom';
    if(order.type==='go') {
      if(r.sealed) return 'sealed';
      if(order.step!==undefined && (!Number.isInteger(order.step) || order.step<0 || order.step>width(r))) return 'noRoute';
      if(fighting(s) && (r.knowledge!=='cleared' || r.id===s.hero.at &&
        (participants(s).some(g=>g.at===r.id) || (order.step ?? center(r))===s.hero.step))) return 'fightFirst';
      if(!s.hero.stride && !s.hero.ladder && order.hatch===undefined && s.act.type==='idle' && r.id===s.hero.at && (order.step===undefined || order.step===s.hero.step)) return 'alreadyThere';
    } else if(order.type==='search') {
      if(r.knowledge!=='cleared') return 'notCleared';
      if(r.draught && perception(s)<(hiddenAt(s,r.id)?.need ?? 0)) return 'sharperSenses';
      if(r.searched && !r.draught) return 'alreadySearched';
      if(order.container!==undefined && (order.container<0 || order.container>=containerCount(r) ||
        (r.openOrder ?? Array.from({length:r.opened},(_,i)=>i)).includes(order.container))) return 'alreadySearched';
      if(s.act.type==='search' && r.id===s.hero.at && (order.container===undefined || order.container===s.act.container)) return 'searchUnderway';
    } else if(order.type==='rest') {
      if(!r.camp) return 'noRoute';
    } else if(order.type==='camp') {
      if(r.knowledge!=='cleared') return 'notCleared';
      if(r.id!==s.hero.at) return 'noRoute';
      if(r.camp) return 'alreadyCamp';
      if(s.act.type==='camp') return 'committed';
      if(s.hero.ladder || campOpening(s,r,s.hero.step)) return 'campAtOpening';
      if(s.hero.supplies<RULES.campSupplies) return 'noSupplies';
      if(exhausted(s)) return 'tooTired';
    } else if(order.type==='scout') {
      if(r.sealed) return 'sealed';
      if(r.knowledge==='cleared' && !r.memory.present) return 'alreadyCleared';
      if(exhausted(s)) return 'tooTired';
    } else {
      if(!r.sealed) return 'notSealed';
      if(!toolsInPack(s).length) return 'noPickaxe';
      if(!usablePickaxe(s)) return 'pickaxeBroken';
    }
  }
  if(order.type==='edge') {
    if(!s.rooms[order.from] || !s.rooms[order.to]) return 'invalidEdge';
    const why=checkEdge(s,order); if(why) return why;
  }
  if(order.type==='openCrate' || order.type==='pickUp') {
    const r=order.type==='openCrate'?s.gifts.crates[order.crate]?.room:s.hero.items.find(i=>i.id===order.item)?.place;
    if(r===undefined || (typeof r!=='number' && r.type!=='floor')) return 'outOfReach';
    const id=typeof r==='number'?r:r.room;
    if(id!==s.hero.at && !knowsContents(s.rooms[id]!)) return 'outOfReach';
    if(order.type==='pickUp' && id===s.hero.at) {const why=checkItem(s,order);if(why) return why;}
  }
  const d=destination(s,order);
  if(!d) return order.type==='openCrate'?'outOfReach':'noRoute';
  const path=d.top===undefined?d.path:[...d.path,d.top];
  const goal=d.top===undefined?d.step:edgeStep(s.rooms[d.top],s.rooms[d.path.at(-1)??s.hero.at]);
  const travel=(walkDistance(s,path,goal)-(d.top===undefined?0:1))*RULES.walkCost/RULES.steps;
  if(order.type==='search') {
    const r=s.rooms[order.room]!;
    const left=r.searched?1:1-r.opened/searchSteps(r);
    const opened=r.openOrder ?? Array.from({length:r.opened},(_,i)=>i);
    const visited=[...opened,order.container ?? nextContainer(r,d.step)];
    let previous=d.step,inside=0;
    while(!r.searched && visited.length<containerCount(r)) {
      const i=nextContainer(r,previous,visited);
      inside+=Math.abs(previous-r.containerSteps[i]);previous=r.containerSteps[i];visited.push(i);
    }
    if(s.hero.stamina+1e-8<travel+inside*RULES.walkCost/RULES.steps+searchPrice(s).cost*left) return 'searchStamina';
  }
  if(order.type==='edge' && s.hero.stamina+1e-8<travel+(edgeCost(s,order)?.stamina ?? 0) && (edgeCost(s,order)?.stamina ?? 0)>0) return 'tooTired';
  if(order.type==='scout' && s.hero.stamina+1e-8<travel+RULES.scoutCost) return 'tooTired';
  if(order.type==='dig' && s.hero.stamina+1e-8<travel+RULES.digCost) return 'tooTired';
  return null;
}

export function issue(s: GameState, order: Order, events: GameEvent[] = []): Refusal | null {
  const refusal=check(s,order);
  if(refusal) return refusal;
  const camping=s.act.type==='camp';
  applyOrder(s,order,events);
  if(camping && s.act.type!=='camp') s.hero.supplies+=RULES.campSupplies;
  return null;
}

function applyOrder(s:GameState,order:Order,events:GameEvent[]) {
  if(s.swing) {
    delete s.swing;
    if(s.act.type==='work') s.act={type:'idle'};
  }
  delete s.stoppedAtDoor;
  if(order.type==='stop') { s.act={type:'idle'}; return null; }
  const d=destination(s,order);
  const workingInFight=fighting(s) && order.type==='edge';
  const readyAtTop=d?.top!==undefined && atTop(s,d.top) && !d.path.length;
  if(!workingInFight && d && !readyAtTop && (d.top!==undefined || s.hero.ladder || s.hero.stride || d.path.length || d.step!==s.hero.step) && !s.won) {
    const retreat=fighting(s);
    if(retreat) {
      leaveFight(s);
      events.push({type:'retreat',room:s.hero.at}); onRetreat(s,events); releaseCrates(s);
    }
    const old=s.act.type==='walk'?s.act:undefined;
    s.act={type:'walk',path:d.top===undefined?d.path:[...d.path,d.top],...(d.top===undefined?{}:{top:d.top}),targetStep:d.step,t:old?.t ?? 0,
      via:old?.via ?? null,after:d.after,leavingFight:retreat || !!old?.leavingFight && d.path.length>0};
    return null;
  }
  if(order.type==='openCrate') {
    if(s.act.type==='rest') s.act={type:'idle'};
    openCrate(s,order.crate,events); return null;
  }
  if ('item' in order) {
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
    if(order.method==='open' || order.method==='close') {
      const unreadHomes=groupsAt(s,order.to).filter(g=>!g.estimate ||
        order.unreadHomes?.includes(g.home)||order.unreadGroup===g.home).map(g=>g.home);
      s.swing={blind:!!unreadHomes.length,unreadHomes,from:order.from,to:order.to,method:order.method,end:s.time+s.carry+RULES.doorTime};
      if(!fighting(s)) s.act={type:'work',order,duration:RULES.doorTime,t:0};
      return null;
    }
    const cost = edgeCost(s,order)!;
    spend(s,cost.stamina,events);
    const obstacle = obstacleAt(s,order.from,order.to);
    if (obstacle === 'wall' || obstacle === 'cracked') wallSpike(s,events,order.from,order.to);
    if (obstacle) hearExcavation(s,events);
    if (order.method === 'build'||order.method==='ladder') s.hero.supplies -= RULES.barricadeCost;
    const work: EdgeWork = {type:'work',order:{...order},duration:cost.time,t:0,
      ...(order.method==='pickaxe' ? {toolId:usablePickaxe(s)!.id} : {})};
    if (s.act.type === 'fight') s.act.removal = work;
    else s.act = work;
    return null;
  }
  // A destination already under her feet requires neither walking nor work.
  if(order.type==='go' && s.act.type==='rest') return null;
  const first=events.length;
  begin(s,d?.after ?? null,events);
  if(order.type==='scout') updateViewers(s,events,first,false,false,false);
  return null;
}

function begin(s: GameState, after: After, events: GameEvent[]): void {
  const h = s.hero;
  if (!after) { s.act = { type: 'idle' }; return; }
  if (after.type === 'pickUp' || after.type==='openCrate' || after.type==='edge') {
    s.act = {type:'idle'};
    if (issue(s,after,events) === 'noFit' && after.type==='pickUp') events.push({type:'noRoom',item:after.item});
    return;
  }
  if(after.type==='rest') {s.act={type:'rest'};return;}
  if (exhausted(s)) { s.act = { type: 'idle' }; events.push({ type: 'exhausted' }); return; }
  if (after.type === 'search') {
    const room = s.rooms[h.at]!;
    room.searchFound ??= room.containers.some(c=>c.holds);
    s.act = { type: 'search', container:after.container ?? nextContainer(room,h.step), t: room.searched ? 0 : room.opened * searchPrice(s).time / searchSteps(room) };
  } else if (after.type === 'scout') { spend(s, RULES.scoutCost, events); look(s,after.room,events); }
  else if (after.type === 'dig') {
    s.act = {type:'idle'};
    const order = {type:'edge', from:h.at, to:after.room, method:'pickaxe'} as const;
    if (issue(s,order,events) === null) events.push({type:'digStart',room:after.room});
  }
  else if (!check(s,{type:'camp',room:h.at})) { h.supplies -= RULES.campSupplies; s.act = { type: 'camp', t: 0 }; }
  else s.act = { type: 'idle' };
}

function look(s:GameState,id:RoomId,events:GameEvent[]) {
  const h=s.hero,skill=h.scoutSkill;
  if(++h.scoutUses % RULES.scoutsPerSkill===0 && skill<RULES.maxScoutSkill) {
    h.scoutSkill++;
    events.push({type:'scoutSkill',skill:h.scoutSkill});
  }
  const room = s.rooms[id]!;
  const door=edgeBetween(s,h.at,id)?.door;
  if(door?.state==='shut') s.stats.peeps=(s.stats.peeps ?? 0)+1;
  const chance=RULES.scoutNotice[skill], roll=next(s.rng);
  if (roll<chance && foesAt(s,id).some(f=>f.hp>0)) {
    if(door?.state==='shut') {door.state='open';delete door.attack;}
    s.act={type:'idle'};
    events.push({type:'noticed',room:id});
    alertRoom(s,id,'peep');
    observe(s);
    return;
  }
  s.act={type:'idle'};
  if(roll>=chance && roll<2*chance) {events.push({type:'lookFailed',room:id});return;}
  const width = Math.max(0, RULES.maxScoutSkill - skill);
  // One paid look, one roll, with a reading for each group.
  const offset=int(s.rng,0,width),groups=groupsAt(s,id);
  const kinds=groups.flatMap(g=>g.foes.filter(f=>f.hp>0).map(f=>f.kind));
  room.estLo=Math.max(1,room.level-offset);
  room.estHi=room.estLo+width;
  for(const g of groups){
    const lo=Math.max(1,lead(g).level-offset);
    delete g.blindEntry;
    g.estimate=[lo,lo+width];
  }
  room.scouted = true;
  if (room.knowledge !== 'cleared') room.knowledge = 'scouted';
  observe(s);
  if(!room.inSight) readOccupants(s,room,false);
  s.stats.scouted++;
  events.push({ type: 'scouted', room: room.id, lo: room.estLo, hi: room.estHi, foes:kinds.length,kind:kinds[0]??'',...(groups.length>1?{kinds}:{}) });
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
  let bank=s.carry+seconds;
  s.carry=0;
  while (bank >= RULES.step - 1e-9 && !s.won) {
    bank -= RULES.step;
    s.time += RULES.step;
    const first = events.length;
    finishSwing(s,s.time,events);
    const inFight = fighting(s), walking=s.act.type==='walk';
    const climbing=!!s.hero.ladder;
    tick(s, RULES.step, events);
    if(climbing || s.hero.ladder) scanHunches(s);
    advanceHunches(s,s.time,events);
    updateViewers(s, events, first, inFight, walking);
    if (!fighting(s) && (inFight || s.act.type==='ko')) releaseCrates(s);
  }
  s.carry=bank;
  const first=events.length;
  finishSwing(s,s.time+s.carry,events);
  advanceHunches(s,s.time+s.carry,events);
  if(events.length>first) updateViewers(s,events,first,false,false,false);
  return events;
}

function finishSwing(s:GameState,now:number,events:GameEvent[]) {
  const swing=s.swing;
  if(!swing || now+1e-9<swing.end) return;
  const edge=edgeBetween(s,swing.from,swing.to);
  if(edge?.door && edge.door.state!=='broken' && !edge.barricade) {
    const groups=groupsAt(s,swing.to);
    const opened=edge.door.state==='shut' && swing.method==='open';
    edge.door.state=swing.method==='open'?'open':'shut';
    delete edge.door.attack;
    if(opened && groups.length){
      const unread=groups.filter(g=>!g.estimate||(swing.unreadHomes?.includes(g.home)??swing.blind)).map(g=>g.home);
      alertRoom(s,swing.to,unread.length?'blind':'read',unread);
    }
    observe(s,swing.end);
  }
  delete s.swing;
  if(s.act.type==='work') s.act={type:'idle'};
}

function walkCost(s:GameState,units:number,events:GameEvent[]) {
  const share=units/RULES.steps;
  if(exhausted(s)) s.hero.hp=Math.max(1,s.hero.hp-RULES.exhaustedWalkHp*share);
  else spend(s,RULES.walkCost*share,events);
}

function stepWork(s: GameState, work: EdgeWork, dt: number, events: GameEvent[]) {
  work.t += dt;
  if (work.t + 1e-9 < work.duration) return false;
  finishEdge(s,work.order,events,work.toolId,s.hero);
  refreshDirections(s);
  observe(s);
  return true;
}

function participants(s:GameState) {
  return s.groups.filter(g=>g.engaged);
}

function enlist(s:GameState,g:Group,blind:boolean) {
  const alive=g.foes.filter(f=>f.hp>0);
  if(g.hunting) s.stats.reached=(s.stats.reached ?? 0)+1;
  if(!g.noticed) {g.noticed=true;s.stats.notices=(s.stats.notices ?? 0)+1;}
  g.engaged=true;
  g.payout={gap:Math.max(...alive.map(f=>f.level))-s.hero.level,boss:alive.some(f=>f.kind===catalogOf(s).boss.kind),blind};
  delete g.blindEntry; delete g.returning; delete g.stroll;
  resetChase(g); g.notice=1;
}

function leaveFight(s:GameState,ko=false) {
  for(const g of s.groups) {
    if(!g.engaged && !ko) continue;
    if(g.engaged) {
      for(const f of g.foes) if(f.hp>0) f.hp=f.maxHp;
      if(!ko) g.retreating=true;
    }
    if(g.engaged || g.hunting || g.returning || g.retreating) {
      // Uninvolved patrols still need their way back after Mara wakes.
      delete g.excursion;
      if(ko) {
        g.at=g.from=g.home;
        delete g.ladder; delete g.returning; delete g.retreating;
        delete g.previous;delete g.stroll;
        placeGroup(s,g);
      } else g.returning=true;
      g.due=s.time+(ko?(g.behaviour==='hunt'?RULES.huntTime:RULES.patrolTime):RULES.chaseStep);
    }
    delete g.payout; delete g.engaged; resetChase(g);
  }
  if(ko) {
    delete s.swing;
    for(const e of s.edges) {
      if(e.barricade) delete e.barricade.attack;
      if(e.door) delete e.door.attack;
    }
  }
  observe(s);
}

function stunned(s:GameState,actor:GameState['hero']|Group['foes'][number]){
  return (actor.stunnedUntil??0)>s.time+1e-8;
}

function onLadder(s:GameState,actor:GameState['hero']|Group) {
  return !!actor.ladder && ('foes' in actor||!flies(s,actor)) && edgeBetween(s,actor.at,actor.ladder.to)?.way!=='stairs';
}

// Contact does not freeze Mara on a rung. Keep the travel direction,
// fractional charge and round clock independently, including across reload.
function finishClimb(s:GameState,back:boolean,dt:number,events:GameEvent[]) {
  const h=s.hero,l=h.ladder!;
  const a=s.rooms[h.at],b=s.rooms[l.to],total=climb(a,b);
  const e=edgeBetween(s,h.at,l.to);
  if(e?.door?.state==='shut' || e?.barricade) back=true;
  const left=back?l.rung:total-l.rung;
  const d=Math.min(left,dt*RULES.steps/RULES.walkTime/(exhausted(s)?2:1));
  l.rung+=back?-d:d;
  l.travelled+=d;
  if(l.travelled>=1-1e-9) {walkCost(s,1,events);l.travelled=Math.max(0,l.travelled-1);}
  if(left-d>1e-9) return;
  if(l.travelled>1e-9) walkCost(s,l.travelled,events);
  delete h.ladder;
  if(back) return;
  h.at=b.id;h.step=edgeStep(b,a);b.stoodAt|=1<<h.step;
  arrive(s,b,events);
}

function startEngagement(s:GameState,group:Group,blind:boolean,events:GameEvent[],incoming=false) {
  if(group.engaged || group.ladder?.airborne || s.act.type==='ko') return;
  const alive=group.foes.filter(f=>f.hp>0);
  if(!alive.length) return;
  const opening=group.opening;
  blind=blind || opening==='blind';
  if(s.act.type==='fight') {
    enlist(s,group,blind);
    if(!s.act.joined) {
      s.act.joined=true;
      s.stats.joined=(s.stats.joined ?? 0)+1;
    }
    events.push({type:'joined',room:s.hero.at});
    if(opening==='peep') enemyStrike(s,events,group);
    return;
  }
  const interrupted=['scout','search','dig','camp','work'].includes(s.act.type);
  const removal=s.act.type==='work' && s.act.order.method==='remove'?s.act:undefined;
  if(s.act.type==='camp') s.hero.supplies+=RULES.campSupplies;
  if(s.act.type==='rest') s.stats.brokenRests=(s.stats.brokenRests ?? 0)+1;
  delete s.swing;
  if(blind && !opening) s.stats.blind++;
  enlist(s,group,blind);
  if(opening || incoming && !blind) events.push({type:'walkIn',room:s.hero.at});
  else events.push({type:'enter',room:s.hero.at,foes:alive.length,kind:alive[0].kind,blind});
  const backDown=s.hero.ladder && s.act.type==='walk' && s.act.path[0]!==s.hero.ladder.to;
  s.act={type:'fight',t:0,...(backDown?{backDown:true}:{}),...(removal?{removal}:{}),target:{home:group.home,index:group.foes.indexOf(alive[0])}};
  if(opening==='peep' || interrupted && incoming) enemyStrike(s,events);
}

function tick(s: GameState, dt: number, events: GameEvent[]): void {
  const h=s.hero;
  // Retain a P1.6 fight on reload, including its already recorded reading.
  if(fighting(s) && !participants(s).length) {
    // Old saves already in combat predate individual feet and engagement
    // flags. A lone opponent in that room is already fighting her.
    const here=groupsAt(s,h.at);
    for(const g of here)if(here.length===1||inReach(s,g)<=RULES.engage)
      enlist(s,g,!!s.viewers.fight?.blind);
  }
  const before=s.act;
  const contacts=moveGroups(s,events);
  for(const g of s.groups.filter(g=>g.fallen)){
    delete g.fallen;
    s.groups.splice(s.groups.indexOf(g),1);
    const landing=s.rooms[g.at],step=g.foes[0].step;
    gainXp(s,g.foes.reduce((sum,f)=>sum+f.xp,0),events);
    events.push({type:'fightWon',room:g.at,payout:g.payout});
    dropLoot(s,s.rooms[g.home],events,undefined,step,g.at);
    if(!groupsAt(s,g.at).length&&landing.id===h.at)clearRoom(s,landing,events,false,0,step);
    observe(s);
  }
  if(before.type==='work'&&before.order.method==='drop'){
    before.t+=dt;
    if(before.t+1e-9>=before.duration)landHero(s,before.order.to,events);
    return;
  }
  for(const g of contacts)startEngagement(s,g,!!g.blindEntry,events,true);
  if(before!==s.act) return;

  const act = s.act;
  switch (act.type) {
    case 'work':
      if(s.swing) return;
      if (stepWork(s,act,dt,events)) s.act = {type:'idle'};
      return;
    case 'idle': return;
    case 'rest': {
      const room = s.rooms[h.at]!;
      if (room.camp) {
        h.stamina = Math.min(staminaLimit(s), h.stamina + RULES.campStaminaPerSec * dt);
        h.hp = Math.min(maxHp(h.level,s.catalog), h.hp + maxHp(h.level,s.catalog) * RULES.campHealPerSec * dt);
      }
      return;
    }
    case 'walk': {
      act.t+=dt;
      while(s.act===act) {
        let stride=nextStride(s,act.path,act.targetStep ?? RULES.steps/2);
        if(stride && stride.room!==h.at && (!h.ladder || act.path[0]===h.ladder.to)) {
          const edge=edgeBetween(s,h.at,stride.room);
          const below=isUpperHatch(s,h.at,stride.room) && !atTop(s,stride.room);
          const approachTop=isUpperHatch(s,h.at,stride.room) && act.top===stride.room && act.path.length===1;
          if(!below && !approachTop && (edge?.door?.state==='shut' || edge?.barricade)) {
            s.stoppedAtDoor=stride.room;
            events.push({type:'doorStop',room:stride.room});
            s.act={type:'idle'};
            break;
          }
        }
        const rungTime=RULES.walkTime/RULES.steps*(exhausted(s)?2:1);
        // A fight may leave the foot partway off the integer ladder step.
        // Let the horizontal stride unwind and pay for that distance first.
        if(!h.ladder && !h.stride && stride && stride.units>1) {
          h.ladder={to:stride.room,rung:act.ladderProgress ?? 0,travelled:0};
          delete act.ladderProgress;
        }
        if(h.ladder) {
          const ladder=h.ladder, onward=act.path[0]===ladder.to;
          const edge=edgeBetween(s,h.at,ladder.to);
          const stopBelow=onward && isUpperHatch(s,h.at,ladder.to) && (act.top===ladder.to && act.path.length===1 || edge?.door?.state==='shut' || edge?.barricade);
          const remaining=onward?climb(s.rooms[h.at],s.rooms[ladder.to])-(stopBelow?1:0)-ladder.rung:ladder.rung;
          const distance=Math.min(act.t/rungTime,remaining,1-ladder.travelled);
          ladder.rung+=onward?distance:-distance;
          act.t=Math.max(0,act.t-distance*rungTime);
          ladder.travelled+=distance;
          if(ladder.travelled>=1-1e-8 || remaining-distance<=1e-8) {
            walkCost(s,Math.round(ladder.travelled*1e9)/1e9,events);ladder.travelled=0;
          }
          if(remaining-distance>1e-8) {if(act.t>1e-9) continue;break;}
          if(stopBelow) {
            if(act.top===ladder.to && act.path.length===1) begin(s,act.after,events);
            else {s.stoppedAtDoor=ladder.to;events.push({type:'doorStop',room:ladder.to});s.act={type:'idle'};}
            break;
          }
          delete h.ladder;
          if(!onward) {scanHunches(s);continue;}
          stride={room:ladder.to,step:edgeStep(s.rooms[ladder.to],s.rooms[h.at]),units:climb(s.rooms[h.at],s.rooms[ladder.to])};
        } else {
          if(!h.stride && stride?.units===1) {
            if(act.t<=1e-9) break;
            const across=act.path.length?s.rooms[act.path[0]]:undefined;
            h.stride={to:stride.step,fraction:0,travelled:0,
              across:across && across.row===s.rooms[h.at].row && stride.step===edgeStep(s.rooms[h.at],across) &&
                edgeBetween(s,h.at,across.id)?.door?.state!=='shut'?across.id:undefined};
          }
          if(h.stride) {
            const foot=h.stride,onward=stride?.room===h.at && stride.step===foot.to;
            const remaining=onward?1-foot.fraction:foot.fraction;
            const distance=Math.min(act.t/rungTime,remaining);
            foot.fraction+=onward?distance:-distance;foot.travelled+=distance;
            act.t=Math.max(0,act.t-distance*rungTime);
            if(remaining-distance>1e-8) break;
            walkCost(s,Math.round(foot.travelled*1e9)/1e9,events);
            delete h.stride;
            if(!onward) {scanHunches(s);continue;}
          }
          if(!stride){begin(s,act.after,events);break;}
        }
        h.step=stride.step;
        const room=s.rooms[stride.room]!;
        room.stoodAt |= 1<<h.step;
        if(stride.room!==h.at) {
          for(const departed of s.groups) if(departed.at===h.at) delete departed.blindEntry;
          act.via=h.at; act.path.shift(); h.at=room.id;
          const groups=groupsAt(s,room.id);
          for(const g of groups)if(!g.estimate)g.blindEntry=true;
          arrive(s,room,events);
          if(!groups.length && room.knowledge!=='cleared') clearRoom(s,room,events);
        } else scanHunches(s);
        for(const other of s.groups) if(!other.engaged && !other.retreating && inReach(s,other)<=RULES.engage)
          startEngagement(s,other,!!other.blindEntry,events);
      }
      return;
    }
    case 'scout': look(s,act.room,events); return; // Finish an older save's paid look.
    case 'search': {
      act.t += dt;
      const room = s.rooms[h.at]!;
      const steps = searchSteps(room),price=searchPrice(s);
      if (!room.searched && act.t + 1e-9 >= (room.opened + 1) * price.time / steps) {
        const index = act.container ?? nextContainer(room,h.step);
        if (containerCount(room)) {
          room.openOrder ??= Array.from({length:room.opened},(_,i)=>i);
          room.openOrder.push(index); room.opened++;
        }
        spend(s, price.cost / steps, events);
        if (room.containers.length) {
          const drops:GameEvent[]=[];
          openContainer(s,room,index,drops);
          for(const event of drops) {
            if(event.type==='loot') {
              const item=s.hero.items.find(i=>i.id===event.id)!;
              if (containerCount(room)) {
                event.container=index;
                item.source={kind:'container',index}; item.step=room.containerSteps[index];
              } else item.source={kind:'feet'};
            }
            events.push(event);
          }
        }
      }
      if (act.t + 1e-9 < price.time) {
        const next=nextContainer(room,h.step);
        if(room.opened && next>=0 && next<containerCount(room) && room.openOrder?.includes(act.container ?? -1)) {
          if(h.step===room.containerSteps[next]) act.container=next;
          else s.act={type:'walk',path:[],targetStep:room.containerSteps[next],t:0,via:null,after:{type:'search',container:next}};
        }
        return;
      }
      if (room.searched) spend(s, price.cost, events);
      finishSearch(s, room, events);
      s.act = { type: 'idle' };
      return;
    }
    case 'camp': {
      act.t += dt;
      if (act.t + 1e-9 < RULES.campTime) return;
      spend(s,RULES.campCost,events);
      s.rooms[h.at]!.camp = true;
      s.rooms[h.at]!.campStep=h.step;
      events.push({ type: 'campBuilt', room: h.at });
      s.act = { type: 'idle' };
      return;
    }
    case 'fight': {
      if(onLadder(s,h)) finishClimb(s,!!act.backDown,dt,events);
      if (act.removal && stepWork(s,act.removal,dt,events)) delete act.removal;
      act.t += dt;
      if (act.t < RULES.roundTime) return;
      act.t = 0;
      fightRound(s, events);
      if (s.act.type === 'fight') observe(s);
      if (act.removal && !fighting(s) && h.hp > 0) s.act = act.removal;
      return;
    }
    case 'ko': {
      act.t += dt;
      if (act.t < RULES.koTime) return;
      h.at = nearestCamp(s, h.at); h.step=s.rooms[h.at]!.campStep;s.rooms[h.at].stoodAt |= 1<<h.step;
      observe(s);
      h.hp = Math.ceil(maxHp(h.level,s.catalog) * RULES.wakeHp);
      h.stamina = Math.max(h.stamina, Math.ceil(staminaLimit(s) * RULES.wakeStamina));
      events.push({ type: 'wake', room: h.at });
      delete h.ladder;delete h.stride;
      s.act = { type: 'rest' };
      return;
    }
  }
}

const swing = (s: GameState): number => 0.8 + next(s.rng) * 0.4;

function fightRound(s: GameState, events: GameEvent[]): void {
  if(s.act.type!=='fight') return;
  const h=s.hero, act=s.act;
  if(stunned(s,h)||onLadder(s,h)) {enemyStrike(s,events);return;}
  const living=participants(s).flatMap(group=>group.foes.map((foe,index)=>({group,foe,index}))).filter(t=>t.foe.hp>0);
  const current=living.find(t=>t.group.home===act.target?.home && t.index===act.target.index);
  if(!living.length) return;
  const {group,foe:target,index}=current ?? living.sort((a,b)=>
    lineDistance(s,a.group,a.foe)-lineDistance(s,b.group,b.foe))[0];
  act.target={home:group.home,index};
  const slot=participants(s).flatMap(g=>g.foes.filter(f=>f.hp>0)).indexOf(target);
  const tired=exhausted(s);
  const dmg=Math.max(1,Math.round(heroAtk(s)*swing(s)*(tired ? .5 : 1)));
  if(!tired) spend(s,RULES.roundCost,events);
  target.hp=Math.max(0,target.hp-dmg);
  if(target.hp===0) {
    s.stats.kills++;
    const last=!group.foes.some(f=>f.hp>0);
    const xp=last?group.foes.reduce((n,f)=>n+f.xp,0):0;
    events.push({type:'kill',kind:target.kind,dmg,xp,index:slot});
    if(last) {
      gainXp(s,xp,events);
      s.groups.splice(s.groups.indexOf(group),1);
      events.push({type:'fightWon',room:h.at,payout:group.payout});
      dropLoot(s,s.rooms[group.home],events,index,group.at===h.at?target.step:h.step);
    }
  } else events.push({type:'hit',kind:target.kind,dmg,index:slot});
  enemyStrike(s,events);
  if(h.hp>0 && !participants(s).length) {
    observe(s);
    if(!groupsAt(s,h.at).length) clearRoom(s,s.rooms[h.at],events,false,index,target.step);
    s.act={type:'idle'};
  }
}

function enemyStrike(s: GameState, events: GameEvent[], first?:Group): void {
  const h=s.hero;
  let taken=0;
  for(const g of participants(s)) if(!first || first===g) for(const foe of g.foes)
    if(foe.hp>0 && !stunned(s,foe) && (!onLadder(s,g)||flies(s,foe)) && (!onLadder(s,h) || lineDistance(s,g,foe)<=RULES.engage))
    taken+=Math.max(1,Math.round((foe.atk-heroDef(s))*swing(s)));
  if(taken) {
    h.hp=Math.max(0,h.hp-taken);
    events.push({type:'hurt',dmg:taken});
  }
  if(h.hp===0)knockOut(s,events);
}

function knockOut(s:GameState,events:GameEvent[]){
  leaveFight(s,true);
  delete s.hero.stunnedUntil;
  s.stats.knockouts++;
  s.act={type:'ko',t:0};
  events.push({type:'ko'});
}

function landHero(s:GameState,to:number,events:GameEvent[]){
  const h=s.hero,room=s.rooms[to],groups=groupsAt(s,to);
  const {damage,stun}=fallCost(room.height??2,maxHp(h.level,s.catalog),flies(s,h));
  for(const g of s.groups)if(g.at===h.at)delete g.blindEntry;
  h.step=edgeStep(room,s.rooms[h.at]);h.at=to;room.stoodAt|=1<<h.step;
  s.act={type:'idle'};
  for(const g of groups)if(!g.estimate)g.blindEntry=true;
  arrive(s,room,events);
  events.push({type:'fall',room:to,damage,stun});
  h.hp=Math.max(0,h.hp-damage);
  if(!h.hp){knockOut(s,events);return;}
  if(stun)h.stunnedUntil=s.time+stun;
  if(!groups.length)clearRoom(s,room,events);
  for(const g of s.groups)if(!g.engaged&&!g.retreating&&inReach(s,g)<=RULES.engage)
    startEngagement(s,g,!!g.blindEntry,events);
}

function dropLoot(s:GameState,room:Room,events:GameEvent[],index?:number,step?:number,at=s.hero.at) {
  for(const def of room.loot) {
    const item=grant(s,def,events);
    item.place={type:'floor',room:at};
    item.step=step ?? s.hero.step;
    item.source=index===undefined?{kind:'feet'}:{kind:'foe',index};
  }
  room.loot=[];
}

function gainXp(s: GameState, xp: number, events: GameEvent[]): void {
  const h = s.hero;
  h.xp += xp;
  while (h.xp >= xpNeed(h.level,s.catalog)) {
    h.xp -= xpNeed(h.level,s.catalog);
    h.level++;
    h.hp = Math.min(maxHp(h.level,s.catalog), h.hp + catalogOf(s).mara.hpStep);
    events.push({ type: 'levelup', level: h.level });
  }
}


// The legacy find roll still buys one main reward. Its position and the two
// optional extras cost no additional random draws.
function openContainer(s:GameState,room:Room,index:number,events:GameEvent[]){
  const c=catalogOf(s),m=c.mara,h=s.hero,box=room.containers[index];
  const held=box.holds;
  delete box.holds;
  if(held?.kind==='supply'){
    h.supplies++;
    events.push({type:'supplies',n:1});
  }else if(held){
    let item=held.item;
    if(held.kind==='pickaxe')h.foundSparePickaxe=true;
    const chance=Math.floor(h.searchSkill/m.upgradeEvery)*m.upgradeChance;
    if(held.kind==='find' && chance>0){
      const table=c.lootTables.find(t=>t.id===held.table)!;
      const higher=lootRows(c,table).filter(x=>x.tier===held.tier+1);
      if(higher.length && next(s.rng)*100<chance)item=draw(s.rng,higher);
    }
    grant(s,item,events);
  }
  if(++h.searchUses%m.containersPerLevel===0 && h.searchSkill<m.searchLimit){
    h.searchSkill++;
    events.push({type:'searchSkill',skill:h.searchSkill});
  }
}

function finishSearch(s: GameState, room: Room, events: GameEvent[]): void {
  const passage = hiddenAt(s,room.id);
  if (passage) {
    if (perception(s) >= passage.need) {
      passage.found = true;
      const a = s.rooms[passage.a]!, b = s.rooms[passage.b]!;
      a.draught = b.draught = false;
      s.edges.push({...link(a,b),passage:true,door:{state:'open',hp:RULES.doorHp}});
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
}

function clearRoom(s: GameState, room: Room, events: GameEvent[], empty = true, foeIndex = 0, foeStep?:number): void {
  if (room.knowledge === 'cleared') return;
  room.knowledge = 'cleared';
  s.stats.cleared++;
  events.push({ type: 'clear', room: room.id, empty });
  // An absent group retains its own drop until defeated, even if Mara
  // visits its vacant home first.
  if(!s.groups.some(g=>g.home===room.id)) dropLoot(s,room,events,empty?undefined:foeIndex,empty?s.hero.step:foeStep);
  refreshDirections(s);
  if (room.supplies) {
    s.hero.supplies += room.supplies;
    events.push({ type: 'supplies', n: room.supplies });
    room.supplies = 0;
  }
  clearThought(s, room, events);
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
