// Test the geometry together with evidence from the actual paint calls.
// Units in the scene are steps. Each result carries [left,top,right,bottom].
import {pitchCheck,setOut} from './order.mjs';
import {kit} from './layout.mjs';
const rules=kit.craft;
const mid=p=>p.x+p.w/2;
const end=p=>p.x+p.w, bottom=p=>p.y+p.h;
const epsilon=1e-6, close=(a,b)=>Math.abs(a-b)<epsilon;
const box=p=>[p.x,p.y,end(p),bottom(p)];
const inside=(p,q)=>p.x>=q.x-epsilon&&end(p)<=end(q)+epsilon&&p.y>=q.y-epsilon&&bottom(p)<=bottom(q)+epsilon;
const hit=(p,q)=>end(p)>q.x+epsilon&&p.x<end(q)-epsilon&&bottom(p)>q.y+epsilon&&p.y<bottom(q)-epsilon;

export function inspect(scene,audit,draw,wall){
  const {parts,scale}=scene,marks=[];
  const of=(...kinds)=>parts.filter(p=>kinds.includes(p.kind));
  const by=id=>parts.find(p=>p.id===id);
  const joints=p=>audit.joints.filter(e=>e.from===p.id);
  const add=(test,p,good,value,points=box(p))=>marks.push({test,part:p.id,good:!!good,value,points});
  const eyes=of('window','archway','doorway');
  const fields=of('field');
  const ribs=of('rib');
  const solids=of('banner','wash','sconce','shutter','pier','plinth','pocket','recess','masonry',...Object.keys(kit.openingRules));
  // A rib occupies only its curved stone band. Its empty interior is wall.
  const ribHits=(p,r)=>draw.ribs.some(t=>t.id===r.id&&hit(p,t));
  for(const p of parts){
    const r=rules.surface;
    if(![...r.wall,...r.underside].includes(p.kind)&&!r.floor.includes(p.art))continue;
    const j=joints(p),wall=r.wall.includes(p.kind);
    const q=wall?fields.find(f=>inside(p,f)):by(j[0]?.target);
    const footprint=wall?p:{...p,y:p.kind==='standing'?bottom(p):p.y,h:0};
    const blocked=wall?[...solids.filter(t=>p!==t&&hit(t,p)),...ribs.filter(t=>ribHits(p,t))]:[];
    const anchored=j.length>0&&j.every(t=>t.good&&t.target===(wall?'wall':q?.id)&&
      q&&inside({x:t.x,y:t.y,w:0,h:0},q));
    const pass=q&&inside(footprint,q)&&!blocked.length&&anchored;
    add('surface',p,pass,{carrier:q?.id,plane:q?.plane,anchors:j.length,blocked:blocked.map(t=>t.id),footprint:box(footprint)});
  }
  for(const p of of('doorway')){
    const beam={id:p.id+'Head',x:p.x,y:p.y-.156,w:p.w,h:.156};
    const q=of('masonry').find(f=>inside(beam,f));
    add('surface',beam,!!q,{carrier:q?.id,plane:q?.plane});
  }
  for(const p of of('ladder')){
    const hooks=joints(p).filter(t=>t.at.startsWith('pin')),q=by(hooks[0]?.target);
    const aligned=hooks.length===2&&hooks.every(t=>t.good&&t.target===q?.id);
    const core=draw.beams.find(t=>t.id===q?.id);
    const intact=(q&&rules.gap.bands.includes(q.kind)&&!q.slot&&close(p.y,q.y)&&p.x>=q.x&&end(p)<=end(q)&&core?.missing===0);
    add('gap',p,aligned&&intact&&draw.rails.includes(p.id),{receiver:q?.id,core,aligned},
      [p.x-.08,p.y-.08,end(p)+.08,p.y+.38]);
  }
  for(const p of of(...rules.loose.parts)){
    const j=joints(p),xs=new Set(j.filter(t=>t.good).map(t=>t.x.toFixed(5)));
    const beam=rules.gap.bands.includes(p.kind),core=draw.beams.find(t=>t.id===p.id);
    const sound=!audit.unsupported.includes(p.id)&&!audit.failed.includes(p.id)&&
      xs.size>=rules.loose.bearings&&(!beam||(!p.slot&&core?.missing===0));
    add('loose',p,sound,{bearings:xs.size,missing:core?.missing});
  }
  for(const p of eyes){
    const door=p.kind==='doorway',list=ribs.filter(t=>mid(p)>t.x&&mid(p)<end(t)&&
      bottom(t)<=bottom(p)&&joints(t).every(j=>bottom(by(j.target))>=bottom(p)-.55));
    const r=list.toSorted((a,b)=>b.y-a.y)[0];
    const piers=r?joints(r).map(t=>by(t.target)):[];
    const head=of('masonry').find(t=>close(bottom(t),p.y)&&hit({...p,y:p.y-.1},t));
    const drawn=draw.openings.find(t=>t.id===p.id);
    const axes=door?[head&&mid(head)]:[r&&mid(r),piers.length===2?(mid(piers[0])+mid(piers[1]))/2:undefined];
    axes.push(mid(p),drawn?.centre);
    if(!door)axes.push(draw.crowns.find(t=>t.id===r?.id)?.centre);
    if(p.kind==='archway')axes.push(mid(of('grille')[0]));
    const error=(Math.max(...axes)-Math.min(...axes))*scale;
    add('bays',p,error<=rules.bays.tolerancePx,{axes,error,bay:door?head?.id:r?.id},
      [mid(p),door?head?.y:r?.y,mid(p),bottom(p)]);
    const vista=of('vista').find(t=>close(t.x,p.x)&&close(t.y,p.y));
    const permitted=[rules.views[drawn?.view]].flat().includes(p.kind);
    add('views',p,permitted&&rules.sourceView[drawn.key]===drawn.view&&drawn.view===p.shows&&(!vista||vista.shows===p.shows)&&
      (p.kind==='window'?!drawn.floor:drawn.floor&&close(bottom(p),p.floor)),drawn);
    const crossed=of(...rules.crossing.excluded).filter(t=>t.kind==='rib'?ribHits(p,t):hit(p,t));
    add('crossing',p,!crossed.length,crossed.map(t=>t.id));
  }
  for(const [i,t] of draw.transfers.entries()){
    // The two principal scales catch shear as well as independent width/height.
    const [a,b,c,d]=t.matrix;
    const u=Math.hypot(a+d,b-c),v=Math.hypot(a-d,b+c);
    const hi=(u+v)/2,lo=Math.abs(u-v)/2;
    const error=hi/lo-1;
    add('stretch',{id:t.key+'-'+i},lo>0&&error<=rules.stretch.limit,{hi,lo,error},t.box);
  }
  const room=kit.windows[scene.id],limits=kit.wallTest;
  const allowed=m=>!!kit.stock[m]&&room.materials.includes(m);
  for(const p of parts){
    const extra=draw.topsOfFurniture[p.art];
    const pass=allowed(p.material)&&(!extra||(allowed(extra)&&extra===kit.furniture.props[p.art].top));
    add('materials',p,pass,{material:p.material,extra});
  }
  for(const [i,t] of draw.transfers.entries()){
    const pass=allowed(t.material)&&kit.materialCuts[t.material].includes(t.key);
    add('materials',{id:t.key+'-'+i},pass,t.material,t.box);
  }
  for(const f of fields){
    const b=wall.find(t=>t.id===f.id);
    const pass=b&&b.patches.length&&b.departure<=limits.patchTolerance&&b.holes===0&&
      Math.max(b.horizontal,b.vertical)<=limits.maxRun&&draw.transfers.filter(t=>t.key==='slate').length===1;
    add('even',f,pass,b&&{patches:b.patches.length,median:b.median,
      maxDeviation:b.departure,vertical:b.vertical,horizontal:b.horizontal,holes:b.holes});
    for(const q of b.patches)add('even',f,Math.abs(q.value-b.median)<=limits.patchTolerance,q.value,q.points);
  }
  const bands=of(...rules.gap.bands);
  for(const p of bands){
    const beam=draw.beams.find(t=>t.id===p.id);
    add('bands',p,beam?.sampled>0&&!beam.missing&&!p.slot&&!of('hatch').length&&
      !draw.lid&&beam.sampled>=Math.floor(p.w*scale)-4,beam);
  }
  // Group by level, including all joined stock, the continuous floor
  // under both rooms, and the upper cut face. Check the keys actually drawn.
  const rows=[];
  for(const p of bands){
    let row=rows.find(a=>close(a[0].y,p.y));
    if(!row){row=[];rows.push(row);}
    row.push(p);
  }
  for(const row of rows){
    row.sort((a,b)=>a.x-b.x);
    const p=row[0],m=p.material;
    const continuous=row.every((t,i)=>!i||close(t.x,end(row[i-1])));
    const cuts=row.flatMap(q=>draw.beams.find(t=>t.id===q.id)?.cuts??[]);
    const pass=continuous&&row.every(q=>q.material===m)&&cuts.length&&
      cuts.every(key=>kit.materialCuts[m]?.includes(key));
    add('runs',p,pass,{m,cuts,continuous},[p.x,p.y,end(row.at(-1)),bottom(p)]);
  }
  for(const p of of('stringer')){
    const steps=of('tread'),cuts=draw.transfers.filter(t=>['step','stepB','string'].includes(t.key));
    add('runs',p,steps.every(q=>q.material===p.material)&&cuts.length===steps.length+1&&
      cuts.every(t=>t.material===p.material),{m:p.material,treads:steps.length});
  }
  for(const p of of('ladder'))for(const i of [0,1]){
    const t=draw.tops.find(q=>q.id===p.id&&q.side===i);
    const q=by(joints(p).find(j=>j.at===(i?'pinR':'pinL'))?.target);
    const axis=p.x+p.w*i,Y=scene.oy+q.y*scale;
    const rise=Y-t.top,drift=Math.hypot(t.offset,t.pin-Y);
    const pass=q&&rise>=0&&rise<=.25*scale&&!t.holes&&t.pin>=Y&&t.pin<Y+q.h*scale&&
      drift<=kit.scale.tolerancePx&&Math.abs(t.foot-t.bottom)<=kit.placement.floorTolerancePx;
    add('tops',p,pass,{...t,rise,drift},[axis-.11,(t.top-scene.oy)/scale,axis+.11,p.y+.18]);
  }
  // Measure the actual centres, separately from the nominal setting-out.
  // A regular row relocated as a whole must also match both end offsets.
  const posts=of('pier').sort((a,b)=>a.x-b.x),rule=kit.arcade;
  const target=setOut(room,rule),centres=posts.map(mid);
  const measured=pitchCheck(centres,room.run.order,rule.relativeTolerance);
  const row=posts.length===target.count+1&&ribs.length===target.count&&
    draw.crowns.length===target.count&&measured.good;
  const art=draw.transfers.filter(t=>t.key===room.run.drawing);
  const sameSize=art.length===target.count&&art.every(t=>t.matrix.every((u,i)=>close(u,art[0].matrix[i])));
  for(const [i,r] of ribs.entries()){
    const crown=draw.crowns.find(t=>t.id===r.id);
    const actual=centres[i+1]-centres[i];
    const loaded=posts[i+1]&&joints(r).length===2&&joints(r).every(j=>j.good&&
      j.target===posts[i+Number(j.at==='springR')].id);
    const ok=row&&loaded&&close(centres[i],target.xs[i])&&close(centres[i+1],target.xs[i+1])&&
      close(r.x,centres[i])&&close(r.w,actual)&&close(bottom(r),rule.spring);
    add('rhythm',r,ok,{order:measured.order,actual,expected:target.pitch,spread:measured.spread},
      [r.x,rule.spring,end(r),rule.spring]);
    const painted=crown?.key===room.run.drawing&&sameSize&&close(crown.left,centres[i])&&
      close(crown.right,centres[i+1])&&close(crown.y,r.y)&&close(crown.spring,rule.spring)&&
      crown.feet.length===2&&crown.feet.every((t,n)=>close(t.edge,centres[i+n])&&
        t.coverage===t.probes&&t.probes>0&&t.gap<=kit.scale.tolerancePx);
    add('spring',r,painted,crown);
  }
  for(const p of [...of('window','archway','recess')]){
    const axis=target.centres.find(x=>Math.abs(mid(p)-x)*scale<=rules.bays.tolerancePx);
    const centred=!!axis&&ribs.some(r=>close(mid(r),axis));
    add('axes',p,centred,{axis,actual:mid(p)},[mid(p),rule.spring,mid(p),bottom(p)]);
  }
  const bunk=parts.find(p=>p.art==='bunk');
  const bunkArt=draw.objects.find(p=>p.id===bunk.id);
  const uprights=rule.bunkPosts.map(([a,b])=>({...bunkArt,x:bunkArt.x+a*bunkArt.w,w:(b-a)*bunkArt.w}));
  for(const p of of('ladder')){
    const q=draw.tops.filter(t=>t.id===p.id);
    const side=Math.max(...q.map(t=>Math.abs((t.centre-scene.ox)/scale-mid(p))))+.095;
    uprights.push({...p,x:mid(p)-side,w:2*side,h:p.h+.2,y:p.y-.2});
  }
  for(const p of uprights){
    const conflicts=posts.filter(q=>hit(p,q));
    add('uprights',p,!conflicts.length,conflicts.map(q=>q.id));
  }
  if(!draw.transfers.length)throw Error('empty paint trace');
  return Object.fromEntries(['stretch','surface','gap','loose','bays','views','crossing','materials','even','bands','runs','tops','rhythm','spring','axes','uprights'].map(test=>{
    const results=marks.filter(t=>t.test===test);
    if(!results.length)throw Error('missing '+test);
    return [test,{good:results.filter(t=>t.good).length,bad:results.filter(t=>!t.good).length,marks:results}];
  }));
}
