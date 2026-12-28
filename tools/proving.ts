import assert from 'node:assert/strict';
import {advance,createGame,issue,type State} from '../src/sim/proving';
import {barracks,boss,cell,exit,hall,level,pitch,spaces,type Point,type Area} from '../src/sim/provingFloor';
import {knownWays,patch} from '../src/sim/provingSight';
import {between,distance,nearest,route} from '../src/sim/provingPaths';
import {RULES} from '../src/sim/rules';
import {pathToFileURL} from 'node:url';

// All destinations are ordinary walk orders. Detour up the tiers, then
// under the clan, up out of the arena and over the brute.
export const tour=[
  {x:barracks+5,y:0},{x:hall+12,y:-level},{x:hall+10,y:-2*level},
  {x:barracks+2*cell+3,y:pitch},{x:hall+10,y:pitch},
  {x:boss+8,y:pitch},{x:boss+12,y:0},{x:boss+25,y:-3*level},{x:exit+6,y:0}
];

// The tour is scripted, like P1.19. On its way to each landmark, press
// only as far along the script as her current map allows. Never give the
// simulation the unseen goal, even to find out where a press would land.
export function nextPress(s:State,goal:Point){
  const ways=knownWays(s);
  let last:Point=s.hero;
  for(const l of route(s.hero,goal)!){
    const n=Math.ceil(distance(l.a,l.b)*10);
    for(let i=1;i<=n;i++){
      const p=between(l.a,l.b,i/n),q=nearest(p,ways);
      if(!q||distance(p,q)>1e-7||!patch(s,p)){
        const door=s.doors.find(d=>d.lastOpen===false&&!d.open&&distance(d,p)<.6);
        if(door)return {x:door.x,y:door.y-1};
        if(last===s.hero)throw Error('No known step '+JSON.stringify([s.hero,goal,p]));
        return last;
      }
      last=p;
    }
  }
  return last;
}

export function walk(inspect?:(s:State)=>void){
  const s=createGame(13),areas=new Set<Area>();
  let goal=0,finished=0,orders=0;
  let destination:Point={...s.hero};
  for(let tick=0;tick<600/RULES.step;tick++){
    const here=spaces.find(r=>s.hero.x>=r.x&&s.hero.x<=r.x+r.w&&
      s.hero.y>=r.y-1e-8&&s.hero.y<=r.y+r.h+1e-8);
    if(here)areas.add(here.area);
    if(!s.path.length&&!s.opening){
      assert.ok(distance(destination,s.hero)<1e-7,'Stopped before destination '+orders);
      if(goal<tour.length&&distance(tour[goal],s.hero)<1e-7)goal++;
      if(goal<tour.length){
        const to=nextPress(s,tour[goal]);
        assert.ok(patch(s,to)||s.doors.some(d=>d.lastOpen!==undefined&&d.x===to.x&&d.y===to.y+1));
        assert.equal(issue(s,{type:'press',to}),null);
        orders++;
        destination=s.path.at(-1)?.b??{x:s.hero.x,y:s.hero.y};
        // At dispatch, before another tick can add to memory, check each
        // leg including the endpoint against the patches already known.
        for(const {a,b} of s.path){
          const n=Math.ceil(distance(a,b)*50);
          for(let i=0;i<=n;i++)assert.ok(patch(s,between(a,b,i/n)),JSON.stringify({orders,a,b,i,n}));
        }
      }else if(!finished)finished=tick;
    }
    advance(s,RULES.step);
    inspect?.(s);
  }
  assert.deepEqual(areas,new Set(spaces.map(r=>r.area)));
  assert.ok(finished&&s.hero.x>exit);
  return {areas:[...areas],orders,seconds:Number((finished*RULES.step).toFixed(1)),finished,ticks:s.ticks,rounds:s.patrols.map(p=>p.rounds)};
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)console.log(walk());
