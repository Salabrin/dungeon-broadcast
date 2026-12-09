import { check, containerCount, edgeBetween, edgeCost, hiddenAt, neighbours, obstacleAt, route,
  RULES, searchChance, searchHunch, type GameState, type Order, type Room } from '../sim';
import { edgeOptions } from './edgeControls';
import { actionText as text, living, REFUSAL, scoutRisk, searchText, senses, supplyCache, ui, walls } from './strings';

type Kind = 'through'|'search'|'camp'|'go'|'scout'|'retreat'|'rubble'|'wall'|'cracked'|'build'|'remove';
export interface ActionChoice {
  order: Order; label: string; seconds: number|null; stamina: number; line: string; refusal: string;
}
export interface ActionPoint {
  key: string; kind: Kind; room: number; to?: number; title: string; order: Order;
  seconds: number|null; secondary?: ActionPoint; choices: ActionChoice[]; lines: string[];
  state: 'can do'|'slow way'|'refused'|'running'; progress?: number;
  canStop?: boolean; noRoute?: boolean;
}
function choice(s:GameState, order:Order, label:string, seconds:number|null, stamina:number, line=seconds===null ? '' : text.cost(seconds,stamina)):ActionChoice {
  const why=check(s,order);
  return {order,label,seconds:why ? null : seconds,stamina,line:why ? label : line,refusal:why ? REFUSAL[why] : ''};
}
function point(room:number,kind:Kind,title:string,choices:ActionChoice[],extra:string[]=[],to?:number):ActionPoint {
  const best=choices.find(c=>!c.refusal) ?? choices[0]!;
  return {key:[room,kind,to].join('-'),room,to,kind,title,order:best.order,seconds:best.seconds,choices,
    lines:[...choices.flatMap(c=>[c.line,c.refusal]),...extra].filter(Boolean), state:best.refusal?'refused':'can do'};
}
function trip(s:GameState, room:Room, scout=false) {
  const from=s.hero.at;
  const paths=(scout ? neighbours(s,room.id).filter(n=>n.room.knowledge==='cleared').map(n=>n.room.id) : [room.id])
    .map(id=>route(s,from,id)).filter((p):p is number[]=>p!==null);
  const path=paths.sort((a,b)=>a.length-b.length)[0];
  if (!path) return null;
  return {steps:path.length,danger:path.some(id=>s.rooms[id]!.memory.present)};
}
function destination(s:GameState, r:Room, kind:'go'|'scout'|'retreat') {
  const scout=kind==='scout', t=trip(s,r,scout);
  const label=scout ? text.scout : kind==='retreat' ? text.retreat : r.knowledge==='detected' ? ui.goBlind : ui.go;
  const seconds=scout ? RULES.scoutTime : null;
  const cost=(t?.steps ?? 0)*RULES.walkCost+(scout ? RULES.scoutCost : 0);
  const detail=[t ? t.steps ? ui.trip(t.steps) : '' : ui.noRoute, t?.danger ? living.danger : '',
    scout ? scoutRisk(s.hero.scoutSkill) : '',r.knowledge==='detected' ? ui.unknownFacts : '',
    r.knowledge==='scouted' && !r.memory.present && r.supplies ? supplyCache : '',
    r.knowledge==='cleared' ? r.camp ? ui.campFacts : ui.clearFacts : ''];
  const p=point(r.id,kind,label,[choice(s,{type:scout?'scout':'go',room:r.id},label,seconds,cost)],detail);
  if(!t) { p.noRoute=true; p.lines=p.lines.filter(line=>line!==p.choices[0].line); }
  return p;
}

function runningPoint(s:GameState):ActionPoint | null {
  const act=s.act, work=act.type==='fight' ? act.removal : act.type==='work' ? act : undefined;
  let kind:Kind, room=s.hero.at, to:number|undefined, duration:number|null;
  if(work) {
    to=work.order.to;
    kind=obstacleAt(s,room,to) ?? (work.order.method==='remove' ? 'remove' : 'build');
    duration=work.duration;
  } else if(act.type==='walk') {
    kind='go'; room=act.path[act.path.length-1]!; duration=null;
  } else if(act.type==='camp' || act.type==='search' || act.type==='scout' || act.type==='dig') {
    kind=act.type==='dig' ? 'cracked' : act.type;
    if(act.type==='scout') room=act.room;
    if(act.type==='dig') to=act.room;
    duration=RULES[({camp:'campTime',search:'searchTime',scout:'scoutTime',dig:'digTime'} as const)[act.type]];
  } else return null;
  const elapsed=work?.t ?? ('t' in act ? act.t : 0);
  const why=check(s,{type:'stop'});
  const seconds=duration===null ? null : Math.max(0,duration-elapsed);
  const lines=[why ? REFUSAL[why] : kind==='search' ? text.stopSearch : kind==='go' ? text.stopWalk : text.stopJob];
  if(act.type==='walk') lines.unshift(ui.trip(act.path.length));
  return {key:[room,kind,to].join('-'), room,to,kind,title:text.stop,order:{type:'stop'},choices:[],
    state:'running',canStop:why===null,seconds,progress:duration===null ? undefined : Math.min(1,elapsed/duration),lines};
}

/** Derive map controls from a snapshot. Orders are always checked again by issue on activation. */
export function actionPoints(s:GameState, selected:number|null=null):ActionPoint[] {
  if(s.won || s.act.type==='ko') return [];
  const room=s.rooms[s.hero.at]!, act=s.act;
  const running=runningPoint(s);
  if(running) return [running];
  const target=selected===null ? undefined : s.rooms[selected];
  const remote=target && target!==room && target.knowledge!=='unknown' ? target : undefined;
  if(act.type==='fight') {
    const retreat=remote?.knowledge==='cleared' ? remote : neighbours(s,room.id).map(n=>n.room)
      .find(r=>r.knowledge==='cleared' && !check(s,{type:'go',room:r.id}));
    return retreat ? [destination(s,retreat,'retreat')] : [];
  }
  const points:ActionPoint[]=[];
  if(room.knowledge==='cleared' && (!room.searched || room.draught)) {
    const count=containerCount(room), fraction=room.searched ? 1 : 1-room.opened/Math.max(1,count);
    const title=room.draught ? senses.retry : text.search;
    const hunch=searchHunch(room);
    points.push(point(room.id,'search',title,[choice(s,{type:'search',room:room.id},title,RULES.searchTime*fraction,RULES.searchCost*fraction)],
      [searchText.marks[room.mark], count ? searchText.resume(room.opened,count) : '',
        hunch ? living.thought[hunch] : '',room.draught && hiddenAt(s,room.id) ? senses.draught : '',searchText.odds(searchChance(s,room))]));
  }
  if(room.knowledge==='cleared' && !room.camp) {
    points.push(point(room.id,'camp',text.camp,[choice(s,{type:'camp',room:room.id},text.camp,RULES.campTime,RULES.campCost)],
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
    if(kind==='build') {
      const go=destination(s,dest,'go');
      points.push({...go, key:room.id+'-through-'+dest.id, kind:'through', room:room.id, to:dest.id,
        title:text.through, lines:go.lines.map(line=>line===ui.unknownFacts ? text.throughBlind : line), secondary:p});
      continue;
    }
    if(kind==='rubble' && p.state==='can do' && options.some(o=>o.why==='noPickaxe')) p.state='slow way';
    points.push(p);
  }
  if(remote) {
    points.push(destination(s,remote,'go'));
    if(!remote.sealed && (remote.knowledge!=='cleared' || remote.memory.present)) points.push(destination(s,remote,'scout'));
  }
  return points;
}
