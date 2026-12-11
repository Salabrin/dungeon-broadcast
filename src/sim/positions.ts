import { RULES } from './rules';
import type { GameState, Group, Room } from './types';

export function edgeStep(a:Room,b:Room) {
  return a.row!==b.row ? a.wallSteps.vertical : b.col>a.col ? a.wallSteps.right : a.wallSteps.left;
}

// Keep the nearest enemy exactly one stride beyond the safe threshold.
// A second foe can stand farther back in rooms with just one entrance side.
export function placeGroup(s:GameState,g:Group) {
  const r=s.rooms[g.at]!;
  const sides=s.edges.filter(e=>e.a===r.id || e.b===r.id)
    .map(e=>edgeStep(r,s.rooms[e.a===r.id?e.b:e.a]!));
  const center=RULES.steps/2;
  const direction=sides.every(x=>x===0)?1:sides.every(x=>x===RULES.steps)?-1:0;
  g.foes.forEach((f,i)=>{f.step=center+direction*(i===0?0:1+(Math.abs(s.seed+g.home+r.id+i)%2));});
  delete g.blindEntry;
}

export function walkDistance(s:GameState,path:number[],goal:number) {
  let r=s.rooms[s.hero.at]!, step=s.hero.step, distance=s.hero.ladder?(path[0]===s.hero.ladder.to?-1:1)*s.hero.ladder.rung:0;
  const foot=s.hero.stride;
  if(foot) distance+=(nextStride(s,path,goal)?.step===foot.to?-1:1)*foot.fraction;
  for(const id of path) {
    const next=s.rooms[id]!;
    distance+=Math.abs(step-edgeStep(r,next))+(r.row===next.row?0:RULES.steps);
    step=edgeStep(next,r); r=next;
  }
  return distance+Math.abs(step-goal);
}

export function nextStride(s:GameState,path:number[],goal:number) {
  const r=s.rooms[s.hero.at]!, next=path.length?s.rooms[path[0]!]!:null;
  const to=next?edgeStep(r,next):goal;
  if(s.hero.step!==to) return {room:r.id,step:s.hero.step+Math.sign(to-s.hero.step),units:1};
  return next ? {room:next.id,step:edgeStep(next,r),units:r.row===next.row?0:RULES.steps} : null;
}
