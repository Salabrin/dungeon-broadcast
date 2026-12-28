import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {tsImport} from 'tsx/esm/api';
import {capture,frames,showStrip} from './capture.mjs';
const {createGame}=await tsImport('../src/sim/index.ts',import.meta.url);

await capture('art1',20,{v:18,state:createGame(1)},async({open,folder,summary})=>{
  const p=await open(createGame(13)),root='#proving-floor ';
  const click=async selector=>{await p.click(root+selector);await frames(p);};
  const speed=n=>click('[data-speed="'+n+'"]');
  const size=async(width,height)=>{await p.setViewport({width,height});await frames(p);};
  const point=(x,y)=>p.evaluate(({x,y})=>{
    const a=window.__proving.screen({x,y}),r=document.querySelector('#proving-floor canvas').getBoundingClientRect();
    return {x:r.x+a.x,y:r.y+a.y};
  },{x,y});
  const shot=async name=>{await frames(p);await p.screenshot({path:folder+'/'+name+'.png'});};
  const toggle=async on=>{
    if(await p.$eval(root+'.lights',b=>b.getAttribute('aria-pressed'))!==String(on))await click('.lights');
    assert.equal(await p.$eval(root+'.lights',b=>b.getAttribute('aria-pressed')),String(on));
  };
  const pair=async name=>{
    const canvas=()=>p.$eval(root+'canvas',c=>c.toDataURL());
    await toggle(true);
    await shot(name+'-lit');
    const lit=await canvas();
    await toggle(false);
    const off=await canvas();
    await toggle(true);
    const after=await canvas();
    const diff=await p.evaluate(async([one,two,three])=>{
        const pixels=async src=>{
          const im=new Image();im.src=src;await im.decode();
          const c=document.createElement('canvas');c.width=im.width;c.height=im.height;
          const ctx=c.getContext('2d');ctx.drawImage(im,0,0);
          return ctx.getImageData(0,0,c.width,c.height).data;
        };
        const a=await pixels(one),b=await pixels(two),c=await pixels(three);
        let max=0,count=0,changed=0;
        for(let i=0;i<a.length;i++){
          if(a[i]!==b[i]){max=Math.max(max,Math.abs(a[i]-b[i]));count++;}
          if(Math.abs(a[i]-c[i])>8)changed++;
        }
        return {max,count,changed};
      },[lit,after,off]);
    assert.ok(diff.changed>1000&&diff.max<=1,'switch '+name+JSON.stringify(diff));
    await toggle(false);await shot(name+'-off');await toggle(true);
    const a=await point(0,0),b=await point(0,1.95);
    summary[name]={diff,heroHeight:b.y-a.y,canvas:await p.$eval(root+'canvas',c=>[c.width,c.height])};
  };
  await showStrip(p);await p.click('#proving');
  await speed(4);
  await p.waitForFunction(()=>window.__proving.state.ticks>=20);
  await speed(0);
  await click('.whole');
  const goal=await point(20.4,-3.3);
  await p.mouse.click(goal.x,goal.y);
  await p.waitForFunction(()=>window.__proving.state.path.length>0);
  await speed(4);
  await p.waitForFunction(()=>!window.__proving.state.path.length,{timeout:15000});
  await speed(0);
  summary.arrival=await p.evaluate(()=>{
    const h=window.__proving.state.hero;
    return [h.x,h.y];
  });
  assert.ok(Math.hypot(summary.arrival[0]-20.4,summary.arrival[1]+3.3)<.2);
  await size(1536,336);await click('.whole');
  await pair('far');
  const zoom=async z=>{
    await click('.whole');
    const a=await point(18,-4),b=await point(19,-4);
    await p.mouse.move(a.x,a.y);
    await p.mouse.wheel({deltaY:-Math.log(z/(b.x-a.x))/.0015});
    await frames(p);await click('.find');
  };
  await size(1024,370);await zoom(50);
  await pair('close');
  assert.ok(Math.abs(summary.far.heroHeight-12)<1);
  assert.ok(Math.abs(summary.close.heroHeight/summary.close.canvas[1]-1/3)<.03);
  await size(1440,900);await zoom(30.75);
  await pair('desktop');
  await size(390,844);await click('.find');
  await pair('phone');

  // Measure the actual proving callback, including state and HUD, and
  // consecutive presentation opportunities. No forced canvas readbacks.
  const raw={};
  await speed(1);
  for(const [name,w,h] of [['desktop',1440,900],['phone',390,844]]){
    await size(w,h);
    for(const pan of [false,true]){
      for(const lit of [true,false,false,true]){
        await click('.find');
        await toggle(lit);
        const rows=await p.evaluate(async pan=>{
          const d=window.__proving;
          const raf=window.requestAnimationFrame,rows=[];
          const dialog=document.querySelector('#proving-floor');
          const key=(type,key)=>dialog.dispatchEvent(new KeyboardEvent(type,{key,bubbles:true}));
          let direction='d';
          if(pan)key('keydown',direction);
          window.requestAnimationFrame=function(cb){
            return raf.call(window,ms=>{
              const before=d.ms,start=performance.now();
              cb(ms);
              if(d.ms===before||rows.length>=170)return;
              rows.push([ms-before,performance.now()-start]);
              if(pan){
                const x=d.world({x:innerWidth/2,y:0}).x;
                if((direction==='d'&&x>35)||(direction==='a'&&x<25)){
                  key('keyup',direction);
                  direction=direction==='d'?'a':'d';
                  key('keydown',direction);
                }
              }
            });
          };
          try{
            while(rows.length<170)await new Promise(r=>raf.call(window,r));
            return rows.slice(20,170);
          }finally{
            window.requestAnimationFrame=raf;
            if(pan)key('keyup',direction);
          }
        },pan);
        (raw[name+(pan?'Pan':'Still')+(lit?'Lit':'Off')]??=[]).push(...rows);
      }
    }
  }
  writeFileSync(folder+'/frames.json',JSON.stringify(raw));
  const stats=a=>{
    a.sort((a,b)=>a-b);
    return {n:a.length,mean:a.reduce((x,y)=>x+y)/a.length,p95:a[Math.ceil(a.length*.95)-1]};
  };
  summary.timings=Object.fromEntries(Object.entries(raw).map(([key,rows])=>[key,{
    interval:stats(rows.map(r=>r[0])),callback:stats(rows.map(r=>r[1]))
  }]));
  await p.close();
});
