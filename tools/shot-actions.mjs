import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {tsImport} from 'tsx/esm/api';
import {capture} from './capture.mjs';
const {createGame,issue,grant,observe}=await tsImport('../src/sim/index.ts',import.meta.url);

function storeroom() {
  const s=createGame(7);
  // Keep the camera's normal world and the staged west/east/below faces from the brief.
  const r=s.rooms[1],west=s.rooms[0],east=s.rooms[2];
  s.groups=[];s.hero.at=r.id;
  Object.assign(r,{knowledge:'cleared',visited:true,name:'store',mark:'ordinary',opened:1,camp:false});
  Object.assign(west,{knowledge:'cleared',visited:true});
  // Isolate the three faces from option A; production floor generation stays untouched.
  s.rooms=s.rooms.slice(0,5);s.passages=[];
  Object.assign(s.rooms[4],{col:r.col,row:r.row+1,sealed:true,wallKnown:true});
  s.edges=[{a:0,b:1,kind:'door',obstacle:'rubble'},{a:1,b:2,kind:'door'},
    {a:2,b:3,kind:'door'},{a:1,b:4,kind:'wall'}];
  assert.equal(issue(s,{type:'pickUp',item:grant(s,'pickaxe').id}),null);
  observe(s);
  assert.equal(east.knowledge,'detected');
  return s;
}
const wait=(ms)=>new Promise(r=>setTimeout(r,ms));
const state=p=>p.evaluate(()=>window.__game.state());
const frames=p=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
const action=(kind,id)=>'.map-action[data-action="'+kind+'"]'+(id===undefined?'':'[data-room="'+id+'"]');
async function selectRoom(p,id) {
  const coords=()=>p.evaluate(id=>{
    const b=document.querySelector('#map canvas').getBoundingClientRect(), c=window.__game.roomPoint(id);
    return {x:b.x+c.x,y:b.y+c.y-22,l:b.left,t:b.top,w:b.width,h:b.height};
  },id);
  for(let n=0;n<24;n++) {
    const a=await coords();
    if(a.x>a.l+85 && a.x<a.l+a.w-85 && a.y>a.t+50 && a.y<a.t+a.h-60) {
      // Click exposed canvas within the room, away from icons.
      const spot=await p.evaluate(({a,id})=>{
        const c=window.__game.roomPoint(id),rooms=window.__game.state().rooms;
        const other=rooms.find(r=>r.col!==rooms[id].col);
        const zoom=(window.__game.roomPoint(other.id).x-c.x)/((other.col-rooms[id].col)*246);
        for(const dy of [-40,-12,0,20,45]) for(const dx of [0,-40,40,-85,85]) {
          const x=a.l+c.x+dx*zoom,y=a.t+c.y+dy*zoom;
          if(document.elementFromPoint(x,y)?.matches('#map canvas')) return {x,y};
        }
      },{a,id});
      if(spot){await p.mouse.click(spot.x,spot.y);await frames(p);return;}
    }
    const x=a.l+a.w*.5,y=a.t+32;
    await p.mouse.move(x,y);await p.mouse.down();
    await p.mouse.move(x+Math.max(-a.w*.44,Math.min(a.w*.44,a.l+a.w/2-a.x)),
      y+Math.max(-20,Math.min(a.h*.68,a.t+a.h/2-a.y)),{steps:5});await p.mouse.up();await frames(p);
  }
  throw Error('Could not pan to room '+id);
}
async function playFloor(open,folder,summary) {
  // Recorded seed-9 route in game seconds. Each triple is elapsed time, map action and
  // destination. Waiting at camp restores Mara through the normal game clock.
  const route=[
    [0,'go',1],[7.5,'go',0],[14.5,'go',0],[21.5,'go',14],
    [32,'go',15],[35,'camp',15],[47.5,'go',16],[55,'go',17],
    [64,'camp',17],[79.5,'go',19],[94.5,'go',2],[105,'go',0],
    [117,'go',3],[135,'go',0],[154,'go',18],[181,'go',17],
    [196,'go',5],[212.5,'go',17],[228.5,'scout',4],[239,'go',17],
    [263,'scout',4],[294,'scout',4],[325,'scout',4],[356,'scout',4],
    [383.5,'scout',4],[411,'scout',4],[420,'go',17],[433,'go',4],
    [442,'go',21],[452.5,'go',6],[458.5,'go',23],[461.5,'go',24],
    [470.5,'camp',24],[489,'go',25],[492,'go',7],[504,'go',8],
    [517.5,'camp',8],[539.5,'scout',26],[546.5,'go',26],[558.5,'go',24],
    [574.5,'go',27],[592.5,'go',24],[609.5,'go',28],[629,'go',24],
    [646,'go',11],[667,'go',24],[688,'go',10],[715,'go',24],
    [745,'go',12],[770.5,'go',24],[798,'scout',9],[815.5,'go',24],
    [834.5,'go',9],[849.5,'go',24],[872,'scout',13],[894,'go',24],
    [920.5,'scout',13],[972.5,'scout',13],[994.5,'go',24],[1021,'scout',13],
    [1043,'go',24],[1069.5,'scout',13],[1121.5,'scout',13],[1143.5,'go',24],
    [1170,'scout',13],[1192,'go',24],[1218.5,'scout',13],[1240.5,'go',24],
    [1267,'scout',13],[1319,'scout',13],[1341,'go',24],[1367.5,'scout',13],
    [1415.5,'go',13]
  ];
  const plan={seed:9,end:1447,steps:route.map(([at,kind,room])=>({at,kind,room}))};
  const p=await open(createGame(plan.seed)); let time=0;
  const elapse=async t=>{await p.evaluate(dt=>window.__game.advance(dt),Math.round((t-time)*10)/10);time=t;await frames(p);};
  for(const step of plan.steps) {
    await elapse(step.at);
    await wait(430);
    await selectRoom(p,step.room);
    const sel=action(step.kind,step.room);
    assert.equal(await p.$eval(sel,b=>b.getAttribute('aria-disabled')),'false',JSON.stringify(step));
    try {await p.click(sel);} catch(error) {throw Error(JSON.stringify(step)+' '+error.message);}
    await frames(p);
    assert.notEqual((await state(p)).act.type,'idle',JSON.stringify(step));
  }
  await elapse(plan.end);
  assert.equal((await state(p)).won,true);
  await p.screenshot({path:folder+'/10-gatekeeper.png'});
  summary.clickFloor={seed:plan.seed,orders:plan.steps.length,gameSeconds:plan.end,won:true};
  await p.close();
}
const legacy=JSON.parse(readFileSync(new URL('../tests/fixtures/p07-save.json',import.meta.url),'utf8'));
await capture('p08-actions',9,legacy,async({open,folder,summary,clock})=>{
  const s=storeroom(),p=await open(s);
  await wait(700);
  const shot=name=>p.screenshot({path:folder+'/'+name+'.png'});
  assert.equal(await p.$('#room'),null);
  await shot('01-storeroom');
  await p.hover(action('cracked'));await p.waitForFunction(()=>document.querySelector('#action-cost')?.textContent.includes('Something is behind it.'));
  const rubble=action('rubble');
  await p.hover(rubble);await p.waitForSelector('#action-cost:not([hidden])');
  assert.match(await p.$eval('#action-cost',e=>e.textContent),/Bare hands.*40 s.*Pickaxe.*10 s/i);
  await shot('02-rubble-costs');
  await p.click(rubble);await p.waitForSelector('#action-cost button');
  assert.equal((await state(p)).act.type,'idle');await shot('03-rubble-methods');
  const worker=await open(s);await wait(450);
  await worker.click(rubble);await worker.click('#action-cost button:nth-last-child(1)');await frames(worker);
  assert.equal((await state(worker)).act.order.method,'pickaxe');
  await worker.close();
  await p.keyboard.press('Escape');
  await p.click(action('search'));await p.evaluate(()=>window.__game.advance(.6));await frames(p);
  assert.equal(await p.$eval(action('search'),e=>e.dataset.state),'running');
  await p.mouse.move(5,5);await shot('04-search-running');
  await p.click(action('search'));await frames(p);
  assert.notEqual((await state(p)).act.type,'search');
  const poor=structuredClone(s);poor.hero.supplies=0;
  Object.assign(poor.rooms[2],{knowledge:'cleared',visited:true});observe(poor);
  const test=await open(poor);await wait(550);
  await test.hover(action('camp'));await test.waitForSelector('#action-cost:not([hidden])');
  assert.match(await test.$eval('#action-cost',e=>e.textContent),/suppl/i);
  await test.screenshot({path:folder+'/05-refused-camp.png'});
  await selectRoom(test,3);
  assert.equal((await state(test)).act.type,'idle');for(const k of ['go','scout']) assert.equal(await test.$eval(action(k,3),b=>b.dataset.state),'can do');
  await test.screenshot({path:folder+'/06-selected.png'});
  await test.keyboard.press('Tab');
  await test.focus(action('search'));await test.keyboard.press('Tab');
  assert.ok(await test.evaluate(()=>document.activeElement.matches('.map-action')));
  const number=await test.$eval(action('search'),b=>b.querySelector('kbd').textContent);
  await test.keyboard.press(number);await frames(test);
  assert.equal((await state(test)).act.type,'search');
  await test.screenshot({path:folder+'/09-keyboard.png'});
  await test.focus(action('search'));await test.keyboard.press('Enter');await frames(test);
  assert.notEqual((await state(test)).act.type,'search');
  await test.close();
  const attacked=structuredClone(s),e=attacked.edges.find(e=>e.a===1 && e.b===2 || e.a===2 && e.b===1);
  e.barricade={attack:{from:2,remaining:12}};
  const warning=await open(attacked);await wait(550);
  assert.match(await warning.$eval('#breaches',e=>e.textContent),/under attack/i);
  await warning.screenshot({path:folder+'/07-breach.png'});await warning.close();
  const phone=await open(s);
  await phone.setViewport({width:390,height:844,hasTouch:true,isMobile:true});await wait(900);
  await phone.tap(action('search'));await phone.waitForSelector('#action-cost button');
  assert.equal((await state(phone)).act.type,'idle');
  const box=await (await phone.$(action('search'))).boundingBox();assert.ok(box.width>=40 && box.height>=40);
  await phone.screenshot({path:folder+'/08-phone.png'});
  await phone.tap('#action-cost button');assert.equal((await state(phone)).act.type,'search');await phone.close();
  await clock(p);await p.close();
  await playFloor(open,folder,summary);
});
