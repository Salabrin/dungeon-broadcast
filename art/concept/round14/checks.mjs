// Compare assembled parts with the plan and declared placement rules.
import {inspect} from './craft.mjs';
import assert from 'node:assert/strict';
import {placement} from './placement.mjs';
import {readFileSync,writeFileSync} from 'node:fs';
import {png,render} from '../round5/canvas.mjs';
import {build,check,kit} from './layout.mjs';
import {measure,numbers,windowCheck} from './measure.mjs';
import {join} from 'node:path';

const here='../round14/',home=import.meta.dirname;
const save=(file,data)=>writeFileSync(join(home,'checks',file+'.json'),JSON.stringify(data,(key,v)=>
  typeof v==='number'?Number(v.toFixed(6)):v,2)+'\n');
const inputs=['ag1','ag2'];
const files=inputs.map(id=>join(home,'source',id+'.png'));
const metrics=await measure(files);
const table=Object.fromEntries(metrics.map((d,i)=>[inputs[i],
  {width:d.width,height:d.height,figures:numbers(d),window:windowCheck(d)}]));
save('measurements',table);

function probe(){
  const s=build('ag1'), moves=structuredClone(s);
  const shift=moves.parts.find(p=>p.kind==='knee');
  shift.x+=5/moves.scale;
  assert(check(moves).bad&&check(moves).unsupported.length);
  const lost=structuredClone(s);
  lost.links.splice(lost.links.findIndex(l=>l.from.startsWith('bridge')),1);
  assert(check(lost).unsupported.length);
  const pin=structuredClone(s);
  pin.parts.find(p=>p.kind==='chain').plane='far';
  assert(check(pin).bad);
  const pier=structuredClone(s);
  pier.parts.push({kind:'column',plane:'wall',id:'dummy'});
  assert(check(pier).doubles.length);
  const r=build('ag2');
  r.parts.find(p=>p.kind==='ladder').x+=6/r.scale;
  assert(check(r).bad&&check(r).plan.some(e=>!e.ok));
  console.log('Caught shifted knee, lost bearing, wrong plane, illegal wall column and displaced ladder');
}
probe();


const get=name=>JSON.parse(readFileSync(join(home,'checks',name+'.json')));
const jobs=[];
for(const id of ['ag1','ag2']){
  const scene=build(id),{ox,oy,scale,width,height}=scene;
  const audit=check(scene),{joints,plan,good,bad,contacts,roots,walks,maxPx}=audit;
  const feet=get('feet-'+id),tests=placement(scene,audit,feet);
  // Keep all assertions on the plan. Project the marks, never the input.
  const depth=get('depth-'+id);
  function lift(name,at){
    const a=depth.placements.find(d=>d.id===name);
    if(name?.startsWith('chain')&&at==='eye')return depth.band;
    if(name?.startsWith('grille'))return depth.band;
    return a?.up??0;
  }
  const points=joints.map(j=>({...j,x:ox+j.x*scale,y:oy+j.y*scale-lift(j.from,j.at)}));
  function project(marks){
    return marks.map(m=>{
      const [x,y,u,v]=m.points,d=m.test==='even'?0:lift(m.part)/scale;
      return {...m,points:[x,y-d,u,v-d]};
    });
  }
  const art=png(here+'source/'+id+'.png');
  const data={art,ox,oy,scale,width,height,plan,points};
  const standards={
    sockets:bad===0&&audit.failed.length===0&&audit.unsupported.length===0&&audit.doubles.length===0,
    plan:plan.every(e=>e.ok),placement:tests.bad===0
  };
  console.log(id,good,'good',bad,'bad including',contacts,'sole contacts, max',maxPx,
    roots,'rooted paths checked,',walks,'walk parts,',plan.length,'plan edges',table[id].figures);
  console.log('Placement',tests.good,tests.bad,tests.marks.filter(m=>!m.good),'checks',standards);
  const trace=get('trace-'+id);
  const wall=get('wall-'+id);
  const craft=inspect(scene,audit,trace,wall);
  assert.equal(trace.stone,kit.windows[id].stone);
  // Check the old obligations as well as the complete AF1 layout in proof.mjs.
  const reference=JSON.parse(readFileSync(join(home,'../round12/checks/ae1.json'))).scene;
  const geometry=(s,kinds)=>s.parts.filter(p=>kinds.includes(p.kind)).map(
    p=>[p.kind,p.x,p.y,p.w,p.h,p.art,p.variant,p.flip].map(x=>typeof x==='number'?+x.toFixed(6):x));
  const fixed=['ladder','slab','masonry','doorway','bridge','shoe','chain','plate','stringer','tread'];
  assert.deepEqual(geometry(scene,fixed),geometry(reference,fixed));
  assert.deepEqual(JSON.parse(JSON.stringify(scene.edges,(_,v)=>typeof v==='number'?+v.toFixed(6):v)),reference.edges);
  // The plan fixes the deck ends. Timber splice positions are shop cuts.
  const runs=s=>[-5.4,-2.7].map(y=>{
    const row=s.parts.filter(p=>p.kind==='deck'&&Math.abs(p.y-y)<1e-6);
    return [row[0].x,row.at(-1).x+row.at(-1).w,...row.map(p=>p.h)];
  });
  assert.deepEqual(runs(scene),runs(reference));
  assert(png(here+'checks/bare-'+id+'.png')===png('../round12/checks/bare-ae1.png'),'changed backing');
  const refKit=JSON.parse(readFileSync(join(home,'../round12/kit.json')));
  for(const key of ['stone','light','stock','furniture'])assert.deepEqual(JSON.parse(JSON.stringify(kit[key],(k,v)=>k==='depth'?undefined:v)),refKit[key]);
  const other=build(id==='ag1'?'ag2':'ag1');
  assert.deepEqual(geometry(scene,[...fixed,'deck','pocket','knee','standing','sconce','lamp','banner','wash']),
    geometry(other,[...fixed,'deck','pocket','knee','standing','sconce','lamp','banner','wash']));
  assert.deepEqual(scene.lights.filter(t=>t.type!=='cold'),other.lights.filter(t=>t.type!=='cold'));
  // Each mutation must trip the intended mark on its own. Use disposable
  // copies with a fresh graph audit and never paint the probes as results.
  function breaks(test,mutate){
    const s=structuredClone(scene),ink=structuredClone(trace);
    mutate(s,ink);
    const altered=inspect(s,check(s),ink,wall)[test];
    assert(altered.bad>craft[test].bad,'missed '+test+' in '+id);
  }
  breaks('rhythm',s=>{s.parts.filter(p=>p.kind==='pier')[1].x+=s.run.pitch*.03;});
  breaks('spring',(_,d)=>{d.crowns[0].feet[0].coverage=0;});
  breaks('axes',s=>{s.parts.find(t=>t.kind==='recess').x+=3/scale;});
  breaks('uprights',(_,d)=>{d.objects.find(t=>t.key==='bunk').x=scene.run.xs[1]-.09;});
  breaks('stretch',(_,d)=>{d.transfers[0].matrix[0]*=1.03;});
  breaks('surface',s=>{
    const b=s.parts.find(p=>p.kind==='banner'),pier=s.parts.find(p=>p.kind==='pier');
    b.x=pier.x-.1;b.y=pier.y;
  });
  breaks('gap',s=>{s.parts.find(p=>p.arrival).slot=true;});
  breaks('materials',s=>{s.parts[0].material='plaster';});
  breaks('materials',(_,d)=>{d.transfers[0].material='paint';});
  breaks('runs',s=>{s.parts.find(p=>p.arrival).material='cloth';});
  breaks('bands',(_,d)=>{d.beams[0].missing++;});
  breaks('tops',(_,d)=>{d.tops[0].top=d.tops[0].walk+1;});
  for(const fault of [{departure:.14},{horizontal:2.1},{vertical:2.1}]){
    const altered=structuredClone(wall);
    Object.assign(altered[0],fault);
    assert(inspect(scene,audit,trace,altered).even.bad>craft.even.bad);
  }
  breaks('loose',s=>s.links.splice(s.links.findIndex(t=>t.from.startsWith('slab')),1));
  breaks('bays',(_,d)=>{d.openings[0].centre+=3/scale;});
  breaks('views',(_,d)=>{d.openings[0].key='gate';});
  breaks('crossing',s=>{
    const p=s.parts.find(p=>p.kind==='window');
    Object.assign(s.parts.find(q=>q.kind==='ladder'),{x:p.x,y:p.y});
  });
  for(const [test,{good,bad,marks}] of Object.entries(craft)){
    standards[test]=!bad;
    console.log(test,good,bad,marks.filter(t=>!t.good).slice(0,5));
    const context=test==='crossing'?scene.parts.filter(p=>kit.craft.crossing.excluded.includes(p.kind)&&p.kind!=='rib'):null;
    jobs.push({...data,art:test==='even'?png(here+'checks/bare-'+id+'.png'):art,file:here+'checks/'+test+'-'+id+'.png',marks:project(marks),context,title:test});
  }
  save(id,{scene,audit,standards,tests,craft});
  if(Object.values(standards).includes(false))process.exitCode=1;
  jobs.push({...data,file:here+'checks/joints-'+id+'.png',dots:true},
    {...data,file:here+'checks/plan-'+id+'.png'},
    {...data,file:here+'checks/placement-'+id+'.png',marks:project(tests.marks)},
    {...data,file:here+'checks/feet-'+id+'.png',marks:project(tests.marks).filter(m=>
      ['leg','stack','table gap','body','opening'].includes(m.test))});
  // Exercise the red marks without touching the exported rooms.
  const copy=structuredClone(scene);
  copy.parts.find(p=>p.kind==='window').w=3.4;
  copy.parts.find(p=>p.art==='table').x=copy.parts.find(p=>p.art==='bench').x;
  const moved=structuredClone(feet);moved.find(p=>p.key==='rack').y-=5/scale;
  copy.parts.find(p=>p.kind==='knee').w=1.5;
  const caught=placement(copy,audit,moved).marks.filter(m=>!m.good);
  for(const t of ['opening','table gap','leg','size'])
    assert(caught.some(m=>m.test===t),'missed '+t);
}
await render(jobs,async ({art,width,height,ox,oy,scale,points,plan,dots,marks,context,title})=>{
  const im=new Image();im.src=art;await im.decode();
  const c=Object.assign(document.createElement('canvas'),{width,height}).getContext('2d',{willReadFrequently:true});
  c.drawImage(im,0,0,width,height);
  c.fillStyle=dots?'#040a1c61':'#040a1c3a';c.fillRect(0,0,width,height);
  function line(x,y,u,v,w=2){
    c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke();
  }
  if(marks){
    if(context){
      c.strokeStyle='#77d2ffbb';c.lineWidth=1.4;
      for(const p of context)c.strokeRect(ox+scale*p.x,oy+scale*p.y,scale*p.w,scale*p.h);
    }
    for(const {test,part,good,value,points:[l,t,r,b]} of marks.toSorted((a,b)=>b.good-a.good)){
      const x=ox+l*scale,y=oy+t*scale,u=ox+r*scale,v=oy+b*scale;
      const color=good?'#69ffa4':'#ff3344';
      const dot=(x,y)=>{
        c.fillStyle=color;c.strokeStyle='#0d101d';c.lineWidth=1.5;
        c.beginPath();c.arc(x,y,good?3.8:7,0,2*Math.PI);c.fill();c.stroke();
      };
      c.strokeStyle=color;
      if(['owner','overlap','size','opening','clearance','stretch','surface','gap','loose','views','crossing','even','runs','bands','materials','tops','spring','uprights'].includes(test)){
        c.globalAlpha=['materials','stretch'].includes(test)&&good?.25:good?((test==='overlap'||test==='owner') ? .44 : .91):1;
        c.lineWidth=good?1.7:4;
        if(test==='clearance'||test==='overlap')c.setLineDash([6,5]);
        c.strokeRect(x,y,u-x,v-y);
        c.setLineDash([]);c.globalAlpha=1;
        if(test==='owner'||test==='opening'||!good)dot(x,y);
        if(test==='views'){
          c.font='bold 18px Arial';
          const label=value.view.toUpperCase(),w=c.measureText(label).width+20;
          const l=Math.max(2,Math.min(width-w-2,(x+u-w)/2));
          c.fillStyle='#0d1525ec';c.fillRect(l,y-30,w,27);
          c.fillStyle=color;c.fillText(label,l+10,y-10);
        }
        if(['surface','loose','gap'].includes(test))
          for(const p of points.filter(j=>j.from===part))dot(p.x,p.y);
      }else{
        line(x,y,u,v,good?1.8:4);dot(x,y);dot(u,v);
        if(test==='rhythm'){
          const m=(x+u)/2;
          c.fillStyle='#0c1423';c.fillRect(m-73,y+16,146,42);
          c.textAlign='center';c.font='bold 25px Arial';c.fillStyle=color;
          c.fillText(value.actual.toFixed(4),m,y+45);c.textAlign='left';
          c.strokeStyle=color;c.globalAlpha=.62;c.setLineDash([7,6]);
          for(const a of [x,u])line(a,y,a,oy,1.8);
          c.globalAlpha=1;c.setLineDash([]);
        }
      }
    }
    if(title){
      const labels={
        rhythm:'Equal bays    /    steps between pier centres    /    2% limit',
        spring:'Springing    /    two painted seats per arch',
        axes:'Centred in the bay    /    window, gate and niches',
        uprights:'No doubled uprights    /    bunk and ladder clearance',
        surface:'One bearing face    /    pins and footprints',
        loose:'Support at both ends    /    bearings and load paths',
        gap:'Solid landings    /    ladder pins and feet',
        materials:'Room stock    /    part names and source cuts',
        even:'Single masonry    /    exposed patches on the bare field',
        runs:'One material for each run    /    cut faces, walks and stairs',
        bands:'Unbroken section    /    painted core across each span',
        tops:'Wooden stiles    /    top and fixing on the walk',
        crossing:'Clear openings    /    blue marks the adjacent structure',
        views:'Views    /    contents of each opening',
        stretch:'Uniform scaling    /    source extents before trimming',
        bays:'Bay axes    /    centre through head and sill'
      };
      const bad=marks.filter(t=>!t.good).length;
      c.fillStyle='#111827';c.fillRect(0,0,width,38);
      c.font='bold 21px Arial';c.fillStyle='#f9e6c7';c.fillText(labels[title],36,27);
      c.textAlign='right';c.fillStyle=bad?'#ff5264':'#7fe4aa';
      c.fillText((marks.length-bad)+' passed     /     '+bad+' failed',width-36,27);
    }
  }else if(dots){
    const seen=new Map();
    for(const {x,y,good,dx,dy} of points.toSorted((a,b)=>b.good-a.good)){
      const key=Math.round(x)+'/'+Math.round(y);
      const n=seen.get(key)??0;
      seen.set(key,n+1);
      c.strokeStyle='#03070e';c.lineWidth=1.8;
      c.fillStyle=good?'#54ff83':'#ff3a3a';
      c.beginPath();c.arc(x,y,n?2.1:5.1,0,Math.PI*2);c.fill();c.stroke();

    }
  } else {
    for(const e of plan){
      const x=ox+scale*e.x,y=oy+scale*e.y,u=ox+scale*e.u,v=oy+scale*e.v;
      c.strokeStyle=!e.ok?'#ff3322':e.margin?'#ffdc53':['door','ladder','hatch'].includes(e.kind)?'#ff65c2':'#19ffed';
      if(e.kind==='door'){
        c.lineWidth=2;c.strokeRect(x,oy+scale*e.head,u-x,(e.y-e.head)*scale);
      }else if(e.kind==='hatch'){
        c.strokeStyle=e.ok?'#19ffed':'#ff3322';
        line(x-e.gap*scale/2,y,x+e.gap*scale/2,y,4);
      }else if(e.kind==='ladder'){
        const half=(e.gap??.86)*scale/2;
        for(const d of [-half,half])line(x+d,y,x+d,v);
        if(e.kind==='ladder'){
          const n=Math.round((e.v-e.y)/.34);
          for(let i=0;i<n;i++)line(x-half,y+(i+.5)*(v-y)/n,x+half,y+(i+.5)*(v-y)/n,1);
        }
      }else if(e.kind==='stairs'){
        const n=Math.ceil((v-y)/scale/.22);
        for(let i=0;i<n;i++){
          const l=x+i*(u-x)/n,t=y+i*(v-y)/n,b=t+(v-y)/n;
          line(l,t,l,b);line(l,b,l+(u-x)/n,b);
        }
      }else{
        line(x,y,u,y);
      }
    }
  }
  // Full-size joints and plan. More compact annotated inspection copies.
  if(marks){
    const proof=Object.assign(document.createElement('canvas'),{width:Math.round(width*.625),height:Math.round(height*.625)});
    proof.getContext('2d').drawImage(c.canvas,0,0,proof.width,proof.height);
    return proof.toDataURL().split(',')[1];
  }
  return c.canvas.toDataURL().split(',')[1];
});
