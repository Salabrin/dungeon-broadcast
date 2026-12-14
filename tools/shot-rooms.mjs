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
    assert.equal(await normal(),raw);
    summary.sizes.push({width,height});await p.close();
  }
});
