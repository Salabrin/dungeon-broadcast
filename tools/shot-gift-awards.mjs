import {fixedFloor as createGame} from './capture.mjs';
import {openDoorFloor} from './capture.mjs';
import assert from 'node:assert/strict';
import {tsImport} from 'tsx/esm/api';
import {frames,selectRoom} from './capture.mjs';
const {grant,issue,edgeStep,RULES}=await tsImport('../src/sim/index.ts',import.meta.url);
const {threshold}=await tsImport('../src/sim/gifts.ts',import.meta.url);
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));

function wallAward(double=false) {
  const s=openDoorFloor(7),edge=s.edges.find(e=>e.kind==='wall');
  const from=s.rooms[edge.a].sealed?edge.b:edge.a,to=from===edge.a?edge.b:edge.a;
  s.hero.at=from;s.hero.step=edgeStep(s.rooms[from],s.rooms[to]);s.rooms[from].visited=true;s.hero.level=4;
  s.viewers.count=s.viewers.peak=184;s.gifts.base=150;
  if(double) s.gifts.surge={base:155,paid:1,ends:60};
  const group=s.groups[0];group.at=to;group.behaviour='sit';
  group.foes=[{...group.foes[0],level:6}];s.groups=[group];s.rooms[to].memory.present=false;
  issue(s,{type:'pickUp',item:grant(s,'pickaxe').id});
  return {s,order:{type:'edge',from,to,method:'pickaxe'}};
}

// Read the actual glyph and button on consecutive animation frames. This includes
// CSS transforms, a moving camera and the map's position beneath the chip.
async function observeFlight(p) {
  await p.evaluate(()=>{
    window.awardTrace=[];
    function rect(e) {
      if(!e || !e.getClientRects().length) return null;
      const b=e.getBoundingClientRect();return {x:b.x+b.width/2,y:b.y+b.height/2};
    }
    function sample(ms) {
      const bars=document.querySelector('.gift-bars'), fly=document.querySelector('.award-flight');
      const pin=document.querySelector('.award-crate');
      window.awardTrace.push({ms,phase:bars.dataset.phase,fly:rect(fly),opacity:Number(fly.style.opacity),
        pin:rect(pin),source:pin?.parentElement.dataset.mark??'ordinary',ordinaryPin:pin?.parentElement.id==='viewer-chip',
        crates:[...document.querySelectorAll('.map-crate')].map(rect)});
      requestAnimationFrame(sample);
    }
    requestAnimationFrame(sample);
  });
}
export async function inspectAwards({open,folder,summary}) {
  const shot=(p,name)=>p.screenshot({path:folder+'/award-'+name+'.png'});
  const phase=(p,name)=>p.waitForSelector('.gift-bars[data-phase="'+name+'"]',{timeout:15000});
  const trigger=(p,order)=>p.evaluate(o=>window.__game.issue(o),order);
  const endpointErrors=[];
  for(const mode of ['ordinary','queue','reduced','edge']) {
    const double=mode==='queue', {s,order}=wallAward(double);
    const p=await open(s);
    if(mode==='reduced') await p.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);
    if(double || mode==='edge') {await p.setViewport({width:390,height:844});await wait(350);}
    if(mode==='edge') {
      const b=await (await p.$('#map')).boundingBox();
      const left=s.rooms[s.hero.at].col>=4;
      for(let i=0;i<7;i++) {
        await p.mouse.move(b.x+b.width*(left?.12:.88),b.y+b.height*.4);await p.mouse.down();
        await p.mouse.move(b.x+b.width*(left?.88:.12),b.y+b.height*.4,{steps:3});await p.mouse.up();
      }
    }
    const camera=()=>p.evaluate(()=>window.__game.roomPoint(window.__game.state().hero.at));
    const original=await camera();
    await observeFlight(p);
    if(mode==='ordinary') await p.evaluate(()=>window.__game.setSpeed(1));
    assert.equal(await trigger(p,order),null);
    if(mode==='ordinary') {
      await phase(p,'fill');await wait(125);await shot(p,'ordinary-fill');
    }
    await phase(p,'hold');
    assert.equal(await p.$('.map-crate'),null);
    assert.equal(await p.$('.next-gift'),null);
    assert.equal(await p.evaluate(()=>window.__game.state().gifts.crates[0].cause.viewers),195);
    await shot(p,mode+'-full');
    if(mode!=='reduced') {
      await phase(p,'flight');await wait(210);await shot(p,mode+'-flight');
    }
    if(double) {
      await p.waitForSelector('.surge-bar [data-mark="25"].paying .award-crate');
      assert.equal(await p.$eval('.map-crate',e=>e.dataset.crate),'0');
      await shot(p,'phone-surge-pays');
      await phase(p,'flight');await wait(70);await shot(p,'phone-surge-flight');
    }
    await p.waitForFunction(n=>document.querySelectorAll('.map-crate').length===n,{},double?2:1);
    await frames(p);
    const trace=await p.evaluate(()=>window.awardTrace);
    const base=await p.evaluate(()=>window.__game.state().gifts.base);
    assert.equal(base,195);assert.equal(threshold(base,RULES.gifts.threshold),254);
    assert.equal(await p.$eval('.map-crate',el=>el.getAttribute('aria-label')),'Rare crate');
    if(mode==='edge') {
      assert.deepEqual(await camera(),original);
      const last=trace.filter(f=>f.fly).at(-1),r=await (await p.$('.crate-layer')).boundingBox();
      assert.ok(last.opacity<.05 && (Math.abs(last.fly.x-r.x-8)<2 || Math.abs(last.fly.x-r.x-r.width+8)<2));
    } else if(mode==='reduced') {
      assert.ok(trace.every(f=>!f.fly));
      const start=trace.find(f=>f.phase==='hold'),end=trace.find(f=>f.crates.length);
      assert.ok(end.ms-start.ms>=960 && end.ms-start.ms<1200);
      assert.equal(await p.$eval('.map-crate',el=>el.getAnimations().length),0);
    } else {
      for(let i=0;i<(double?2:1);i++) {
        const index=trace.findIndex(f=>f.crates.length>i);
        const flown=trace.slice(0,index).filter(f=>f.fly && f.source===(i?'25':'ordinary'));
        assert.ok(flown.length>2);
        const last=flown.at(-1).fly,landed=trace[index].crates[i];
        const error=Math.hypot(last.x-landed.x,last.y-landed.y);
        assert.ok(error<=2,'flight endpoint error '+error);endpointErrors.push(error);
        assert.ok(Math.hypot(flown[0].fly.x-flown[0].pin.x,flown[0].fly.y-flown[0].pin.y)<2);
        const duration=flown.at(-1).ms-flown[0].ms;
        // A late final paint can only bracket arrival. Check the game clock
        // at an intermediate point as well as both measured endpoints.
        const target=i?300:600,previous=flown.at(-2).ms-flown[0].ms;
        assert.ok(duration>target-90 && previous<target+90);
        const dx=last.x-flown[0].fly.x;
        if(Math.abs(dx)>10)for(const f of flown.slice(1,-1)){
          const t=(f.fly.x-flown[0].fly.x)/dx;
          assert.ok(Math.abs(f.ms-flown[0].ms-target*t)<90);
        }
      }
      if(!double) {
        assert.ok(trace.some(f=>f.phase==='fill' && f.ordinaryPin));
        assert.ok(await p.evaluate(()=>window.__game.state().time>=1.4));
      }
    }
    const arrivals=sel=>p.$$eval(sel,els=>els.filter(e=>e.textContent==='A gift arrived from the audience.').length);
    assert.equal(await arrivals('#log li.gold'),double?2:1);
    assert.equal(await arrivals('#alerts .alert:not(.bad) span'),1);
    await shot(p,mode+'-landed');
    if(double) {
      assert.equal(await p.$eval('[data-crate="1"]',e=>e.getAttribute('aria-label')),'Rare crate');
      await p.click('#viewer-chip');
      await p.waitForSelector('#viewer-history:not([hidden]) .history-crate');
      const rows=await p.$$eval('#viewer-history li',els=>els.map(e=>e.textContent));
      assert.deepEqual(rows.slice(0,2),['Gift earned · surge +25%','Gift earned · reached 195 viewers']);
      await shot(p,'phone-history');
    }
    await p.close();
  }

  const s=openDoorFloor(7),g=s.groups[0];s.viewers.count=s.viewers.peak=129;
  s.groups=[g];g.at=1;g.behaviour='sit';g.estimate=[1,1];g.foes=[{...g.foes[0],hp:1,maxHp:1,atk:1}];
  const p=await open(s);
  await selectRoom(p,1);
  await p.evaluate(()=>window.__game.advance(3));await phase(p,'hold');await wait(650);
  assert.equal(await p.$eval('.award-crate',e=>e.title),'Arrives after the fight');
  assert.equal(await p.$('.map-crate'),null);assert.equal(await p.evaluate(()=>window.__game.state().gifts.crates[0].cause.viewers),130);
  await shot(p,'fight-waiting');await p.evaluate(()=>window.__game.advance(2));
  await phase(p,'flight');await wait(220);await shot(p,'fight-released');
  await p.waitForSelector('.map-crate');await p.click('.map-crate');await p.evaluate(()=>{while(window.__game.state().act.type==='walk')window.__game.advance(.1);});await p.waitForSelector('.gift-opening[open]');await p.close();

  const old=wallAward();issue(old.s,old.order);issue(old.s,{type:'stop'});delete old.s.gifts.crates[0].cause;
  const legacy=await open(old.s);await legacy.waitForSelector('.map-crate');
  assert.equal(await legacy.$eval('.gift-bars',b=>b.dataset.phase),'idle');
  assert.equal(await legacy.$eval('.map-crate',b=>b.getAttribute('aria-label')),'Rare crate');
  await legacy.click('.map-crate');await legacy.waitForSelector('.gift-opening[open]');await legacy.close();
  summary.flightEndpointErrorPx=endpointErrors;
}
