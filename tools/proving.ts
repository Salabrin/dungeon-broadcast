import assert from 'node:assert/strict';
import {advance,createGame,issue,type State} from '../src/sim/proving';
import {barracks,boss,cell,exit,hall,level,pitch,spaces,type Area} from '../src/sim/provingFloor';
import {distance} from '../src/sim/provingPaths';
import {RULES} from '../src/sim/rules';
import {pathToFileURL} from 'node:url';

// All destinations are ordinary walk orders. Detour up the tiers, then
// under the clan, up out of the arena and over the brute.
export const tour=[
  {x:barracks+5,y:0},{x:hall+12,y:-level},{x:hall+10,y:-2*level},
  {x:barracks+2*cell+3,y:pitch},{x:hall+10,y:pitch},
  {x:boss+8,y:pitch},{x:boss+12,y:0},{x:boss+25,y:-3*level},{x:exit+6,y:0}
];

export function walk(inspect?:(s:State)=>void){
  const s=createGame(13),areas=new Set<Area>();
  let goal=0,finished=0;
  for(let tick=0;tick<600/RULES.step;tick++){
    const here=spaces.find(r=>s.hero.x>=r.x&&s.hero.x<=r.x+r.w&&
      s.hero.y>=r.y-1e-8&&s.hero.y<=r.y+r.h+1e-8);
    if(here)areas.add(here.area);
    if(!s.path.length){
      if(goal && distance(tour[goal-1],s.hero)>1e-7)throw Error('Stopped before destination '+goal);
      if(goal<tour.length)assert.equal(issue(s,{type:'go',to:tour[goal++]}),null);
      else if(!finished)finished=tick;
    }
    advance(s,RULES.step);
    inspect?.(s);
  }
  assert.deepEqual(areas,new Set(spaces.map(r=>r.area)));
  assert.ok(finished && s.hero.x>exit);
  return {areas:[...areas],orders:goal,finished,ticks:s.ticks,rounds:s.patrols.map(p=>p.rounds)};
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)console.log(walk());
