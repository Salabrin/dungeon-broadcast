import assert from 'node:assert/strict';
import {tsImport} from 'tsx/esm/api';
import {capture,frames,selectRoom} from './capture.mjs';
const {createGame,heroAtk}=await tsImport('../src/sim/index.ts',import.meta.url);
await capture('p113-rooms',16,{v:15,state:createGame(1)},async({open,folder,summary})=>{
  summary.sizes=[];
  for(const [width,height] of [[1440,900],[1280,720],[820,700]]){
    const p=await open(createGame(121));
    await p.setViewport({width,height});
    const click=async s=>{await p.click(s);await frames(p);};
    const text=s=>p.$eval(s,e=>e.textContent);
    const value=s=>p.$eval(s,e=>e.value);
    const state=()=>p.evaluate(()=>window.__game.state());
    const normal=()=>p.evaluate(()=>localStorage.getItem('dungeon-broadcast-save-v1'));
    const raw=await normal();
    const type=async(s,v)=>{
      await p.focus(s);await p.keyboard.down('Control');await p.keyboard.press('a');await p.keyboard.up('Control');
      await p.keyboard.type(String(v));await p.keyboard.press('Enter');await frames(p);
    };
    const shot=async(name,at='#rail')=>{
      if(at&&width<1280)await p.$eval(at,e=>e.scrollIntoView({block:'start'}));
      await frames(p);
      const overflow=await p.evaluate(()=>[...document.querySelectorAll('#workbench[open],#rail,#groups,#inspection,#drawer,#status,#tree')]
        .filter(e=>e.clientWidth&&e.scrollWidth>e.clientWidth+1).map(e=>e.id));
      assert.deepEqual(overflow,[],name);
      await p.screenshot({path:folder+'/'+width+'-'+name+'.png'});
    };
    const ready=()=>p.waitForFunction(()=>document.querySelector('#progress').textContent==='200/200');
    await p.evaluate(()=>localStorage.removeItem('floor-workbench-v4'));
    await click('#dev');
    const browser=async()=>{await click('#browser');await click('[data-category="1"]');};
    const sheet=async id=>{await browser();await click('[data-open="'+id+'"]');await click('#closeDrawer');};
    await sheet('kitchen');await ready();
    assert.match(await text('#editing'),/kitchen · shared/);
    await shot('sheet');
    const min='input[type=number][data-bound=width][data-end="0"]';
    await type(min,3);await ready();assert.equal(await value(min),'3');
    await shot('size-draft');await click('#undo');assert.equal(await value(min),'2');
    await click('#redo');await click('#discard');
    const scroll=async s=>{await p.$eval(s,e=>e.scrollIntoView({block:'center'}));await frames(p);};
    await click('#newRule');await p.type('#ruleList input','closet');await click('[data-pair="closet"]');
    const rule=id=>'[data-rule="'+id+'"]';
    await scroll(rule('closet'));await shot('rule-added',null);
    await sheet('closet');await scroll(rule('kitchen'));
    assert.match(await text('#changed'),/1 thing unsaved/);await shot('rule-reverse',null);
    await click(rule('kitchen')+' button');assert.equal(await p.$(rule('kitchen')),null);
    await scroll('#newRule');await shot('rule-removed',null);
    await sheet('kitchen');assert.equal(await p.$(rule('closet')),null);await scroll('#newRule');await shot('rule-gone',null);
    await scroll('[data-floor]');await shot('floor-links',null);
    await click('[data-floor="0"]');assert.equal(await value('#filter'),'kitchen');
    assert.equal(await value('[data-id="mix.kitchen.weight"] input[type=number]'),'4');
    await type('#filter','store room');
    await click('[data-id="kinds.2.max"] [data-delta="1"]');
    assert.equal(await value('[data-id="kinds.2.max"] input[type=number]'),'3');
    await shot('counts');await click('#discard');
    await click('#owner');await click('#fit');
    const room='[data-room="3"]';
    await click(room);assert.match(await text('#inspection'),/kitchen/);await shot('once');
    await click(room);assert.match(await text('#editing'),/kitchen · shared/);await shot('twice');
    await click('#past');assert.match(await text('#inspection'),/kitchen/);
    await click('#openRoom');assert.match(await text('#editing'),/kitchen · shared/);await click('#past');
    await browser();await click('[data-sort="1"]');await shot('table',null);
    await click('#closeDrawer');
    assert.equal(await normal(),raw);
    summary.sizes.push({width,height});await p.close();
  }
});
