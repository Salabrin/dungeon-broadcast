import {boxes,five} from './capture.mjs';
import {fixedFloor as createGame} from './capture.mjs';
import assert from 'node:assert/strict';
import {tsImport} from 'tsx/esm/api';
import {capture,frames,frameEdge,edgeSelector,approach,selectRoom} from './capture.mjs';
const {grant,observe,RULES}=await tsImport('../src/sim/index.ts',import.meta.url);
const state=p=>p.evaluate(()=>window.__game.state());
const advance=async(p,t)=>{await p.evaluate(t=>window.__game.advance(t),t);await frames(p);};
async function frame(p,a,b,zoom){
  await frameEdge(p,a,b,zoom);
  const measured=await p.evaluate(()=>(window.__game.roomPoint(1).x-window.__game.roomPoint(0).x)/246);
  assert.ok(Math.abs(measured-zoom)<.005,'requested zoom '+zoom+', measured '+measured);
}
const choice=text=>'.door-choices:not([hidden]) [aria-label="'+text+'"]';
function room(steps){
  const s=createGame(7);s.groups=[];s.hero.at=1;s.hero.step=3;s.hero.supplies=3;
  // Observation queues the visible spots. Build the fixture before it runs.
  if(steps)boxes(s.rooms[1],steps);
  Object.assign(s.rooms[1],{visited:true,knowledge:'cleared',camp:false});observe(s);return s;
}
await capture('p16-play-notes',19,{v:12,state:createGame(7)},async({open,folder,summary})=>{
  const shot=(p,name)=>p.screenshot({path:folder+'/'+name+'.png'});
  {
    const s=room(),items=['cleaver','cleaver','health','health'].map(def=>grant(s,def));
    for(const item of items)item.step=3;
    const p=await open(s);await frame(p,0,1,1.55);
    const buttons=await p.$$('.ground-item');assert.equal(buttons.length,3);
    for(const [n,item] of items.slice(0,3).entries()){
      const sel='.ground-item[data-item="'+item.id+'"]';await p.hover(sel);await frames(p);
      const label=await p.$eval('.thing-name',e=>e.textContent);
      assert.equal(label.includes('2 items in pile'),n===2);await shot(p,'loot-'+n);
    }
    for(const item of items.slice(0,2)){
      await p.click('.ground-item[data-item="'+item.id+'"]');await approach(p);
      assert.equal((await state(p)).hero.items.find(i=>i.id===item.id).place.type,'pack');
    }
    await p.close();
  }
  for(const bare of [false,true]){
    const s=room(bare?[]:five.slice(0,2)),r=s.rooms[1];r.opened=0;r.searched=false;
    const p=await open(s);await frame(p,0,1,1.55);
    await p.click('[data-thing="'+(bare?'bare-1':'container-1-0')+'"]');await approach(p);
    const interval=RULES.searchTime/(bare?1:r.containers.length);
    await advance(p,interval/2);
    const ring=()=>p.$eval('.work-count:not([hidden])',n=>Number(n.getAttribute('aria-valuenow')));
    assert.equal(await ring(),50);await shot(p,bare?'search-bare':'search-first-half');
    if(!bare){await advance(p,interval/2);await approach(p);assert.equal(await ring(),0);
      await shot(p,'search-next-empty');await advance(p,interval/2);assert.equal(await ring(),50);await shot(p,'search-next-half');}
    await p.close();
  }
  {
    let p=await open(createGame(7));await selectRoom(p,1);await approach(p);
    await p.click(choice('Open'));await advance(p,RULES.doorTime);
    await selectRoom(p,1);await approach(p);await advance(p,5);
    const s=await state(p);assert.equal(s.hero.at,1);assert.equal(s.rooms[2].knowledge,'unknown');
    for(const seen of [false,true]){
      if(seen){
        // The same two doors after room 2 has previously been visited.
        const remembered=await state(p);await p.close();
        Object.assign(remembered.rooms[2],{knowledge:'cleared',visited:true});observe(remembered);
        p=await open(remembered);
      }
      await selectRoom(p,1,4);await approach(p);
      for(const z of [.62,1.55]){
        await frame(p,1,2,z);await shot(p,'seed7-doors-'+(seen?'seen':'unseen')+'-'+z);
      }
    }
    await p.close();
  }
  for(const mode of ['mouse','key','phone']){
    const p=await open(room()),phone=mode==='phone',tap=sel=>phone?p.tap(sel):p.click(sel);
    if(phone)await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
    await frames(p);await selectRoom(p,1,2);await approach(p);await selectRoom(p,1,3);await approach(p);
    const first=()=>mode==='key'?p.keyboard.press('c'):tap('#camp-button');
    const second=()=>mode==='key'?p.keyboard.press('c'):tap('#make-camp');
    assert.equal(await p.$eval('#camp-button',b=>b.disabled),false);await shot(p,'camp-'+mode+'-enabled');
    await first();await frames(p);assert.equal((await state(p)).hero.supplies,3);
    const [question,chip,map]=await Promise.all(['#camp-question','#viewer-chip','#map'].map(async selector=>
      (await p.waitForSelector(selector,{visible:true})).boundingBox()));
    assert.ok(question.y>=chip.y+chip.height,mode+' camp question covers the viewer count');
    assert.ok(question.x>=map.x && question.x+question.width<=map.x+map.width &&
      question.y>=map.y && question.y+question.height<=map.y+map.height,mode+' camp question leaves the map');
    await shot(p,'camp-'+mode+'-question');
    await tap('#camp-button');assert.equal((await state(p)).hero.supplies,3);assert.equal(await p.$eval('#camp-question',e=>e.hidden),false);
    await tap('#cancel-camp');assert.equal(await p.$eval('#camp-question',e=>e.hidden),true);
    await first();await p.keyboard.press('Escape');assert.equal(await p.$eval('#camp-question',e=>e.hidden),true);
    await first();await selectRoom(p,1,2);await approach(p);await selectRoom(p,1,3);await approach(p);assert.equal(await p.$eval('#camp-question',e=>e.hidden),true);
    await first();await second();await advance(p,1);
    assert.equal((await state(p)).act.type,'camp');await shot(p,'camp-'+mode+'-stop');
    await first();assert.equal((await state(p)).hero.supplies,3);
    await first();await second();await advance(p,RULES.campTime);
    assert.equal((await state(p)).rooms[1].campStep,3);
    await selectRoom(p,1,6);await approach(p);await shot(p,'camp-'+mode+'-finished');
    await tap('[data-thing="camp-1"]');await approach(p);assert.equal((await state(p)).act.type,'rest');
    await shot(p,'camp-'+mode+'-tent');
    if(phone)await tap('#camp-control');else await p.hover('#camp-control');
    assert.equal(await p.$eval('#camp-button',n=>n.disabled),true);
    await p.waitForSelector('#camp-reason',{visible:true});await shot(p,'camp-'+mode+'-disabled');await p.close();
  }
  {
    const p=await open(room());await selectRoom(p,1,2);await approach(p);
    await p.click('#camp-button');await p.click('#make-camp');await advance(p,RULES.campTime);
    await selectRoom(p,1,3);await approach(p);await frame(p,0,1,1.55);
    await shot(p,'camp-shared-step');await p.click('[data-thing="camp-1"]');await approach(p);
    assert.equal((await state(p)).act.type,'rest');
    await p.click('[data-thing="container-1-1"]');await approach(p);assert.equal((await state(p)).act.type,'search');await p.close();
  }
  for(const lower of [false,true]){
    const s=room(),far=lower?14:19,e=s.edges.find(e=>e.a===1 && e.b===far);
    e.door.state='shut';Object.assign(s.rooms[far],{knowledge:'unknown',visible:false,inSight:false,visited:false});
    const p=await open(s);await frame(p,1,far,1.55);
    await p.click(edgeSelector(1,far));await approach(p);
    assert.equal((await state(p)).rooms[far].knowledge,'unknown');
    await selectRoom(p,1,3);await approach(p);await frame(p,1,far,1.55);
    await shot(p,'hatch-shut-'+(lower?'ceiling':'floor'));
    await p.click(edgeSelector(1,far));await approach(p);await p.click(choice('Open'));await advance(p,RULES.doorTime);
    for(const z of [.62,1.55]){await frame(p,1,far,z);await shot(p,'hatch-open-'+(lower?'above':'below')+'-'+z);}
    await p.close();
  }
  for(const pose of ['stand','walk','ladder','work','fight']){
    const s=room();s.hero.stamina=0;
    if(pose==='fight'){
      const g=createGame(7).groups[0];g.at=2;g.behaviour='sit';s.groups=[g];
      s.edges.find(e=>e.a===1 && e.b===2).door.state='open';observe(s);
    }
    const p=await open(s);await frame(p,1,pose==='ladder'?19:2,1.55);
    if(pose==='work'){
      // A tired builder can still board a door. Camping only exhausts her on completion.
      await p.click(edgeSelector(1,2));await approach(p);await p.click(choice('Board up'));
    }
    else if(pose==='ladder'){
      const rim=edgeSelector(1,19);await p.click(rim);await approach(p);
      await p.click(edgeSelector(1,19).replace('"]','-rungs"]'));await advance(p,1.5);
      assert.ok((await state(p)).hero.ladder);
    }else{
      await selectRoom(p,pose==='fight'?2:1,pose==='walk'?6:3);
      if(pose==='fight')await approach(p);else await advance(p,.4);
    }
    const current=await state(p);assert.equal(current.hero.stamina,0);
    assert.equal(current.act.type,{stand:'idle',work:'work',ladder:'walk',fight:'fight',walk:'walk'}[pose]);
    await frames(p);await shot(p,'exhausted-'+pose);await p.close();
  }
  for(const surge of [false,true]){
    const s=room();if(surge)s.gifts.surge={base:s.viewers.count,paid:0,ends:60};
    const p=await open(s);await selectRoom(p,1,4);await approach(p);
    assert.equal(await p.$('.next-gift'),null);assert.equal(!!await p.$('.surge-bar:not([hidden])'),surge);
    await shot(p,surge?'gift-surge':'gift-ordinary');await p.close();
  }
  summary.items=7;
});
