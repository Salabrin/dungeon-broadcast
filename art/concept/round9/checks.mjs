// Structural checks, fault probes, plan guides and a separate registration
// test for the single flattened repaint. Node 24, Chromium as in measure.mjs.
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import puppeteer from 'puppeteer-core';
import {png,render} from '../round5/canvas.mjs';
import {build,check,kit} from './layout.mjs';
import {measure,numbers,windowCheck} from './measure.mjs';
import {join} from 'node:path';

const here='../round9/',home=import.meta.dirname;
const save=(file,data)=>writeFileSync(join(home,'checks',file+'.json'),JSON.stringify(data,(key,v)=>
  typeof v==='number'?Number(v.toFixed(6)):v,2)+'\n');
const inputs=['timber','reveals','irons','returns9','repairs9','returnsill','ab1','ab2','ab1-u'];
const files=inputs.map(id=>join(home,'source',id+'.png'));
const metrics=await measure([...files,join(home,'../round4/source/m3-v3.png'),join(home,'../round8/source/aa1.png')]);
const table=Object.fromEntries(metrics.map((d,i)=>[inputs[i]??(i===9?'m3-v3':'aa1'),
  {width:d.width,height:d.height,figures:numbers(d),window:windowCheck(d)}]));
save('measurements',table);

function probe(){
  const s=build('ab1'), moves=structuredClone(s);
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
  const r=build('ab2');
  r.parts.find(p=>p.kind==='ladder').x+=6/r.scale;
  assert(check(r).bad&&check(r).plan.some(e=>!e.ok));
  console.log('Caught shifted knee, lost bearing, wrong plane, illegal wall column and displaced ladder');
}
probe();

// The repaint has no parts. Estimate drift at each original joint independently.
// Search a 33 px square at plan scale for the best normalized luma correlation
// of a 25 px patch. This catches drift, not detachments inside a painted patch.
async function compare({width,height,base,art,points,limit}){
  async function load(url){
    const img=new Image();img.src=url;await img.decode();
    const c=Object.assign(document.createElement('canvas'),{width,height}).getContext('2d');
    c.drawImage(img,0,0,width,height);
    const a=c.getImageData(0,0,width,height).data;
    return Float32Array.from({length:width*height},(_,j)=>.299*a[j*4]+.587*a[j*4+1]+.114*a[j*4+2]);
  }
  const a=await load(base),b=await load(art);
  return points.map(({x,y,from,at})=>{
    const pixels=[],vals=[];
    let av=0,aa=0;
    for(let v=Math.round(y)-12;v<=Math.round(y)+12;v++)for(let u=Math.round(x)-12;u<=Math.round(x)+12;u++){
      if(u<16||u>=width-16||v<16||v>=height-16)continue;
      const i=v*width+u;pixels.push(i);vals.push(a[i]);av+=a[i];
    }
    const n=vals.length;
    av/=n;
    for(let i=0;i<n;i++){vals[i]-=av;aa+=vals[i]*vals[i];}
    let peak=-1,dx=0,dy=0;
    for(let j=-16;j<=16;j++)for(let k=-16;k<=16;k++){
      let dot=0,sum=0,sq=0;
      for(let t=0;t<n;t++){
        const z=b[pixels[t]+j*width+k];sum+=z;sq+=z*z;dot+=z*vals[t];
      }
      const score=dot/Math.sqrt(aa*(sq-sum*sum/n));
      if(score>peak){peak=score;dx=k;dy=j;}
    }
    const drift=Math.hypot(dx,dy);
    return {from,at,x,y,dx,dy,peak,drift,good:peak>=.65&&drift<=limit};
  });
}

const jobs=[];
for(const id of ['ab1','ab2']){
  const scene=build(id),{ox,oy,scale,width,height}=scene;
  const audit=check(scene),{joints,plan,good,bad,contacts,roots,walks,maxPx}=audit;
  const points=joints.map(j=>({...j,x:ox+j.x*scale,y:oy+j.y*scale}));
  const art=png(here+'source/'+id+'.png');
  const data={art,ox,oy,scale,width,height,plan,points};
  console.log(id,good,'good',bad,'bad including',contacts,'sole contacts, max',maxPx,
    roots,'rooted paths checked,',walks,'walk parts,',plan.length,'plan edges',table[id].figures);
  save(id,{scene,audit});
  jobs.push({...data,file:here+'checks/joints-'+id+'.png',dots:true},
    {...data,file:here+'checks/plan-'+id+'.png'});
  if(id==='ab1'){
    const artU=png(here+'source/ab1-u.png');
    const browser=await puppeteer.launch({executablePath:process.env.CHROME??
      (process.platform==='win32'?'C:/Program Files/Google/Chrome/Application/chrome.exe':'/usr/bin/google-chrome')});
    let hits;
    try{
      hits=await (await browser.newPage()).evaluate(compare,{width,height,base:art,art:artU,points,limit:kit.scale.tolerancePx});
    }finally{await browser.close();}
    const aligned=hits.filter(t=>t.good).length;
    console.log('AB1-U registration only',aligned,'within tolerance,',hits.length-aligned,'drift or uncertain',table['ab1-u'].figures);
    save('ab1-u',{aligned,total:hits.length,hits});
    jobs.push({...data,art:artU,points:hits,file:here+'checks/joints-ab1-u.png',dots:true,comparison:true},
      {...data,art:artU,file:here+'checks/plan-ab1-u.png'});
  }
}

await render(jobs,async ({art,width,height,ox,oy,scale,points,plan,dots,comparison})=>{
  const im=new Image();im.src=art;await im.decode();
  const c=Object.assign(document.createElement('canvas'),{width,height}).getContext('2d');
  c.drawImage(im,0,0,width,height);
  c.fillStyle=dots?'#040a1c61':'#040a1c3a';c.fillRect(0,0,width,height);
  function line(x,y,u,v,w=2){
    c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke();
  }
  if(dots){
    const seen=new Map();
    for(const {x,y,good,dx,dy} of points.toSorted((a,b)=>b.good-a.good)){
      const key=Math.round(x)+'/'+Math.round(y);
      const n=seen.get(key)??0;
      seen.set(key,n+1);
      c.strokeStyle='#03070e';c.lineWidth=1.8;
      c.fillStyle=good?'#54ff83':'#ff3a3a';
      c.beginPath();c.arc(x,y,n?2.1:5.1,0,Math.PI*2);c.fill();c.stroke();
      if(comparison&&!good){
        c.strokeStyle='#ff5252';line(x,y,x+dx,y+dy);
      }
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
        let start=x;
        for(const cut of plan.filter(p=>p.kind==='ladder'&&Math.abs(p.y-e.y)<1e-6&&p.x>e.x&&p.x<e.u)){
          line(start,y,ox+scale*(cut.x-.45),y);start=ox+scale*(cut.x+.45);
        }
        line(start,y,u,y);
      }
    }
  }
  return c.canvas.toDataURL().split(',')[1];
});
