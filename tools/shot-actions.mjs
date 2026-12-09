import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {tsImport} from 'tsx/esm/api';
import {inspectFixedActions} from './shot-fixed-actions.mjs';
import {capture, selectRoom, frames} from './capture.mjs';
const {createGame,issue,grant,observe}=await tsImport('../src/sim/index.ts',import.meta.url);

const {foeHeight}=await tsImport('../src/view/looks.ts',import.meta.url);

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
const action=(kind,id)=>'.map-action[data-action="'+kind+'"]'+(id===undefined?'':'[data-room="'+id+'"]');
async function playFloor(open,folder,summary) {
  // Recorded seed-9 route in game seconds. Each triple is elapsed time, map action and
  // destination. Waiting at camp restores Mara through the normal game clock.
  const route=[
    [0,'go',1],[7.5,'wear',2],[7.5,'go',0],[14.5,'go',0],
    [21.5,'go',14],[32,'go',15],[35,'camp',15],[47.5,'go',16],
    [55,'wear',4],[55,'go',17],[64,'camp',17],[76.5,'go',18],
    [91.5,'go',17],[104.5,'go',5],[119.5,'go',17],[123,'go',17],
    [135,'go',19],[150,'go',2],[159,'wear',5],[159,'go',3],
    [169.5,'go',0],[185.5,'scout',4],[234,'scout',4],[243,'go',4],
    [249,'go',21],[261,'wear',6],[261,'go',17],[276,'go',6],
    [285,'wear',7],[285,'go',23],[288,'wear',8],[288,'go',24],
    [291,'camp',24],[302,'go',17],[327,'go',7],[339,'go',8],
    [351,'camp',8],[372,'go',25],[390,'go',26],[402,'wear',11],
    [402,'go',17],[433,'go',27],[466,'wear',12],[466,'go',17],
    [499,'go',28],[532,'go',11],[539.5,'wear',14],[539.5,'go',17],
    [580.5,'go',9],[604.5,'wear',15],[604.5,'go',17],[629.5,'go',10],
    [671.5,'go',17],[715.5,'go',12],[754.5,'wear',17],[754.5,'go',17],
    [798.5,'go',13]
  ];
  const plan={seed:9,end:845,steps:route.map(([at,kind,room])=>({at,kind,room}))};
  const p=await open(createGame(plan.seed)); let time=0;
  const elapse=async t=>{await p.evaluate(dt=>window.__game.advance(dt),Math.round((t-time)*10)/10);time=t;await frames(p);};
  for(const step of plan.steps) {
    await elapse(step.at);
    await wait(430);
    if(step.kind==='wear') {
      await p.click('#openPack');
      await p.click('#inventory .piece[data-item="'+step.room+'"]',{button:'right'});
      await p.click('#closePack');
      assert.equal((await state(p)).hero.items.find(i=>i.id===step.room)?.place.type,'body');
      continue;
    }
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
async function roundTwo(open,s,folder,summary) {
  const waitFrame=async p=>{await frames(p);await wait(220);};
  const snap=(p,name)=>p.screenshot({path:folder+'/'+name+'.png'});
  const mixed=structuredClone(s),dest=mixed.rooms[2];
  const group=createGame(7).groups[0];
  Object.assign(group,{at:2,from:2,estimate:null,behaviour:'sit',movedAt:-100});
  group.foes=[group.foes[0]];
  mixed.groups=[group];
  Object.assign(dest,{mark:'bare',opened:0,scouted:false,visited:false,knowledge:'detected'});
  const loot=['pot','pickaxe','ring'].map(def=>{const item=grant(mixed,def);item.place={type:'floor',room:2};return item.id;});
  observe(mixed);
  const p=await open(mixed);await wait(700);
  const door=action('through')+'[data-to="2"]';
  await p.click(door);await waitFrame(p);await p.mouse.move(2,2);await waitFrame(p);
  const crossing=await state(p);
  assert.equal(crossing.act.t,0);assert.equal(crossing.act.type,'walk');assert.equal(crossing.hero.at,1);
  assert.equal(crossing.act.blind,true);assert.ok(crossing.rooms[2].memory.present);
  await snap(p,'11-door-opens');
  const visibleTimes=()=>p.$$eval('.map-action small',els=>els.filter(e=>e.getClientRects().length).map(e=>[e.parentElement.dataset.state,e.textContent]));
  assert.deepEqual(await visibleTimes(),[]);
  assert.deepEqual(await p.$$eval('.map-action:not([hidden])',els=>els.map(e=>[e.dataset.icon,e.dataset.room,e.getAttribute('aria-disabled')])),[['cross','2','true']]);
  assert.equal(await p.$('.edge-mark:not([hidden])'),null);
  await p.evaluate(()=>window.__game.advance(1));await waitFrame(p);
  assert.deepEqual(await visibleTimes(),[]);
  await snap(p,'12-walk-stop');
  const rects=await p.evaluate(ids=>{
    const map=document.querySelector('#map canvas').getBoundingClientRect();
    const at=window.__game.roomPoint(2), near=window.__game.roomPoint(1), zoom=(at.x-near.x)/246;
    const bottom=map.y+at.y+67*zoom;
    return ids.map(id=>{
      const el=document.querySelector('.ground-item[data-item="'+id+'"]'), r=el.getBoundingClientRect();
      return [Math.abs(r.bottom-bottom),r.width,getComputedStyle(el).borderTopWidth,getComputedStyle(el).backgroundColor,
        document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('.ground-item')===el];
    });
  },loot);
  for(const [error,width,border,bg,exposed] of rects) {
    assert.ok(error<1 && width>0 && border==='0px' && bg==='rgba(0, 0, 0, 0)' && exposed);
  }
  // Inspect the same floor at reading zoom. Compare painted marker/label bounds
  // against the three item targets, the enemy and its plate, and the walking hero.
  await p.mouse.move(650,390);await p.mouse.wheel({deltaY:-280});await wait(350);
  const geometry=await p.evaluate(({ids,height})=>{
    const rect=e=>e.getBoundingClientRect();
    const map=rect(document.querySelector('#map canvas')), c=window.__game.roomPoint(2), a=window.__game.roomPoint(1);
    const z=(c.x-a.x)/246, floor=map.y+c.y+67*z;
    const actor=(x,w,h)=>({left:x-w*z,right:x+w*z,top:floor-h*z,bottom:floor});
    const foe=actor(map.x+c.x+(230*.56-115)*z,24,height+32);
    const hero=actor(map.x+a.x+(230*.3-115+246/3)*z,32,90);
    const items=ids.map(id=>rect(document.querySelector('.ground-item[data-item="'+id+'"]')));
    const controls=[...document.querySelectorAll('.map-action:not([hidden]) :is(i,small,kbd)')].filter(e=>e.getClientRects().length).map(rect);
    const hits=(a,b)=>a.left<b.right && a.right>b.left && a.top<b.bottom && a.bottom>b.top;
    return {onFloor:items.every(r=>Math.abs(r.bottom-floor)<1),
      separate:items.every((r,i)=>![foe,hero,...items.slice(i+1),...controls].some(o=>hits(r,o))),
      clearPlates:controls.every(r=>!hits(r,foe) && !hits(r,hero))};
  },{ids:loot,height:foeHeight(group.foes[0].kind)*1.15});
  assert.deepEqual(geometry,{onFloor:true,separate:true,clearPlates:true});
  await snap(p,'13-three-floor-items');await p.close();

  const stairs=structuredClone(s);stairs.rooms[4].sealed=false;
  stairs.edges.find(e=>e.b===4).kind='ladder';observe(stairs);
  let worst=0;
  for(const from of [1,4]) {
    stairs.hero.at=from;stairs.rooms[from].knowledge='cleared';observe(stairs);
    const v=await open(stairs);await wait(750);
    for(const wheel of [0,420,-850]) {
      if(wheel){await v.mouse.move(600,350);await v.mouse.wheel({deltaY:wheel});await wait(280);}
      assert.ok(await v.$(action('through')+'[data-to="'+(from===1?4:1)+'"]:not([hidden])'),'ladder control visible');
      const errors=await v.$$eval('.map-action[data-to]:not(.secondary):not([hidden])',els=>els.map(el=>{
        const a=Number(el.dataset.room),b=Number(el.dataset.to),s=window.__game.state();
        const A=window.__game.roomPoint(a),B=window.__game.roomPoint(b);
        const z=(window.__game.roomPoint(1).x-window.__game.roomPoint(0).x)/246;
        const ladder=s.rooms[a].row!==s.rooms[b].row;
        const wall=['wall','cracked'].includes(el.dataset.action), inside=wall || el.dataset.action==='rubble' ? 25*z : 0;
        const x=(A.x+B.x)/2+(ladder?(wall?46:88)*z:0)-Math.sign(B.x-A.x)*inside;
        const y=(A.y+B.y)/2+(!ladder?(wall?-33:el.dataset.action==='rubble'?0:43)*z:0)-Math.sign(B.y-A.y)*inside;
        const map=document.querySelector('#map canvas').getBoundingClientRect(), rect=el.getBoundingClientRect();
        return Math.hypot(rect.left+rect.width/2-map.left-x,rect.top+rect.height/2-map.top-y);
      }));
      assert.ok(errors.length);worst=Math.max(worst,...errors);assert.ok(worst<1,'opening centre '+worst);
      if(from===1 && wheel===0) await snap(v,'14-centred-ladder');
    }
    await v.close();
  }
  summary.maxOpeningErrorPx=worst;
  const finished=structuredClone(s);
  Object.assign(finished.rooms[1],{camp:true,searched:true,opened:2,draught:false});
  const done=await open(finished);await wait(600);
  assert.equal(await done.$(action('search')),null);assert.equal(await done.$(action('camp')),null);
  await snap(done,'15-finished-room');await done.close();

  const phone=await open(s);
  await phone.setViewport({width:390,height:844,hasTouch:true,isMobile:true});await wait(850);
  await phone.tap(door);await phone.waitForSelector('#action-cost button:nth-of-type(2)');
  assert.deepEqual(await phone.$$eval('#action-cost button',els=>els.map(e=>e.textContent)),['Go through','Barricade']);
  assert.equal((await state(phone)).act.type,'idle');
  await snap(phone,'16-phone-door');
  await phone.tap('#action-cost button:nth-of-type(2)');await frames(phone);
  assert.equal((await state(phone)).act.order.method,'build');await phone.close();
}
const legacy=JSON.parse(readFileSync(new URL('../tests/fixtures/p07-save.json',import.meta.url),'utf8'));
await capture('p08-fix2-actions',11,legacy,async({open,folder,summary,clock})=>{
  const s=storeroom(),p=await open(s);
  await wait(700);
  const shot=name=>p.screenshot({path:folder+'/'+name+'.png'});
  assert.equal(await p.$('#room'),null);
  assert.equal(await p.$$eval('.map-action small',els=>els.filter(e=>e.getClientRects().length).length),0);
  await shot('01-storeroom');
  const door=action('through')+'[data-to="2"]';
  await p.hover(door);await p.waitForSelector('.map-action.secondary:not([hidden])');
  assert.match(await p.$eval('#action-cost',e=>e.textContent),/Go through.*without scouting/);
  await shot('01a-door-hover');
  await p.hover(action('cracked'));await p.waitForFunction(()=>document.querySelector('#action-cost')?.textContent.includes('Something is behind it.'));
  const rubble=action('rubble');
  // Dismiss the previous card before moving onto a marker it may temporarily cover.
  await p.mouse.move(1,1); await p.keyboard.press('Escape'); await p.waitForSelector('#action-cost[hidden]');
  await p.hover(rubble); await p.waitForSelector(rubble+'[aria-describedby="action-cost"]');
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
  const searching=await state(p);
  await p.hover(action('search'));await p.waitForSelector('#action-cost:not([hidden])');
  assert.equal(await p.$eval('#action-cost strong',el=>el.textContent),'Stop');
  assert.equal(await p.$eval('#action-cost div',el=>el.textContent),'Only opened containers and finds stay.');
  assert.equal(await p.$eval('#action-cost div',el=>{
    const range=document.createRange();range.selectNodeContents(el);return range.getClientRects().length;
  }),1,'stop consequence fits on one line');
  await shot('04a-stop-card');
  await p.click(action('search'));await frames(p);
  const stopped=await state(p);
  assert.deepEqual(stopped,{...searching,act:{type:'idle'}});
  await p.mouse.move(5,5);await shot('04b-stopped');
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
  assert.equal((await state(test)).act.type,'idle');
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
  await roundTwo(open,s,folder,summary);
  await inspectFixedActions(open,s,folder,summary);
  await clock(p);await p.close();
  await playFloor(open,folder,summary);
});
