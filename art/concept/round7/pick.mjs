// Node 24. Build values.mjs and layers.mjs first. Then run this from the repo root.
import { join } from 'node:path';
import { mkdirSync,readdirSync } from 'node:fs';
import { png,render } from '../round5/canvas.mjs';
import { sizes } from '../../../src/sim/provingFloor.ts';
import { measure,numbers,correlation } from './measure.mjs';
import { plan } from './values.mjs';

const here='../round7/';
const source=id=>'source/'+id+'.png';
const control='../round6/source/x2-v4.png', study='layout/values-x2.png';
const linePlan='../round6/layout/plan-x2.png', first='checks/yc-first.png';
const refs=['w2-v3','v1','u1-v4','v4'].map(id=>'../round6/'+source(id));
const plates=[
  [control,'X2','Round 6 control'],
  [study,'Y','Four values'],
  [source('ya2'),'Y–A','Rules only'],
  [source('yb3'),'Y–B','Value plan first'],
  [source('yc'),'Y–C','Built from layers'],
  [source('yd'),'Y–D','Simplified repaint']
];
const files=[control,linePlan,study,first,...refs,...readdirSync(join(import.meta.dirname,'source'))
  .filter(f=>f.endsWith('.png')).sort().map(f=>'source/'+f)];
const run=files=>measure(files.map(f=>join(import.meta.dirname,f)));
const readings=await run(files);
const byFile=new Map(files.map((file,i)=>[file,readings[i]]));
const values=byFile.get(study).grid;
function report(file,d) {
  const r=/^source\/yb/.test(file)?'values '+correlation(values,d.grid).toFixed(3):'';
  console.log(file,...numbers(d),r);
}
files.forEach(f=>report(f,byFile.get(f)));
mkdirSync(join(import.meta.dirname,'checks'),{recursive:true});
const load=f=>png(here+f);
const jobs=[];
const panels=plates.map(([file,letter,title])=>{
  const d=byFile.get(file);
  if(file!==control && !d.pass) throw Error('Excluded by room gate: '+file);
  if(Math.abs(d.width/d.height-2)>.01)throw Error(file+' must match the 2:1 cut');
  const check='checks/check-'+letter.replace('–','').toLowerCase()+'.png';
  if(file!==study)jobs.push({file:here+check,art:load(file),...plan});
  return {letter,title,file,check:file===study?linePlan:check,stats:numbers(d),
    match:letter==='Y–B'?correlation(values,d.grid).toFixed(3):null};
});
await render(jobs,overlay);

const boards=['pick-handmade.png','pick-gatekeeper.png'];
await render([
  {file:here+boards[0],letter:'Y',title:'West end of the clan hall',width:2512,height:3150,
    hint:'Quiet ≥ 25%     /     Busy ≤ 50%     /     Mirror ≤ 0.600',
    panels,images:panels.flatMap(p=>[load(p.file),load(p.check)])},
  {file:here+boards[1],letter:'Z',title:'On the chain',width:2616,height:1040,
    hint:'Gatekeeper    5 × 6 steps      /      Veteran    0.85 × 1.95 steps',
    sizes,images:[...refs.slice(2),source('z')].map(load)}
],compose);
const checks=[...jobs.map(job=>job.file.slice(here.length)),...boards];
(await run(checks)).forEach((d,i)=>report(checks[i],d));

// Same cyan walk, pink openings and diagonal guide as round 6, in plan pixels.
async function overlay({art,width,height,lo,mid,bridge,ground,first,last,door,top,stair,half,steps}) {
  const c=Object.assign(document.createElement('canvas'),{width,height}).getContext('2d');
  const img=new Image();
  img.src=art; await img.decode();
  c.drawImage(img,0,0,width,height);
  function line(x,y,u,v,thick=3) {
    c.lineWidth=thick;
    c.beginPath(); c.moveTo(x,y); c.lineTo(u,v); c.stroke();
  }
  c.strokeStyle='#10ffec';
  for(const [edge,cut] of [[ground],[lo],[mid,first],[bridge,last]]) {
    const {x,u,y}=edge;
    if(cut) {
      line(x,y,cut.x-half-1,y);
      line(cut.x+half+1,y,u,y);
    } else line(x,y,u,y);
  }
  const {x,y,u,v}=stair;
  line(x,y,u,v,1);
  const dx=(u-x)/steps,dy=(v-y)/steps;
  for(let i=0;i<steps;i++) {
    const a=x+i*dx,b=y+i*dy;
    line(a,b,a,b+dy,2); line(a,b+dy,a+dx,b+dy,2);
  }
  c.strokeStyle='#ff60c6';
  c.lineWidth=3;
  c.strokeRect(door.x,top,door.u-door.x,door.y-top);
  for(const {x,y,v} of [first,last]) {
    for(const a of [x-half,x+half]) line(a,y,a,v);
    for(let j=0;j<8;j++) {
      const rung=y+(j+.5)*(v-y)/8;
      line(x-half,rung,x+half,rung,2);
    }
  }
  return c.canvas.toDataURL().split(',')[1];
}
async function compose({letter,title,hint,width,height,sizes,panels,images}) {
  const art=await Promise.all(images.map(async src=>{
    const im=new Image(); im.src=src; await im.decode(); return im;
  }));
  const canvas=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h}).getContext('2d',{willReadFrequently:true});
  const c=canvas(width,height);
  const paper='#f3eee4', ink='#242531', red='#993820', slate='#30323b', pale='#d1d0ca';
  c.imageSmoothingQuality='high';
  function fill(x,y,w,h,col) { c.fillStyle=col; c.fillRect(x,y,w,h); }
  function text(s,x,y,sz=22,col=ink,align='left',font='Arial') {
    c.fillStyle=col; c.font='bold '+sz+'px '+font; c.textAlign=align;
    c.fillText(s,x,y);
  }
  function line(x,y,u,v,col=ink,w=2) {
    c.strokeStyle=col; c.lineWidth=w; c.beginPath(); c.moveTo(x,y); c.lineTo(u,v); c.stroke();
  }
  fill(0,0,width,height,paper);
  text(letter,40,74,55,red,'left','Georgia');
  text(title,119,74,55,ink,'left','Georgia');
  text('DUNGEON BROADCAST    /    ART.C1    /    ROUND 7',width-40,44,17,red,'right');
  text(hint,width-40,75,19,ink,'right');
  line(40,102,width-40,102);


  if(letter==='Y') {
    panels.forEach(({letter,title,stats,match},i)=>{
      const x=40+(i%2)*1232, y=160+Math.floor(i/2)*984;
      const room=art[i*2], check=art[i*2+1];
      text(letter,x,y,28,red);
      text(title,x+86,y,31,ink,'left','Georgia');
      text('Quiet   '+stats[0]+'        Busy   '+stats[1]+'        Mirror   '+stats[2],x+1200,y,22,ink,'right');
      c.drawImage(room,x,y+20,1200,600);
      const sub=y+635;
      c.drawImage(room,x,sub,300,150);
      text('¼ size',x+150,sub+185,21,ink,'center');
      if(i===0) text('Control only',x+150,sub+235,21,red,'center');
      if(i===1) text('Study for Y–B',x+150,sub+235,21,red,'center');
      if(match) text('Plan correlation   '+match,x+150,sub+235,21,red,'center');
      text(i===1?'Walk lines':'Plan check',x+440,sub+45,21,ink,'center');
      line(x+342,sub+90,x+380,sub+90,i===1?ink:'#049d97',5);
      text('Walks',x+391,sub+97,20);
      line(x+342,sub+132,x+380,sub+132,i===1?ink:'#d3419d',5);
      text('Ladders',x+391,sub+139,20);
      text('and door',x+391,sub+167,20);
      c.drawImage(check,x+600,sub,600,300);
      line(x,y+956,x+1200,y+956,'#a8a49d',1);
    });
    text('Judge the light and the hand at full size. At quarter size, look for the kitchen first and the window second.',40,3120,23);
    text('Only A through D are candidates.',width-40,3120,22,red,'right');
  }

  // Retain the figure cutting, exact body fit and far scale of round 6 sheet V.
  // Find the figure islands on the neutral background. Group by centroid so
  // a horn, hand or wing crossing a column edge still stays with its owner.
  function figures(img,cols=3,rows=1,grey=false) {
    const w=img.width,h=img.height,n=w*h;
    const temp=canvas(w,h);
    temp.drawImage(img,0,0);
    const pixels=temp.getImageData(0,0,w,h).data;
    const mask=new Uint8Array(n),queue=new Int32Array(n);
    const boxes=Array.from({length:rows*cols},()=>({l:w,r:0,t:h,b:0,area:0}));
    for(let i=0;i<n;i++) {
      const j=i*4;
      if(Math.max(...[0,1,2].map(k=>Math.abs(pixels[j+k]-128)))>20) mask[i]=1;
    }
    if(grey) {
      // A few highlights in the silver lock match the background. Keep tiny
      // enclosed islands solid when tracing the veteran's flat silhouette.
      for(let i=0;i<n;i++) if(mask[i]===0) {
        let end=0;
        function background(j) {
          if(mask[j]===0) { mask[j]=255; queue[end++]=j; }
        }
        background(i);
        for(let k=0;k<end;k++) {
          const j=queue[k],x=j%w;
          if(x) background(j-1);
          if(x<w-1) background(j+1);
          background(j-w); background(j+w);
        }
        if(end<128)for(let k=0;k<end;k++) mask[queue[k]]=1;
      }
    }
    for(let i=0;i<n;i++) {
      if(mask[i]!==1) continue;
      let end=0,sx=0,sy=0;
      function add(j) {
        if(mask[j]===1){ mask[j]=0; queue[end++]=j; }
      }
      add(i);
      for(let k=0;k<end;k++) {
        const j=queue[k],x=j%w;
        sx+=x; sy+=Math.floor(j/w);
        if(x) add(j-1);
        if(x<w-1) add(j+1);
        add(j-w); add(j+w);
      }
      if(end<38)continue;
      const owner=Math.floor(sy*rows/(end*h))*cols+Math.floor(sx*cols/(end*w));
      const box=boxes[owner];
      box.area+=end;
      for(let k=0;k<end;k++) {
        const j=queue[k],x=j%w,y=Math.floor(j/w);
        mask[j]=owner+2;
        box.l=Math.min(box.l,x); box.r=Math.max(box.r,x);
        box.t=Math.min(box.t,y); box.b=Math.max(box.b,y);
      }
    }
    return boxes.map(({l,t,r,b,area},index)=>{
      if(area<n/(cols*rows)*.13 || (b-t)>1.1*h/rows || (r-l)>1.15*w/cols)
        throw Error('Recheck silhouettes '+JSON.stringify(boxes));
      const sprite=canvas(r-l+1,b-t+1);
      const data=sprite.createImageData(r-l+1,b-t+1);
      for(let y=t;y<=b;y++) for(let x=l;x<=r;x++) {
        const j=w*y+x;
        if(mask[j]!==index+2)continue;
        data.data.set(grey?[75,75,81,255]:pixels.subarray(4*j,4*j+4),4*((y-t)*(r-l+1)+x-l));
      }
      sprite.putImageData(data,0,0);
      return sprite.canvas;
    });
  }
  if(letter==='Z') {
    const hero=figures(art[0],4,1,true)[2];
    const giants=[figures(art[1])[0],...figures(art[2])];
    const names=['Key breaker','Doorman','Toll collector','Retired champion'];
    const dims=(id,scale)=>sizes[id].map(v=>Math.round(v*scale));
    const scale=94;
    const [vw,vh]=dims('mara',scale),[gw,gh]=dims('gatekeeper',scale);
    const [sw,sh]=dims('gatekeeper',12/sizes.mara[1]);
    for(const [i,sprite] of giants.entries()) {
      const x=40+636*i;
      text(i?'Z'+i:'V4',x,155,26,red);
      text(names[i],x+72,155,32,ink,'left','Georgia');
      if(!i)text('Round 6 control',x+572,155,19,red,'right');
      fill(x,177,628,630,'#828282');
      c.drawImage(hero,x+19,783-vh,vw,vh);
      c.drawImage(sprite,x+139,783-gh,gw,gh);
      fill(x,807,628,168,slate);
      const far=canvas(sw,sh);
      far.imageSmoothingQuality='high';
      // Rasterize once, then display exactly that little bitmap twice.
      const reduced=await createImageBitmap(sprite,{resizeWidth:sw,resizeHeight:sh,resizeQuality:'high'});
      far.drawImage(reduced,0,0);
      reduced.close();
      c.imageSmoothingEnabled=false;
      c.drawImage(far.canvas,x+36,872);
      c.drawImage(far.canvas,x+100,817,sw*4,sh*4);
      c.imageSmoothingEnabled=true;
      text('Far view',x+268,884,25,paper);
      text(sw+' × '+sh+' px       /       4×',x+268,919,20,pale);
    }
    text('Grey profile at 94 pixels per step. Each figure fits its full footprint, including gear. The strips show the scale at which the veteran stands 12 pixels tall.',40,1018,22);
  }
  return c.canvas.toDataURL().split(',')[1];
}
