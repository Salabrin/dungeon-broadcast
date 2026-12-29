// Compare assembled parts with the plan and declared placement rules.
import {inspect} from './craft.mjs';
import assert from 'node:assert/strict';
import {placement} from './placement.mjs';
import {readFileSync,writeFileSync} from 'node:fs';
import {png,render} from '../round5/canvas.mjs';
import {build,check,kit} from './layout.mjs';
import {measure,numbers,windowCheck} from './measure.mjs';
import {join} from 'node:path';

const here='../round11/',home=import.meta.dirname;
const save=(file,data)=>writeFileSync(join(home,'checks',file+'.json'),JSON.stringify(data,(key,v)=>
  typeof v==='number'?Number(v.toFixed(6)):v,2)+'\n');
const inputs=['ad1','ad2','ac1','ac2'];
const files=inputs.map(id=>join(home,id.startsWith('ac')?'../round10':'','source',id+'.png'));
const metrics=await measure(files);
const table=Object.fromEntries(metrics.map((d,i)=>[inputs[i],
  {width:d.width,height:d.height,figures:numbers(d),window:windowCheck(d)}]));
save('measurements',table);

function probe(){
  const s=build('ad1'), moves=structuredClone(s);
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
  const r=build('ad2');
  r.parts.find(p=>p.kind==='ladder').x+=6/r.scale;
  assert(check(r).bad&&check(r).plan.some(e=>!e.ok));
  console.log('Caught shifted knee, lost bearing, wrong plane, illegal wall column and displaced ladder');
}
probe();


const get=name=>JSON.parse(readFileSync(join(home,'checks',name+'.json')));
const jobs=[];
for(const id of ['ad1','ad2']){
  const scene=build(id),{ox,oy,scale,width,height}=scene;
  const audit=check(scene),{joints,plan,good,bad,contacts,roots,walks,maxPx}=audit;
  const feet=get('feet-'+id),tests=placement(scene,audit,feet);
  const points=joints.map(j=>({...j,x:ox+j.x*scale,y:oy+j.y*scale}));
  const art=png(here+'source/'+id+'.png');
  const data={art,ox,oy,scale,width,height,plan,points};
  const world=get('world-'+id);
  const result=world.after;
  const standards={
    sockets:bad===0&&audit.failed.length===0&&audit.unsupported.length===0&&audit.doubles.length===0,
    plan:plan.every(e=>e.ok),placement:tests.bad===0,
    world:result.ratio>=kit.light.limits.wallDetailRatio&&
      Math.max(...result.spread)<=kit.light.limits.brightnessSpread&&result.planes[1].warm>=kit.light.limits.wallWarm&&result.planes[3].cold>=kit.light.limits.frontCold,
    window:table[id].window==='in range'
  };
  console.log(id,good,'good',bad,'bad including',contacts,'sole contacts, max',maxPx,
    roots,'rooted paths checked,',walks,'walk parts,',plan.length,'plan edges',table[id].figures);
  console.log('Placement',tests.good,tests.bad,tests.marks.filter(m=>!m.good),'checks',standards);
  const trace=get('trace-'+id);
  const craft=inspect(scene,audit,trace);
  for(const [test,{good,bad,marks}] of Object.entries(craft)){
    standards[test]=!bad;
    console.log(test,good,bad,marks.filter(t=>!t.good).slice(0,5));
    jobs.push({...data,file:here+'checks/'+test+'-'+id+'.png',marks});
  }
  save(id,{scene,audit,standards,tests,craft});
  jobs.push({...data,file:here+'checks/joints-'+id+'.png',dots:true},
    {...data,file:here+'checks/plan-'+id+'.png'},
    {...data,file:here+'checks/placement-'+id+'.png',marks:tests.marks},
    {...data,file:here+'checks/feet-'+id+'.png',marks:tests.marks.filter(m=>
      ['leg','stack','table gap','body','opening'].includes(m.test))});
  // Exercise the red marks without touching the exported rooms.
  const copy=structuredClone(scene);
  copy.parts.find(p=>p.kind==='window').w=3.4;
  copy.parts.find(p=>p.art==='table').x=copy.parts.find(p=>p.art==='bench').x;
  const moved=structuredClone(feet);moved.find(p=>p.key==='rack').y-=5/scale;
  if(id==='ad1')copy.parts.find(p=>p.kind==='knee').w=1.5;
  const caught=placement(copy,audit,moved).marks.filter(m=>!m.good);
  for(const t of ['opening','table gap','leg',...(id==='ad1'?['size']:[])])
    assert(caught.some(m=>m.test===t),'missed '+t);
}
await render(jobs,async ({art,width,height,ox,oy,scale,points,plan,dots,marks})=>{
  const im=new Image();im.src=art;await im.decode();
  const c=Object.assign(document.createElement('canvas'),{width,height}).getContext('2d',{willReadFrequently:true});
  c.drawImage(im,0,0,width,height);
  c.fillStyle=dots?'#040a1c61':'#040a1c3a';c.fillRect(0,0,width,height);
  function line(x,y,u,v,w=2){
    c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke();
  }
  if(marks){
    for(const {test,good,points:[l,t,r,b]} of marks.toSorted((a,b)=>b.good-a.good)){
      const x=ox+l*scale,y=oy+t*scale,u=ox+r*scale,v=oy+b*scale;
      const color=good?'#69ffa4':'#ff3344';
      const dot=(x,y)=>{
        c.fillStyle=color;c.strokeStyle='#0d101d';c.lineWidth=1.5;
        c.beginPath();c.arc(x,y,good?3.8:7,0,2*Math.PI);c.fill();c.stroke();
      };
      c.strokeStyle=color;
      if(['owner','overlap','size','opening','clearance','stretch','surface','gap','loose','views','crossing'].includes(test)){
        c.globalAlpha=test==='stretch'&&good?.25:good?((test==='overlap'||test==='owner') ? .44 : .91):1;
        c.lineWidth=good?1.7:4;
        if(test==='clearance'||test==='overlap')c.setLineDash([6,5]);
        c.strokeRect(x,y,u-x,v-y);
        c.setLineDash([]);c.globalAlpha=1;
        if(test==='owner'||test==='opening'||!good)dot(x,y);
      }else{
        line(x,y,u,v,good?1.8:4);dot(x,y);dot(u,v);
      }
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
      }else if(e.kind==='ladder'||e.kind==='hatch'){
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
  return c.canvas.toDataURL().split(',')[1];
});
