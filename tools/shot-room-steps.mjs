import {fixedFloor as createGame} from './capture.mjs';
import {openDoorFloor} from './capture.mjs';
import assert from 'node:assert/strict';
import {tsImport} from 'tsx/esm/api';
import {capture,frames} from './capture.mjs';
const {observe}=await tsImport('../src/sim/index.ts',import.meta.url);
const fixture=()=>{
  const s=openDoorFloor(7);s.groups=[];
  for(const r of s.rooms.slice(0,3)) Object.assign(r,{knowledge:'cleared',visited:true,mark:'ordinary',camp:r.id===0});
  observe(s);return s;
};
const state=p=>p.evaluate(()=>window.__game.state());
const advance=async(p,t)=>{await p.evaluate(t=>window.__game.advance(t),t);await frames(p);};
const snap=(p,folder,name)=>p.screenshot({path:folder+'/'+name+'.png'});
async function spot(p,id,step,dy=36) {
  return p.evaluate(({id,step,dy})=>{
    const m=document.querySelector('#map').getBoundingClientRect(),g=window.__game,c=g.roomPoint(id);
    const z=(g.roomPoint(1).x-g.roomPoint(0).x)/246;
    return {x:m.left+c.x+(27+step*22-115)*z,y:m.top+c.y+dy*z};
  },{id,step,dy});
}
async function tapFloor(p,id,step){
  const q=await spot(p,id,step);await p.mouse.click(q.x,q.y);await frames(p);
}
await capture('p15-room-steps',20,{v:11,state:fixture()},async({open,folder,summary,clock})=>{
  const s=fixture();
  s.gifts.crates.push({id:0,room:1,step:6,tier:'common',realTier:'common',def:'pot',pending:false,opened:false});
  const p=await open(s);p.setDefaultTimeout(4000);
  await p.mouse.move(2,2);await p.keyboard.press('2');
  assert.equal(await p.$('.map-action,.edge-mark,.action-layer,.action-card,#action-cost,.thing-hit kbd'),null);
  await p.waitForSelector('.map-crate');assert.equal(await p.$('.map-crate i,.map-crate kbd'),null);
  await snap(p,folder,'01-rest');
  const container='[data-thing="container-2-0"]';
  await p.hover(container);await frames(p);
  assert.match(await p.$eval('.thing-name',e=>e.textContent),/^[A-Za-z]+$/);
  await snap(p,folder,'02-hover');
  await tapFloor(p,0,7);await advance(p,2);
  assert.equal((await state(p)).hero.step,7);
  const error=await p.evaluate(()=>{
    const g=window.__game,pt=g.roomPoint(0),z=(g.roomPoint(1).x-pt.x)/246,h=g.heroPoint();
    return Math.hypot(h.x-(pt.x+66*z),h.y-(pt.y+67*z));
  });
  assert.ok(error<=2);summary.floorErrorPixels=error;await snap(p,folder,'03-floor');
  await tapFloor(p,0,2);await advance(p,.8);assert.equal((await state(p)).hero.step,5);await snap(p,folder,'03b-mid-walk');
  await tapFloor(p,0,6);await advance(p,.4);assert.equal((await state(p)).hero.step,5);assert.ok((await state(p)).hero.stride.fraction>.9);
  await p.click(container);await advance(p,5);
  assert.equal((await state(p)).act.type,'search');assert.equal((await state(p)).hero.at,2);
  await p.waitForSelector('.work-count:not([hidden])');
  await snap(p,folder,'04-count');
  assert.equal(await p.$eval('.work-count',e=>e.textContent),'');
  const firstCount=Number(await p.$eval('.work-count',e=>e.getAttribute('aria-valuenow')));
  await advance(p,1.1);
  assert.ok(Number(await p.$eval('.work-count',e=>e.getAttribute('aria-valuenow')))>firstCount);
  await tapFloor(p,2,7);await advance(p,3);
  assert.equal((await state(p)).rooms[2].searched,false);
  await p.click(container);await advance(p,15);assert.equal((await state(p)).rooms[2].searched,true);
  const before=await state(p),start=await spot(p,2,4,-44);
  const camera=await p.evaluate(()=>window.__game.roomPoint(2));
  await p.mouse.move(start.x,start.y);await p.mouse.down();await p.mouse.move(start.x-120,start.y,{steps:8});await p.mouse.up();await frames(p);
  assert.deepEqual((await state(p)).act,before.act);assert.deepEqual((await state(p)).hero,before.hero);
  assert.notEqual((await p.evaluate(()=>window.__game.roomPoint(2))).x,camera.x);
  await snap(p,folder,'05-drag');await clock(p);await p.close();
  const remote=await open(fixture());
  await remote.click(container);await advance(remote,15);
  const found=await state(remote);
  assert.ok(found.rooms[2].searched);assert.deepEqual(found.rooms[2].openOrder,[0,1]);
  await snap(remote,folder,'05b-one-click-two-rooms');await remote.close();
  const unknown=fixture();unknown.rooms[1].knowledge='unknown';unknown.rooms[1].visited=false;
  const door=await open(unknown);
  await door.click('[data-thing="edge-0-1"]');await advance(door,2);
  assert.equal((await state(door)).act.type,'idle');assert.equal((await state(door)).hero.step,8);
  assert.equal(await door.$$eval('.door-choices button',b=>b.length),3);
  assert.ok(await door.evaluate(()=>{
    const line=document.querySelector('.thing-name'), menu=document.querySelector('.door-choices');
    return line.hidden || line.getBoundingClientRect().bottom<=menu.getBoundingClientRect().top;
  }));
  await snap(door,folder,'06-door');await door.click('[aria-label="Go in"]');await advance(door,.1);
  assert.equal((await state(door)).hero.at,1);await door.close();
  const w=fixture();const e=w.edges.find(e=>e.kind==='wall'),sealed=w.rooms[e.a].sealed?e.a:e.b,near=e.a===sealed?e.b:e.a;
  Object.assign(w.rooms[near],{knowledge:'cleared',visited:true,scouted:true});w.rooms[sealed].wallKnown=true;w.hero.at=near;
  const wall=await open(w);await wall.hover('[data-thing="edge-'+Math.min(near,sealed)+'-'+Math.max(near,sealed)+'"]');await frames(wall);
  assert.equal(await wall.$eval('.thing-name',e=>e.textContent),'Cracked wall · needs a pickaxe');
  await snap(wall,folder,'07-wall');await wall.close();
  const occ=openDoorFloor(7);occ.groups=[occ.groups[0]];Object.assign(occ.groups[0],{at:1,behaviour:'sit'});
  const f=await open(occ);await tapFloor(f,1,0);await advance(f,1.5);
  assert.equal((await state(f)).hero.at,1);assert.equal((await state(f)).act.type,'idle');await snap(f,folder,'08-threshold');
  await f.evaluate(()=>{for(let i=0;i<100 && window.__game.state().act.type==='idle';i++) window.__game.advance(.1);});
  await frames(f);
  assert.equal((await state(f)).act.type,'fight');await snap(f,folder,'09-fight');
  const gap=()=>f.$eval('[data-thing="foe-1-0"]',node=>{
    const b=node.getBoundingClientRect(),map=document.querySelector('#map').getBoundingClientRect();
    return Math.abs(b.left+b.width/2-map.left-window.__game.heroPoint().x);
  });
  const initialGap=await gap(), foeStep=(await state(f)).groups[0].foes[0].step;
  await advance(f,.5);assert.ok(await gap()<initialGap-5);
  assert.equal((await state(f)).groups[0].foes[0].step,foeStep);
  await snap(f,folder,'09b-foe-closes');await f.close();
  const phone=await open(fixture());await phone.setViewport({width:390,height:844,isMobile:true,hasTouch:true});await frames(phone);
  const sel='[data-thing="container-0-0"]',node=await phone.$(sel),box=await node.boundingBox();
  await phone.touchscreen.touchStart(box.x+box.width/2,box.y+box.height/2);await new Promise(r=>setTimeout(r,650));await phone.touchscreen.touchEnd();await frames(phone);
  assert.equal((await state(phone)).act.type,'idle');assert.equal(await phone.$eval('.thing-name',e=>e.hidden),false);
  await snap(phone,folder,'10-phone-long-press');await phone.tap(sel);await advance(phone,2);
  assert.equal((await state(phone)).act.type,'search');await snap(phone,folder,'11-phone-search');await phone.close();
});
