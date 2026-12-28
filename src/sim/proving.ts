import {RULES,provingPace} from './rules';
import {next} from './rng';
import {orbits,parties,sizes,start,type Line,type Look,type Point} from './provingFloor';
import {between,clearance,distance,route,type Box} from './provingPaths';

export const speed=RULES.steps/RULES.walkTime;
type Motion={to:Point;until:number;kind:Line['kind']|'air'};
export type Body=Box & {look:Look;face:number;before:Point;motion:Motion[]};
type Patrol={members:Body[];left:number;right:number;dir:number;wait:number;rounds:number;far:boolean;pace:number};
export type Order={type:'go';to:Point};
export type Event={type:'blocked'|'arrived'};
const point=({x,y}:Point)=>({x,y});
function body(look:Look,p:Point,face:number):Body{
  const [w,h]=sizes[look];
  return {...point(p),look,w,h,face,before:point(p),motion:[]};
}
export function createGame(seed:number){
  const rng={s:seed},enemies:Body[]=[],patrols:Patrol[]=[];
  for(const {look,count,x,y,end} of parties){
    const gap=end===undefined?sizes[look][0]+provingPace.gap:provingPace.file;
    const members=Array.from({length:count},(_,i)=>body(look,{x:x+gap*i,y},end===undefined?-1:1));
    enemies.push(...members);
    if(end!==undefined)patrols.push({members,left:x,right:end,dir:1,wait:0,rounds:0,far:false,
      pace:look==='gatekeeper'?provingPace.brute:provingPace.walk});
  }
  const bats=orbits.map(circle=>{
    const angle=next(rng)*2*Math.PI;
    const bat=body('bat',orbit(circle,angle),1);
    enemies.push(bat);
    return {circle,angle,bat};
  });
  return {seed,hero:body('mara',start,1),enemies,patrols,bats,path:[] as Line[],ticks:0,carry:0};
}
export type State=ReturnType<typeof createGame>;

export function issue(s:State,order:Order,_events:Event[]=[]){
  // Prefer the shortest clear path. If hemmed in, walk up to the block.
  const path=route(s.hero,order.to,s.enemies)??route(s.hero,order.to);
  if(!path)return 'unreachable';
  s.path=path;
  return null;
}

function move(b:Body,to:Point,until:number,kind:Motion['kind']){
  if(distance(b,to)<1e-10)return;
  if(to.x!==b.x)b.face=Math.sign(to.x-b.x);
  b.x=to.x;b.y=to.y;
  b.motion.push({to,until,kind});
}
// Times within the last tick preserve the actual corner and the instant of
// contact. A straight blend of the two ends would cut across a ladder.
export function sample(b:Body,alpha:number):Point{
  let a=b.before,t=0;
  for(const m of b.motion){
    if(alpha<=m.until)return between(a,m.to,(alpha-t)/(m.until-t));
    a=m.to;t=m.until;
  }
  return a;
}
function walk(s:State,events:Event[]){
  const budget=RULES.step*speed,h=s.hero;
  let used=0;
  while(s.path.length && budget-used>1e-10){
    const {b,kind}=s.path[0],d=distance(h,b);
    const target=d<=budget-used?b:between(h,b,(budget-used)/d);
    let fraction=1;
    for(const enemy of s.enemies)fraction=Math.min(fraction,clearance(h,target,enemy));
    const stop=fraction===1?target:between(h,target,fraction);
    used+=distance(h,stop);
    move(h,stop,used/budget,kind);
    if(fraction<1){s.path=[];events.push({type:'blocked'});return;}
    if(distance(h,b)<1e-9)s.path.shift();
  }
  if(!s.path.length)events.push({type:'arrived'});
}
function patrol(p:Patrol,h:Body){
  if(p.wait>0){
    if(--p.wait===0){
      p.dir=-p.dir;
      for(const b of p.members)b.face=p.dir;
    }
    return;
  }
  // Independent patrols can pass friends. Resting ranges are separate on
  // this floor. Keep the file intact even when stopped in a doorway.
  const limit=p.dir>0?p.right:p.left;
  const stride=p.pace*RULES.step;
  const left=Math.abs(limit-p.members[0].x);
  const dx=p.dir*Math.min(stride,left);
  let fraction=1;
  for(const b of p.members){
    const target={x:b.x+dx,y:b.y};
    for(const pose of [h.before,...h.motion.map(m=>m.to)]){
      fraction=Math.min(fraction,clearance(b,target,{...h,...pose}));
    }
  }
  const travelled=dx*fraction;
  for(const b of p.members)move(b,{x:b.x+travelled,y:b.y},Math.abs(travelled)/stride,'floor');
  if(fraction<1||left<=stride+1e-9){
    p.wait=Math.round(provingPace.pause/RULES.step);
    if(fraction===1){
      if(p.dir>0)p.far=true;
      else if(p.far){p.rounds++;p.far=false;}
    }
  }
}
function orbit(c:Point & {r:number},angle:number){
  return {x:c.x+c.r*Math.cos(angle),y:c.y+c.r*Math.sin(angle)};
}
export function advance(s:State,seconds:number):Event[]{
  const events:Event[]=[];
  s.carry+=seconds;
  while(s.carry>=RULES.step-1e-9){
    s.carry=Math.max(0,s.carry-RULES.step);
    s.ticks++;
    for(const b of [s.hero,...s.enemies]){
      b.before=point(b);b.motion=[];
    }
    if(s.path.length)walk(s,events);
    for(const p of s.patrols)patrol(p,s.hero);
    for(const flight of s.bats){
      flight.angle+=RULES.step*provingPace.fly/flight.circle.r;
      move(flight.bat,orbit(flight.circle,flight.angle),1,'air');
    }
  }
  return events;
}
