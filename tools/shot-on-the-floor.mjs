import {boxes,five,pouch,health,belt} from './capture.mjs';
import {fixedFloor as createGame} from './capture.mjs';
import {openDoorFloor} from './capture.mjs';
import assert from 'node:assert/strict';
import {tsImport} from 'tsx/esm/api';
import {capture,frames,selectRoom,approach} from './capture.mjs';

const {grant,observe}=await tsImport('../src/sim/index.ts',import.meta.url);
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const chip='#viewer-chip',card='#viewer-history';
const bounds=(p,selector)=>p.$eval(selector,el=>el.getBoundingClientRect().toJSON());
const step=(p,t)=>p.evaluate(t=>window.__game.advance(t),t);

function workshop() {
  const s=createGame(7);s.hero.at=2;s.hero.step=1;s.groups=[];
  Object.assign(s.rooms[2],{name:'workshop',knowledge:'cleared',visited:true,camp:false,
    searched:false,opened:0});
  boxes(s.rooms[2],[...five],[pouch,health,belt]);
  observe(s);return s;
}

await capture('p14-on-the-floor',18,{v:9},async({open,folder,summary,clock})=>{
  const shot=(p,name)=>p.screenshot({path:folder+'/'+name+'.png'});
  for(const reduced of [false,true]) {
    const p=await open(workshop());
    if(reduced) await p.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);
    await wait(750);await p.click('[data-thing="container-2-0"]');
    await p.evaluate(()=>{
      // Sample the live CSS flight while its hit target is still above the floor.
      const observer=new MutationObserver(()=>{
        const drops=[...document.querySelectorAll('.ground-item.hop')];
        if(!drops.length)return;
        for(const el of drops) {
          const a=el.getAnimations()[0];a.pause();a.currentTime=a.effect.getTiming().duration*.34;
        }
        observer.disconnect();
      });
      observer.observe(document.querySelector('.floor-layer'),{subtree:true,childList:true,attributes:true,attributeFilter:['class']});
      window.__game.advance(10);
    });
    await p.waitForSelector('.ground-item.hop');await frames(p);
    const flight=await p.$eval('.ground-item.hop',el=>({
      id:+el.dataset.item,def:window.__game.state().hero.items.find(i=>i.id===+el.dataset.item).def,duration:el.getAnimations()[0].effect.getTiming().duration,
      lift:-new DOMMatrix(getComputedStyle(el).transform).m42,opacity:+getComputedStyle(el).opacity,
      state:window.__game.state().hero.items.find(i=>i.id===+el.dataset.item).place.type,
    }));
    assert.equal(flight.state,'floor');assert.ok(flight.duration<=450);
    if(reduced){assert.equal(flight.lift,0);assert.ok(flight.opacity>0 && flight.opacity<1);}
    else assert.ok(flight.lift>10);
    await shot(p,reduced?'03-reduced-fade':'01-mid-arc');
    const selector='.ground-item[data-item="'+flight.id+'"]';
    await p.click(selector);await approach(p);
    if(flight.def==='pouch')assert.equal(await p.evaluate(()=>window.__game.state().hero.pouch),true);
    else assert.equal(await p.evaluate(id=>window.__game.state().hero.items.find(i=>i.id===id)?.place.type,flight.id),'pack');
    await p.waitForFunction(id=>!document.querySelector('.ground-item[data-item="'+id+'"]'),{},flight.id);
    await p.$$eval('.ground-item.hop',els=>els.forEach(el=>el.getAnimations()[0]?.finish()));
    await p.waitForSelector('.ground-item:not(.hop)');await wait(450);await p.mouse.move(1,1);
    if(!reduced)await shot(p,'02-landed');
    summary[reduced?'fade':'arc']=flight;await p.close();
  }

  // Also hit the moving target on the compositor clock, without pausing its animation for a PNG.
  const moving=await open(workshop());await wait(750);
  await moving.click('[data-thing="container-2-0"]');
  const aim=await moving.evaluate(async()=>{
    const sample=()=>new Promise(resolve=>requestAnimationFrame(resolve));
    const game=window.__game;
    game.advance(10);
    for(let frame=0;frame<60;frame++){
      await sample();
      const el=document.querySelector('.ground-item.hop');
      const a=el?.getAnimations()[0];
      if(!el || !a || a.currentTime<90)continue;
      el.addEventListener('pointerdown',()=>{window.livePickup={time:a.currentTime,state:a.playState,lift:-new DOMMatrix(getComputedStyle(el).transform).m42};},{once:true});
      const r=el.getBoundingClientRect();
      return {x:r.x+r.width/2,y:r.y+r.height/2,id:+el.dataset.item};
    }
    throw Error('The search did not produce a running floor flight');
  });
  await moving.mouse.click(aim.x,aim.y);await approach(moving);
  await moving.waitForFunction(id=>!window.__game.state().hero.items.some(i=>i.id===id && i.place.type==='floor'),{},aim.id);
  summary.liveClick=await moving.evaluate(()=>window.livePickup);
  assert.equal(summary.liveClick.state,'running');assert.ok(summary.liveClick.time<440 && summary.liveClick.lift>5);
  await moving.close();

  const s=workshop(),layout=[];
  function loose(def,x,row=0) {
    const i=grant(s,def);i.step=Math.round((x-27)/22);i.place={type:'floor',room:2};layout.push({id:i.id,room:2,x,row,size:24});return i;
  }
  const belt=loose('belt',145,2);
  loose('headlineHalberd',207);loose('pot',80);loose('ring',39);
  for(const [tier,def] of [['rare','crowdCleaver'],['common','ribbon']])
    s.gifts.crates.push({id:s.gifts.crates.length,tier,def,step:tier==='rare'?3:5,room:2,pending:false,opened:false});
  s.hero.stamina=0;s.time=71;
  s.viewers.changes=[
    {time:12,room:2,total:114,amount:14,reasons:['blind','win'],big:true},
    {time:36,room:2,total:113,amount:-1,reasons:['quiet'],big:false},
    {time:62,room:2,total:102,amount:-11,reasons:['ko'],big:true}];
  s.viewers.peak=114;s.viewers.count=102;
  s.gifts.surge={base:100,ends:110,paid:0};
  const p=await open(s,layout);await wait(900);
  await p.mouse.move(480,300);await p.mouse.wheel({deltaY:-420});await wait(500);
  const beltSelector='.ground-item[data-item="'+belt.id+'"]';
  assert.equal(await p.$(beltSelector+' .tier-light'),null);
  const light=await p.evaluate(()=>{
    const rect=el=>el.getBoundingClientRect();
    const map=rect(document.querySelector('#map')),g=window.__game,z=(g.roomPoint(1).x-g.roomPoint(0).x)/246;
    const ceiling=map.top+g.roomPoint(2).y-74*z;
    const beam=tier=>rect(document.querySelector('[data-tier='+tier+']>.tier-light'));
    return {rareTopError:Math.abs(beam('rare').top-ceiling),legendTopError:Math.abs(beam('legendary').top-ceiling),
      halo:beam('common').height,rare:beam('rare').height,legendWidth:beam('legendary').width,
      rareWidth:beam('rare').width,crateRatio:rect(document.querySelector('.map-crate')).width/rect(document.querySelector('.ground-item')).width};
  });
  assert.ok(light.rareTopError<1 && light.legendTopError<1);
  assert.ok(light.rare>light.halo*3 && light.legendWidth>light.rareWidth);assert.ok(Math.abs(light.crateRatio-1.5)<.01);
  summary.lighting=light;
  await shot(p,'04-tiers-and-wood');await p.hover(beltSelector);await shot(p,'05-belt-hover');
  await p.hover('.map-badge');await p.waitForSelector('.exhausted-tip:not([hidden])');
  assert.ok(await p.$('.name .exhaustion-badge:not([hidden])'));await shot(p,'06-exhausted');
  await p.mouse.move(1,1);
  for(const phone of [false,true]){
    if(phone)await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
    await wait(450);
    const press=()=>phone?p.tap(chip):p.click(chip);
    const map=await bounds(p,'#map'), canvas=await bounds(p,'#map canvas'),bars=await bounds(p,'.gift-bars');
    await p.hover(chip);assert.equal(await p.$eval(card,e=>e.hidden),true);
    await press();await frames(p);
    assert.deepEqual(await bounds(p,'#map'),map);assert.deepEqual(await bounds(p,'#map canvas'),canvas);
    const openCard=await bounds(p,card),openBars=await bounds(p,'.gift-bars');
    assert.ok(openCard.bottom>map.top && openBars.y>bars.y && openBars.y>=openCard.bottom-1);
    assert.equal(await p.$eval('.surge-bar',e=>e.hidden),false);
    assert.equal(await p.$$eval('.floor-trend circle',els=>els.length),2);
    await shot(p,phone?'09-phone-open':'07-card-open');
    await p.hover('.floor-trend circle.loss');await p.waitForSelector('.graph-reason:not([hidden])');
    assert.match(await p.$eval('.graph-reason',e=>e.textContent),/Knocked out/);
    await shot(p,phone?'10-phone-reason':'08-dot-reason');
    await press();assert.equal(await p.$eval(card,e=>e.hidden),true);
    await press();if(phone)await p.touchscreen.tap(5,map.top+5);else await p.mouse.click(5,map.top+5);
    assert.equal(await p.$eval(card,e=>e.hidden),true);
    await press();await p.keyboard.press('Escape');assert.equal(await p.$eval(card,e=>e.hidden),true);
    summary[phone?'phoneMap':'desktopMap']=map;
  }
  await p.tap(chip);await clock(p);assert.equal(await p.$eval(card,e=>e.hidden),false);await p.close();

  const tired=workshop();
  // This capture times an exhausted walk to camp along an open corridor.
  tired.edges.find(e=>e.a===1 && e.b===2).door.state='open';
  tired.hero.stamina=0;tired.rooms[1].visited=true;tired.rooms[1].knowledge='cleared';tired.rooms[1].camp=true;observe(tired);
  const walk=await open(tired);
  assert.equal(await walk.evaluate(()=>window.__game.issue({type:'go',room:1})),null);
  await step(walk,2);await frames(walk);
  assert.equal(await walk.evaluate(()=>window.__game.state().act.type),'walk');
  await shot(walk,'13-dragging-step');
  await approach(walk);
  assert.ok(await walk.$('.map-badge:not([hidden])'));
  await step(walk,.5);await frames(walk);
  assert.ok(await walk.$('.map-badge:not([hidden])'));
  await walk.click('[data-thing="camp-1"]');await approach(walk);await step(walk,.5);await frames(walk);
  assert.ok(await walk.$('.map-badge[hidden]'));assert.ok(await walk.$('.name .exhaustion-badge[hidden]'));await walk.close();

  const entry=openDoorFloor(5);entry.groups=[];const item=grant(entry,'pot');item.place={type:'floor',room:1};
  const q=await open(entry);assert.ok(await q.$('.ground-item'));
  await selectRoom(q,1);await step(q,3);await frames(q);
  assert.equal(await q.evaluate(()=>window.__game.state().hero.at),1);
  const rest=()=>q.$eval('.ground-item',el=>{
    const g=window.__game,c=g.roomPoint(1),map=document.querySelector('#map').getBoundingClientRect(),r=el.getBoundingClientRect();
    return {x:r.x-map.x-c.x,y:r.y-map.y-c.y,transform:getComputedStyle(el).transform,animations:el.getAnimations().length};
  });
  const before=await rest();await shot(q,'11-entry');await frames(q);const after=await rest();await shot(q,'12-entry-two-frames');
  assert.equal(before.animations+after.animations,0);assert.equal(after.transform,'none');
  assert.ok(Math.hypot(before.x-after.x,before.y-after.y)<.1);summary.entryDrift=Math.hypot(before.x-after.x,before.y-after.y);
  await q.close();
});
