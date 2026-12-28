import {lines,type Point,type Line} from './provingFloor';

const epsilon=1e-8;
export const distance=(a:Point,b:Point)=>Math.hypot(b.x-a.x,b.y-a.y);
export const between=(a:Point,b:Point,t:number)=>({x:a.x+t*(b.x-a.x),y:a.y+t*(b.y-a.y)});
export function project({a,b}:Line,p:Point){
  const dx=b.x-a.x,dy=b.y-a.y;
  const t=((p.x-a.x)*dx+(p.y-a.y)*dy)/(dx*dx+dy*dy);
  return between(a,b,Math.max(0,Math.min(1,t)));
}
export function nearest(p:Point,ways:Line[]){
  let best=Infinity,point:Point|undefined;
  for(const line of ways){
    const q=project(line,p),d=distance(q,p);
    if(d<best){best=d;point=q;}
  }
  return point;
}

export type Box=Point & {w:number;h:number};
// Feet at p. Sweep their centre against the other box expanded by this
// body's footprint. A tangent or a step away from contact is always legal.
export function clearance(body:Box,to:Point,other:Box){
  let enter=0,leave=1;
  const half=(body.w+other.w)/2;
  for(const [origin,delta,lo,hi] of [
    [body.x,to.x-body.x,other.x-half,other.x+half],
    [body.y,to.y-body.y,other.y-other.h,other.y+body.h]
  ]){
    if(Math.abs(delta)<epsilon){
      if(origin<=lo+epsilon||origin>=hi-epsilon)return 1;
    }else{
      const a=(lo-origin)/delta,b=(hi-origin)/delta;
      enter=Math.max(enter,Math.min(a,b));
      leave=Math.min(leave,Math.max(a,b));
    }
  }
  return enter+epsilon<leave?enter:1;
}

// Split at real landings and the two arbitrary places in this order. No
// rounding to cells, no cost for changing segments, no links across gaps.
export function route(from:Box,to:Point,blockers:Box[]=[],ways:Line[]=lines):Line[]|null{
  const points:Point[]=[];
  function add(p:Point){
    let found=points.find(q=>distance(p,q)<epsilon);
    if(!found){found={x:p.x,y:p.y};points.push(found);}
    return found;
  }
  const start=add(from),goal=add(to);
  for(const {a,b} of ways){add(a);add(b);}
  const edges=new Map(points.map(p=>[p,[] as Line[]]));
  for(const line of ways){
    const cuts=points.filter(p=>distance(project(line,p),p)<epsilon)
      .sort((a,b)=>distance(line.a,a)-distance(line.a,b));
    for(let i=1;i<cuts.length;i++){
      const a=cuts[i-1],b=cuts[i],kind=line.kind;
      edges.get(a)!.push({...line,kind,a,b});
      edges.get(b)!.push({...line,kind,a:b,b:a});
    }
  }
  const costs=new Map([[start,0]]),prev=new Map<Point,Line>();
  const open=new Set([start]);
  while(open.size){
    let p=[...open].reduce((a,b)=>costs.get(a)!<=costs.get(b)!?a:b);
    if(p===goal){
      const path:Line[]=[];
      while(p!==start){
        const leg=prev.get(p)!;
        path.unshift(leg);p=leg.a;
      }
      return path;
    }
    open.delete(p);
    for(const leg of edges.get(p)!){
      const cost=costs.get(p)!+distance(p,leg.b);
      if(cost>=(costs.get(leg.b)??Infinity))continue;
      const body={w:from.w,h:from.h,...p};
      if(blockers.some(b=>clearance(body,leg.b,b)<1))continue;
      costs.set(leg.b,cost);prev.set(leg.b,leg);open.add(leg.b);
    }
  }
  return null;
}
