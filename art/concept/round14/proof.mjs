// Independent checks in scene units, then against the recorded draws and mux.
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {build,kit} from './layout.mjs';
import {setOut,pitchCheck} from './order.mjs';
const file=p=>new URL(p,import.meta.url);
const get=p=>JSON.parse(readFileSync(file(p)));
const old=get('../round13/checks/af1.json').scene;
const D=kit.depth;
const round=n=>+n.toFixed(6);
const report={};
const match=(n,m)=>assert(Math.abs(n-m)<1e-6,n+' vs '+m);
for(const type of [...Object.values(kit.parts),...Object.values(kit.planes),...D.near,...Object.values(kit.furniture.props)])
  assert(Number.isFinite(type.depth));
for(const id of Object.keys(kit.windows)){
  const s=build(id),{parts,scale:S,oy,top}=s;
  const audit=get('checks/'+id+'.json');
  assert(Object.values(audit.standards).every(Boolean));
  assert.deepEqual(JSON.parse(JSON.stringify({...s,id:old.id},(k,v)=>k==='depth'?undefined:typeof v==='number'?round(v):v)),old);
  const tr=get('checks/trace-'+id+'.json'),d=tr.depth,feet=get('checks/feet-'+id+'.json');
  const rise=kit.windows[id].risePerStep,band=Math.round(rise*S*D.wall);
  match(band,d.band);
  const forPart=p=>d.placements.find(a=>a.id===p.id&&a.role===p.kind);
  const part=id=>parts.find(p=>p.id===id);
  const onWall=['pier','plinth','rib','archway','window','recess','sconce','wash','banner'];
  const cast=['standing','knee','rib','pier','deck','bridge','ladder','chain'];
  for(const p of parts){
    assert(Number.isFinite(p.depth));
    if(p.kind==='field'){match(p.depth,D.wall);continue;}
    if(p.kind==='grille'||p.kind==='vista'){
      assert(d.apertures.some(a=>part(a.id).kind==='archway'&&a.far===D.corridor));continue;
    }
    const draw=forPart(p);assert(draw,p.id);
    if(cast.includes(p.kind))assert(d.shadows.some(a=>a.id===p.id&&a.receiver===D.wall));
    if(onWall.includes(p.kind)||p.kind==='plate'||p.y<top)match(draw.up,band);
    if(['deck','ladder','bridge','stringer','tread','chain','shoe','knee'].includes(p.kind)||p.body){
      match(draw.up,0);match(p.depth,0);
    }
    if(p.under)match(p.depth,part(p.under).depth);
  }
  assert(d.clearance.covered===0&&d.apertures.length===5&&d.apertures.every(a=>a.returnPx>0));
  for(const q of d.shadows){
    const p=part(q.id),gap=q.receiver-q.z;
    assert(gap>0);
    const xyz=s.lights.map(l=>{
      const x=p.x+.5*p.w-l.x,y=p.y+.5*p.h-l.y;
      return {l,x,y,r:Math.hypot(x,y,q.z-D.lightDepth[l.type])};
    }).sort((a,b)=>a.r-b.r);
    const {l,x,y,r}=xyz[0];
    assert.equal(q.light,l.type);
    const a=S*D.slope*gap/Math.max(.45,r);
    match(q.dx,x*a);match(q.dy,y*a-S*rise*gap);
    match(q.sigma,D.softness*S*gap);
  }
  const surfaces=parts.filter(p=>['bridge','deck','tread'].includes(p.kind)||p.kind==='slab'&&Math.abs(p.y)<1e-6);
  assert.equal(d.tops.length,rise?surfaces.length:0);
  if(rise)for(const p of surfaces){
    const t=d.tops.find(q=>q.id===p.id);
    match(t.front,Math.round(oy+S*(p.y+(p.kind==='tread'?p.h:0))));
    match(t.front-t.back,band);assert(t.r>t.l);
  }
  const soles=feet.map(f=>{
    const p=part(f.id),a=forPart(p);
    match(a.up,Math.round(p.depth*rise*S));
    const y=oy+S*f.y-a.up,expected=oy+S*(p.y+p.h-rise*p.depth);
    const error=Math.abs(y-expected);
    assert(error<=kit.scale.tolerancePx,'sole '+p.id+' at '+error);
    return {...f,yScreen:y,expected,error};
  });
  const movie=get('checks/motion-'+id+'.json');
  assert(movie.wrap&&movie.samples.length===movie.n);
  for(const t of movie.samples){
    match(t.near,-t.pan*D.motion.nearRate);match(t.far,t.pan*D.motion.farRate);
    assert(t.x>=0&&t.margin>=0&&!t.covered&&!t.diff);
  }
  const webp=readFileSync(file('loop-'+id+'.webp'));
  assert.equal(webp.toString('ascii',8,12),'WEBP');
  let count=0,ms=0;
  for(let i=12;i<webp.length;){
    const n=webp.readUInt32LE(i+4),type=webp.toString('ascii',i,i+4);
    if(type==='ANIM')match(webp.readUInt16LE(i+12),0);
    if(type==='ANMF'){
      count++;ms+=webp.readUIntLE(i+20,3);
      match(webp.readUIntLE(i+14,3)+1,movie.w);match(webp.readUIntLE(i+17,3)+1,movie.h);
    }
    i+=8+n+n%2;
  }
  match(count,movie.n);match(ms,movie.seconds*1000);
  const falls=(k,list=d.contrast)=>list.every((p,i)=>p.pairs&&(!i||p[k]<list[i-1][k]));
  assert.deepEqual(d.byPlane.map(p=>p.plane),['front','structure','wall','far']);
  assert(falls('mean',d.byPlane)&&falls('composite',d.byPlane),'plane contrast');
  assert.equal(d.shadows.length,new Set(d.shadows.map(q=>[q.id,q.role,q.receiver].join('/'))).size);
  const expected=d.placements.flatMap(a=>{
    if(['slab','masonry','head','lip'].includes(a.role))return [];
    const rear=onWall.includes(a.role);
    return (rear?[D.wall]:[D.wall,kit.parts.pier.depth,kit.parts.plinth.depth])
      .filter(z=>a.z<z).map(z=>[a.id,a.role,z].join('/'));
  });
  assert.deepEqual(d.shadows.map(q=>[q.id,q.role,q.receiver].join('/')).sort(),expected.sort());
  report[id]={frozenParts:parts.length,links:s.links.length,depths:parts.length,
    projections:d.shadows.length,band,tops:d.tops.length,soles,
    contrast:d.contrast,byPlane:d.byPlane,depthsFall:falls('mean'),compositeFalls:falls('composite'),
    planesFall:falls('mean',d.byPlane),planeCompositeFalls:falls('composite',d.byPlane),
    protected:d.clearance.boxes,frames:count,durationMs:ms,wrap:movie.wrap,drift:0,occlusions:0};
}
// Exercise the stepping math beyond the supplied hall. These are scale
// probes. They do not claim another floor plan was furnished or rendered.
let cases=0;
for(let span=11;span<=90;span++){
  const run=setOut({span,run:{order:'equal',count:Math.round((span-.93)/6)}},kit.arcade);
  assert(pitchCheck(run.xs,'equal',.01).good);
  for(const n of [1,2,3,4,8,16,64]){
    const rise=kit.windows.ag2.risePerStep;
    const y=-kit.scale.pitch*n;
    for(const z of [0,D.wall]){
      const project=(x,v)=>[x,v-z*rise];
      const [x0,v0]=project(0,y),[x1,v1]=project(span,y);
      match(x1-x0,span);match(v0,v1);match(project(0,y+kit.scale.pitch)[1]-v0,kit.scale.pitch);
    }
    const period=512*D.wall/(2*(1536/11));
    for(const offset of [0,.45*period]){
      let edges=0;
      for(let x=-offset;x<span;x+=period)edges+=Math.min(x+period,span)-Math.max(0,x);
      match(edges,span);
    }
    cases++;
  }
}
report.projectionCases=cases;
writeFileSync(file('checks/proof.json'),JSON.stringify(report,null,2)+'\n');
