import assert from 'node:assert/strict';
import {tsImport} from 'tsx/esm/api';
import {capture,frames,showStrip} from './capture.mjs';
const {createGame}=await tsImport('../src/sim/index.ts',import.meta.url);
const {barracks,hall,boss,exit,level,pitch,items,cell,spaces}=await tsImport('../src/sim/provingFloor.ts',import.meta.url);
const {grid,visible}=await tsImport('../src/sim/provingSight.ts',import.meta.url);
const {sample}=await tsImport('../src/sim/proving.ts',import.meta.url);
const {nextPress}=await tsImport('./proving.ts',import.meta.url);
const {provingText}=await tsImport('../src/ui/strings.ts',import.meta.url);

await capture('p119-proving',20,{v:18,state:createGame(1)},async({open,folder,summary})=>{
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
    await p.waitForFunction(()=>window.__proving.state.path.length>0||!!window.__proving.state.opening);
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
  const fog=async on=>{
    if(await p.$eval(root+'.fog',e=>e.getAttribute('aria-pressed'))!==String(on)){
      await p.keyboard.press('f');await frames(p);
    }
    assert.equal(await p.$eval(root+'.fog',e=>e.getAttribute('aria-pressed')),String(on));
  };
  const stopped=async()=>{
    await speed(4);
    await p.waitForFunction(()=>{
      const s=window.__proving.state;
      return !s.path.length&&!s.opening&&!s.hero.motion.length;
    },{timeout:30000});
    await speed(0);
  };
  const travel=async(x,y)=>{
    for(let n=0;n<25;n++){
      const s=await p.evaluate(()=>{
        const {hero,map,doors}=window.__proving.state;
        return {hero,map:Array.from(map),doors};
      });
      if(Math.hypot(s.hero.x-x,s.hero.y-y)<.16)return;
      const to=nextPress(s,{x,y});
      await go(to.x,to.y);await stopped();
      assert.doesNotMatch(await p.$eval(root+'strong',e=>e.textContent),/Blocked/);
    }
    throw Error('Did not reach '+[x,y]);
  };
  await enter();
  await aim(barracks+3,-1);await frames(p);
  assert.equal(await p.$eval(root+'strong',e=>e.textContent),'');
  summary.dark=await inspectFog(p,true);
  await close(6,-1,'01-start');
  await p.click(root+'.fog');await frames(p);
  await fog(false);
  await p.keyboard.press('Home');await frames(p);
  summary.clear=await inspectFog(p,false);
  await snap('whole');
  // A real press on a far floor while the map is lifted still stops at
  // the known edge, without opening the door or issuing a second order.
  await go(exit+6,0);await stopped();
  assert.ok(await p.evaluate(()=>{
    const s=window.__proving.state;
    return Math.abs(s.hero.x-11.875)<1e-6&&!s.doors[0].open;
  }));
  for(const [field,n] of [['range',8],['reach',4],['half',50]]){
    await p.click(root+'input[name="'+field+'"]',{clickCount:3});
    await p.keyboard.down('Control');await p.keyboard.press('a');await p.keyboard.up('Control');
    await p.keyboard.type(String(n));await p.keyboard.press('Enter');
    assert.equal(await p.evaluate(k=>window.__proving.state.sight[k],field),n);
  }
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
  // Open the doors by real presses and come back. The original continuous
  // trace now runs on a surveyed route, with all 38 figures in the frame.
  await enter();
  await go(barracks-.3,-1);
  await speed(1);
  await p.waitForFunction(()=>window.__proving.state.opening?.left<.6);
  await speed(0);
  assert.ok(await p.evaluate(()=>!window.__proving.state.doors[0].open));
  await close(12,-1,'02-shut');
  await stopped();
  assert.ok(await p.evaluate(()=>window.__proving.state.doors[0].open));
  await close(12,-1,'03-open');
  for(let i=1;i<=5;i++){
    await go(barracks+i*cell-.3,-1);await stopped();
  }
  assert.ok(await p.evaluate(()=>window.__proving.state.doors.filter(d=>d.open).length===10));
  await close(hall+4,-1,'04-clan-door');
  await p.keyboard.press('Home');await frames(p);
  summary.below=await inspectFog(p,true);
  assert.equal(summary.below.figures,1,'no feet through the plank');
  await travel(hall+12,-level);await travel(hall+10,-2*level);
  await p.keyboard.press('Home');await frames(p);
  summary.hall=await inspectFog(p,true);
  await fog(false);
  for(const rate of [1,4]){
    await go(5,0);await stopped();
    assert.ok(await p.evaluate(()=>Math.abs(window.__proving.state.hero.x-5)<.15));
    await go(hall+10,-2*level);
    summary['walk'+rate]=await trace(p,rate);
  }
  // Also exercise the costly case, painting fog at 4x. The total
  // figure count changes every frame, so track Mara on this pass.
  await fog(true);await go(5,0);await stopped();
  await go(hall+10,-2*level);
  summary.fog4=await trace(p,4,true);
  await fog(false);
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
  await fog(true);await p.keyboard.press('Home');await frames(p);
  summary.contact=await inspectFog(p,true);
  assert.ok(summary.contact.figures>1&&summary.contact.figures<38);
  await fog(false);
  await speed(1);
  await p.waitForFunction(()=>window.__proving.state.patrols[0].members.every(b=>b.motion.length));
  await speed(0);
  const file=await p.evaluate(()=>window.__proving.state.patrols[0].members);
  assert.ok(file.every(b=>b.motion.length>0));
  await close(file[0].x,-pitch-1,'file');
  await fog(true);
  await travel(barracks+2*cell+3,pitch);await travel(boss+12,pitch);
  // Walk up to the brute in known stretches, even as it paces away.
  for(let i=0;i<6;i++){
    await go(boss+64,pitch);await stopped();
    if(/Blocked/.test(await p.$eval(root+'strong',e=>e.textContent)))break;
  }
  assert.match(await p.$eval(root+'strong',e=>e.textContent),/Blocked/);
  const brute=await p.evaluate(()=>{
    const {hero,enemies}=window.__proving.state;
    const b=enemies.find(e=>e.look==='gatekeeper');
    return {x:b.x,gap:b.x-hero.x-(hero.w+b.w)/2};
  });
  assert.ok(Math.abs(brute.gap)<1e-6,JSON.stringify(brute));
  await fog(false);
  await close(brute.x,pitch-2,'brute');
  await p.setViewport({width:390,height:844});await frames(p);
  await p.click(root+'.find');await snap('phone');
  await p.setViewport({width:1440,height:900});await frames(p);
  await fog(true);
  await travel(boss+12,0);await travel(boss+25,-3*level);
  await travel(boss+80,-3*level);
  await go(boss+80,-3*level+1);await stopped();
  assert.equal(await p.evaluate(()=>window.__proving.state.look),'down');
  await close(boss+80,-3*level+2,'05-gallery');
  await travel(exit+6,0);
  await p.keyboard.press('Home');await snap('06-walk');
  summary.walked=await inspectFog(p,true);
  assert.equal(summary.walked.names.length,6);
  await fog(false);await snap('07-lifted');
  summary.lifted=await inspectFog(p,false);
  await fog(true);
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

// Inspect the painted canvas at whole-floor scale. Check undiscovered
// interior pixels against the background and record actual figure draws
// separately, so the final mask cannot hide a leaked enemy draw.
async function inspectFog(p,on){
  const frame=await p.evaluate(async({grid,spaces,items,on})=>{
    const {state:s,world}=window.__proving;
    const c=document.querySelector('#proving-floor canvas'),ctx=c.getContext('2d');
    const scale=ctx.scale,labels=ctx.fillText,draws=[],names=[];
    const base=ctx.getTransform().inverse();
    ctx.scale=function(...args){
      const a=base.multiply(this.getTransform());draws.push({x:a.e,y:a.f});
      scale.apply(this,args);
    };
    ctx.fillText=function(...args){names.push(args[0]);labels.apply(this,args);};
    try{await new Promise(r=>requestAnimationFrame(r));}
    finally{ctx.scale=scale;ctx.fillText=labels;}
    const copy=document.createElement('canvas');
    copy.width=c.width;copy.height=c.height;
    const read=copy.getContext('2d',{willReadFrequently:true});
    read.drawImage(c,0,0);
    const image=read.getImageData(0,0,c.width,c.height).data;
    let hidden=0,ink=0,lit=0,memory=0;
    for(let j=0;j<c.height;j++)for(let i=0;i<c.width;i++){
      const {x,y}=world({x:i+.5,y:j+.5});
      if(y<grid.top||y>5||!spaces.some(r=>x>r.x+.1&&x<r.x+r.w-.1&&y>r.y+.1&&y<r.y+r.h-.1))continue;
      const u=(x-grid.left)*grid.scale,v=(y-grid.top)*grid.scale;
      const value=s.map[Math.floor(v)*grid.width+Math.floor(u)];
      const k=(j*c.width+i)*4;
      const dark=image[k]===16&&image[k+1]===19&&image[k+2]===25;
      if(!value){
        hidden++;
        if(!dark)ink++;
      }else if(!dark){
        if(value===1)memory++;else lit++;
      }
    }
    if(on&&ink)throw Error('Ink in '+ink+' unknown pixels');
    const crates=items.filter((item,i)=>item.look==='crate'&&(!on||s.knownItems[i])).length;
    return {hidden,ink,lit,memory,names,poses:draws.slice(crates,draws.length-names.length),
      hero:s.hero,enemies:s.enemies,doors:s.doors,look:s.look,sight:s.sight,carry:s.carry};
  },{grid,spaces,items,on});
  const {hero,enemies,poses,carry,names,hidden,ink,lit,memory}=frame;
  const expected=[...enemies,hero].flatMap(b=>{
    const pos=sample(b,carry/.1);
    return !on||b===hero||visible(frame,{...b,...pos})?[pos]:[];
  });
  assert.equal(poses.length,expected.length);
  expected.forEach((b,i)=>assert.ok(Math.hypot(poses[i].x-b.x,poses[i].y-b.y)<.0001));
  assert.ok(hidden>0&&lit>0);
  if(!on){
    assert.equal(ink,hidden);
    assert.equal(names.length,6);
    assert.equal(poses.length,38);
  }else if(hero.x===5){
    assert.equal(poses.length,1);
    assert.ok(names.every(n=>n===provingText.entry));
  }else assert.ok(memory>0);
  return {hidden,ink,lit,memory,names,figures:poses.length};
}

// Record the transform used to paint each body, after the camera transform
// but before scaling the existing figure. Observe every animation frame in
// the page so a slow round trip to the test driver can't hide a missed one.
async function trace(p,rate,withFog=false){
  return p.evaluate(async(rate,crates,withFog)=>{
    const d=window.__proving,s=d.state;
    const ctx=document.querySelector('#proving-floor canvas').getContext('2d');
    const scale=ctx.scale,transform=ctx.setTransform,draw=ctx.drawImage;
    let mara;
    if(withFog)ctx.drawImage=function(image,...args){
      if(image instanceof HTMLCanvasElement)mara=painted.at(-1);
      draw.call(this,image,...args);
    };
    let painted=[],base;
    ctx.setTransform=function(...args){
      transform.apply(this,args);
      painted=[];mara=undefined;base=this.getTransform().inverse();
    };
    ctx.scale=function(x,y){
      // Crates are drawn first. The area captions come after the figures.
      const world=base.multiply(this.getTransform());
      painted.push({x:world.e,y:world.f});
      scale.call(this,x,y);
    };
    const result={frames:0,moving:0,rest:0,hero:0,maxRatio:0,kinds:{},bodies:0};
    const bodies=withFog?[s.hero]:[...s.enemies,s.hero],moved=new Set();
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
        const points=withFog?(mara?[mara]:[]):painted.slice(crates,crates+bodies.length);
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
      ctx.scale=scale;ctx.setTransform=transform;ctx.drawImage=draw;
      document.querySelector('#proving-floor [data-speed="0"]').click();
    }
  },rate,items.filter(i=>i.look==='crate').length,withFog);
}
