import {doorHeight,exit,hatchWidth,items,lines,solids,spaces,wall,type Line,type Point} from './provingFloor';
import {between,distance,type Box} from './provingPaths';
import {provingSight,thinFloor} from './rules';

// The same patches feed the map, hover and path finding. Store 0 for
// unknown, 1 for memory, 2 for visible. Only moving the eye, opening a
// door or changing the settings can change the static part of sight.
const scale=5,top=Math.floor(Math.min(...spaces.map(r=>r.y))-wall);
const bottom=Math.ceil(Math.max(...spaces.map(r=>r.y+r.h))+wall);
export const grid={left:-1,top,scale,width:Math.ceil(exit+14)*scale,height:(bottom-top)*scale};
const col=(x:number)=>Math.floor((x-grid.left)*grid.scale+1e-8);
const row=(y:number)=>Math.floor((y-grid.top)*grid.scale+1e-8);
function index(x:number,y:number){
  const i=col(x);
  return i<0||i>=grid.width?-1:row(y)*grid.width+i;
}

const doorways=lines.filter(l=>l.kind==='door').map(l=>between(l.a,l.b,.5));
export function sightState(){
  return {sight:{...provingSight},look:'right' as 'right'|'left'|'up'|'down',
    knownItems:items.map(()=>false),map:new Uint8Array(grid.width*grid.height),revision:0,
    doors:doorways.map(p=>({...p,open:false,lastOpen:undefined as boolean|undefined}))};
}
type Sight=ReturnType<typeof sightState> & {hero:Box};
export const patch=(s:Sight,p:Point)=>s.map[index(p.x,p.y)]??0;

// Split a thin floor wherever a ladder ends on it. Include both ends
// so the same cut works going up through a deck and looking down.
const decks=lines.filter(l=>thinFloor[l.kind]).flatMap(({a,b})=>{
  const left=Math.min(a.x,b.x),right=Math.max(a.x,b.x);
  const holes=lines.filter(l=>l.kind==='ladder'&&(l.a.y===a.y||l.b.y===a.y))
    .map(l=>l.a.x).filter(x=>x>=left&&x<=right).sort((x,y)=>x-y);
  return [left,...holes.map(x=>x+hatchWidth/2)].map((x,i)=>({
    x,y:a.y,w:(i===holes.length?right:holes[i]-hatchWidth/2)-x,h:0
  })).filter(r=>r.w>0);
});
const fixed=[...solids,...decks];
const eps=1e-8;
export function rays(s:Sight){
  const x=s.hero.x,y=s.hero.y-s.hero.h*.8;
  const {reach,range,half}=s.sight,r=Math.max(reach,range);
  const cos=Math.cos(half*Math.PI/180);
  const horizontal=s.look==='left'||s.look==='right',sign=s.look==='right'||s.look==='down'?1:-1;
  // A ray can enter an axis-aligned solid only through a face towards
  // the eye. Keep those near faces, including zero-thickness ones.
  const faces:{vertical:boolean;offset:number;lo:number;hi:number}[]=[];
  function add(a:number,b:number,w:number,h:number){
    if(a>x+r||a+w<x-r||b>y+r||b+h<y-r)return;
    if(x<a-eps||x>a+w+eps)faces.push({vertical:true,offset:(x<a?a:a+w)-x,lo:b-y,hi:b+h-y});
    if(y<b-eps||y>b+h+eps)faces.push({vertical:false,offset:(y<b?b:b+h)-y,lo:a-x,hi:a+w-x});
  }
  for(const b of fixed)add(b.x,b.y,b.w,b.h);
  for(const d of s.doors)if(!d.open)add(d.x,d.y-doorHeight,0,doorHeight);
  function sees(u:number,v:number,surface=false){
    const dx=u-x,dy=v-y,d2=dx*dx+dy*dy;
    if(d2>reach*reach+eps&&(d2>range*range+eps||
      sign*(horizontal?dx:dy)<cos*Math.sqrt(d2)-eps))return false;
    for(const f of faces){
      const t=f.offset/(f.vertical?dx:dy);
      if(t<=0||t>=1-eps)continue;
      const cross=t*(f.vertical?dy:dx);
      if(cross<f.lo-eps||cross>f.hi+eps)continue;
      // The patch containing the first contact includes the visible
      // wall/floor face. Never extend a point or enemy test past it.
      if(!surface||index(x+t*dx,y+t*dy)!==index(u,v))return false;
    }
    return true;
  }
  return {sees,x,y,r};
}
export function sees(s:Sight,p:Point){return rays(s).sees(p.x,p.y);}
export function visible(s:Sight,b:Box,test=rays(s).sees){
  // Test the foot corners on the body side of the supporting line.
  // From below the deck itself is visible, the toes above it are not.
  const foot=b.y-1e-6;
  return test(b.x,b.y-b.h/2)||test(b.x-b.w/2,foot)||test(b.x+b.w/2,foot)||
    test(b.x-b.w/2,b.y-b.h)||test(b.x+b.w/2,b.y-b.h);
}

export function refresh(s:Sight){
  const {sees,x,y,r}=rays(s),{width,height,scale,left,top}=grid;
  for(let i=0;i<s.map.length;i++)if(s.map[i]===2)s.map[i]=1;
  for(let j=Math.max(0,row(y-r));j<=Math.min(height-1,row(y+r));j++){
    const v=top+(j+.5)/scale;
    for(let i=Math.max(0,col(x-r));i<=Math.min(width-1,col(x+r));i++){
      const u=left+(i+.5)/scale;
      if(sees(u,v,true))s.map[j*width+i]=2;
    }
  }
  for(const d of s.doors){
    for(let k=0;k<=doorHeight*scale;k++){
      const v=d.y-k/scale;
      if(sees(d.x,v)){d.lastOpen=d.open;s.map[index(d.x,v)]=2;}
    }
  }
  // A grazing ray can see a walkable face without reaching its
  // patch centre (especially a distant, horizontal floor).
  for(const parts of pieces)for(const {mid,cell} of parts)
    if(s.map[cell]!==2&&Math.abs(mid.x-x)<=r&&sees(mid.x,mid.y))s.map[cell]=2;
  items.forEach((item,i)=>{if(visible(s,item,sees))s.knownItems[i]=true;});
  s.revision++;
}

// Cut once at patch boundaries, then join adjacent known runs back into
// continuous ways. Do not round the ends of an order or a junction.
const pieces=lines.map(l=>{
  const ts=[0,1];
  for(const axis of ['x','y'] as const){
    const a=l.a[axis],b=l.b[axis];
    for(let k=Math.floor(Math.min(a,b)*grid.scale)+1;k<Math.max(a,b)*grid.scale;k++)
      ts.push((k/grid.scale-a)/(b-a));
  }
  ts.sort((a,b)=>a-b);
  const parts:{a:Point;b:Point;mid:Point;cell:number}[]=[];
  for(let i=1;i<ts.length;i++){
    const a=between(l.a,l.b,ts[i-1]),b=between(l.a,l.b,ts[i]);
    if(distance(a,b)<eps)continue;
    const p=between(a,b,.5);
    parts.push({a,b,mid:p,cell:index(p.x,p.y)});
  }
  return parts;
});

export function knownWays(s:Sight){
  const ways:Line[]=[];
  let door=0;
  lines.forEach((line,i)=>{
    if(line.kind==='door'&&!s.doors[door++].open)return;
    let run:Line|undefined;
    for(const {a,b,cell} of pieces[i]){
      if(!s.map[cell]){run=undefined;continue;}
      if(run)run.b=b;
      else {run={...line,a,b};ways.push(run);}
    }
  });
  // Feet stop half a body short of a closed leaf in the middle
  // of the doorway. Its frame is a little narrower than Mara.
  for(const d of s.doors)if(!d.open){
    for(const l of ways)if(l.a.y===d.y&&l.b.y===d.y){
      for(const key of ['a','b'] as const){
        const dx=l[key].x-d.x;
        if(Math.abs(dx)<s.hero.w/2)l[key]={x:d.x+Math.sign(dx)*s.hero.w/2,y:d.y};
      }
    }
  }
  // On the high edge of a patch, the exact boundary can belong to
  // the next (unknown) patch. Leave the foot just inside the known one.
  const spans=ways.filter(l=>distance(l.a,l.b)>eps);
  for(const l of spans){
    const nudge=1e-6/distance(l.a,l.b);
    if(!patch(s,l.a))l.a=between(l.a,l.b,nudge);
    if(!patch(s,l.b))l.b=between(l.b,l.a,nudge);
  }
  return spans;
}
