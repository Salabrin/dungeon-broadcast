// Node 24. All placement and connection tests in game units until projection.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {level,wall,pitch,cell,hall,barracks,spaces,lines,solids,sizes} from '../../../src/sim/provingFloor.ts';

export const kit=JSON.parse(readFileSync(new URL('kit.json',import.meta.url)));
const {scale:k,assembly:a,parts:types}=kit;
const eps=1e-6, near=(v,w)=>Math.abs(v-w)<eps;
const between=(x,l,r)=>x>=l-eps && x<=r+eps;
assert(near(k.clear,level)&&near(k.pitch,pitch)&&near(k.wall,wall));
assert.deepEqual(k.veteran,sizes.mara);
for(const kind of ['squatter','armour'])assert.deepEqual(types.standing.sizes[kind],sizes[kind]);

// Same crop and margins as round 6. Keep the next hatch at the foot of the cut
// separately: the game already removes that part of the bottom slab.
function cut(id) {
  const spec=kit.windows[id],{width,height,area,openings}=spec;
  const x0=area==='hall'?hall:barracks;
  const selected=spaces.filter(s=>s.area===area&&(!spec.columns||
    (s.x<x0+spec.columns*cell-eps&&s.y+s.h<-eps)));
  const y0=Math.max(...selected.map(s=>s.y+s.h)), top=Math.min(...selected.map(s=>s.y))-y0;
  const end=spec.span??Math.max(...selected.map(s=>s.x+s.w))-x0+wall;
  const scale=(width-72)/(end+wall),ox=36+wall*scale,oy=(height-top*scale)/2;
  const edges=[];
  for(const l of lines){
    const x=l.a.x-x0,y=l.a.y-y0,u=l.b.x-x0,v=l.b.y-y0,kind=l.kind;
    if(x>=end-eps||x< -wall-eps||y<top-eps||y>eps)continue;
    if(v>eps&&kind!=='hatch')continue;
    const edge={kind,x,y,u:Math.min(u,end),v};
    if(kind==='door'){
      const lintel=solids.find(s=>near(s.x,l.a.x)&&s.y+s.h<l.a.y&&s.y+s.h>l.a.y-level);
      edge.head=lintel.y+lintel.h-y0;
      assert(near(y-edge.head,k.door));
    }
    if(kind==='hatch'){
      const lip=solids.find(s=>near(s.y,l.a.y)&&between(l.a.x-s.x-s.w,0,1));
      edge.gap=2*(l.a.x-lip.x-lip.w);
      assert(near(edge.gap,k.hatch));
      edge.margin=near(y,0);
    }
    edges.push(edge);
  }
  const count=['floor','platform','bridge','stairs','door','ladder','hatch'].map(kind=>edges.filter(l=>l.kind===kind&&!l.margin).length);
  assert.deepEqual(count,area==='hall'?[1,2,1,1,1,2,0]:[4,0,0,0,4,1,1]);
  const rooms=selected.map(r=>({x:r.x-x0,y:r.y-y0,w:Math.min(r.w,end),h:r.h}));
  const blocks=[];
  for(const s of solids) {
    const x=Math.max(-wall,s.x-x0),y=Math.max(top-wall,s.y-y0);
    const w=Math.min(end,s.x+s.w-x0)-x,h=Math.min(wall,s.y+s.h-y0)-y;
    if(w<eps||h<eps||blocks.some(b=>near(x,b.x)&&near(y,b.y)&&near(w,b.w)&&near(h,b.h)))continue;
    blocks.push({x,y,w,h});
  }
  // Two neighbours share a wall thickness. Union their overlapping floor
  // ends once so the hatch opens through exactly one slab.
  blocks.sort((a,b)=>a.x-b.x);
  for(const b of blocks.slice()){
    if(!near(b.h,wall))continue;
    const left=blocks.find(r=>r!==b&&near(r.h,wall)&&near(b.y,r.y)&&r.x<b.x-eps&&b.x<=r.x+r.w+eps);
    if(left){
      left.w=Math.max(left.w,b.x+b.w-left.x);
      blocks.splice(blocks.indexOf(b),1);
    }
  }
  return {id,area,width,height,ox,oy,scale,rooms,blocks,edges,openings,top,end};
}

// A connection stores two different part IDs and local sockets. Region targets
// are physical wall/solid rectangles checked again at audit time.
export function build(id){
  const view=cut(id),{rooms,blocks,top,edges,openings}=view;
  const parts=[],links=[],lights=[];
  const add=(kind,x,y,w=types[kind].size[0],h=types[kind].size[1],extra={})=>{
    const p={id:kind+parts.length,kind,plane:types[kind].plane,x,y,w,h,...extra};
    parts.push(p);return p;
  };
  const link=(p,at,q,to,role='load')=>links.push({from:p.id,at,target:q?.id??q,to,role});
  const matching=(kind)=>edges.filter(e=>e.kind===kind);
  for(const r of rooms)add('field',r.x,r.y,r.w,r.h);
  for(const [kind,x,y,w,h] of openings){
    const r=rooms.find(r=>between(x,r.x,r.x+r.w)&&between(y,r.y,r.y+r.h));
    const window=kind==='window',daylight=window&&x<5;
    if(!window||!daylight)add('vista',x,y,w,h,{passage:!window});
    // Measure from the nearest walk below the sill, including intermediate decks.
    const floor=Math.min(r.y+r.h,...edges.filter(e=>['platform','bridge','floor'].includes(e.kind)&&
      e.y>=y+h-eps&&e.x<x+w&&e.u>x).map(e=>e.y));
    const p=add(kind,x,y,w,h,{floor,shows:daylight?'glass':window?'distance':'passage',daylight});
    link(p,'spring','wall','rim');link(p,'sill','wall','rim');
    if(daylight)lights.push({type:'cold',x:x+w*.5,y:y+h*.55,room:r});
    if(!window){
      const gate=add('grille',x+w*.09,y,w*.82,h);
      link(gate,'boltL',p,'lockL');link(gate,'boltR',p,'lockR');
    }
  }
  // All visible masonry is derived from actual game solids. A room adjoining
  // the crop can contribute a small duplicate corner inside a longer slab.
  for(const b of blocks){
    if(blocks.some(d=>d!==b&&between(b.x,d.x,d.x+d.w)&&between(b.x+b.w,d.x,d.x+d.w)
      &&between(b.y,d.y,d.y+d.h)&&between(b.y+b.h,d.y,d.y+d.h)))continue;
    if(near(b.h,wall)){
      const p=add('slab',b.x,b.y,b.w,b.h);
      for(const at of ['left','right'])link(p,at,near(b.y,top-wall)?'ceiling':'floor','bed');
    } else {
      assert(near(b.w,wall));
      const p=add('masonry',b.x,b.y,b.w,b.h);
      for(const at of ['head','foot'])link(p,at,'wall','solid');
    }
  }
  for(const e of matching('door')){
    const p=add('doorway',e.x,e.head,e.u-e.x,e.y-e.head,{floor:e.y,shows:'passage'});
    link(p,'head','wall','solid');link(p,'sill','wall','solid');
  }
  const surface=(x,y,underside=false)=>parts.find(p=>['deck','bridge','slab'].includes(p.kind)&&
    near(p.y+(underside?p.h:0),y)&&between(x,p.x,p.x+p.w));

  for(const p of parts.filter(p=>['archway','doorway'].includes(p.kind))){
    const h=types.threshold.size[1],y=p.y+p.h;
    const t=add('threshold',p.x,y-h,p.w,h,{opening:p.id});
    link(t,'bedL',surface(t.x,y),'top');link(t,'bedR',surface(t.x+t.w,y),'top');
  }

  // The game has no column in the walk. Engaged piers and their bases sit
  // against the backing behind it. Each capital owns exactly one position.
  function arcade(xs,base,spring,rise,width){
    const posts=xs.map(x=>{
      const h=Math.min(.46,(base-spring)*.23);
      const foot=add('plinth',x-width*.63,base-h,width*1.26,h);
      link(foot,'foot','wall','bedWall');
      const pier=add('pier',x-width/2,spring,width,base-h-spring);
      link(pier,'foot',foot,'cap');
      return pier;
    });
    for(let i=1;i<posts.length;i++){
      const actual=id==='ac1'?rise*[1,.72,.87][i-1]:rise;
      const rib=add('rib',xs[i-1],spring-actual,xs[i]-xs[i-1],actual);
      link(rib,'springL',posts[i-1],'cap');link(rib,'springR',posts[i],'cap');
    }
  }
  function inset(kind,x,y,w,h){
    const p=add(kind,x,y,w,h);
    const pins=kind==='pocket'?['anchor']:Object.keys(types[kind].sockets);
    for(const at of pins)link(p,at,'wall','pin');
    return p;
  }
  if(id==='ac1'){
    arcade([.53,7.55,15.54,24.5],0,-8.18,2.56,.76);
    inset('recess',12.63,-7.15,1.66,2.17);
    inset('recess',8.25,-2.1,1.21,1.59);
    inset('lintel',4.72,-9.56,1.81,.25);
  }else{
    arcade([.33,4.9],-pitch,-4.89,1.1,.42);
    arcade([12,16.4,22.23],-pitch,-4.93,1.05,.39);
    arcade([.32,4.62],0,-1.69,.99,.39);
    arcade([12.05,17.29],0,-1.54,1.13,.43);
    inset('recess',19.94,-2.37,1.45,1.82);
    inset('lintel',12.31,-5.42,2.86,.24);
  }
  const caps=new Map();
  let seq=0;
  function support(p,at,x,y){
    const key=x.toFixed(4)+'/'+y.toFixed(4);
    const hung=p.kind==='bridge';
    if(!caps.has(key)){
      if(hung){
        const ph=types.plate.size[1],pw=p.slot&&at==='left'?.27:types.plate.size[0];
        const plate=add('plate',x-pw/2,top,pw,ph);
        const sw=p.slot&&at==='left'?.25:types.shoe.size[0],sh=types.shoe.size[1];
        const shoe=add('shoe',x-sw/2,y+p.h-sh,sw,sh);
        const chain=add('chain',x-types.chain.size[0]/2,top+ph*.76,undefined,shoe.y+sh*.1-top-ph*.76);
        link(plate,'bolt',surface(x,top,true),'soffit');
        link(chain,'eye',plate,'eye');
        link(shoe,'eye',chain,'hook');
        caps.set(key,shoe);
      } else {
        if(near(x,0)||near(x,12)&&p.slot){
          const w=near(x,0)?.55:.26;
          const q=inset('pocket',x-w/2,y+p.h-.8*.52,w,.52);
          caps.set(key,q);
        }else{
          const flip=at==='right', f=types.knee.sockets.cap[0];
          const w=Math.min(.54,p.w*.14),h=Math.min(.52,p.w*.136);
          const knee=add('knee',x-w*(flip?1-f:f),y+p.h,w,h,{variant:caps.size%6,flip});
          link(knee,'bolt','wall','pin');
          caps.set(key,knee);
        }
      }
    }
    const q=caps.get(key);
    link(p,at,q,q.kind==='knee'?'cap':'seat');
  }
  for(const e of edges.filter(e=>['platform','bridge'].includes(e.kind))){
    // The open climb is a notch cut into the face of a single reinforced
    // span. There is no new butt splice at either hook and no third brace.
    const cuts=matching('ladder').filter(l=>near(l.y,e.y)&&between(l.x,e.x,e.u));
    let x=near(e.x,k.veteran[0]/2)?0:e.x;
    const splices=a.cuts[e.kind==='bridge'?'bridge':near(e.y,-level)?'lower':'upper'];
    for(const stop of [...splices,e.u]){
      const gap=cuts.find(l=>between(l.x,x,stop));
      const slot=gap?{x:gap.x,half:k.deckCut/2}:null;
      const p=add(e.kind==='bridge'?'bridge':'deck',x,e.y,stop-x,undefined,{variant:++seq,slot});
      support(p,'left',x,e.y);support(p,'right',stop,e.y);x=stop;
    }
  }
  for(const e of matching('hatch')){
    const p=add('hatch',e.x-e.gap/2,e.y,e.gap,e.v-e.y,{margin:e.margin});
    link(p,'rimL',surface(p.x,p.y),'right');link(p,'rimR',surface(p.x+p.w,p.y),'left');
  }
  for(const [i,e] of matching('ladder').entries()){
    const p=add('ladder',e.x-k.ladder/2,e.y,k.ladder,e.v-e.y,{variant:id==='ac2'?2:i});
    const throat=parts.find(t=>t.kind==='hatch'&&near(t.y+t.h,e.y)&&near(t.x+t.w/2,e.x));
    for(const [side,sign] of [['L',-1],['R',1]]){
      if(throat)link(p,'hook'+side,throat,'rail'+side);
      else link(p,'hook'+side,surface(e.x+sign*k.deckCut/2,e.y),sign===-1?'slotL':'slotR');
      link(p,'foot'+side,surface(e.x+sign*p.w/2,e.v),'top');
    }
  }
  for(const e of matching('stairs')){
    const p=add('stringer',e.x,e.y,e.u-e.x,e.v-e.y);
    link(p,'lip',surface(e.x,e.y),'topRight');
    link(p,'foot',surface(e.u,e.v),'top');
    const n=Math.ceil(p.h/a.maxRise);
    for(let i=0;i<n;i++){
      const step=add('tread',p.x+p.w*i/n,p.y+p.h*i/n,p.w/n,p.h/n,{variant:i});
      for(const at of ['bedL','bedR']){
        if(i===n-1)link(step,at,surface(e.u,e.v),'top');
        else link(step,at,p,'saw');
      }
    }
  }
  function stand(art,x,y,flip=false,under=null,variant=null){
    const body=({shears:'squatter',thief:'squatter',cook:'squatter',watch:'armour',bell:'armour',lock:'armour'})[art];
    const [w,h]=types.standing.sizes[body??art];
    const group=Object.keys(kit.furniture.groups).find(key=>kit.furniture.groups[key].includes(art));
    const p=add('standing',x-w/2,y-h,w,h,{art,body,flip,group,variant,under:under?.id});
    link(p,'sole',under??surface(x,y),'top','contact');return p;
  }
  const hang=(kind,x,y)=>{
    const p=add(kind,x,y);
    for(const socket of Object.keys(types[kind].sockets))link(p,socket,'wall','pin','pin');
  };
  function pendant(x,y){
    const p=add('lamp',x-types.lamp.size[0]/2,y);
    link(p,'hook',surface(x,y,true),'soffit');
    lights.push({type:'camp',x,y:y+p.h*.90});
  }
  function torch(x,y){
    const p=add('sconce',x,y);
    link(p,'bolt','wall','pin');
    lights.push({type:'door',x:x+p.w*.75,y:y+p.h*.63});
  }
  if(id==='ac1'){
    const upper=-2*level,lower=-level;
    pendant(5.66,upper+types.deck.size[1]);torch(1.12,-1.89);
    hang('banner',4.93,-9.51);hang('wash',4.63,-2.03);
    const box=stand('chest',1.19,upper);
    stand('quilts',1.19,box.y,false,box);stand('bunk',7.10,upper);
    stand('crate',1.02,lower);stand('bench',2.19,lower);
    stand('table',3.58,lower);stand('shears',4.88,lower);
    const hearth=stand('hearth',5.96,lower);stand('pot',5.96,hearth.y,false,hearth);
    stand('thief',7.12,lower,true);
    stand('crate',13.28,lower,false,null,'bound');stand('cargo',14.46,lower);
    stand('rack',2.8,0);stand('cask',10.4,0);stand('trough',12.19,0);stand('bucket',13.47,0);
    stand('watch',17.04,-3*level);stand('bell',18.11,-3*level,true);
    stand('cook',24.23,0,true);
  }else{
    const upper=-pitch;
    pendant(15.22,-level);torch(9.94,-2.06);
    stand('bunk',3.92,upper);stand('shears',.95,upper);stand('thief',2.03,upper,true);
    stand('cargo',7.96,upper);stand('chest',9.53,upper);
    hang('wash',12.43,-5.45);stand('quilts',13.2,upper);
    stand('cook',16.06,upper,true);
    const stone=stand('block',17.1,upper);stand('kettle',17.1,stone.y,false,stone);
    stand('cask',18.12,upper);
    stand('rack',.91,0);stand('watch',2.03,0);stand('bell',3.41,0,true);
    stand('crate',7.92,0);stand('lock',9.19,0,true);
    hang('banner',12.21,-2.32);
    stand('bench',14.08,0);stand('table',15.56,0);
    const hearth=stand('hearth',17.18,0);stand('pot',17.18,hearth.y,false,hearth);
    stand('trough',20.58,0);stand('bucket',21.93,0);
  }
  return {...view,parts,links,lights};
}
// Resolve sockets from each final transform. Measure point-to-point or
// point-to-segment distances. Anchors from the game are independent of art.
const contains=(b,x,y)=>between(x,b.x,b.x+b.w)&&between(y,b.y,b.y+b.h);
const clip=(x,l,r)=>Math.max(l,Math.min(x,r));
function socket(p,name,X,Y){
  const {x,y,w,h}=p;
  if(name==='top'||name==='soffit')return [clip(X,x,x+w),name==='top'?y:y+h];
  if(name==='slotL'||name==='slotR')return [p.slot.x+(name==='slotL'?-1:1)*p.slot.half,y];
  if(name==='topLeft'||name==='topRight')return [name==='topLeft'?x:x+w,y];
  if(name==='saw'){
    const u=clip(X,x,x+w);
    // A sawtooth seat has the width of one going, one rise below
    // its leading riser. Test both sides of every tread.
    const n=Math.ceil(h/a.maxRise);
    return [u,y+Math.ceil((u-x)*n/w)*h/n];
  }
  const [u,v]=types[p.kind].sockets[name];
  return [x+w*(p.flip?1-u:u),y+h*v];
}
function rootOK(s,target,to,x,y){
  const b=s.blocks;
  if(to==='bed')return b.some(r=>near(r.h,wall)&&near(r.y,y)&&between(x,r.x,r.x+r.w)
    &&(target==='ceiling')===near(y,s.top-wall));
  if(to==='bedWall')return s.rooms.some(r=>near(r.y+r.h,y)&&between(x,r.x,r.x+r.w));
  if(to==='solid')return b.some(r=>contains(r,x,y));
  return s.rooms.some(r=>contains(r,x,y)) && (to==='rim'||!s.openings.some(([,l,t,w,h])=>
    x>l&&x<l+w&&y>t&&y<t+h));
}
export function check(s){
  const byId=new Map(s.parts.map(p=>[p.id,p])),issues=[],joints=[];
  for(const l of s.links){
    const p=byId.get(l.from),q=byId.get(l.target),[x,y]=socket(p,l.at);
    const root=!q&&['wall','floor','ceiling'].includes(l.target);
    const [u,v]=q?socket(q,l.to,x,y):[x,y];
    const err=Math.hypot(u-x,v-y)*s.scale;
    // Loose objects make sole contacts, never structural connections.
    // Keep these as a separate class in the output.
    const valid=root?rootOK(s,l.target,l.to,x,y):q&&(l.role==='contact'?
      p.plane==='front'&&['front','structure'].includes(q.plane):q.plane===p.plane||(p.plane==='structure'&&q.kind==='pocket'&&q.plane==='wall'));
    const good=!!valid&&err<=k.tolerancePx;
    joints.push({...l,x,y,u,v,errorPx:err,good});
    if(!good)issues.push(l.from+'.'+l.at+' to '+l.target+'.'+l.to);
  }
  const outgoing=id=>joints.filter(l=>l.from===id);
  function rooted(id,seen=[]){
    if(!byId.has(id))return ['wall','floor','ceiling'].includes(id);
    if(seen.includes(id))return false;
    const all=outgoing(id);
    return all.length>0&&all.every(l=>l.good&&rooted(l.target,[...seen,id]));
  }
  const paths=s.parts.filter(p=>!['field','vista'].includes(p.kind));
  const failed=paths.filter(p=>!rooted(p.id)).map(p=>p.id);
  const walks=s.parts.filter(p=>['slab','deck','bridge','stringer','hatch','ladder','tread'].includes(p.kind));
  const unsupported=walks.filter(p=>{
    const links=outgoing(p.id);
    return !rooted(p.id)||links.length<2||new Set(links.map(l=>l.x.toFixed(4))).size<2||
      (['deck','bridge'].includes(p.kind)&&new Set(links.map(l=>l.target)).size<2);
  });
  const doubles=s.parts.filter(p=>p.plane==='wall'&&types[p.kind]?.plane!=='wall');
  for(const p of s.parts.filter(p=>p.kind==='masonry')){
    if(!s.blocks.some(b=>near(b.x,p.x)&&near(b.y,p.y)&&near(b.w,p.w)&&near(b.h,p.h)))doubles.push(p);
  }
  const piers=s.parts.filter(p=>['pier','column','masonry'].includes(p.kind));
  for(const [i,p] of piers.entries()){
    if(piers.slice(i+1).some(r=>Math.abs(p.x+p.w/2-r.x-r.w/2)<(p.w+r.w)*.5-eps&&
      p.y<r.y+r.h-eps&&r.y<p.y+p.h-eps))doubles.push(p);
  }
  const plan=planCheck(s);
  const good=joints.filter(j=>j.good).length;
  return {joints,good,contacts:joints.filter(l=>l.role==='contact').length,bad:joints.length-good,issues,maxPx:Math.max(...joints.map(j=>j.errorPx)),
    walks:walks.length,unsupported:unsupported.map(p=>p.id),roots:paths.length,failed,
    doubles:doubles.map(p=>p.id),plan};
}

// Every horizontal route must be covered continuously, with breaks only at
// shafts. Check both ends of the stairs, every riser, both ladder rails,
// through passages and the extra hatch against the independent line cut.
function planCheck(s){
  const {edges,parts,scale}=s;
  const pass=d=>Math.abs(d)*scale<=k.tolerancePx;
  const at=kind=>parts.filter(p=>p.kind===kind);
  return edges.map(e=>{
    const {x,y,u,v,kind}=e;
    function exact(p,w,h){return pass(p.x-x)&&pass(p.y-y)&&pass(p.w-w)&&pass(p.h-h);}
    let ok;
    if(kind==='door')ok=at('doorway').some(p=>pass(p.x-x)&&pass(p.w-u+x)&&pass(p.y-e.head)&&pass(p.y+p.h-y));
    else if(kind==='hatch'||kind==='ladder')ok=at(kind).some(p=>pass(p.x+p.w/2-x)&&pass(p.y-y)&&pass(p.y+p.h-v)&&pass(p.w-(e.gap??k.ladder)));
    else if(kind==='stairs'){
      const n=Math.ceil((v-y)/a.maxRise);
      ok=at('stringer').some(p=>exact(p,u-x,v-y))&&at('tread').length===n&&
        at('tread').every((p,i)=>pass(p.x-x-(u-x)*i/n)&&pass(p.y-y-(v-y)*i/n)&&
          pass(p.w-(u-x)/n)&&pass(p.h-(v-y)/n));
    } else {
      const span=at(({floor:'slab',platform:'deck',bridge:'bridge'})[kind]).filter(p=>pass(p.y-y));
      const gaps=edges.filter(l=>near(l.y,y)&&(l.kind==='hatch'||l.kind==='ladder'));
      ok=true;
      for(let a=x;a<=u+eps;a+=1/scale){
        const gap=gaps.some(l=>Math.abs(l.x-a)<(l.gap??k.deckCut)/2-eps);
        if(gap===span.some(p=>between(a,p.x,p.x+p.w)&&(!p.slot||Math.abs(a-p.slot.x)>=p.slot.half-eps)))ok=false;
      }
    }
    return {...e,ok};
  });
}
