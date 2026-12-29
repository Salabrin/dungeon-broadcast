import {kit} from '../concept/round14/layout.mjs';
import {rooms as schedule,hall} from './rooms.mjs';
import data from './plan/floor.json' with {type:'json'};
import assert from 'node:assert/strict';
export {kit,data};
const round=x=>+x.toFixed(6),near=(x,y)=>Math.abs(x-y)<1e-5;
const types=kit.parts;
export const lift=kit.depth.wall*kit.windows.ag2.risePerStep;
const tokens=text=>text.split(' ').filter(Boolean).map(s=>{let [k,x]=s.split(':');return [k,+x]});
export function build(id){
 const scale=data.views[id].scale*2;
 const rooms=data.spaces.slice(0,schedule.length),parts=[],links=[],lights=[],openings=[],runs=[];
 const end=data.boss,top=Math.min(...rooms.map(r=>r.y));
 const edges=data.lines.flatMap(({kind,a,b},i)=>{
   if(a.x>=end-1e-6)return [];
   const hatch=kind==='ladder'&&data.lines.find(l=>l.kind==='hatch'&&near(l.b.y,a.y)&&near(l.b.x,a.x));
   return [{i,kind,x:a.x,y:hatch?hatch.a.y:a.y,u:b.x,v:b.y,head:kind==='door'?a.y-2.2:undefined,throat:!!hatch}];
 });
 const of=kind=>parts.filter(p=>p.kind===kind);
 function add(kind,x,y,w=types[kind].size[0],h=types[kind].size[1],more={}){
   const {plane,depth,material}=types[kind];
   const p={id:kind+parts.length,kind,x,y,w,h,plane,depth,material,...more};
   parts.push(p);return p;
 }
 const link=(p,at,q,to,role='load')=>{
   assert(q,p.id+' at '+p.x+','+p.y+' lacks '+to);
   links.push({from:p.id,at,target:q.id??q,to,role});
 };
 // Set out all runs before admitting any contents. The back of each room
 // loses a band of headroom to the floor above. Pier feet still meet the flags.
 for(const [i,r] of rooms.entries()){
   const [use,range]=schedule[i],base=r.y+r.h,H=r.area==='hall',w=H?.59:.43;
   add('field',r.x,r.y,r.w,r.h,{use});
   for(const [a,b,n] of [range,...(i===17?[[27.65,56.9,5]]:i===18?[[36.48,69.5,6]]:[])]){
   const pitch=(b-a)/n,rise=pitch*428/2099,spring=r.y+lift+.075+rise;
   const xs=Array.from({length:n+1},(_,j)=>r.x+a+pitch*j);
   runs.push({room:i,use,pitch,xs,spring,centres:xs.slice(1).map(x=>x-pitch/2)});
   const supports=xs.map(x=>{
     const h=H?.39:.215;
     const foot=add('plinth',x-w*.54,base-h,1.08*w,h);
     link(foot,'foot','wall','bedWall');
     const pier=add('pier',x-w/2,spring,w,base-h-spring);
     link(pier,'foot',foot,'cap');return pier;
   });
   for(let j=0;j<n;j++){
     const rib=add('rib',xs[j],spring-rise,pitch,rise,{room:i});
     link(rib,'springL',supports[j],'cap');link(rib,'springR',supports[j+1],'cap');
   }
   }
 }
 // Union coincident masonry. A hatch has a continuous rear bearing,
 // a cut in the front 1.1 steps wide and two cheeks of dressed stone.
 const blocks=[];
 for(const horizontal of [true,false]){
   const rows=new Map();
   for(const s of data.solids){
     if((horizontal&&s.x>=data.boss-.6-1e-6)||s.x>=end-1e-6||near(s.h,.6)!==horizontal)continue;
     const key=round(horizontal?s.y:s.x),v=horizontal?s.x:s.y;
     if(!rows.has(key))rows.set(key,[]);
     rows.get(key).push([v,v+(horizontal?s.w:s.h)]);
   }
   for(const [key,row] of rows){
     const holes=edges.filter(e=>horizontal&&e.kind==='hatch'&&near(e.y,key)).sort((a,b)=>a.x-b.x);
     for(const e of holes)row.push([e.x-.55,e.x+.55]);
     const merged=[];
     for(const [a,b] of row.sort((p,q)=>p[0]-q[0])){
       if(merged.length&&merged.at(-1)[1]>=a-1e-6)merged.at(-1)[1]=Math.max(merged.at(-1)[1],b);
       else merged.push([a,b]);
     }
     for(const [a,b] of merged){
       if(!horizontal){
         const p=add('masonry',key,a,.6,b-a);
         blocks.push(p);for(const k of ['head','foot'])link(p,k,'wall','solid');
       }else{
         const cut=holes.filter(e=>e.x>a&&e.x<b);
         const seams=cut.slice(1).map((e,i)=>(e.x+cut[i].x)/2+(near(e.x,64)?-.72:0));
         let left=a;
         for(const [i,right] of [...seams,b].entries()){
           const p=add('slab',left,key,right-left,.6,{arrival:cut[i]?.x});
           blocks.push(p);for(const k of ['left','right'])link(p,k,near(key,top-.6)?'ceiling':'floor','bed');
           left=right;
         }
       }
     }
   }
 }
 const surface=(x,y,below=false)=>parts.find(p=>['slab','deck','bridge'].includes(p.kind)&&
   x>=p.x-1e-6&&x<=p.x+p.w+1e-6&&near(y,p.y+(below?p.h:0)));
 function threshold(p){
   const y=p.y+p.h,t=add('threshold',p.x,y-.075,p.w,.075,{opening:p.id,depth:p.kind==='archway'?2.04:0});
   link(t,'bedL',surface(p.x,y),'top');link(t,'bedR',surface(p.x+p.w,y),'top');
 }
 for(const e of edges.filter(t=>t.kind==='door')){
   const p=add('doorway',e.x,e.head,e.u-e.x,e.y-e.head,{floor:e.y,shows:'passage',depth:0});
   for(const k of ['head','sill'])link(p,k,'wall','solid');
   threshold(p);
 }
 for(const e of edges.filter(t=>['platform','bridge'].includes(t.kind))){
   const hung=e.kind==='bridge',east=e.u<e.x,upper=near(e.y,-5.4);
   const origin=hung?e.x:e.x+(east?1:-1)*data.sizes.mara[0]/2;
   const cuts=hung?[0,4.47,9.69,13.12,18,23.1,28.4,33.22,38,42.13,46,50]:
     upper&&!east?[0,3.49,7.21,12]:[0,4.24,8.04,12,...(upper?[]:[16])];
   const xs=cuts.map(v=>origin+(east?-v:v)).sort((a,b)=>a-b);
   const y=e.y,h=hung?.34:.39;
   const holders=xs.map((x,i)=>{
     if(hung){
       const plate=add('plate',x-.24,top,.48,.27);
       const shoe=add('shoe',x-.135,y+h-.44,.27,.44);
       const chain=add('chain',x-.09,top+.2052,.18,shoe.y+.044-top-.2052);
       link(plate,'bolt',surface(x,top,true),'soffit');link(chain,'eye',plate,'eye');link(shoe,'eye',chain,'hook');
       return shoe;
     }
     if(near(x,origin)||upper&&near(x,e.u)){
       const w=near(x,origin)?.53:.26;
       const p=add('pocket',x-w/2,y+h-.416,w,.52);link(p,'anchor','wall','pin');return p;
     }
     const flip=i===xs.length-1,v=of('knee').length%6;
     const p=add('knee',x-(flip?.89:.11)*.51,y+h,.51,.49,{flip,variant:v,material:types.knee.variants[v]});
     link(p,'bolt','wall','pin');return p;
   });
   for(let i=1;i<xs.length;i++){
     const p=add(hung?'bridge':'deck',xs[i-1],y,xs[i]-xs[i-1],h);
     for(const [s,j] of [['left',i-1],['right',i]])link(p,s,holders[j],holders[j].kind==='knee'?'cap':'seat');
   }
 }
 for(const e of edges.filter(t=>t.kind==='ladder')){
   const p=add('ladder',e.x-.43,e.y,.86,e.v-e.y,{throat:e.throat});
   surface(e.x,e.y).arrival=e.x;
   for(const [side,x] of [['L',p.x],['R',p.x+p.w]]){
     link(p,'pin'+side,surface(x,e.y),'landing'+side);link(p,'foot'+side,surface(x,e.v),'top');
   }
 }
 for(const e of edges.filter(t=>t.kind==='stairs')){
   const flip=e.x>e.u,p=add('stringer',Math.min(e.x,e.u),e.y,Math.abs(e.u-e.x),e.v-e.y,{flip});
   link(p,'lip',surface(e.x,e.y),flip?'topLeft':'topRight');link(p,'foot',surface(e.u,e.v),'top');
   const n=Math.ceil(p.h/kit.assembly.maxRise);
   for(let i=0;i<n;i++){
     const step=add('tread',p.x+p.w*(flip?n-1-i:i)/n,p.y+p.h*i/n,p.w/n,p.h/n,{run:p.id,flip,variant:i});
     for(const k of ['bedL','bedR'])link(step,k,i===n-1?surface(e.u,e.v):p,i===n-1?'top':'saw');
   }
 }
 const stand=(art,x,y,more={})=>{
   const def=kit.furniture.props[art],{w,h}=more;
   const size=w?[w,h]:types.standing.sizes[art];
   const p=add('standing',x-size[0]/2,y-size[1],...size,{art,depth:def?.depth??0,material:def?.material??'cloth',...more});
   link(p,'sole',p.under??surface(x,y),'top','contact');return p;
 };
 const bodies={mara:['veteran'],armour:['watch','bell','lock'],squatter:['shears','thief','cook'],slime:['helmet','boot'],rat:['rust','trap']};
 const actors=[...data.views[id].people,...data.items];
 for(const [i,q] of actors.entries()){
   if(q.x>=end)continue;
   const keys=bodies[q.look],key=keys?.[of('standing').filter(p=>p.body===q.look).length%keys.length]??q.look;
   stand(key,q.x,q.y,{body:q.look,actor:i,w:q.w,h:q.h,depth:0,flip:q.face===-1,material:({armour:'iron',crate:'oak',shield:'iron',cleaver:'iron'})[q.look]??'cloth'});
 }
 function mount(kind,x,y,w,h){
   const p=add(kind,x,y,w,h);for(const k of Object.keys(types[kind].sockets))link(p,k,'wall','pin');
   if(kind==='sconce')lights.push({type:'door',x:x+.53,y:y+.59-lift,floor:0});
 }
 function hang(x,y,floor){
   const p=add('lamp',x-.315,y);link(p,'hook',surface(x,y,true),'soffit');
   lights.push({type:'camp',x,y:y+.62,floor});
 }
 function furnish(text,r,y){
   for(const [k,u] of tokens(text)){
     const x=r.x+u;
     if(k==='stew'){
       const base=stand('hearth',x,y);stand('pot',x,base.y,{under:base.id});
     }else stand(k,x,y,{flip:k==='bunk'&&x>40});
   }
 }
 for(const [i,r] of rooms.entries()){
   const [,,pins,lamps,items]=schedule[i],floor=r.y+r.h,H=r.area==='hall';
   const insets=H?hall.insets:[];
   for(const [k,u] of tokens(pins)){
     if(k==='frost')insets.push([k,u,floor-.91,.485,.82]);
     else if(k==='recess')insets.push([k,u,floor-.27,1.02,1.35]);
     else mount(k,r.x+u,floor-(k==='wash'?1.55:1.32),k==='wash'?1.09:.53,k==='wash'?.65:.62);
   }
   for(const [k,bay,bottom,w,h] of insets){
     const cx=runs.find(q=>q.room===i).centres[bay],x=cx-w/2,y=bottom-h;
     if(k==='recess'){mount(k,x,y,w,h);continue;}
     const day=k==='frost',shows=day?'glass':'passage';
     const bed=Math.min(floor,...parts.filter(p=>['bridge','deck'].includes(p.kind)&&p.x<x+w&&p.x+p.w>x&&p.y>=bottom).map(p=>p.y));
     const p=add(day?'window':'archway',x,y,w,h,{shows,floor:bed});
     openings.push([p.kind,x,y,w,h]);for(const k of ['spring','sill'])link(p,k,'wall','rim');
     if(day)lights.push({type:'cold',x:cx,y:y+.5*h-lift,floor:bed});
     else{
       const bars=add('grille',x+w*.09,y,w*.82,h);for(const s of ['L','R'])link(bars,'bolt'+s,p,'lock'+s);
       threshold(p);
     }
   }
   for(const x of lamps.split(' ').filter(Boolean))hang(r.x+Number(x),r.y,floor);
   furnish(items,r,floor);
   if(H){
     for(const [k,x,y] of hall.mounts)mount(k,r.x+x,y);
     for(const [x,y] of hall.lamps)hang(r.x+x,y,y<-6?-5.4:y<-4?-2.7:0);
     for(const [y,text] of hall.furnishings)furnish(text,r,y);
   }
 }
 return {id,rooms,parts,links,edges,lights,openings,runs,blocks,scale,top,end};
}
