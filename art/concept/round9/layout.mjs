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
  for(const [kind,x,y,w,h] of openings) {
    if(kind==='opening')add('vista',x,y,w,h);
    const p=add(kind,x,y,w,h);
    link(p,'spring','wall','rim');link(p,'sill','wall','rim');
    if(kind==='window')lights.push({type:'cold',x:x+w*.5,y:y+h*.55});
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
    const p=add('door',e.x,e.head,e.u-e.x,e.y-e.head);
    link(p,'head','wall','solid');link(p,'sill','wall','solid');
  }
  const surface=(x,y,underside=false)=>parts.find(p=>['deck','bridge','slab'].includes(p.kind)&&
    near(p.y+(underside?p.h:0),y)&&between(x,p.x,p.x+p.w));
  const caps=new Map();
  let seq=0;
  function support(p,at,x,y){
    const key=x.toFixed(4)+'/'+y.toFixed(4);
    const hung=p.kind==='bridge';
    if(!caps.has(key)){
      if(hung){
        const [pw,ph]=types.plate.size;
        const plate=add('plate',x-pw/2,top);
        const [sw,sh]=types.shoe.size;
        const shoe=add('shoe',x-sw/2,y+p.h-sh);
        const chain=add('chain',x-types.chain.size[0]/2,top+ph*.76,undefined,shoe.y+sh*.1-top-ph*.76);
        link(plate,'bolt',surface(x,top,true),'soffit');
        link(chain,'eye',plate,'eye');
        link(shoe,'eye',chain,'hook');
        caps.set(key,shoe);
      } else {
        // At a wall or cut keep the bearing directly below the end grain.
        const w=Math.min(types.knee.size[0],p.w*.77);
        const flip=at==='right';
        const offset=flip?1-types.knee.sockets.cap[0]:types.knee.sockets.cap[0];
        const knee=add('knee',x-w*offset,y+p.h,w,undefined,{variant:caps.size%3,flip,offset});
        link(knee,'bolt','wall','pin');
        caps.set(key,knee);
      }
    }
    link(p,at,caps.get(key),hung?'seat':'cap');
  }
  for(const e of edges.filter(e=>['platform','bridge'].includes(e.kind))){
    const cuts=matching('ladder').filter(l=>near(l.y,e.y)&&between(l.x,e.x,e.u)).sort((a,b)=>a.x-b.x);
    let x=near(e.x,k.veteran[0]/2)?0:e.x;
    for(const gap of [...cuts,null]){
      const stop=gap?gap.x-k.deckCut/2:e.u;
      while(x<stop-eps){
        const left=stop-x, span=a.span[seq++%a.span.length];
        const w=left<=a.maxSpan?left:Math.min(span,left-1.4);
        const p=add(e.kind==='bridge'?'bridge':'deck',x,e.y,w,undefined,{variant:seq});
        support(p,'left',x,e.y);support(p,'right',x+w,e.y);x+=w;
      }
      if(gap)x=gap.x+k.deckCut/2;
    }
  }
  for(const e of matching('hatch')){
    const p=add('hatch',e.x-e.gap/2,e.y,e.gap,e.v-e.y,{margin:e.margin});
    link(p,'rimL',surface(p.x,p.y),'right');link(p,'rimR',surface(p.x+p.w,p.y),'left');
  }
  for(const [i,e] of matching('ladder').entries()){
    const p=add('ladder',e.x-k.ladder/2,e.y,k.ladder,e.v-e.y,{variant:id==='ab2'?2:i});
    const throat=parts.find(t=>t.kind==='hatch'&&near(t.y+t.h,e.y)&&near(t.x+t.w/2,e.x));
    for(const [side,sign] of [['L',-1],['R',1]]){
      if(throat)link(p,'hook'+side,throat,'rail'+side);
      else link(p,'hook'+side,surface(e.x+sign*k.deckCut/2,e.y),sign===-1?'topRight':'topLeft');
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
  function stand(art,x,y,flip=false,under=null){
    const body=({shears:'squatter',thief:'squatter',cook:'squatter',watch:'armour',bell:'armour',lock:'armour'})[art];
    const [w,h]=types.standing.sizes[body??art];
    const p=add('standing',x-w/2,y-h,w,h,{art,body,flip});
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
  if(id==='ab1'){
    const upper=-2*level, lower=-level;
    pendant(5.66,upper+types.deck.size[1]);torch(.94,-1.94);
    hang('banner',5.26,-9.89);hang('wash',4.54,-2.04);
    const box=stand('chest',1.06,upper);
    stand('quilts',1.07,box.y+.018,false,box);
    stand('bunk',7.59,upper);
    stand('crate',1.24,lower);stand('cargo',2.27,lower);
    const delivery=stand('crate',14.38,lower,true);
    stand('quilts',14.37,delivery.y,true,delivery);
    stand('cask',13.47,lower,true);
    stand('table',3.83,lower);stand('shears',5.04,lower);
    stand('pot',5.85,lower);stand('thief',6.91,lower,true);
    stand('rack',2.81,0);stand('cask',10.72,0);stand('kettle',11.57,0);
    stand('watch',16.9,-3*level);stand('bell',18.11,-3*level,true);
    stand('cook',23.93,0,true);
  } else {
    const upper=-pitch;
    pendant(15.68,-level);torch(9.93,-1.99);
    stand('bunk',3.99,upper);stand('shears',1.07,upper);stand('thief',2.06,upper,true);
    stand('cargo',8.18,upper);stand('chest',9.49,upper);
    hang('wash',12.24,-5.74);stand('quilts',13.37,upper);
    stand('cook',16.68,upper,true);stand('kettle',17.39,upper);
    stand('cask',18.4,upper);
    stand('rack',.81,0);stand('watch',1.94,0);stand('bell',3.48,0,true);
    stand('crate',8.16,0);stand('lock',9.29,0,true);
    hang('banner',12.04,-2.48);stand('table',15.68,0);stand('pot',17.18,0);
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
      p.plane==='front'&&['front','structure'].includes(q.plane):q.plane===p.plane);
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
  const doubles=s.parts.filter(p=>p.plane==='wall'&&!['window','opening','sconce','door','field'].includes(p.kind));
  for(const p of s.parts.filter(p=>p.kind==='masonry')){
    if(!s.blocks.some(b=>near(b.x,p.x)&&near(b.y,p.y)&&near(b.w,p.w)&&near(b.h,p.h)))doubles.push(p);
  }
  for(const p of s.parts.filter(p=>p.kind==='pier'||p.kind==='column')){
    if(!s.blocks.some(r=>near(r.x,p.x)&&near(r.w,p.w)&&between(p.y,r.y,r.y+r.h)))doubles.push(p);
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
    if(kind==='door')ok=at('door').some(p=>pass(p.x-x)&&pass(p.w-u+x)&&pass(p.y-e.head)&&pass(p.y+p.h-y));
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
        if(gap===span.some(p=>between(a,p.x,p.x+p.w)))ok=false;
      }
    }
    return {...e,ok};
  });
}
