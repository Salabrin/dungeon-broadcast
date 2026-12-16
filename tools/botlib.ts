/**
 * Automated players, used only by tests and by `npm run bot`. Nothing here ships in the game.
 * They play through the same orders a person can give, so a floor they finish is a floor
 * that can be finished by normal play.
 */
import {width,way} from '../src/sim/geometry';
import {containerCount} from '../src/sim/positions';
import {catalogOf} from '../src/sim/catalog';
import { giftTiers } from '../src/sim/content';
import { breakSteps,campOpening,edgeBetween, knownFloorItems, knowsContents, readLevel, obstacleAt, solidWall, usablePickaxe, type EdgeOrder, RULES, perception, changeIfWorn, carried, firstFit, headline, bonus, staminaLimit, advance, check, createGame, heroAtk, heroDef, heroPower, issue, maxHp, neighbours, route, type GameState, type Room } from '../src/sim';

export type Policy = 'careful' | 'tool' | 'builder' | 'hands' | 'rush' | 'bold';

export interface Result {
  floor:{plan:string;rooms:number;width:number;storeys:number;walk:number;groups:number;xp:number;gateLevel:number|null};
  sight:{notices:number;reached:number;joined:number;brokenRests:number};
  doors:{lostChases:number; cutPatrols:number; broken:number; hatches:number; peeps:number};
  gifts:{tiers:number[]; surges:number; spikes:number};
  viewers: {end:number; peak:number; gains:number; losses:number};
  seed: number;
  won: boolean;
  minutes: number;
  level: number;
  knockouts: number;
  cleared: number;
  rooms: number;
  hunches:number;
  scouted: number;
  blind: number;
  camps: number;
  left: number;
  drunk: number;
  passages: number;
  hand: number; pick: number; knocks: number; barricades: number;
}

function openLocalCrates(s:GameState) {
  for (const c of s.gifts.crates) if (!c.opened && c.room===s.hero.at && !c.pending)
    { issue(s,{type:'openCrate',crate:c.id}); if (s.act.type==='walk') return; }
}

function improvesOutfit(s:GameState,item:GameState['hero']['items'][number]) {
  const change=changeIfWorn(s,item);
  if (!change) return false;
  const d=change.delta;
  return (!!catalogOf(s).items[item.def]!.giftTier && !change.removed.length) || d.atk*3+d.def*2+d.sight+d.stamina/10>0;
}
// This is the automated player's memory, scoped to its current visit.
const droppedForSpace=new WeakMap<GameState,{room:number; ids:Set<number>}>();
export function equipBest(s: GameState, allowPickaxe = true): void {
  if(s.act.type==='rest') return; // Keep resting until the policy would leave camp.
  openLocalCrates(s);
  if(s.act.type!=='idle') return;
  let visit=droppedForSpace.get(s);
  if(!visit || visit.room!==s.hero.at) {
    visit={room:s.hero.at,ids:new Set()};
    droppedForSpace.set(s,visit);
  }
  const here = knownFloorItems(s,s.hero.at);
  for (const item of [...carried(s),...here]) {
    if (!allowPickaxe && catalogOf(s).items[item.def]!.slot === 'tool') continue;
    if (item.place.type==='floor') {
      if(visit.ids.has(item.id)) continue;
      if (catalogOf(s).items[item.def]!.giftTier && improvesOutfit(s,item)) {
        issue(s,{type:'wear',item:item.id});continue;
      }
      const score=(i:typeof item)=>i.def==='pouch' || catalogOf(s).items[i.def]!.slot==='tool' && i.usesLeft ? 100 : i.def==='health' ? 8 : headline(i,s.catalog) ? bonus(i,headline(i,s.catalog)!,s.catalog) : 0;
      if (!firstFit(s,item)) {
        const worst=carried(s).sort((a,b)=>score(a)-score(b))[0];
        if (!worst || score(worst)>=score(item)) continue;
        const trial={...s,hero:{...s.hero,items:s.hero.items.filter(i=>i.id!==worst.id)}};
        if (!firstFit(trial,item) || issue(s,{type:'leave',item:worst.id})) continue;
        visit.ids.add(worst.id);
      }
      issue(s,{type:'pickUp',item:item.id});
      if((s.act as GameState['act']).type==='walk') return;
      if (item.place.type==='floor') continue;
    }
    if (improvesOutfit(s,item)) issue(s,{type:'wear',item:item.id});
    if (item.def==='health' && item.place.type!=='pocket') issue(s,{type:'pocket',item:item.id});
  }
}

const dist = (s: GameState, to: number): number => route(s, s.hero.at, to)?.length ?? 999;

/** Rough guess at whether the hero wins a fight in this room at full health. */
function winnable(s: GameState, room: Room, level: number): boolean {
  const foeHp = (12 + 7 * level) * (room.memory.count > 1 ? 1.3 : 1) * 1.2;
  const rounds = Math.ceil(foeHp / heroAtk(s));
  const perRound = Math.max(1, 2 + 1.5 * level - heroDef(s)) * room.memory.count;
  return rounds * perRound * 0.8 < maxHp(s.hero.level,s.catalog) * 0.9;
}

// Cost of walking around, independent of whether each intervening fight is cleared.
function walkingDistance(s: GameState, from: number, to: number) {
  const seen = new Set([from]), queue = [{id:from,steps:0}];
  for (const {id,steps} of queue) {
    if (id === to) return steps;
    for (const {room} of neighbours(s,id)) {
      if (room.knowledge==='unknown' || seen.has(room.id)) continue;
      seen.add(room.id);
      queue.push({id:room.id,steps:steps+1});
    }
  }
  return Infinity;
}

// A defeat is useful only until Mara has improved. Keep it out of game state.
const defeats=new WeakMap<GameState,Map<number,number>>();
function noStronger(s:GameState,id:number){
  const lostAt=defeats.get(s)?.get(id);
  return lostAt!==undefined && heroPower(s)<=lostAt;
}

// The knockout tick clears engagement, including fights across an opening.
export function playerTick(s:GameState,policy:Policy,elapse=advance){
  if(policy==='rush')return elapse(s,.5);
  const here=s.hero.at,homes=s.groups.filter(g=>g.engaged).map(g=>g.home);
  const events=elapse(s,.5);
  if(events.some(e=>e.type==='ko')){
    const rooms=defeats.get(s)??new Map<number,number>();
    const power=heroPower(s);
    for(const id of [here,...homes])rooms.set(id,power);
    defeats.set(s,rooms);
  }
  return events;
}

const building=new WeakMap<GameState,EdgeOrder>();
function shapeFloor(s: GameState, policy: Policy) {
  const from = s.hero.at;
  const work = (to: number, method: string) => {
    const a=s.rooms[from],b=s.rooms[to];
    if(method!=='pickaxe'||!solidWall(s,from,to)||way(a,b)!=='ladder')
      return issue(s,{type:'edge',from,to,method})===null;
    if(policy==='tool'&&s.hero.supplies<=2)return false;
    const step=breakSteps(s,a,b).sort((x,y)=>Math.abs(x-s.hero.step)-Math.abs(y-s.hero.step))[0];
    if(step===undefined||issue(s,{type:'edge',from,to,method,step}))return false;
    building.set(s,{type:'edge',from,to,method:'ladder'});
    return true;
  };
  if (policy === 'builder') {
    if (usablePickaxe(s)) for (const r of s.rooms)
      if (solidWall(s,from,r.id) && work(r.id,'pickaxe')) return true;
    for (const {room} of neighbours(s,from)) if (work(room.id,'build')) return true;
    for (const e of s.edges) if (e.barricade && (e.a === from || e.b === from))
      if (work(e.a === from ? e.b : e.a,'remove')) return true;
  }
  if (policy === 'tool' && !noStronger(s,from) && usablePickaxe(s)) {
    for (const r of s.rooms) {
      if (obstacleAt(s,from,r.id) && walkingDistance(s,from,r.id) >= 1+RULES.shortcutSaving && work(r.id,'pickaxe')) return true;
    }
  }
  return false;
}

function frontiers(s:GameState) {
  // An open way may now extend beyond sight. Approach its visible
  // landing using the same scout or blind-entry choice as a door.
  return s.edges.flatMap(e=>{
    if(e.hole || e.kind==='wall' || e.obstacle || e.barricade) return [];
    return [[e.a,e.b],[e.b,e.a]].filter(([from,to])=>
      s.rooms[from]!.knowledge==='cleared' && s.rooms[to]!.knowledge!=='cleared' &&
      (e.door?.state==='shut' || s.rooms[to].knowledge==='unknown') && route(s,s.hero.at,from));
  }).sort(([a],[b])=>dist(s,a)-dist(s,b));
}

function operateDoor(s:GameState,policy:Policy,from:number,to:number) {
  if(policy!=='bold' && policy!=='rush' && !s.rooms[to].scouted &&
      s.rooms[to].knowledge!=='cleared' && !issue(s,{type:'scout',from,room:to})) return true;
  if(edgeBetween(s,from,to)?.door?.state!=='shut')
    return !issue(s,{type:'go',through:from,room:to});
  return !issue(s,{type:'edge',from,to,method:'open'});
}

function tryCamp(s:GameState,here:Room) {
  const order={type:'camp' as const,room:here.id},reason=check(s,order);
  if(!reason) return issue(s,order)===null;
  if(reason!=='campAtOpening' || s.hero.stamina<=0) return false;
  const step=Array.from({length:here.wallSteps.right+1},(_,i)=>i).filter(i=>!campOpening(s,here,i))
    .sort((a,b)=>Math.abs(a-s.hero.step)-Math.abs(b-s.hero.step) || a-b)[0];
  return step!==undefined && issue(s,{type:'go',room:here.id,step})===null;
}

// Close one operable face per decision. Travelling to its handle and
// climbing back from a hatch are ordinary orders with their usual costs.
export function secureRest(s:GameState,here:Room) {
  for(const {room,edge} of neighbours(s,here.id)) {
    if(edge.door?.state==='open' && !issue(s,{type:'edge',from:here.id,to:room.id,method:'close'})) return;
  }
  issue(s,{type:'rest',room:here.id});
}

// Search cleared rooms in breadth-first order, allowing boards only for planning.
// The first board on the shortest path is reachable by a normal remove order.
function boardToCamp(s:GameState) {
  const seen=new Set([s.hero.at]);
  const queue:{id:number; board?:EdgeOrder}[]=[{id:s.hero.at}];
  for(const {id,board} of queue) {
    if(s.rooms[id].camp) return board;
    for(const {room,edge} of neighbours(s,id,false,true)) {
      if(room.knowledge!=='cleared' || seen.has(room.id)) continue;
      seen.add(room.id);
      queue.push({id:room.id,board:board ?? (edge.barricade
        ? {type:'edge',from:id,to:room.id,method:'remove'} : undefined)});
    }
  }
}

// Keep the builder from rebuilding a board between removing it and reaching camp.
const returningToCamp=new WeakSet<GameState>();

export function chooseCareful(s: GameState, searchRooms = true, policy: Policy = 'careful'): void {
  if(s.act.type!=='idle' && s.act.type!=='rest') return;
  const build=building.get(s);
  if(build){
    building.delete(s);
    if(edgeBetween(s,build.from,build.to)?.hole&&s.hero.supplies&&!issue(s,build))return;
  }
  if(s.groups.some(g=>g.opening && g.hunting)) return;
  if(s.stoppedAtDoor!==undefined && operateDoor(s,policy,s.hero.at,s.stoppedAtDoor)) return;
  const h = s.hero;
  const here = s.rooms[h.at]!;
  const camps = s.rooms.filter((r) => knowsContents(r) && r.camp);
  const nearestCamp = camps.sort((a, b) => dist(s, a.id) - dist(s, b.id))[0]!;
  const low = h.hp < maxHp(h.level,s.catalog) * 0.6 || h.stamina < 30;
  const full = h.hp >= maxHp(h.level,s.catalog) - 0.5 && h.stamina >= staminaLimit(s) - 0.5;
  if (here.camp && !full && (low || h.hp < maxHp(h.level,s.catalog) * 0.95 || h.stamina < staminaLimit(s) * (s.act.type==='rest' ? 0.95 : 0.8))) {secureRest(s,here);return;}
  if (here.camp || !low) returningToCamp.delete(s);
  else if (!route(s,h.at,nearestCamp.id)) {
    const board=boardToCamp(s);
    if (board) {
      if (!issue(s,board)) returningToCamp.add(s);
      else if (h.supplies >= RULES.campSupplies) tryCamp(s,here);
      return;
    }
  } else if (returningToCamp.has(s)) {
    issue(s,{type:'go',room:nearestCamp.id});
    return;
  }
  if (policy === 'builder' && shapeFloor(s,policy)) return;
  if (low) {
    if (!here.camp && h.supplies >= RULES.campSupplies && dist(s, nearestCamp.id) >= 4 && tryCamp(s,here)) {
      return;
    }
    if (!here.camp && issue(s, { type: 'go', room: nearestCamp.id }) === 'noRoute') {
      // An empty room can be a legal destination before it is clear for transit.
      const next = s.rooms.filter(r => r.knowledge === 'scouted' && !r.memory.present &&
        !check(s, {type:'go', room:r.id})).sort((a,b) => dist(s,a.id)-dist(s,b.id))[0];
      if (next) issue(s, {type:'go', room:next.id});
    }
    return;
  }
  if (policy !== 'builder' && shapeFloor(s,policy)) return;
  // Push the camp forward when the frontier is far from any bed.
  if (!here.camp && h.supplies >= RULES.campSupplies && dist(s, nearestCamp.id) >= 5 && tryCamp(s,here)) {
    return;
  }
  // Search promising rooms while already there, keeping a reserve for the trip home.
  const draught = s.rooms.filter(r => knowsContents(r) && r.draught && perception(s) >= RULES.passageNeeds[1] &&
    !check(s,{type:'search',room:r.id})).sort((a,b) => dist(s,a.id)-dist(s,b.id))[0];
  if (searchRooms && draught) {
    issue(s,{type:'search',room:draught.id});
    return;
  }
  if (searchRooms && !here.searched && containerCount(here)*8 >= 3*width(here) && h.stamina >= RULES.searchCost + 30 && !check(s, {type: 'search', room: here.id})) {
    issue(s, {type: 'search', room: here.id});
    return;
  }
  // Spend limited uses at the nearest reachable wall.
  const sealed = s.rooms.filter((r) => r.sealed && r.wallKnown && !check(s, { type: 'dig', room: r.id }))
    .sort((a, b) => dist(s, neighbours(s, a.id, true)[0]!.room.id) - dist(s, neighbours(s, b.id, true)[0]!.room.id))[0];
  if (policy !== 'builder' && sealed) { issue(s, { type: 'dig', room: sealed.id }); return; }
  const allFaces=frontiers(s);
  const fresh=allFaces.filter(([,to])=>!noStronger(s,to));
  const faces=fresh.length?fresh:allFaces;
  const unscouted = s.rooms.filter(r=>(r.knowledge==='detected' || r.knowledge==='scouted' &&
    !r.scouted && r.memory.foes.some(f=>!readLevel(s,r,f))) && !r.sealed && !check(s,{type:'scout',room:r.id}));
  const unseenFace=faces.find(([,to])=>s.rooms[to].knowledge==='unknown');
  if(policy!=='bold' && unseenFace &&
      unscouted.every(r=>dist(s,r.id)>=dist(s,unseenFace[0])+1) &&
      operateDoor(s,policy,unseenFace[0],unseenFace[1])) return;
  if (policy !== 'bold' && unscouted.length) {
    unscouted.sort((a, b) => dist(s, a.id) - dist(s, b.id));
    issue(s, { type: 'scout', room: unscouted[0]!.id });
    return;
  }
  let targets = s.rooms.filter((r) => (r.knowledge === 'scouted' || (policy === 'bold' && r.knowledge === 'detected' && !r.sealed)) && !check(s, { type: 'go', room: r.id }));
  const alternatives=targets.filter(r=>!noStronger(s,r.id));
  if(!alternatives.length){
    if(faces.length && operateDoor(s,policy,faces[0][0],faces[0][1])) return;
    // Try an unreached branch before retrying the same opponent.
    for(const e of s.edges){
      if(!e.obstacle && !e.barricade)continue;
      for(const [from,to] of [[e.a,e.b],[e.b,e.a]]){
        if(s.rooms[from].knowledge!=='cleared'||!route(s,h.at,from)||route(s,h.at,to))continue;
        if(from!==h.at)issue(s,{type:'go',room:from});
        else {
          const o:EdgeOrder={type:'edge',from,to,method:e.barricade?'remove':'hands'};
          if(issue(s,o)==='tooTired'&&!here.camp)issue(s,{type:'go',room:nearestCamp.id});
        }
        return;
      }
    }
    if(faces.length||!targets.length)return;
  }else targets=alternatives;
  const top = (r:Room) => Math.max(0,...r.memory.foes.map(f => readLevel(s,r,f)?.[1] ?? h.level+2));
  targets.sort((a,b) => top(a)-top(b) || dist(s,a.id)-dist(s,b.id));
  const safe = targets.find(r => !r.memory.present || (policy === 'bold' && top(r) === h.level + 1) || winnable(s,r,top(r)));
  issue(s, { type: 'go', room: (safe ?? targets[0]!).id });
}

function chooseRush(s: GameState): void {
  if(s.act.type!=='idle' && s.act.type!=='rest') return;
  const here = s.rooms[s.hero.at]!;
  if(s.groups.some(g=>g.opening && g.hunting)) return;
  if(s.stoppedAtDoor!==undefined && operateDoor(s,'rush',s.hero.at,s.stoppedAtDoor)) return;
  if (here.camp && s.hero.hp < maxHp(s.hero.level,s.catalog) * 0.5) {secureRest(s,here);return;}
  const targets = s.rooms.filter((r) => (r.knowledge === 'detected' || r.knowledge === 'scouted') && !r.sealed && !check(s, { type: 'go', room: r.id }));
  const forward=(r:Room)=>s.building?.direction==='below'?r.row:s.building?.direction==='left'?-r.col:r.col;
  const frontier=frontiers(s).sort((a,b)=>forward(s.rooms[b[1]])-forward(s.rooms[a[1]]))[0];
  if(frontier && targets.every(r=>forward(r)<forward(s.rooms[frontier[1]]))) {
    operateDoor(s,'rush',frontier[0],frontier[1]);return;
  }
  if (!targets.length) return;
  targets.sort((a, b) => forward(b) - forward(a));
  issue(s, { type: 'go', room: targets[0]!.id });
}

export function play(seed: number, policy: Policy, maxMinutes = 240, searchRooms = true, elapse = advance): Result {
  const s = createGame(seed);
  const layout=s.building!,groups=s.groups.filter(g=>!s.rooms[g.home].exit);
  const floor:Result['floor']={plan:layout.plan,rooms:s.rooms.length,width:layout.width,storeys:layout.depth/2,
    walk:layout.walk,groups:groups.length,xp:groups.flatMap(g=>g.foes).reduce((n,f)=>n+f.xp,0),gateLevel:null};
  const cutPatrols=s.groups.filter(g=>{
    if(g.behaviour!=='patrol') return false;
    const firstStop=g.run.slice(1).map((id,i)=>edgeBetween(s,g.run[i],id))
      .find(e=>e?.obstacle || e?.door?.state==='shut');
    return firstStop?.door?.state==='shut';
  }).length;
  let hand=0, pick=0, knocks=0, barricades=0;
  while (!s.won && s.time < maxMinutes * 60) {
    if (policy!=='rush' && s.hero.hp<maxHp(s.hero.level,s.catalog)*0.4) {
      const drink=s.hero.items.find(i=>i.def==='health' && !check(s,{type:'drink',item:i.id}));
      if (drink) issue(s,{type:'drink',item:drink.id});
    }
    if (s.act.type === 'idle' || s.act.type === 'rest') {
      if(!s.groups.some(g=>g.opening && g.hunting)) equipBest(s, policy !== 'hands');
      if (policy !== 'rush') chooseCareful(s,searchRooms,policy);
      else chooseRush(s);
    }
    const work = s.act.type === 'work' ? s.act.order : null;
    const obstacle = work && obstacleAt(s,work.from,work.to);
    const roomBefore=s.hero.at;
    const events=playerTick(s,policy,elapse);
    if(s.rooms[s.hero.at].exit) floor.gateLevel??=s.hero.level;
    if(s.hero.at!==roomBefore) droppedForSpace.delete(s);
    if (work && events.some(e => e.type === 'edgeOpened')) {
      if (obstacle === 'wall') knocks++;
      else if (obstacle === 'rubble' && work.method === 'hands') hand++;
      else if (obstacle === 'rubble') pick++;
    }
    if (events.some(e => e.type === 'barricadeBuilt')) barricades++;
  }
  if (s.won) openLocalCrates(s);
  return {
    floor,sight:{notices:s.stats.notices ?? 0,reached:s.stats.reached ?? 0,joined:s.stats.joined ?? 0,brokenRests:s.stats.brokenRests ?? 0},
    doors:{lostChases:s.stats.lostChases ?? 0,cutPatrols,broken:s.edges.filter(e=>e.kind==='door' && e.door?.state==='broken').length,
      hatches:s.edges.filter(e=>e.kind==='ladder' && e.door?.state==='broken').length,peeps:s.stats.peeps ?? 0},
    gifts:{tiers:giftTiers.map(t=>s.gifts.crates.filter(c=>c.tier===t).length),surges:s.gifts.surges,spikes:s.gifts.wallSpikes.length},
    viewers: {end:s.viewers.count, peak:s.viewers.peak,
      gains:s.viewers.changes.filter(c => c.big && c.amount > 0).length,
      losses:s.viewers.changes.filter(c => c.big && c.amount < 0).length},
    hand, pick, knocks, barricades, seed, won: s.won, minutes: Math.round(s.time / 6) / 10, level: s.hero.level, knockouts: s.stats.knockouts,
    left: s.hero.items.filter(i=>i.place.type==='floor').length, drunk:s.stats.drunk, passages:s.passages.filter(p=>p.found).length,
    hunches:s.hero.hunches,cleared: s.stats.cleared, rooms: s.rooms.length - 1, scouted: s.stats.scouted, blind: s.stats.blind, camps: s.rooms.filter((r) => knowsContents(r) && r.camp).length,
  };
}
