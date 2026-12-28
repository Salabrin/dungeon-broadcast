import assert from 'node:assert/strict';
import {tsImport} from 'tsx/esm/api';
import {capture,showStrip,frames,boxes,fixedFloor,frameEdge,approach} from './capture.mjs';
const {createGame,observe,searchPrice}=await tsImport('../src/sim/index.ts',import.meta.url);

await capture('p115-layouts',20,{v:15,state:createGame(1)},async({open,folder,summary})=>{
  // Time the actual progress ring, including a room with no container target.
  for(const bare of [false,true]){
    const s=fixedFloor(7),r=s.rooms[1];
    s.groups=[];s.hero.at=1;s.hero.step=3;s.hero.searchSkill=5;
    Object.assign(r,{visited:true,knowledge:'cleared',camp:false,opened:0,searched:false});
    boxes(r,bare?[]:[2,6]);observe(s);
    if(!bare)r.containers[0].drawing='locker';
    const p=await open(s);await frameEdge(p,0,1,1.55);
    assert.equal((await p.$$('[data-thing^="container-1-"]')).length,bare?0:2);
    await p.click(bare?'[data-thing="bare-1"]':'[data-thing="container-1-0"]');await approach(p);
    await p.evaluate(t=>window.__game.advance(t),searchPrice(s).time/(bare?2:4));await frames(p);
    assert.equal(await p.$eval('.work-count:not([hidden])',e=>e.getAttribute('aria-valuenow')),'50');
    await p.screenshot({path:folder+'/skill-five-'+(bare?'bare':'locker')+'.png'});await p.close();
  }
  summary.sizes=[];
  for(const [width,height] of [[1440,900],[1280,720],[820,700]]){
    const p=await open(createGame(121));
    await p.setViewport({width,height});
    const click=async s=>{await p.click(s);await frames(p);};
    const text=s=>p.$eval(s,e=>e.textContent);
    const state=()=>p.evaluate(()=>window.__game.state());
    const normal=()=>p.evaluate(()=>localStorage.getItem('dungeon-broadcast-save-v1'));
    const raw=await normal();
    const type=async(s,v)=>{
      await p.focus(s);await p.keyboard.down('Control');await p.keyboard.press('a');await p.keyboard.up('Control');
      await p.keyboard.type(String(v));await p.keyboard.press('Enter');await frames(p);
    };
    const shot=async(name,at='#roomMap')=>{
      if(at&&width<1280)await p.$eval(at,e=>e.scrollIntoView({block:'start'}));
      await frames(p);
      const overflow=await p.evaluate(()=>[...document.querySelectorAll('#workbench[open],#rail,#viewer,#groups,#inspection,#roomMap,#tree')]
        .filter(e=>e.clientWidth&&e.scrollWidth>e.clientWidth+1).map(e=>e.id));
      assert.deepEqual(overflow,[],name);
      await p.screenshot({path:folder+'/'+width+'-'+name+'.png'});
    };
    const ready=()=>p.waitForFunction(()=>document.querySelector('#progress').textContent==='200/200');
    await p.evaluate(()=>{localStorage.removeItem('floor-workbench-v4');localStorage.removeItem('floor-editor-sections');});
    await showStrip(p);await click('#dev');await ready();
    assert.match(await text('#changed'),/0 problems/);
    await click('#changed');assert.match(await text('#status'),/Notes.*short on 3\/200/s);
    await p.keyboard.press('Escape');await frames(p);
    await type('[data-id="budget.repeatDivisor"] input[type=number]',17);
    assert.match(await text('#sections'),/1 to 16/);
    await shot('01-refusal','#rail');await click('[data-id="budget.repeatDivisor"] .reset');
    const sheet=async(category,key)=>{
      await click('#browser');await click('[data-category="'+category+'"]');await click('[data-open="'+key+'"]');await click('#closeDrawer');
    };
    assert.ok(await p.$('[data-group="Budgets"] [data-id="budget.sparePickaxe"]'));
    await sheet(1,'shaft');
    assert.ok(await p.$('#canGroup:disabled'));assert.match(await text('#layout'),/building needs its shafts/);
    await sheet(6,'gear');
    await click('#saveAs');await type('#exchange input','Pantry loot');await ready();
    const weight='[data-entry="cleaver"] input';
    await type(weight,101);assert.match(await text('#sheetError'),/Refused/);
    await type(weight,7);assert.equal(await text('#sheetError'),'');
    await type(weight,101);assert.match(await text('#sheetError'),/Refused/);
    await click('#save');assert.equal(await text('#sheetError'),'');
    assert.equal(await p.$eval(weight,e=>e.value),'7');
    await sheet(1,'kitchen');await ready();
    const boxes=()=>p.$$eval('[data-box]',els=>els.length);
    const axis='[data-size="width"]';
    await p.select(axis,'2');await frames(p);assert.equal(await boxes(),5);
    await p.select(axis,'4');await frames(p);assert.equal(await boxes(),10);
    await shot('02-wide');await p.select(axis,'2');await frames(p);
    await click('#addSpot');assert.equal(await boxes(),6);
    const at='[data-box][aria-pressed=true]';
    const location=()=>p.$eval(at,e=>parseFloat(e.style.left));
    const start=await location();
    await p.$eval('.roomBox',e=>e.scrollIntoView({block:'center'}));await frames(p);
    const rect=await p.$eval(at,e=>{
      const b=e.getBoundingClientRect(),r=e.parentElement.getBoundingClientRect();
      const occupied=[...e.parentElement.querySelectorAll('button[data-box]')].map(n=>parseFloat(n.style.left));
      const free=[1,2,3,4,5,6,7].find(n=>!occupied.includes(n*12.5));
      return {x:b.x+b.width/2,y:b.y+b.height/2,to:r.x+r.width*free/8,percent:free*12.5};
    });
    assert.ok(rect.percent>0);await p.mouse.move(rect.x,rect.y);await p.mouse.down();
    await p.mouse.move(rect.to,rect.y,{steps:6});await p.mouse.up();await frames(p);
    assert.equal(await location(),rect.percent);await shot('03-drag');
    await click('#undo');assert.equal(await location(),start);
    await click('#redo');assert.equal(await location(),rect.percent);
    await click(at);await p.keyboard.press('Delete');await frames(p);assert.equal(await boxes(),5);
    await click('#undo');assert.equal(await boxes(),6);
    await click('#removeSpot');assert.equal(await boxes(),5);await click('#undo');
    await p.select('#boxDrawing','sack');await frames(p);
    const local='[data-local="6"]';
    const key=await p.$eval(local,e=>[...e.options].find(o=>o.text==='Pantry loot').value);
    await p.select(local,key);await frames(p);await click('#boxAlways');await click('#save');await ready();
    assert.match(await text('#boxMean'),/containers/);await shot('04-fields','#rail');
    await click('[data-table-open="6"]');assert.match(await text('#usedBy'),/kitchen/);await click('#past');
    await click('#owner');
    const room='[data-pick="3"]';await click(room);await click(room);await ready();
    assert.match(await text('#editing'),/shared by every floor type/);
    assert.match(await text('#roomMap'),/kitchen #4/);assert.equal(await boxes(),4);
    await click('[data-box="11"]');
    assert.equal(await p.$eval('#boxDrawing',e=>e.value),'sack');
    assert.ok(await p.$eval('#boxAlways',e=>e.checked));await shot('05-seed');
    await p.$eval('#play',b=>b.addEventListener('click',()=>window.__game.setSpeed(0),{once:true}));
    await click('#play');await p.waitForSelector('.wb-leave');await p.waitForSelector('#map canvas');
    await p.evaluate(()=>window.__game.advance(1));await frames(p);
    const before=await state(),box=before.rooms[3].containers.find(c=>c.spot===11);
    assert.equal(box.drawing,'sack');assert.equal(box.holds.kind,'find');assert.equal(box.holds.table,key);
    assert.ok(before.time>0);await shot('06-play',null);
    await p.reload({waitUntil:'domcontentloaded'});await p.waitForSelector('.wb-leave');await p.waitForSelector('#map canvas');
    assert.deepEqual((await state()).rooms[3].containers,before.rooms[3].containers);assert.equal(await normal(),raw);
    await p.$eval('.wb-leave',b=>b.addEventListener('click',()=>window.__game.setSpeed(0),{once:true}));
    await showStrip(p);await click('.wb-leave');assert.equal((await state()).catalog,undefined);assert.equal(await normal(),raw);
    summary.sizes.push({width,height,box,normalUnchanged:true});await p.close();
  }
});
