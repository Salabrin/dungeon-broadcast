import {breakSteps,canPass,cutFloor} from './holes';
import {link,way} from './geometry';
import { methodsFor, type ObstacleKind } from './content';
import { usablePickaxe } from './pack';
import { RULES } from './rules';
import type { Edge, EdgeOrder, GameEvent, GameState, Item, Refusal } from './types';

export function edgeBetween(s: GameState, a: number, b: number) {
  return s.edges.find(e => e.a === a && e.b === b || e.b === a && e.a === b);
}

export function solidWall(s: GameState, a: number, b: number) {
  const near = s.rooms[a], far = s.rooms[b];
  return !!near && !!far && !near.exit && !far.exit && !near.sealed && !far.sealed &&
    !!way(near,far) && !edgeBetween(s,a,b);
}

export function obstacleAt(s: GameState, a: number, b: number): ObstacleKind | undefined {
  const edge = edgeBetween(s,a,b);
  if (edge?.kind === 'wall') return 'cracked';
  return edge?.obstacle ?? (solidWall(s,a,b) ? 'wall' : undefined);
}

export function edgeCost(s: GameState, o: EdgeOrder) {
  const kind = obstacleAt(s,o.from,o.to);
  if (kind) return Object.entries(methodsFor(kind)).find(([id]) => id === o.method)?.[1];
  if(o.method==='drop') return {time:RULES.dropTime,stamina:0};
  if (o.method === 'build'||o.method==='ladder') return { time: RULES.barricadeTime, stamina: 0 };
  if (o.method === 'remove') return { time: RULES.dismantleTime, stamina: 0 };
}

export function checkEdge(s: GameState, o: EdgeOrder): Refusal | null {

  const edge = edgeBetween(s,o.from,o.to);
  if (o.method==='open' || o.method==='close') {
    const expected=o.method==='open'?'shut':'open';
    return edge?.door?.state===expected && !edge.obstacle && !edge.barricade ? null : 'wrongMethod';
  }
  if (o.method === 'remove' && edge?.barricade && s.act.type !== 'walk') {
    if (s.act.type === 'fight' && s.act.removal || s.act.type === 'work' && s.act.order.method === 'remove') return 'committed';
    return null;
  }
  if (s.act.type === 'fight') return 'fightFirst';

  if(edge?.hole){
    if(o.method==='drop'&&canPass(s,s.hero,s.rooms[o.from],s.rooms[o.to],false))return null;
    if(o.method==='ladder')return s.hero.supplies>=RULES.barricadeCost?null:'noSupplies';
    return 'wrongMethod';
  }
  const obstacle = obstacleAt(s,o.from,o.to);
  if (!obstacle && (!edge || edge.kind === 'wall')) return 'invalidEdge';
  if (obstacle) {
    const cost = edgeCost(s,o);
    if (!cost) return 'wrongMethod';
    if (o.method !== 'hands' && !usablePickaxe(s))
      return o.method === 'pickaxe' ? 'noPickaxe' : 'needTool';
    const a=s.rooms[o.from],b=s.rooms[o.to];
    if(obstacle==='wall'&&way(a,b)==='ladder'){
      if(a.row>b.row&&(a.height??2)>2)return 'highCeiling';
      if(o.step===undefined||!breakSteps(s,a,b).includes(o.step))return 'blockedStep';
    }
    return s.hero.stamina < cost.stamina ? 'tooTired' : null;
  }
  if (o.method === 'build' && !edge!.barricade)
    return s.hero.supplies >= RULES.barricadeCost ? null : 'noSupplies';
  return 'wrongMethod';
}

export function wearTool(s: GameState, tool: Item, events: GameEvent[]) {
  if (--tool.usesLeft === 0) {
    s.hero.items.splice(s.hero.items.indexOf(tool),1);
    events.push({type:'toolBroke',tool:tool.def});
  }
}

export function finishEdge(s: GameState, o: EdgeOrder, events: GameEvent[], toolId?:number, breaker:GameState['hero']|import('./types').Group=s.hero) {
  const edge = edgeBetween(s,o.from,o.to);
  if(o.method==='ladder'){
    delete edge!.hole;
    events.push({type:'wayBuilt',room:o.from});
  } else if (o.method === 'build') {
    if (edge!.door?.state==='open') edge!.door.state='shut';
    if(edge!.door) delete edge!.door.attack;
    edge!.barricade = {};
    events.push({type:'barricadeBuilt',room:o.from});
  } else if (o.method === 'remove') {
    if (edge?.barricade) {
      delete edge.barricade;
      events.push({type:'barricadeRemoved',room:o.from});
    }
  } else {
    const tool = toolId===undefined ? (o.method==='pickaxe' ? usablePickaxe(s) : undefined) : s.hero.items.find(i=>i.id===toolId);
    if (tool) wearTool(s,tool,events);
    const wall = !edge || edge.kind === 'wall';
    if (edge?.kind === 'wall') {
      edge.brokenThrough = true;
      edge.kind = s.rooms[o.from]!.row === s.rooms[o.to]!.row ? 'door' : 'ladder';
      s.rooms[o.to]!.sealed = false;
      events.push({type:'dug',room:o.to});
    } else if (edge) delete edge.obstacle;
    else {
      const opened: Edge = {...link(s.rooms[o.from],s.rooms[o.to]),brokenThrough:true};
      if(opened.way==='ladder'){
        cutFloor(s,breaker,s.rooms[o.to],o.step!);
        opened.hole=true;
      }
      const passage = s.passages.find(p => (p.a === o.from && p.b === o.to) || (p.b === o.from && p.a === o.to));
      if (passage) {
        passage.found = opened.passage = true;
        s.rooms[o.from]!.draught = s.rooms[o.to]!.draught = false;
        events.push({type:'passage',room:o.from});
      }
      s.edges.push(opened);
    }
    events.push({type:'edgeOpened',room:o.from, ...(wall ? {wall:true} : {}), ...(wall && tool?.def === 'gildedPick' ? {gilded:true} : {})});
  }
}
