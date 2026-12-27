import {fallCost,flies,groupPasses} from './holes';
import {distanceToHero,foot,heroFoot,inReach,lead} from './sight';
import {bottom,center,climb,left,other} from './geometry';
import { containerCount,edgeStep } from './positions';
import { edgeBetween } from './obstacles';
import { gearStat } from './pack';
import {catalogOf,enemyById,roomById,type Catalog} from './catalog';
import { FAMILY } from './content';
import { int, next, pick } from './rng';
import { RULES } from './rules';
import type { Edge, Foe, GameEvent, GameState, Group, HunchSpot, Room, RoomId } from './types';

export const perception = (s: GameState) => RULES.perception + gearStat(s,'sight');
export const groupAt = (s: GameState, id: number) => s.groups.find(g => g.at === id);
export const groupsAt=(s:GameState,id:number)=>s.groups.filter(g=>g.at===id&&lead(g));

// The only occupancy rule for movement. Chases ignore occupancy as before.
function mayShare(s:GameState,g:Group,room:Room){
  return g.hunting || g.behaviour==='patrol' || g.behaviour==='hunt' || !groupAt(s,room.id);
}

export const foesAt = (s: GameState, id: number) => s.groups.filter(g=>g.at===id).flatMap(g=>g.foes);

export const knowsContents = (room: Room) =>
  room.visited || !!room.readOnApproach || room.scouted || room.knowledge === 'cleared';

export function roomView(room: Room,c?:Catalog) {
  if (room.knowledge === 'unknown') return {look:'dark', family:null, contents:null} as const;
  const art=roomById(room.name,c)?.art??room.name;
  const family = FAMILY[art as keyof typeof FAMILY] ?? (room.height?({
    'start room':'living','gate hall':'holding','store room':'stores','sealed room':'stores','plain room':'work',
    closet:'stores','bunk room':'living',crawlspace:'work',kitchen:'fire',pantry:'stores',
    'guard post':'holding','dining hall':'living','great hall':'holding',
  } as Record<string,string>)[art] ?? 'work':room.name);
  if (!knowsContents(room)) return {look:'seen', family, contents:null} as const;
  const {opened, searched, hunch, direction, draught, memory, camp} = room;
  return {look:room.inSight ? 'known' : 'remembered', family,
    contents:{containers:containerCount(room), opened, searched, hunch, direction, draught, memory, camp}} as const;
}

export function knownFloorItems(s: GameState, roomId?: RoomId) {
  return s.hero.items.filter(i => i.place.type === 'floor' &&
    (roomId === undefined || roomId === i.place.room) && knowsContents(s.rooms[i.place.room]!));
}

export function neighbours(s: GameState, id: RoomId, throughWalls = false, throughBarricades = false,holes=false): { room: Room; edge: Edge }[] {
  const out: { room: Room; edge: Edge }[] = [];
  for (const edge of s.edges) {
    if(edge.hole&&!holes)continue;
    if (!throughWalls && (edge.kind === 'wall' || edge.obstacle || (edge.barricade && !throughBarricades))) continue;
    if (edge.a === id) out.push({ room: s.rooms[edge.b]!, edge });
    else if (edge.b === id) out.push({ room: s.rooms[edge.a]!, edge });
  }
  return out;
}

// All walkers take the same shortest open sequence of room connections.
// The caller decides what is known, occupied or breakable.
export function pathTo(s:GameState,from:number,to:number,allowed:(from:number,to:Room,edge:Edge)=>boolean,boards=false,holes=false) {
  if (from === to) return [];
  const prev = new Map<RoomId, RoomId | null>([[from, null]]);
  const queue = [from];
  while (queue.length) {
    const a = queue.shift()!;
    if (a === to) break;
    for (const {room,edge} of neighbours(s,a,false,boards,holes)) {
      if (!prev.has(room.id) && allowed(a,room,edge)) {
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

// Room senses still flood across the same openings. Charge the separation
// of floors on a vertical run, and of centres on a horizontal run.
export function separation(a:Room,b:Room) {
  if(!climb(a,b)) return Math.abs(left(a)+center(a)-left(b)-center(b));
  return climb(a,b)+(a.height && a.col!==b.col?
    Math.abs(edgeStep(a,b)-center(a))+Math.abs(edgeStep(b,a)-center(b)):0);
}
export function explore(s:GameState,start:number,limit:number,allowed=(_r:Room)=>true,throughBarricades=false,stopAtDoors=false) {
  const queue=[{id:start,distance:0,first:start}], seen=new Set<number>(), found=[];
  while(queue.length) {
    queue.sort((a,b)=>a.distance-b.distance);
    const node=queue.shift()!,{id,distance,first}=node;
    if(seen.has(id)) continue;
    found.push(node);seen.add(id);
    if(distance>=limit) continue;
    for(const {room,edge} of neighbours(s,id,false,throughBarricades,true)) {
      if(stopAtDoors && edge.door?.state==='shut' || seen.has(room.id) || !allowed(room)) continue;
      const d=distance+separation(s.rooms[id],room);
      if(d<=limit) queue.push({id:room.id,distance:d,first:id===start?room.id:first});
    }
  }
  return found;
}

export function hearExcavation(s: GameState,events:GameEvent[]=[]) {
  const heard = new Set(explore(s,s.hero.at,(RULES.excavationNoiseRange)*RULES.steps,undefined,false,true).map(n=>n.id));
  for (const g of s.groups) if (g.behaviour === 'hunt' && heard.has(g.at)) {
    if(!g.hunting) signal(s,g,'coming',events);
    g.hunting = true; delete g.stroll;
    track(s,g); delete g.returning; g.due=s.time+RULES.chaseStep;
    delete g.searchRoom;delete g.lostBehindDoor;
  }
}

export const hearing = (s: GameState) => explore(s, s.hero.at, (perception(s) + RULES.hearingBonus)*RULES.steps).map(n => n.id);
export const hiddenAt = (s: GameState, room: RoomId) => s.passages.find(p => !p.found && (p.a === room || p.b === room));

const canOpen=(s:GameState,g:Group)=>g.foes.some(f=>f.hp>0&&enemyById(f.kind,s.catalog)?.opensDoors);
export function readLevel(s: GameState, room: Room, foe: Foe): [number, number] | null {
  const skill = room.scouted || room.visited || room.readOnApproach ? s.hero.scoutSkill : 0;
  const margin = perception(s) + skill - enemyById(foe.kind,s.catalog)!.difficulty;
  if (margin < 0) return null;
  if (margin >= 2) return [foe.level, foe.level];
  const width = Math.max(1, RULES.maxScoutSkill - skill);
  const lo = Math.max(1, foe.level - ((room.id + foe.level) % (width + 1)));
  return [lo, lo + width];
}

function sightLines(s: GameState): Room[] {
  const origin = s.rooms[s.hero.at]!;
  const rooms = [origin];
  const range=perception(s)*RULES.steps;
  function follow(current:Room,dir:number,vertical:boolean,remaining:number,landing?:number) {
    for(const e of s.edges) {
      const id=other(e,current.id);
      if(id<0 || e.kind==='wall' || e.obstacle || e.barricade || e.door?.state==='shut') continue;
      const n=s.rooms[id];
      if(vertical!==!!climb(current,n) || Math.sign(vertical?n.row-current.row:n.col-current.col)!==dir ||
        landing!==undefined && edgeStep(current,n)!==landing) continue;
      const cost=separation(current,n);
      if(cost>remaining || rooms.includes(n)) continue;
      rooms.push(n);
      follow(n,dir,vertical,remaining-cost,vertical?edgeStep(n,current):undefined);
    }
  }
  for(const dir of [-1,1]) {follow(origin,dir,false,range);follow(origin,dir,true,range);}
  return rooms;
}

/** Refresh the visible occupants without advancing time or drawing a scouting roll. */
export function readOccupants(s: GameState, room: Room, identify: boolean): void {
  const groups=groupsAt(s,room.id);
  if(identify) for(const g of groups) g.estimate??=readLevel(s,room,lead(g)) ?? [0,0];
  const known=room.id===s.hero.at || knowsContents(room) ? groups.filter(g=>g.estimate) : [];
  const alive=known.flatMap(g=>g.foes.filter(f=>f.hp>0));
  const lo=known.length?Math.min(...known.map(g=>g.estimate![0])):0;
  const hi=known.length?Math.max(...known.map(g=>g.estimate![1])):0;
  room.memory = {foes:alive.map(f=>({...f})),present:!!alive.length,
    kind:alive[0]?.kind??'',count:alive.length,lo,hi,
    groups:known.map(g=>({home:g.home,from:g.from,behaviour:g.behaviour,count:g.foes.filter(f=>f.hp>0).length}))};
  if (known.length) {
    if (room.knowledge !== 'cleared') room.knowledge = 'scouted';
    room.estLo=lo; room.estHi=hi;
  }
}

export function observe(s: GameState,now=s.time+s.carry): void {
  for (const room of s.rooms) { room.visible = false; room.inSight = false; }
  for (const room of sightLines(s)) {
    room.visible = room.inSight = true;
    room.readOnApproach=true;
    if (room.knowledge !== 'cleared') room.knowledge = 'scouted';
    for (const {room: other, edge} of neighbours(s, room.id, true)) if (edge.kind === 'wall') other.wallKnown = true;

    readOccupants(s, room, true);
  }
  scanHunches(s,now);
}

export function resetChase(g:Group) {
  g.hunting=false;
  delete g.opening;
  g.notice=0;
  delete g.trail; delete g.lastStep; delete g.lastLadder;
  delete g.searchRoom; delete g.lostBehindDoor; delete g.lostAt;
}

function track(s:GameState,g:Group) {
  g.trail=s.hero.at;
  g.lastStep=Math.round(heroFoot(s));
  if(s.hero.ladder) g.lastLadder={to:s.hero.ladder.to,rung:Math.max(1,Math.min(climb(s.rooms[s.hero.at],s.rooms[s.hero.ladder.to])-1,Math.round(s.hero.ladder.rung)))};
  else delete g.lastLadder;
  delete g.searchRoom;
  delete g.lostBehindDoor;
}

function signal(s:GameState,g:Group,type:'alert'|'coming'|'lost',events:GameEvent[]) {
  if(s.rooms[g.at].inSight && g.estimate) events.push({type,kind:lead(g).kind});
}

// The reading and blind cost belong to the opening. Combat and its payout
// follow the group even if it reaches Mara on the far side of the threshold.
export function alertRoom(s:GameState,id:number,reason:NonNullable<Group['opening']>,unread?:number[]) {
  let counted=false;
  for(const g of s.groups) if(g.at===id && lead(g) && !g.engaged) {
    const blind=reason==='blind'&&(!unread||unread.includes(g.home));
    g.opening=blind?'blind':reason==='peep'?'peep':'read';
    if(blind&&!counted){s.stats.blind++;counted=true;}
    g.notice=1; g.hunting=true;
    delete g.stroll;delete g.returning;delete g.retreating;delete g.lostAt;
    if(!g.noticed) {g.noticed=true;s.stats.notices=(s.stats.notices ?? 0)+1;}
    track(s,g);
    g.due=s.time+s.carry+RULES.chaseStep;
  }
}

function notice(s:GameState,g:Group,events:GameEvent[]) {
  const distance=inReach(s,g);
  const visible=Number.isFinite(distance);
  const previous=g.notice ?? 0;
  if(visible) {
    if(!previous && !g.hunting && distance>RULES.engage) signal(s,g,'alert',events);
    const rise=RULES.step/(RULES.noticeBase+distance*RULES.noticePerStep);
    g.notice=distance<=RULES.engage || previous+rise>=1-1e-9 ? 1 : previous+rise;
  } else if(previous) g.notice=Math.max(0,previous-RULES.step/RULES.noticeFall);
  // Nearness starts a hunt on the old cadence. Only a live sighting
  // redirects an active chase. A closed door never supplies a new target.
  const checkNear=!g.hunting && g.behaviour==='hunt' && g.due<=s.time+1e-8 && !g.stroll?.checked;
  if(checkNear && g.stroll) g.stroll.checked=true;
  const near=checkNear && explore(s,g.at,RULES.huntRange*RULES.steps,undefined,false,true).some(n=>n.id===s.hero.at);
  if(!g.hunting && distance>RULES.engage && (near || g.notice===1)) {
    g.hunting=true; delete g.stroll; delete g.returning; delete g.lostAt;
    g.due=s.time+RULES.chaseStep;
    signal(s,g,'coming',events);
    track(s,g);
  }
  if(g.hunting && visible) track(s,g);
  if(g.hunting && !visible && !g.lostBehindDoor && g.trail!==undefined &&
      g.at!==g.trail && !explore(s,g.at,(RULES.giveUpRange)*RULES.steps,undefined,false,true).some(n=>n.id===g.trail) &&
      explore(s,g.at,(RULES.giveUpRange)*RULES.steps).some(n=>n.id===g.trail)) {
    s.stats.lostChases=(s.stats.lostChases ?? 0)+1;
    g.lostBehindDoor=true;
  }
  if((g.hunting || g.notice===1) && !g.noticed) {
    g.noticed=true;
    s.stats.notices=(s.stats.notices ?? 0)+1;
  }
  return distance;
}

export function moveGroups(s:GameState,events:GameEvent[]) {
  const contacts:Group[]=[];
  let changed=false;
  const rustled=new Set<number>();
  function cross(g:Group,to:number) {
    const from=g.at;
    if(to!==s.hero.at) {
      const audible=hearing(s);
      for(const id of [from,to]) if(audible.includes(id) && !(g.estimate && knowsContents(s.rooms[id]) &&
          s.rooms[id].inSight) && !rustled.has(id)) {
        events.push({type:'rustle',room:id}); rustled.add(id);
      }
    }
    const hole=g.ladder?.airborne;
    g.from=from; g.at=to; g.movedAt=s.time;
    delete g.ladder; delete g.blindEntry;
    for(const f of g.foes) f.step=edgeStep(s.rooms[to],s.rooms[from]);
    if(hole){
      for(const [index,f] of g.foes.entries()){
        if(!f.hp||flies(s,f))continue;
        const {damage,stun}=fallCost(s.rooms[to].height??2,f.maxHp);
        f.hp=Math.max(0,f.hp-damage);
        events.push({type:'fall',kind:f.kind,room:to,damage,stun});
        if(!f.hp){
          s.stats.kills++;
          const xp=lead(g)?0:g.foes.reduce((sum,x)=>sum+x.xp,0);
          events.push({type:'kill',kind:f.kind,dmg:damage,xp,index});
        }else if(stun)f.stunnedUntil=s.time+stun;
      }
      if(!lead(g))g.fallen=true;
    }
    changed ||= s.rooms[from].inSight || s.rooms[to].inSight;
  }
  // One room beyond the exact last step, never the incoming edge.
  function giveUp(g:Group) {
    signal(s,g,'lost',events);
    resetChase(g); g.lostAt=s.time; g.returning=true;
  }
  function nextRoom(g:Group,goal:number,visible=false) {
    return pathTo(s,g.at,goal,(from,r,e)=>(!e.hole||groupPasses(s,g,from,r))&&!r.sealed && (g.hunting||!r.exit) && mayShare(s,g,r) &&
      (!visible || !e.barricade && e.door?.state!=='shut'),true,true)?.[0];
  }
  function walk(g:Group,visible:boolean):void {
    const here=s.rooms[g.at];
    const free=(r:Room)=>!r.sealed && (g.hunting||!r.exit) && mayShare(s,g,r);
    const goal=g.stroll?.to ?? g.searchRoom ?? g.trail ?? g.home;
    const step=g.searchRoom===undefined ? g.lastStep ?? center(s.rooms[goal]) : center(s.rooms[goal]);
    const last=g.lastLadder;
    const opposite=last && last.to===g.at && g.ladder?.to===goal && g.ladder.rung===climb(here,s.rooms[goal])-last.rung;
    const there=opposite || g.at===goal && g.foes.every(f=>foot(f)===step) && (last ?
      g.ladder?.to===last.to && g.ladder.rung===last.rung : !g.ladder);
    if(there && !visible) {
      if(g.stroll) {delete g.stroll;return;}
      if(g.returning) {
        delete g.returning;
        g.due=s.time+(g.behaviour==='hunt'?RULES.huntTime:RULES.patrolTime);
        return;
      }
      const ways=neighbours(s,g.at,false,true,true).filter(n=>n.room.id!==g.from && free(n.room) &&
        (!n.edge.hole||groupPasses(s,g,g.at,n.room)));
      if(g.searchRoom!==undefined || !ways.length) {giveUp(g);return;}
      g.searchRoom=pick(s.rng,ways).room.id;
      delete g.lastLadder;
      return walk(g,false);
    }
    const dest=goal===g.at ? last?.to :
      nextRoom(g,goal,visible);
    if(goal!==g.at && dest===undefined) {if(g.hunting) giveUp(g);return;}
    const target=dest===undefined?step:edgeStep(here,s.rooms[dest]);
    if(!g.ladder && g.foes.some(f=>foot(f)!==target)) {
      for(const f of g.foes) f.step=foot(f)+Math.sign(target-foot(f));
      changed ||= here.inSight;
      if(g.foes.some(f=>foot(f)!==target) || dest===undefined || here.row!==s.rooms[dest].row) return;
    }
    if(g.ladder && (g.ladder.to!==dest || last && g.at===goal && g.ladder.rung>last.rung)) {
      if(--g.ladder.rung<=0) delete g.ladder;
      changed ||= here.inSight; return;
    }
    if(dest===undefined) return;
    const edge=edgeBetween(s,g.at,dest)!;
    const shut=edge.door?.state==='shut';
    if(!g.hunting && (edge.barricade || shut && !canOpen(s,g))) return;
    const barrier=edge.barricade ?? (shut && !canOpen(s,g)?edge.door:undefined);
    if(barrier) {
      if(g.hunting && !barrier.attack) {
        const rate=g.foes.filter(f=>f.hp>0).length*RULES.breachDamagePerSecond;
        barrier.attack={started:s.time,hunter:g.home,from:g.at,remaining:(barrier.hp ?? RULES.boardHp)/rate};
        events.push({type:'attackStart',room:g.at,...(!edge.barricade?{face:edge.kind==='ladder'?'hatch' as const:'door' as const}:{})});
      }
      return;
    }
    if(shut) {edge.door!.state='open';changed=true;}
    // The keeper can approach the threshold on an alert but cannot leave
    // the hall. If Mara has gone, walk back from the last rung too.
    if(lead(g).kind===catalogOf(s).boss.kind && (g.ladder?.rung ?? 0)>=climb(here,s.rooms[dest])-1) {
      giveUp(g);return;
    }
    if(edge.hole){
      if(g.excursion?.origin===g.at&&!canReturn(g,dest)){
        delete g.stroll;
        return;
      }
      if(groupPasses(s,g,g.at,s.rooms[dest]))g.ladder={to:dest,rung:1,airborne:true};
      return;
    }
    if(edge.kind==='ladder') {
      g.ladder??={to:dest,rung:0}; changed ||= here.inSight;
      if(++g.ladder.rung<climb(here,s.rooms[dest])) return;
    }
    cross(g,dest);
  }

  function blocked(g:Group,to:number) {
    const e=edgeBetween(s,g.at,to),r=s.rooms[to];
    return !e || e.hole&&(!groupPasses(s,g,g.at,r)||r.camp||r.entrance) || e.kind==='wall' || !!e.obstacle || !!e.barricade || e.door?.state==='shut' && !canOpen(s,g)
      || !mayShare(s,g,r) || r.sealed || r.exit;
  }

  // Ordinary ways only. A walker must be able to leave the side room
  // before dropping into it, even if a door shut during the approach.
  function backToRun(g:Group,from:number){
    return g.run.map(id=>pathTo(s,from,id,(_,r,e)=>!r.sealed&&!r.exit&&
      mayShare(s,g,r)&&(e.door?.state!=='shut'||canOpen(s,g))))
      .filter((p):p is number[]=>!!p?.length).sort((a,b)=>a.length-b.length)[0]?.[0];
  }
  function canReturn(g:Group,from:number){
    return g.foes.every(f=>!f.hp||flies(s,f))||backToRun(g,from)!==undefined;
  }

  function depart(g:Group) {
    const patrol=g.behaviour==='patrol';
    g.due=s.time+(patrol?RULES.patrolTime:RULES.huntTime);
    let dest:number;
    if(patrol) {
      // A detour leaves the generated run and its direction intact.
      const trip=g.excursion;
      if(trip){
        if(!g.run.includes(g.at)){
          if(g.foes.every(f=>!f.hp||flies(s,f))){
            if(!blocked(g,trip.origin))g.stroll={to:trip.origin,next:s.time+RULES.strollStep};
          }else{
            const next=backToRun(g,g.at);
            if(next!==undefined)g.stroll={to:next,next:s.time+RULES.strollStep};
          }
          return;
        }
        delete g.excursion;
      }else{
        const side=neighbours(s,g.at,false,false,true).find(({room,edge})=>
          edge.hole&&!g.run.includes(room.id)&&!blocked(g,room.id)&&canReturn(g,room.id));
        if(side){
          g.excursion={origin:g.at};
          g.stroll={to:side.room.id,next:s.time+RULES.strollStep};
          return;
        }
      }
      const index=g.run.indexOf(g.at);
      if(index+g.direction>=g.run.length || index+g.direction<0) g.direction*=-1;
      dest=g.run[index+g.direction];
      if(dest===undefined) return;
      if(blocked(g,dest)) {
        const edge=edgeBetween(s,g.at,dest);
        if(!edge || edge.kind==='wall' || edge.obstacle || edge.barricade || edge.door?.state==='shut' && !canOpen(s,g)) {
          g.direction*=-1;
          if((edge?.barricade || edge?.door?.state==='shut') && g.estimate && knowsContents(s.rooms[g.at]) && s.rooms[g.at].visible)
            events.push({type:'patrolTurn',room:g.at,face:edge.barricade?undefined:edge.kind==='ladder'?'hatch':'door'});
        }
        return;
      }
    } else {
      const ways=neighbours(s,g.at,false,false,true).filter(({room})=>!room.camp && !blocked(g,room.id));
      if(!ways.length) return;
      dest=pick(s.rng,ways).room.id;
    }
    g.stroll={to:dest,next:s.time+RULES.strollStep};
  }

  function move(g:Group,visible:boolean,duration:number) {
    const before={at:g.at,steps:g.foes.map(foot),ladder:g.ladder && {...g.ladder},duration};
    // Keep the actual vertical position even while falling. No turn or
    // contact in mid-air, even if somebody finishes a ladder underneath.
    if(g.ladder?.airborne){
      if(++g.ladder.rung>=climb(s.rooms[g.at],s.rooms[g.ladder.to]))cross(g,g.ladder.to);
    }else walk(g,visible);
    if(g.ladder?.airborne)before.duration=RULES.step;
    if(before.at!==g.at || before.ladder?.rung!==g.ladder?.rung || g.foes.some((f,i)=>foot(f)!==before.steps[i])) {
      g.previous=before;g.movedAt=s.time;
    }
  }

  for(const g of s.groups) {
    if(g.engaged || !lead(g) || s.act.type==='ko') continue;
    if(g.ladder?.airborne){
      move(g,false,RULES.step);
      if(!g.ladder&&!g.fallen&&inReach(s,g)<=RULES.engage)contacts.push(g);
      continue;
    }
    if(g.retreating) {
      if(s.act.type==='walk' && s.act.leavingFight) continue;
      delete g.retreating;
    }
    const distance=notice(s,g,events);
    if(g.hunting)delete g.excursion;
    if(distance<=RULES.engage) {contacts.push(g);continue;}
    if(g.foes.some(f=>f.hp>0&&(f.stunnedUntil??0)>s.time+1e-8))continue;
    if(lead(g).kind===catalogOf(s).boss.kind && !g.opening && !g.returning) continue;
    if(g.hunting || g.returning) {
      if(g.due>s.time+1e-8) continue;
      g.due=s.time+RULES.chaseStep;
      move(g,Number.isFinite(distance) && g.hunting,RULES.chaseStep);
    } else if(g.behaviour!=='sit') {
      if(!g.stroll && g.due>s.time+1e-8 || g.stroll && g.stroll.next>s.time+1e-8) continue;
      if(g.stroll) {
        if(g.stroll.to!==g.at && blocked(g,g.stroll.to)) g.stroll.to=g.at;
        g.stroll.next=s.time+RULES.strollStep;
        move(g,false,RULES.strollStep);
        if(g.stroll?.to===g.at && !g.ladder && g.foes.every(f=>foot(f)===center(s.rooms[g.at]))) delete g.stroll;
      }
      if(!g.stroll && g.due<=s.time+1e-8) depart(g);
    } else continue;
    if(!g.ladder?.airborne&&!g.fallen&&inReach(s,g)<=RULES.engage) contacts.push(g);
  }
  for(const edge of s.edges) {
    const layer=edge.barricade ?? edge.door, attack=layer?.attack;
    if(!layer || !attack) continue;
    const g=s.groups.find(g=>g.home===attack.hunter);
    if(!g?.hunting || g.at!==attack.from || contacts.includes(g) || g.engaged ||
        g.trail===g.at && g.searchRoom===undefined && !g.lastLadder) {
      delete layer.attack; continue;
    }
    const dest=edge.a===g.at?edge.b:edge.a;
    if(Number.isFinite(inReach(s,g)) && s.hero.at!==dest) {delete layer.attack;continue;}
    // Every group pressing this same face helps with the damage.
    const attackers=s.groups.filter(other=>other===g || other.hunting && !other.engaged &&
      other.at===g.at && foot(lead(other))===edgeStep(s.rooms[g.at],s.rooms[dest]) &&
      nextRoom(other,other.searchRoom ?? other.trail ?? other.home)===dest);
    const rate=attackers.reduce((n,a)=>n+a.foes.filter(f=>f.hp>0).length,0)*RULES.breachDamagePerSecond;
    if(attack.started===s.time) continue;
    layer.hp=Math.max(0,(layer.hp ?? RULES.boardHp)-rate*RULES.step);
    attack.remaining=layer.hp/rate;
    if(layer.hp>1e-8) continue;
    delete layer.attack;
    if(edge.barricade) {
      delete edge.barricade;
      events.push({type:'barricadeBroken',room:g.at}); refreshDirections(s);
      if(edge.door?.state==='shut' && !attackers.some(g=>canOpen(s,g))) {
        edge.door.attack={...attack,remaining:edge.door.hp/rate};
        continue;
      }
      if(edge.door?.state==='shut') edge.door.state='open';
    } else if(edge.door) {edge.door.state='broken';edge.door.hp=0;}
    changed=true;
    if(edge.kind==='door' && !g.ladder && g.foes.every(f=>foot(f)===edgeStep(s.rooms[g.at],s.rooms[dest]))) cross(g,dest);
    g.due=s.time+RULES.chaseStep;
    if(inReach(s,g)<=RULES.engage) contacts.push(g);
  }
  if(changed) observe(s);
  return contacts;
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

function searchResult(room:Room){
  return room.containers.some(box=>box.holds)?'worth':'empty';
}

// Bare floors still get their original thought on clearance. Keep the
// reserved main-stream draw here too, even if the entry was before a fight.
export function clearThought(s:GameState,room:Room,events:GameEvent[]) {
  if(!containerCount(room)) return roomThought(s,room,events);
  const kind=searchResult(room);
  if(kind && !(kind==='empty' && hiddenAt(s,room.id))) next(s.rng);
}

export function roomThought(s:GameState,room:Room,events:GameEvent[]) {
  if(containerCount(room)) return;
  const kind=searchResult(room);
  if(kind && !(kind==='empty' && hiddenAt(s,room.id)) && thought(s,room,kind,events)) room.hunch=kind;
}

// Sight changes on a step, a rung, an opening or a change of gear. Room
// visibility is centre-based, so it cannot gate a spot near a threshold.
export function scanHunches(s:GameState,now=s.time+s.carry) {
  const h=s.hero,here=s.rooms[h.at],range=perception(s)*RULES.steps;
  const vertical=h.ladder || s.edges.some(e=>e.kind==='ladder' && other(e,h.at)>=0 &&
    edgeStep(here,s.rooms[other(e,h.at)])===heroFoot(s));
  for(const r of s.rooms) {
    if(r.sealed || (r.row!==here.row && (!vertical || !h.ladder && climb(here,r)>range))) continue;
    const count=containerCount(r);
    if(!count || r.containerChecks?.length===count) continue;
    for(let index=0;index<count;index++) {
      if(r.containerChecks?.some(c=>c.index===index)) continue;
      const batch=s.hunchBatch;
      if(batch && (batch.spots.some(c=>c.room===r.id && c.index===index) ||
          batch.waiting.some(c=>c.room===r.id && c.index===index))) continue;
      if(!(distanceToHero(s,r,r.containerSteps[index])<=range+1e-9)) continue;
      const spot={room:r.id,index};
      if(!batch) s.hunchBatch={at:now,spots:[spot],waiting:[]};
      else if(!batch.result && now<=batch.at+RULES.hunchWindow+1e-9) batch.spots.push(spot);
      else batch.waiting.push(spot);
    }
  }
}

// Preserve FIX-3's fixed shift for a given container. Skip the former
// room face and advance to this index, independent of which batch sees it.
function hunchShift(seed:number,{room,index}:HunchSpot) {
  const rng={s:(seed ^ Math.imul(room+1,0x9e3779b1))|0};
  for(let i=0;i<=index;i++) next(rng);
  return int(rng,-RULES.hunchSpread,RULES.hunchSpread);
}

export function advanceHunches(s:GameState,now:number,events:GameEvent[]) {
  const batch=s.hunchBatch;
  if(!batch) return;
  const at=batch.at+RULES.hunchWindow;
  if(now<at-1e-9) return;
  if(!batch.result) {
    const first=batch.spots[0];
    const rng={s:s.seed ^ Math.imul(first.room+1,0x9e3779b1) ^ Math.imul(first.index+1,0x85ebca6b)};
    const face=int(rng,1,RULES.dieSides);
    const target=1+RULES.dieSides-Math.round(RULES.dieSides*RULES.hunchChance[s.hero.intuition]);
    const reads=[];
    for(const spot of batch.spots) {
      const {index}=spot,r=s.rooms[spot.room];
      const need=target+hunchShift(s.seed,spot);
      const mark:Room['hunch']=face<need?null:r.containers[index].holds?'worth':'empty';
      const check={index,face,need,mark,at,rank:-1};
      (r.containerChecks??=[]).push(check);
      if(face>=need) {
        const step=r.containerSteps[index],d=distanceToHero(s,r,step);
        // A door may have shut again. Keep the admitted spot in the ripple.
        const here=s.rooms[s.hero.at];
        const fallback=Math.abs(left(r)+step-left(here)-heroFoot(s))+Math.abs(bottom(r)-bottom(here));
        reads.push({check,distance:Number.isFinite(d)?d:fallback});
      }
    }
    reads.sort((a,b)=>a.distance-b.distance).forEach(({check},i)=>check.rank=i);
    batch.result={type:'hunchRoll',face,read:reads.length,total:batch.spots.length};
    if(reads.length) practiseHunch(s);
    events.push(batch.result);
  }
  const end=at+RULES.dieVerdict;
  if(now>=end-1e-9) {
    if(batch.waiting.length) s.hunchBatch={at:end,spots:batch.waiting,waiting:[]};
    else delete s.hunchBatch;
  }
}

export function arrive(s: GameState, room: Room, events: GameEvent[]) {
  const firstVisit = !room.visited;
  room.visited = true;
  observe(s);
  if (!firstVisit) return;
  directionThought(s,room,events);
}

function directionThought(s:GameState,room:Room,events:GameEvent[]) {
  if (neighbours(s, room.id).length < 3) return;
  const gate = s.rooms.find(r => r.exit)!;
  const distances = new Map(explore(s, gate.id, Infinity).map(n => [n.id,n.distance]));
  const range = (perception(s) + RULES.hunchRangeBonus)*RULES.steps;
  const candidates = [];
  for (const n of explore(s, room.id, range)) {
    if (!n.distance || distances.get(n.first)! < distances.get(room.id)!) continue;
    const target = s.rooms[n.id]!;
    const score = target.loot.includes('pickaxe') ? 3 : target.loot.some(id => catalogOf(s).items[id]!.slot !== 'draught') ? 2 :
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
      target.loot.some(id=>catalogOf(s).items[id]!.slot!=='draught');
    room.direction=remains ? explore(s,room.id,Infinity).find(n=>n.id===target.id)?.first ?? null : null;
    if(!remains) delete room.directionTarget;
  }
}
