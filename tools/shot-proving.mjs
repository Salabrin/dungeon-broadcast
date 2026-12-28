import assert from 'node:assert/strict';
import {tsImport} from 'tsx/esm/api';
import {capture,frames,showStrip} from './capture.mjs';
const {createGame}=await tsImport('../src/sim/index.ts',import.meta.url);
const {barracks,hall,boss,exit,level,pitch,items}=await tsImport('../src/sim/provingFloor.ts',import.meta.url);
const {provingText}=await tsImport('../src/ui/strings.ts',import.meta.url);

await capture('p119-proving',19,{v:18,state:createGame(1)},async({open,folder,summary})=>{
  const p=await open(createGame(13));
  const root='#proving-floor ';
  const snap=async name=>{
    await frames(p);await p.screenshot({path:folder+'/'+name+'.png'});
  };
  const saved=()=>p.evaluate(()=>[localStorage.getItem('dungeon-broadcast-save-v1'),JSON.stringify(window.__game.state())]);
  const original=await saved();
  const speed=async n=>{await p.click(root+'[data-speed="'+n+'"]');await frames(p);};
  const enter=async()=>{
    await showStrip(p);await p.click('#proving');
    await speed(0);
    await p.keyboard.press('Home');await frames(p);
  };
  const at=async(x,y)=>p.evaluate(({x,y})=>{
    const point=window.__proving.screen({x,y});
    const r=document.querySelector('#proving-floor canvas').getBoundingClientRect();
    return {x:point.x+r.x,y:point.y+r.y};
  },{x,y});
  const aim=async(x,y)=>{
    const point=await at(x,y);
    await p.mouse.move(point.x,point.y);
  };
  const go=async(x,y)=>{
    await p.keyboard.press('Home');await frames(p);
    const point=await at(x,y);
    await p.mouse.click(point.x,point.y);
    await p.waitForFunction(()=>window.__proving.state.path.length>0);
  };
  const close=async(x,y,name)=>{
    await p.keyboard.press('Home');await frames(p);
    await aim(x,y);
    await p.mouse.wheel({deltaY:name==='boss'?-840:-1300});await frames(p);
    const a=await at(x,y);
    const box=await (await p.$(root+'canvas')).boundingBox();
    await p.mouse.move(box.width/2,box.y+box.height/2);
    await p.mouse.down();
    const dx=Math.max(-600,Math.min(600,box.width/2-a.x));
    const dy=Math.max(-300,Math.min(300,box.y+box.height/2-a.y));
    await p.mouse.move(box.width/2+dx,box.y+box.height/2+dy,{steps:5});await p.mouse.up();
    await aim(x,y);
    await snap(name);
    if(['entry','barracks','hall','warrens','boss','exit'].includes(name)){
      assert.equal(await p.$eval(root+'strong',e=>e.textContent.trim()),provingText[name]);
    }
  };
  await enter();await snap('whole');
  await close(6,-1,'entry');
  await close(barracks+27,-4,'barracks');
  await close(hall+16,-4,'hall');
  await close(barracks+13,pitch-1,'warrens');
  await close(boss+34,-5,'boss');
  await close(exit+6,-1,'exit');
  await p.keyboard.press('v');
  assert.equal(await p.$eval(root+'.free',b=>b.getAttribute('aria-pressed')),'true');
  const before=await at(120,0);
  await p.keyboard.down('a');await new Promise(r=>setTimeout(r,250));await p.keyboard.up('a');
  assert.ok((await at(120,0)).x>before.x+30);
  await p.keyboard.press('i');assert.equal(await p.$('#inventory[open]'),null);
  await p.keyboard.press('v');
  await p.click(root+'.leave');
  assert.deepEqual(await saved(),original);
  for(const rate of [1,4]){
    await enter();
    await go(hall+10,-2*level);
    summary['walk'+rate]=await trace(p,rate);
    if(rate===1){
      await p.click(root+'.leave');assert.deepEqual(await saved(),original);
    }
  }
  await close(hall+9,-level-1,'standing');
  async function untilBlocked(){
    await speed(4);
    await p.waitForFunction(()=>!window.__proving.state.path.length,{timeout:30000});
    await speed(0);
    assert.match(await p.$eval(root+'strong',e=>e.textContent),/Blocked/);
  }
  await go(hall+6,-level);
  await untilBlocked();
  await close(hall+8,-level-1,'contact');
  const file=await p.evaluate(()=>window.__proving.state.patrols[0].members);
  assert.ok(file.every(b=>b.motion.length>0));
  await close(file[0].x,-pitch-1,'file');
  await go(boss+12,pitch);
  await speed(4);
  await p.waitForFunction(()=>!window.__proving.state.path.length,{timeout:30000});
  await speed(0);
  await go(boss+45,pitch);
  await untilBlocked();
  const brute=await p.evaluate(()=>{
    const {hero,enemies}=window.__proving.state;
    const b=enemies.find(e=>e.look==='gatekeeper');
    return {x:b.x,gap:b.x-hero.x-(hero.w+b.w)/2};
  });
  assert.ok(Math.abs(brute.gap)<1e-6,JSON.stringify(brute));
  await close(brute.x,pitch-2,'brute');
  await p.setViewport({width:390,height:844});await frames(p);
  await p.click(root+'.find');await snap('phone');
  await p.click(root+'.leave');
  assert.deepEqual(await saved(),original);
  await p.evaluate(()=>{location.hash='proving';});
  await p.waitForSelector('#proving-floor[open]');
  await p.reload({waitUntil:'domcontentloaded'});
  await p.waitForSelector('#proving-floor[open]');
  await p.keyboard.press('Escape');await frames(p);
  assert.equal(await p.$('#proving-floor'),null);
  assert.equal(await p.evaluate(()=>localStorage.getItem('dungeon-broadcast-save-v1')),original[0]);
  await p.close();
});

// Record the transform used to paint each body, after the camera transform
// but before scaling the existing figure. Observe every animation frame in
// the page so a slow round trip to the test driver can't hide a missed one.
async function trace(p,rate){
  return p.evaluate(async(rate,crates)=>{
    const d=window.__proving,s=d.state;
    const ctx=document.querySelector('#proving-floor canvas').getContext('2d');
    const scale=ctx.scale,transform=ctx.setTransform;
    let painted=[],base;
    ctx.setTransform=function(...args){
      transform.apply(this,args);
      painted=[];base=this.getTransform().inverse();
    };
    ctx.scale=function(x,y){
      // Crates are drawn first. The area captions come after the figures.
      const world=base.multiply(this.getTransform());
      painted.push({x:world.e,y:world.f});
      scale.call(this,x,y);
    };
    const result={frames:0,moving:0,rest:0,hero:0,maxRatio:0,kinds:{},bodies:0};
    const bodies=[...s.enemies,s.hero],moved=new Set();
    const velocities=bodies.map(b=>b===s.hero?8/3:b.look==='bat'?2.5:s.patrols.find(p=>p.members.includes(b))?.pace??0);
    const frame=()=>new Promise(r=>requestAnimationFrame(r));
    try{
      await frame();
      let prev,started=false;
      const start=d.ms,t0=s.ticks*.1+s.carry;
      document.querySelector('#proving-floor [data-speed="'+rate+'"]').click();
      while(d.ms-start<50000/rate){
        await frame();
        const now=d.ms;
        const points=painted.slice(crates,crates+bodies.length);
        if(points.length!==bodies.length)throw Error('Missing figures '+painted.length);
        const poses=bodies.map((b,i)=>{
          const at=points[i];
          let a=b.before,t=0,kind;
          for(const m of b.motion){
            if(m.until>=s.carry*10){
              const f=(s.carry*10-t)/(m.until-t);
              a={x:a.x+f*(m.to.x-a.x),y:a.y+f*(m.to.y-a.y)};
              kind=m.kind;break;
            }
            a=m.to;t=m.until;
          }
          if(Math.hypot(a.x-at.x,a.y-at.y)>0.0001)throw Error('Off path '+i+' '+JSON.stringify([a,at]));
          return {...at,kind};
        });
        if(prev){
          const dt=(now-prev.ms)*rate/1000;
          if(dt<=0)throw Error('No elapsed frame time');
          result.frames++;
          for(const [i,b] of bodies.entries()){
            const a=prev.poses[i],q=poses[i],delta=Math.hypot(q.x-a.x,q.y-a.y);
            const limit=dt*velocities[i];
            if(delta>limit*1.5+1e-5)throw Error('Jump '+i+' '+delta+' allowed '+limit*1.5);
            if(limit)result.maxRatio=Math.max(result.maxRatio,delta/limit);
            if(delta<1e-8){
              if((a.kind&&q.kind)||(b===s.hero&&started&&s.path.length))throw Error('Still frame '+i);
              result.rest++;
            }else{
              moved.add(i);result.moving++;
              if(b===s.hero){
                started=true;result.hero++;
                const kind=q.kind??a.kind;
                result.kinds[kind]=(result.kinds[kind]??0)+1;
              }
            }
          }
        }
        prev={poses,ms:now};
        if(!s.path.length&&!s.hero.motion.length)break;
      }
      result.bodies=moved.size;
      result.clock=(s.ticks*.1+s.carry-t0)*1000/(d.ms-start);
      if(s.path.length||Math.abs(s.hero.y+5.4)>.15)throw Error('Walk incomplete '+JSON.stringify(s.hero));
      if(Math.abs(result.clock-rate)>.005)throw Error('Clock '+result.clock);
      if(moved.size!==velocities.filter(Boolean).length)throw Error('Some bodies never moved');
      for(const kind of ['floor','door','stairs','ladder'])if(!result.kinds[kind])throw Error('No '+kind);
      return result;
    }finally{
      ctx.scale=scale;ctx.setTransform=transform;
      document.querySelector('#proving-floor [data-speed="0"]').click();
    }
  },rate,items.filter(i=>i.look==='crate').length);
}
