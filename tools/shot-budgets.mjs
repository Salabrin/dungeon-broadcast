import assert from 'node:assert/strict';
import {tsImport} from 'tsx/esm/api';
import {capture,showStrip,frames} from './capture.mjs';
const {createGame}=await tsImport('../src/sim/index.ts',import.meta.url);
await capture('p114-budgets',20,{v:16,state:createGame(1)},async({open,folder,summary})=>{
  summary.sizes=[];
  for(const [width,height] of [[1440,900],[1280,720],[820,700]]){
    const p=await open(createGame(12));
    await p.setViewport({width,height});
    const click=async s=>{await p.click(s);await frames(p);};
    const text=s=>p.$eval(s,e=>e.textContent);
    const value=s=>p.$eval(s,e=>e.value);
    const type=async(s,v)=>{
      await p.focus(s);await p.keyboard.down('Control');await p.keyboard.press('a');await p.keyboard.up('Control');
      await p.keyboard.type(String(v));await p.keyboard.press('Enter');await frames(p);
    };
    const shot=async(name,at='#rail')=>{
      if(at&&width<1280)await p.$eval(at,e=>e.scrollIntoView({block:'start'}));
      await frames(p);
      const overflow=await p.evaluate(()=>[...document.querySelectorAll('#workbench[open],#rail,#groups,#inspection,#drawer,#status,#tree,#pickEntries')]
        .filter(e=>e.clientWidth&&e.scrollWidth>e.clientWidth+1).map(e=>e.id));
      assert.deepEqual(overflow,[],name);
      await p.screenshot({path:folder+'/'+width+'-'+name+'.png'});
    };
    const ready=()=>p.waitForFunction(()=>document.querySelector('#progress').textContent==='200/200');
    const openSheet=async(i,query)=>{
      await click('#browser');await click('[data-category="'+i+'"]');
      if(query){await p.type('#libraryQuery',query);await frames(p);}
      await click('#cards [data-open]');await click('#closeDrawer');
    };
    await p.evaluate(()=>localStorage.removeItem('floor-workbench-v4'));
    await showStrip(p);await click('#dev');await ready();
    const input=key=>'[data-id="budget.'+key+'"] input[type=number]';
    const scroll=async s=>{await p.$eval(s,e=>e.scrollIntoView({block:'center'}));await frames(p);};
    const top=async()=>{await p.$eval('#groups',e=>e.scrollTop=0);await frames(p);};
    await top();await shot('01-budgets');
    await type(input('repeatDivisor'),2);await ready();
    assert.match(await text('#sections'),/half as likely/);
    await type(input('groups.1'),40);await type(input('groups.0'),40);await ready();
    await top();await shot('02-draft');
    await click('#changed');assert.match(await text('#status'),/40 groups asked.*Rooms that can hold a group/);
    await shot('03-short',null);await p.keyboard.press('Escape');await frames(p);
    await click('#discard');await ready();
    await click('#budgetLinks .wb-row button');await ready();await top();
    assert.match(await text('#drawn'),/of 200 floors/);await shot('04-loot');
    await click('[data-entry="cleaver"] .removeEntry');await click('#addEntries');
    await p.select('#pickEntries [aria-label="Tier"]','1');await click('.pickList input:not(:disabled)');
    assert.ok(await p.$('.pickList input:disabled'));await shot('05-add',null);
    await click('#pickEntries button:last-child');await ready();
    assert.ok(await p.$('[data-entry="cleaver"]'));
    await click('#saveAs');await type('#exchange input','Buried gold');await ready();
    assert.match(await text('#editing'),/Buried gold/);
    await click('#inspection [data-close]');
    const table=await p.$eval('#budgetLinks select',s=>[...s.options].find(o=>o.text==='Buried gold').value);
    await p.select('#budgetLinks select',table);await frames(p);await click('#save');
    await openSheet(7,'Floor inhabitants');await ready();await top();
    await p.select('#inspection select','3');await frames(p);
    assert.match(await text('#entries'),/%/);await shot('06-enemies');
    await click('[data-entry="rat"] .itemLink');await p.select('#drops',table);await frames(p);
    await click('#save');await ready();await scroll('#drops');await shot('07-drops',null);
    const held=await p.$$eval('#tree [data-pick]',rs=>rs.find(e=>e.parentElement.textContent.includes('🎒')).dataset.pick);
    await click('[data-pick="'+held+'"]');
    assert.match(await text('#inspection'),/🎒 Carried/);await top();await shot('08-carried');
    await click('[data-layer="3"]');await click('[data-total="2"]');
    assert.match(await text('#diagram'),/🎒/);
    assert.ok(await p.$$eval('#diagram text',es=>es.some(e=>e.textContent.includes('🎒')&&e.getBoundingClientRect().height>=8)));await shot('09-finds','#canvas');
    await click('#browser');await click('[data-category="6"]');
    const row=await p.$('[data-open="'+table+'"]');
    const remove=await row.evaluateHandle(e=>e.closest('tr').querySelector('[data-action="Delete"]'));
    await remove.click();await frames(p);
    assert.match(await text('#exchange'),/Standard floor.*Tunnel rat/s);await shot('10-delete',null);
    await click('#exchange .primary');await ready();
    assert.equal(await p.$('[data-open="'+table+'"]'),null);
    await click('#undo');assert.ok(await p.$('[data-open="'+table+'"]'));
    summary.sizes.push({width,height,held});await p.close();
  }
});
