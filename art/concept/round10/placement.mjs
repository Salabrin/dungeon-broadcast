import {kit} from './layout.mjs';
const {scale:k,placement:rules,furniture,openingRules}=kit;
const centre=p=>p.x+p.w/2, near=(v,w)=>Math.abs(v-w)<1e-6;
const distance=(a,b)=>Math.max(a.x-b.x-b.w,b.x-a.x-a.w,0);
const intersects=(a,b)=>a.x<b.x+b.w-1e-6&&b.x<a.x+a.w-1e-6&&a.y<b.y+b.h-1e-6&&b.y<a.y+a.h-1e-6;
const own=(p,x)=>p.x<=x+1e-6&&x<=p.x+p.w+1e-6&&(!p.slot||Math.abs(x-p.slot.x)>=p.slot.half-1e-6);
export function placement(scene,audit,paint){
  const {parts,edges,links,scale}=scene,marks=[];
  const byId=id=>parts.find(p=>p.id===id);
  const of=(...kinds)=>parts.filter(p=>kinds.includes(p.kind));
  const measure=(test,p,good,value,points=null)=>marks.push({
    test,part:p.id,good:!!good,value,points:points??[p.x,p.y,p.x+p.w,p.y+p.h]
  });
  const bounds=p=>[p.x,p.y,p.x+p.w,p.y+p.h];
  const line=(x,y,u,v)=>[x,y,u,v];
  const decks=of('deck','bridge','slab'),ladders=of('ladder');
  // Solid slot shoulders belong to one through beam. A splice is a butt
  // between two pieces of stock, never the edge of a mortise or hatch.
  const seams=decks.filter(p=>decks.some(q=>p!==q&&near(p.x,q.x+q.w)&&near(p.y,q.y)));
  const minSeam=(x,y)=>Math.min(...seams.filter(p=>near(p.y,y)).map(p=>Math.abs(p.x-x)));
  const minimum=k.ladder*rules.ladder.seamDistance;
  for(const l of ladders){
    const receiver=of('hatch').find(p=>near(p.y+p.h,l.y)&&near(centre(p),centre(l)))??
      decks.find(p=>p.slot&&near(p.y,l.y)&&near(p.slot.x,centre(l)));
    const axis=receiver?.slot?.x??(receiver?centre(receiver):NaN);
    const err=Math.abs(axis-centre(l))*scale;
    measure('centre',l,err<=k.tolerancePx,err,line(centre(l),l.y,centre(l),l.y+l.h));
    for(const other of ladders.filter(p=>near(p.y,l.y+l.h))){
      const d=Math.abs(centre(l)-centre(other));
      measure('offset',l,near(d,0)||d>=k.ladder*rules.ladder.diametersOffset,d,
        line(centre(l),other.y-.25,centre(other),other.y-.25));
    }
    for(const x of [l.x,l.x+l.w]){
      const y=l.y+l.h;
      const hook=minSeam(x,receiver?.y),foot=minSeam(x,y);
      const landed=receiver?.kind==='hatch'?
        links.some(t=>t.from===receiver.id&&t.at===(near(x,l.x)?'rimL':'rimR')&&byId(t.target)?.kind==='slab'):
        receiver&&x-minimum>=receiver.x&&x+minimum<=receiver.x+receiver.w;
      measure('hook',l,landed&&hook>=minimum,Number.isFinite(hook)?hook:'unspliced',line(x-minimum,l.y,x+minimum,l.y));
      measure('foot seam',l,foot>=minimum&&decks.some(p=>near(p.y,y)&&own(p,x)),
        Number.isFinite(foot)?foot:'unspliced',line(x-minimum,y,x+minimum,y));
    }
    // The walked surfaces serving the climb and the two hatch irons are
    // intentional contacts. Test every independent support alongside the run.
    const keep=k.ladder*rules.ladder.clearance;
    const obstacles=parts.filter(p=>(p.plane==='structure'||['pocket','pier','plinth','rib'].includes(p.kind))&&
      p!==l&&p.kind!=='hatch'&&p.kind!=='ladder'&&p.y+p.h>l.y+1e-6&&p.y<l.y+l.h-1e-6&&
      !(decks.includes(p)&&near(p.y,l.y)&&p.slot&&near(p.slot.x,centre(l))));
    const min=Math.min(...obstacles.map(p=>distance(l,p)));
    measure('clearance',l,min>=keep-1e-6,min,[l.x-keep,l.y,l.x+l.w+keep,l.y+l.h]);
  }
  const knees=of('knee'),spec=rules.knee;
  for(const knee of knees){
    const spans=links.filter(t=>t.target===knee.id).map(l=>byId(l.from));
    const span=Math.min(...spans.map(p=>p.w));
    const clear=Math.min(...decks.filter(p=>p.y>knee.y&&own(p,centre(knee))).map(p=>p.y-knee.y));
    const ratio=Math.max(knee.w,knee.h)/span;
    measure('size',knee,ratio<=spec.maxDepthFraction&&knee.h/clear<=spec.maxHeightFraction,
      {span,clear,width:knee.w,depth:knee.h,ratio,height:knee.h/clear});
    const next=knees.filter(p=>near(p.y,knee.y)&&p.x>knee.x).sort((a,b)=>a.x-b.x)[0];
    if(next){
      const gap=distance(knee,next)/Math.max(knee.w,next.w);
      measure('spacing',knee,gap>=spec.gapWidths,gap,line(knee.x+knee.w,knee.y+.27,next.x,next.y+.27));
    }
  }
  for(const p of of('deck','bridge')){
    const supports=links.filter(t=>t.from===p.id).map(t=>byId(t.target));
    const short=p.w<spec.shortSpanWidths*Math.max(...supports.map(q=>q.w));
    const seated=supports.length===2&&supports[0]!==supports[1]&&p.w<=kit.assembly.maxSpan;
    measure('end bearings',p,seated&&(!short||supports.length<=spec.maxShortCount),
      {short,length:p.w,count:supports.length},line(p.x,p.y+p.h,p.x+p.w,p.y+p.h));
  }
  for(const p of of('pier')){
    const carries=links.some(t=>t.target===p.id&&byId(t.from).kind==='rib');
    measure('pier',p,carries&&!audit.doubles.includes(p.id)&&!audit.failed.includes(p.id),carries,
      line(centre(p),p.y,centre(p),p.y+p.h));
  }

  for(const p of parts.filter(p=>p.shows||p.kind in openingRules)){
    const rule=openingRules[p.kind],sill=p.floor-p.y-p.h;
    const threshold=of('threshold').find(t=>t.opening===p.id&&near(p.floor,t.y+t.h));
    const barred=of('grille').some(g=>near(centre(p),centre(g))&&near(g.y+g.h,p.floor));
    const open=rule&&(p.kind==='window'?sill>=rule.minSill&&p.w<=rule.maxWidth&&rule.shows.includes(p.shows):
      near(sill,0)&&threshold&&p.shows==='passage'&&(p.kind==='archway'?barred:
        edges.some(e=>e.kind==='door'&&near(p.x,e.x)&&near(p.floor,e.y))));
    measure('opening',p,open,{kind:p.kind,width:p.w,sill,shows:p.shows,threshold:!!threshold,barred});
  }
  const props=of('standing','wash','banner','sconce','lamp');
  for(const p of props){
    const key=p.art??p.kind,info=furniture.props[key];
    if(!p.body)measure('owner',p,info?.owner&&info?.use,info);
    const carrier=byId(links.find(t=>t.from===p.id&&t.role==='contact')?.target);
    if(p.under){
      const ok=furniture.stacks.some(([a,b])=>a===key&&b===carrier.art)&&p.x>=carrier.x-1e-6&&
        p.x+p.w<=carrier.x+carrier.w+1e-6;
      measure('stack',p,ok,[key,carrier.art],line(p.x,carrier.y,p.x+p.w,carrier.y));
    }
    if(p.kind==='standing'){
      const samples=paint.filter(t=>t.id===p.id);
      if(samples.length!==(p.body?1:info.feet.length))throw Error('Missing foot for '+key);
      for(const sample of samples){
        const {x,y}=sample;
        const delta=Math.abs(y-carrier.y)*scale;
        const seam=minSeam(x,carrier.y)*scale;
        measure(p.body?'body':'leg',p,delta<=rules.floorTolerancePx&&own(carrier,x)&&seam>rules.floorTolerancePx,
          {key,leg:sample.leg,delta,seam:Number.isFinite(seam)?seam:null},line(x-.09,y,x+.09,y));
      }
    }
    const hit=props.filter(q=>q!==p&&intersects(q,p));
    const clear=hit.every(q=>p.under===q.id||q.under===p.id||
      (p.group&&p.group===q.group&&![p.art,q.art].includes('bench')));
    measure('overlap',p,clear,hit.map(q=>q.id),bounds(p));
  }
  const table=props.find(p=>p.art==='table'),bench=props.find(p=>p.art==='bench');
  const gap=distance(table,bench);
  measure('table gap',table,gap>0&&near(table.y+table.h,bench.y+bench.h),gap,
    line(bench.x+bench.w,bench.y+.1,table.x,bench.y+.1));
  const counts={};
  for(const t of marks){
    const count=counts[t.test]??={good:0,bad:0};count[t.good?'good':'bad']++;
  }
  return {counts,good:marks.filter(m=>m.good).length,bad:marks.filter(m=>!m.good).length,marks};
}
