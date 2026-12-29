// Test the geometry together with evidence from the actual paint calls.
// Units in the scene are steps. Each result carries [left,top,right,bottom].
import {kit} from './layout.mjs';
const rules=kit.craft;
const mid=p=>p.x+p.w/2;
const end=p=>p.x+p.w, bottom=p=>p.y+p.h;
const epsilon=1e-6, close=(a,b)=>Math.abs(a-b)<epsilon;
const box=p=>[p.x,p.y,end(p),bottom(p)];
const inside=(p,q)=>p.x>=q.x-epsilon&&end(p)<=end(q)+epsilon&&p.y>=q.y-epsilon&&bottom(p)<=bottom(q)+epsilon;
const hit=(p,q)=>end(p)>q.x+epsilon&&p.x<end(q)-epsilon&&bottom(p)>q.y+epsilon&&p.y<bottom(q)-epsilon;

export function inspect(scene,audit,draw){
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
  for(const p of draw.inlays){
    const q=fields.find(f=>inside(p,f));
    const blocked=[...eyes,...of('pier','plinth','recess')].filter(t=>hit(t,p));
    add('surface',p,q&&!blocked.length,{carrier:q?.id,plane:q?.plane,blocked:blocked.map(t=>t.id)});
  }
  for(const p of of('doorway')){
    const beam={id:p.id+'Head',x:p.x,y:p.y-.156,w:p.w,h:.156};
    const q=of('masonry').find(f=>inside(beam,f));
    add('surface',beam,!!q,{carrier:q?.id,plane:q?.plane});
  }
  for(const p of of('ladder')){
    const hooks=joints(p).filter(t=>t.at.startsWith('hook')),q=by(hooks[0]?.target);
    const aligned=hooks.length===2&&hooks.every(t=>t.good&&t.target===q?.id);
    const trap=q?.kind==='hatch';
    const core=draw.beams.find(t=>t.id===q?.id);
    const intact=trap?(!q.margin&&draw.lid&&close(p.y,bottom(q))):
      (q&&rules.gap.timber.includes(q.kind)&&!q.slot&&close(p.y,q.y)&&p.x>=q.x&&end(p)<=end(q)&&core?.missing===0);
    add('gap',p,aligned&&intact&&draw.rails.includes(p.id),{receiver:q?.id,trapdoor:trap,core,aligned},
      [p.x-.08,p.y-.08,end(p)+.08,p.y+.38]);
  }
  for(const p of of(...rules.loose.parts)){
    const j=joints(p),xs=new Set(j.filter(t=>t.good).map(t=>t.x.toFixed(5)));
    const beam=rules.gap.timber.includes(p.kind),core=draw.beams.find(t=>t.id===p.id);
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
  if(!draw.transfers.length)throw Error('empty paint trace');
  return Object.fromEntries(['stretch','surface','gap','loose','bays','views','crossing'].map(test=>{
    const results=marks.filter(t=>t.test===test);
    if(!results.length)throw Error('missing '+test);
    return [test,{good:results.filter(t=>t.good).length,bad:results.filter(t=>!t.good).length,marks:results}];
  }));
}
