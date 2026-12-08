import { check, containerCount, edgeBetween, edgeCost, hiddenAt, neighbours, obstacleAt, route,
  RULES, searchChance, searchHunch, type GameState, type Order, type Room } from '../sim';
import { edgeOptions } from './edgeControls';
import { actionText as text, living, REFUSAL, scoutRisk, searchText, senses, supplyCache, ui, walls } from './strings';

type Kind = 'search'|'camp'|'go'|'scout'|'retreat'|'rubble'|'wall'|'cracked'|'build'|'remove';
export interface ActionChoice {
  order: Order; label: string; seconds: number; stamina: number; line: string; refusal: string;
}
export interface ActionPoint {
  key: string; kind: Kind; room: number; to?: number; title: string; order: Order;
  seconds: number; choices: ActionChoice[]; lines: string[];
  state: 'can do'|'slow way'|'refused'|'running'; progress?: number;
  interrupt?: ActionChoice; noRoute?: boolean;
}
function choice(s:GameState, order:Order, label:string, seconds:number, stamina:number, line=text.cost(seconds,stamina)):ActionChoice {
  const why=check(s,order);
  return {order,label,seconds,stamina,line,refusal:why ? REFUSAL[why] : ''};
}
function point(room:number,kind:Kind,title:string,choices:ActionChoice[],extra:string[]=[],to?:number):ActionPoint {
  const best=choices.find(c=>!c.refusal) ?? choices[0]!;
  return {key:[room,kind,to].join('-'),room,to,kind,title,order:best.order,seconds:best.seconds,choices,
    lines:[...choices.flatMap(c=>[c.line,c.refusal]),...extra].filter(Boolean), state:best.refusal?'refused':'can do'};
}
function trip(s:GameState, room:Room, scout=false) {
  const walk=s.act.type==='walk' ? s.act : null;
  const from=walk?.path[0] ?? s.hero.at;
  const paths=(scout ? neighbours(s,room.id).filter(n=>n.room.knowledge==='cleared').map(n=>n.room.id) : [room.id])
    .map(id=>route(s,from,id)).filter((p):p is number[]=>p!==null);
  const path=paths.sort((a,b)=>a.length-b.length)[0];
  if (!path) return null;
  const steps=walk ? [from,...path] : path;
  let stamina=s.hero.stamina, seconds=0;
  for(const _ of steps) {
    seconds+=RULES.walkTime*(stamina<=0 ? 2 : 1);
    stamina=Math.max(0,stamina-RULES.walkCost);
  }
  return {seconds:Math.max(0,seconds-(walk?.t ?? 0)),steps:steps.length,danger:steps.some(id=>s.rooms[id]!.memory.present)};
}
function destination(s:GameState, r:Room, kind:'go'|'scout'|'retreat') {
  const scout=kind==='scout', t=trip(s,r,scout);
  const label=scout ? text.scout : kind==='retreat' ? text.retreat : r.knowledge==='detected' ? ui.goBlind : ui.go;
  const seconds=(t?.seconds ?? 0)+(scout ? RULES.scoutTime : 0);
  const cost=(t?.steps ?? 0)*RULES.walkCost+(scout ? RULES.scoutCost : 0);
  const detail=[t ? t.steps ? ui.trip(t.steps) : '' : ui.noRoute, t?.danger ? living.danger : '',
    scout ? scoutRisk(s.hero.scoutSkill) : '',r.knowledge==='detected' ? ui.unknownFacts : '',
    r.knowledge==='scouted' && !r.memory.present && r.supplies ? supplyCache : '',
    r.knowledge==='cleared' ? r.camp ? ui.campFacts : ui.clearFacts : ''];
  const p=point(r.id,kind,label,[choice(s,{type:scout?'scout':'go',room:r.id},label,seconds,cost)],detail);
  if(!t) { p.noRoute=true; p.lines=p.lines.filter(line=>line!==p.choices[0].line); }
  return p;
}

/** Derive map controls from a snapshot. Orders are always checked again by issue on activation. */
export function actionPoints(s:GameState, selected:number|null=null):ActionPoint[] {
  if(s.won || s.act.type==='ko') return [];
  const room=s.rooms[s.hero.at]!, act=s.act;
  const target=selected===null ? undefined : s.rooms[selected];
  const remote=target && target!==room && target.knowledge!=='unknown' ? target : undefined;
  if(act.type==='fight') {
    const retreat=remote?.knowledge==='cleared' ? remote : neighbours(s,room.id).map(n=>n.room)
      .find(r=>r.knowledge==='cleared' && !check(s,{type:'go',room:r.id}));
    return retreat ? [destination(s,retreat,'retreat')] : [];
  }
  const points:ActionPoint[]=[];
  const approach=act.type==='walk' ? trip(s,room) : null;
  const travelTime=approach?.seconds ?? 0, travelStamina=(approach?.steps ?? 0)*RULES.walkCost;
  if(room.knowledge==='cleared' && (!room.searched || room.draught)) {
    const count=containerCount(room), fraction=room.searched ? 1 : 1-room.opened/Math.max(1,count);
    const title=room.draught ? senses.retry : text.search;
    const hunch=searchHunch(room);
    points.push(point(room.id,'search',title,[choice(s,{type:'search',room:room.id},title,travelTime+RULES.searchTime*fraction,travelStamina+RULES.searchCost*fraction)],
      [searchText.marks[room.mark], count ? searchText.resume(room.opened,count) : '',
        hunch ? living.thought[hunch] : '',room.draught && hiddenAt(s,room.id) ? senses.draught : '',searchText.odds(searchChance(s,room))]));
  }
  if(room.knowledge==='cleared' && !room.camp) {
    points.push(point(room.id,'camp',text.camp,[choice(s,{type:'camp',room:room.id},text.camp,travelTime+RULES.campTime,travelStamina+RULES.campCost)],
      [text.supply(RULES.campSupplies),ui.clearFacts]));
  }
  for(const dest of s.rooms) {
    const options=edgeOptions(s,room.id,dest.id);
    if(!options.length) continue;
    const kind=obstacleAt(s,room.id,dest.id) ?? (edgeBetween(s,room.id,dest.id)?.barricade ? 'remove' : 'build');
    const title=kind==='rubble' ? text.clear : kind==='cracked' || kind==='wall' ? text.knock : walls.method(kind);
    const p=point(room.id,kind,title,options.map(o=>{
      const c=edgeCost(s,o.order)!;
      return choice(s,o.order,walls.method(o.order.method),c.time,c.stamina,o.label);
    }),[options[0]!.direction,kind==='cracked' ? ui.behindWall : ''],dest.id);
    if(kind==='rubble' && p.state==='can do' && options.some(o=>o.why==='noPickaxe')) p.state='slow way';
    points.push(p);
  }
  if(remote) {
    points.push(destination(s,remote,'go'));
    if(!remote.sealed && (remote.knowledge!=='cleared' || remote.memory.present)) points.push(destination(s,remote,'scout'));
  }
  let running:ActionPoint|undefined, duration=0;
  if(act.type==='work') {
    running=points.find(p=>p.to===act.order.to); duration=act.duration;
  } else if(act.type==='search' || act.type==='camp') {
    running=points.find(p=>p.kind===act.type); duration=act.type==='search'?RULES.searchTime:RULES.campTime;
  } else if(act.type==='scout' || act.type==='walk') {
    const scout=act.type==='scout' ? act : act.after?.type==='scout' ? act.after : null;
    const id=scout?.room ?? (act.type==='walk' ? act.path[act.path.length-1]! : act.room);
    const kind=scout ? 'scout' : 'go';
    running=points.find(p=>p.room===id && p.kind===kind);
    if(!running) {running=destination(s,s.rooms[id]!,kind);points.push(running);}
    duration=act.type==='scout' ? RULES.scoutTime : RULES.walkTime*(s.hero.stamina<=0?2:1);
  }
  if(running && 't' in act) {
    running.state='running'; running.progress=Math.min(1,act.t/duration); running.seconds=Math.max(0,duration-act.t);
    running.lines=[walls.remaining(running.seconds)];
    // A walk may truncate its remaining route at the next cleared room. Other jobs
    // need an actual replacement order: show that destination and cost before interrupting.
    const next=act.type==='walk' ? s.rooms[act.path[0]!] : neighbours(s,room.id).map(n=>n.room)
      .find(r=>r.knowledge==='cleared' && !r.memory.present && !check(s,{type:'go',room:r.id}));
    if(next && (act.type!=='walk' || act.path.length>1 || act.after)) {
      const go=destination(s,next,'go').choices[0]!;
      if(!go.refusal) running.interrupt=go;
    }
    if(!running.interrupt && act.type!=='walk') {
      // At the entrance there may be no cleared neighbour. Offer a legal scout
      // from here before considering a blind crossing.
      const neighbour=neighbours(s,room.id).map(n=>n.room).find(r=>!check(s,{type:'scout',room:r.id}) && !(act.type==='scout' && act.room===r.id));
      const alternate=points.find(p=>p!==running && p.state==='can do' && (p.kind==='search' || p.kind==='camp' || p.kind==='remove'));
      running.interrupt=neighbour ? destination(s,neighbour,'scout').choices[0] : alternate?.choices[0];
      if(!running.interrupt) {
        const other=s.rooms.find(r=>!check(s,{type:'go',room:r.id}));
        if(other) running.interrupt=destination(s,other,'go').choices[0];
      }
    }
  }
  return points;
}
