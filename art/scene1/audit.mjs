// Round 14 socket and plan audit, extended for mirrored and multiple stairs,
// descending x coordinates and the new through-stone connections.
import {kit} from './layout.mjs';
const {scale:k,assembly:a,parts:types}=kit,wall=k.wall;
const eps=1e-6,near=(v,w)=>Math.abs(v-w)<1e-6;
const between=(x,l,r)=>x>=l-1e-6&&x<=r+1e-6;
// Resolve sockets from each final transform. Measure point-to-point or
// point-to-segment distances. Anchors from the game are independent of art.
const contains=(b,x,y)=>between(x,b.x,b.x+b.w)&&between(y,b.y,b.y+b.h);
const clip=(x,l,r)=>Math.max(l,Math.min(x,r));
function socket(p,name,X,Y){
  const {x,y,w,h}=p;
  if(name==='landingL'||name==='landingR')return [clip(p.arrival+(name==='landingL'?-1:1)*k.ladder/2,x,x+w),y];
  if(name==='top'||name==='soffit')return [clip(X,x,x+w),name==='top'?y:y+h];
  if(name==='topLeft'||name==='topRight')return [name==='topLeft'?x:x+w,y];
  if(name==='saw'){
    const u=clip(X,x,x+w);
    // A sawtooth seat has the width of one going, one rise below
    // its leading riser. Test both sides of every tread.
    const n=Math.ceil(h/a.maxRise);
    return [u,y+Math.ceil((p.flip?x+w-u:u-x)*n/w)*h/n];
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
  const walks=s.parts.filter(p=>['slab','deck','bridge','stringer','ladder','tread'].includes(p.kind));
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

// Verify every uninterrupted route against the line cut.
function planCheck(s){
  const {edges,parts,scale}=s;
  const pass=d=>Math.abs(d)*scale<=k.tolerancePx;
  const at=kind=>parts.filter(p=>p.kind===kind);
  return edges.map(e=>{
    const {x,y,u,v,kind}=e;
    let ok;
    if(kind==='door')ok=at('doorway').some(p=>pass(p.x-x)&&pass(p.w-u+x)&&pass(p.y-e.head)&&pass(p.y+p.h-y));
    else if(kind==='ladder')ok=at(kind).some(p=>pass(p.x+p.w/2-x)&&pass(p.y-y)&&pass(p.y+p.h-v)&&pass(p.w-(e.gap??k.ladder)));
    else if(kind==='stairs'){
      const n=Math.ceil((v-y)/a.maxRise);
      const left=Math.min(x,u),w=Math.abs(u-x);
      const r=at('stringer').find(p=>pass(p.x-left)&&pass(p.w-w)&&pass(p.y-y)&&pass(p.h-v+y)&&p.flip===(u<x));
      const steps=at('tread').filter(t=>t.run===r?.id);
      ok=!!r&&steps.length===n&&steps.every((p,i)=>pass(p.x-left-w*(r.flip?n-i-1:i)/n)&&
        pass(p.y-y-(v-y)*i/n)&&pass(p.w-w/n)&&pass(p.h-(v-y)/n));
    } else if(kind==='hatch'){
      ok=at('slab').some(p=>near(p.arrival,x)&&near(y,p.y)&&near(v,p.y+p.h))&&
        at('ladder').some(p=>p.throat&&near(p.x+p.w/2,x)&&near(p.y,y)&&p.y+p.h>v);
    } else {
      const span=at(({floor:'slab',platform:'deck',bridge:'bridge'})[kind]).filter(p=>pass(p.y-y));
      ok=true;
      for(let a=Math.min(x,u);a<=Math.max(x,u)+1e-6;a+=1/scale){
        if(!span.some(p=>between(a,p.x,p.x+p.w)&&!p.slot))ok=false;
      }
    }
    return {...e,ok};
  });
}
