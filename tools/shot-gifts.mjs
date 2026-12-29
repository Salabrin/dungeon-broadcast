import {boxes,five,pouch,health,belt} from './capture.mjs';
import {fixedFloor as createGame} from './capture.mjs';
import {openDoorFloor} from './capture.mjs';
import assert from 'node:assert/strict';
import {tsImport} from 'tsx/esm/api';
import {inspectAwards} from './shot-gift-awards.mjs';
import {capture,frames,selectRoom,approach,shortBreath} from './capture.mjs';

const {grant,issue,advance,observe}=await tsImport('../src/sim/index.ts',import.meta.url);
const {rewardGain}=await tsImport('../src/sim/gifts.ts',import.meta.url);
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const state=p=>p.evaluate(()=>window.__game.state());
function crateState(count) {
  const s=createGame(4);s.time=95;s.viewers.count=s.viewers.peak=count;rewardGain(s,false);return s;
}
const old=openDoorFloor(5);delete old.gifts;
await capture('p11-gifts',20,{v:10,state:old},async({open,folder,summary,clock})=>{
  const shot=(p,name)=>p.screenshot({path:folder+'/'+name+'.png'});
  const phase=(p,stage)=>p.waitForSelector('.gift-opening[open][data-phase='+stage+']',{visible:true});
  const fresh=await open(createGame(4));await shot(fresh,'01-gift-bar');await clock(fresh);await fresh.close();
  await inspectAwards({open,folder,summary});
  for(const [tier,count] of Object.entries({common:130,uncommon:150,rare:250,epic:500,legendary:1000})) {
    const s=crateState(count),p=await open(s);await wait(350);
    const crate='.map-crate[data-tier='+tier+']';
    await p.waitForSelector(crate,{visible:true});await shot(p,'room-'+tier);
    if(tier==='common'||tier==='legendary') {
      await p.evaluate(()=>window.__game.setSpeed(1));await p.click(crate);
      await phase(p,'wait');const before=await state(p);
      await shot(p,tier+'-wait');
      for(let i=0;i<(tier==='common'?1:3);i++) await p.click('.big-crate');
      await phase(p,'breath');
      assert.equal(await p.$eval('.gift-card',e=>e.getClientRects().length),0);
      if(tier==='legendary') await shot(p,tier+'-breath');
      await phase(p,'card');await wait(400);
      await shot(p,tier+'-item');const after=await state(p);
      assert.deepEqual([after.time,after.carry,after.viewers.quietSteps],[before.time,before.carry,before.viewers.quietSteps]);
      assert.equal(after.hero.items.at(-1).def,s.gifts.crates[0].def);
      await p.click('.gift-continue');await p.click('#openPack');
      const tile='#items .piece[data-item="'+after.hero.items.at(-1).id+'"]';
      await p.click(tile);await p.waitForSelector('#itemCard:not([hidden])');await shot(p,tier+'-tile-card');
    }
    await p.close();
    if(tier==='common') await shortBreath(open,s,folder+'/common-breath.png');
  }
  const full=crateState(500);
  for(let i=0;i<36;i++) issue(full,{type:'pickUp',item:grant(full,'ring').id});
  const p=await open(full);await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
  await p.locator('.map-crate').click();
  // The simulation opens the crate on this step. Its dialog takes focus on the next game frame.
  await p.waitForFunction(()=>document.activeElement?.matches('.gift-opening[open] button'));
  await p.keyboard.press('x');await phase(p,'wait');
  for(const key of ['Space','Enter','Space']) await p.keyboard.press(key);
  await phase(p,'breath');await p.keyboard.press('x');await phase(p,'breath');
  await p.click('.gift-skip');await phase(p,'card');await wait(300);await shot(p,'phone-skip-full');
  await p.click('.gift-continue');await frames(p);
  const overflow=(await state(p)).hero.items.at(-1);
  assert.deepEqual(overflow.source,{kind:'crate',index:0});await p.waitForSelector('.ground-item');
  await wait(900);await shot(p,'phone-crate-overflow');await p.close();

  const surge=createGame(6);surge.groups=[];
  for(const n of [106,112,118]) {surge.time++;surge.viewers.count=n;rewardGain(surge,true);}
  const started=await open(surge);await shot(started,'surge-start');await started.close();
  surge.time++;surge.viewers.count=131;rewardGain(surge,true);
  const mark=await open(surge);await mark.setViewport({width:390,height:844});await wait(350);await shot(mark,'phone-surge-mark');
  await mark.reload({waitUntil:'domcontentloaded'});await mark.waitForSelector('.surge-bar');
  assert.deepEqual((await state(mark)).gifts,surge.gifts);await mark.evaluate(()=>window.__game.advance(90));
  await frames(mark);assert.equal(await mark.$('.surge-bar'),null);await shot(mark,'surge-ended');await mark.close();

  const fight=openDoorFloor(7),g=fight.groups[0];fight.groups=[g];g.at=1;g.behaviour='sit';g.estimate=null;
  Object.assign(g.foes[0],{hp:1,maxHp:1,atk:1,level:2});g.foes=g.foes.slice(0,1);
  fight.edges.find(e=>e.a===0 && e.b===1).door.state='shut';
  issue(fight,{type:'wear',item:grant(fight,'sequinVest').id});
  issue(fight,{type:'edge',from:0,to:1,method:'open'});
  const pill=await open(fight);await pill.evaluate(()=>window.__game.advance(3));await frames(pill);
  assert.equal(await pill.$('.viewer-pill .gift-mark'),null);
  await pill.evaluate(()=>window.__game.advance(2));await pill.waitForSelector('.viewer-pill .gift-mark');
  assert.ok(await pill.$eval('.viewer-pill .gift-mark path',path=>{
    const r=path.getBoundingClientRect(),b=path.closest('.viewer-pill').querySelector('rect').getBoundingClientRect();
    return r.width>4 && r.width<=14 && r.left>=b.left && r.right<=b.right && r.height<=14 && r.bottom<=b.bottom;
  }),'the painted item mark fits inside the pill');
  await shot(pill,'marked-pill');await pill.click('#viewer-chip');await pill.waitForSelector('#viewer-history .gift-mark');await shot(pill,'marked-history');
  await pill.evaluate(()=>window.__game.advance(2));
  assert.ok((await state(pill)).hero.items.some(i=>i.source?.kind==='foe'));
  await pill.mouse.move(3,3);await wait(950);await shot(pill,'kill-landing');
  await pill.click('#openPack');
  const weapon=await pill.$('#bodySlots [data-slot=weapon]');
  const origin=await weapon.boundingBox();
  await pill.mouse.move(origin.x+origin.width/2,origin.y+origin.height/2);await pill.mouse.down();
  const strip=await (await pill.$('#floorStrip')).boundingBox();
  await pill.mouse.move(strip.x+strip.width-8,strip.y+strip.height/2,{steps:5});await pill.mouse.up();
  await pill.click('#closePack');await wait(900);
  const left=(await state(pill)).hero.items.find(i=>i.def==='ladle');
  assert.deepEqual(left.source,{kind:'feet'});assert.equal(left.place.type,'floor');
  await shot(pill,'discard-landing');await pill.close();

  // A real three-item search. Only the preconditions are staged; the normal search
  // order rolls the main find and assigns the source of each individual drop.
  let search;
  for(let seed=1;!search && seed<=100;seed++) {
    const s=createGame(seed);s.groups=[];s.hero.at=2;s.hero.step=1;
    Object.assign(s.rooms[2],{knowledge:'cleared',visited:true,opened:0,searched:false,camp:false});
    boxes(s.rooms[2],[...five],[pouch,health,belt]);
    observe(s);const trial=structuredClone(s);issue(trial,{type:'search',room:2});advance(trial,12);
    if(trial.hero.items.filter(i=>i.source?.kind==='container').length===3) search=s;
  }
  assert.ok(search);
  for(const phone of [false,true]) {
    const q=await open(search),tag=phone?'phone':'desktop';
    if(phone) await q.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
    await wait(650);
    const searchBtn='[data-thing="container-2-0"]';
    async function clearMarker() {
      assert.ok(await q.$eval(searchBtn,el=>{
        const b=el.getBoundingClientRect(),map=document.querySelector('#map').getBoundingClientRect(),c=window.__game.roomPoint(2);
        const z=(window.__game.roomPoint(1).x-window.__game.roomPoint(0).x)/246;
        return z>0 && b.width>0 && map.width>0 && c && document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)===el;

      }));
    }
    await clearMarker();await shot(q,tag+'-clutter-rest');await q.click(searchBtn);
    await approach(q);await q.evaluate(()=>window.__game.advance(.4));await frames(q);assert.ok(await q.$('.work-count:not([hidden])'));await shot(q,tag+'-clutter-search');
    await q.evaluate(()=>window.__game.advance(12));await wait(1000);
    const positions=()=>q.evaluate(()=>{
      const map=document.querySelector('#map').getBoundingClientRect(),c=window.__game.roomPoint(2);
      const z=(window.__game.roomPoint(1).x-window.__game.roomPoint(0).x)/246;
      return [...document.querySelectorAll('.ground-item')].map(el=>{
        const r=el.getBoundingClientRect();
        return {x:Math.round((r.x+r.width/2-map.x-c.x)/z+115),y:Math.round((r.y-map.y-c.y)/z),width:Math.round(r.width/z),id:+el.dataset.item};
      }).sort((a,b)=>a.id-b.id);
    });
    const resting=await positions();assert.equal(resting.length,3);
    const sourceX=search.rooms[2].containerSteps.map(n=>27+n*22);
    for(const [i,a] of resting.entries()) {
      assert.ok(Math.abs(a.x-sourceX[i])<1,'rest by source '+JSON.stringify(resting));
      for(const b of resting.slice(i+1)) assert.ok(Math.abs(a.x-b.x)>=a.width || Math.abs(a.y-b.y)>=a.width);
    }
    await shot(q,tag+'-three-finds');
    await q.reload({waitUntil:'domcontentloaded'});await q.waitForSelector('.ground-item');
    assert.equal(await q.$('.ground-item.hop'),null);await wait(300);assert.deepEqual(await positions(),resting);
    await shot(q,tag+'-reload-still');await q.close();
  }
  const entry=createGame(7);entry.groups=[];entry.hero.step=8;
  const loose=grant(entry,'pot');loose.place={type:'floor',room:1};observe(entry);
  const first=await open(entry);assert.equal(await first.$('.ground-item'),null);
  await first.evaluate(()=>{
    window.firstLootFrame=new Promise(resolve=>{
      new MutationObserver((_,o)=>{const el=document.querySelector('.ground-item');if(el){o.disconnect();resolve(el.getAnimations().length);}})
        .observe(document.querySelector('.floor-layer'),{childList:true});
    });
  });
  await first.click('[data-thing="edge-0-1"]');await approach(first);
  await first.click('.door-choices [aria-label="Open"]');await first.evaluate(()=>window.__game.advance(.75));
  assert.equal(await first.evaluate(()=>window.firstLootFrame),0);
  await selectRoom(first,1);await first.evaluate(()=>window.__game.advance(3));await frames(first);
  assert.equal(await first.$eval('.ground-item',el=>el.getAnimations().length),0);
  await shot(first,'entry-first-frame-still');await first.close();
  summary.controls='Map crate, crate presses, keyboard presses, explicit Skip, pack tile, clutter search and room entry';
});
