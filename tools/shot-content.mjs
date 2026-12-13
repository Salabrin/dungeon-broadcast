import assert from 'node:assert/strict';
import {tsImport} from 'tsx/esm/api';
import {capture,frames,selectRoom} from './capture.mjs';
const {createGame,heroAtk}=await tsImport('../src/sim/index.ts',import.meta.url);
await capture('p112-content',16,{v:15,state:createGame(1)},async({open,folder,summary})=>{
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
    const num=k=>'input[type=number][data-field="'+k+'"]';
    const openSheet=async(i,query)=>{
      await click('#browser');await click('[data-category="'+i+'"]');
      if(query){await p.type('#libraryQuery',query);await frames(p);}
      await click('#cards [data-open]');await click('#closeDrawer');
    };
    await p.evaluate(()=>localStorage.removeItem('floor-workbench-v4'));
    await click('#dev');await ready();
    await click('#tree [data-equipment="cleaver"]');
    assert.match(await text('#editing'),/Rusty cleaver · shared/);
    await click('#past');
    await openSheet(3,'Rusty cleaver');await ready();
    await shot('equipment');
    await click('[data-cell="1,0"]');assert.match(await text('.shapeError'),/connected/);
    assert.equal(await p.$eval('[data-cell="1,0"]',e=>e.getAttribute('aria-pressed')),'true');
    await shot('split');
    await type(num('atk'),19);await ready();
    await p.$eval('#groups',e=>e.scrollTop=0);
    await shot('equipment-draft');
    await click('#undo');assert.equal(await value(num('atk')),'3');
    await click('#redo');assert.equal(await value(num('atk')),'19');
    await click('#saveAs');await shot('copy');await type('#exchange input','Star');
    await ready();
    assert.match(await text('#editing'),/Star · shared/);
    assert.match(await text('#message'),/tier 1/);
    await shot('made', '.top');
    const stored=()=>p.evaluate(()=>localStorage.getItem('floor-workbench-v4'));
    const before=await stored();
    await click('#browser');
    for(const i of [2,3]){
      await click('[data-category="'+i+'"]');
      const sort='[data-sort="3"]';
      await p.select('#compareLevel select','2');await frames(p);
      await click(sort);await click(sort);
      assert.equal(await p.$eval(sort,e=>e.parentElement.getAttribute('aria-sort')),'descending');
      if(i===3)assert.match(await text('#cards tbody tr:first-child'),/StarMade/);
      assert.equal(await stored(),before);
      await shot(i===2?'enemies':'items',null);
    }
    await click('#closeDrawer');
    await click('[data-tab="1"]');
    assert.equal(await p.$$eval('#gallery small',els=>els.length),12);
    assert.equal(await text('#gallery small'),'Star × 1');
    await shot('star-gallery','#gallery');
    await click('[data-tab="0"]');
    await click('[data-where="5"]');
    await click('#inspection [data-item="custom1"]');
    assert.match(await text('#editing'),/Star/);
    for(const [category,name,initial,edited] of [[4,'mara',38,58],[5,'base',19,57]]){
      await openSheet(category);await ready();await shot(name);
      assert.equal(await text('.stats strong'),String(initial));
      await type(num('hp'),50);await ready();
      assert.equal(await text('.growth td'),String(edited));
      await shot(name+'-draft');await click('#discard');await ready();
      assert.equal(await text('.stats strong'),String(initial));
    }
    const action=async(q,a)=>{
      await click('#browser');await click('[data-category="2"]');
      await p.type('#libraryQuery',q);await frames(p);
      await click('[data-action="'+a+'"]');
    };
    await click('#browser');await click('[data-category="3"]');await p.type('#libraryQuery','ladle');
    await click('[data-action="Delete"]');assert.match(await text('#exchange'),/Mara · starting weapon/);
    await shot('weapon-use',null);await click('#exchange button[type=button]');await click('#closeDrawer');
    await action('rat','Duplicate');await type('#exchange input','Tiny');
    assert.match(await text('#message'),/every floor type at weight 1/);
    await shot('new-enemy','.top');
    const added='[data-id="enemy.custom2.weight"]';
    await click('#inspection [data-close]');await p.type('#filter','Group enemy');await frames(p);
    assert.equal(await value(added+' [type=number]'),'1');
    await type(added+' [type=number]',7);await ready();
    await shot('enemy-weights');
    await click('#save');await action('Tiny','Rename');await type('#exchange input','Tiny II');
    assert.match(await p.$eval(added,e=>e.closest('.setting').textContent),/Tiny II/);
    await openSheet(2,'Tiny II');assert.match(await text('#editing'),/Tiny II/);
    await action('Tiny II','Delete');
    assert.match(await text('#exchange'),/Standard floor · weight 7/);
    await shot('delete');await click('#exchange .primary');await ready();
    await openSheet(2,'rat');await ready();
    await shot('enemy');
    await type(num('hp'),1.25);await ready();
    assert.equal(await text('.stats strong'),'24');
    await shot('enemy-draft');
    const reload=async()=>{
      await p.reload({waitUntil:'domcontentloaded'});await p.waitForSelector('#map canvas');await frames(p);
    };
    await reload();await click('#dev');await openSheet(2,'rat');await ready();
    assert.equal(await value(num('hp')),'1.25');assert.match(await text('#state'),/Preview/);
    await click('#save');await type(num('reach'),10);await ready();
    await click('#copy');const rawText=await value('#exchange textarea');
    assert.match(rawText,/catalog v1/);assert.match(rawText,/catalog.foes.rat.hp = 1.25/);
    assert.match(rawText,/catalog.items.custom1 = .*"atk":19/);
    assert.doesNotMatch(rawText,/rat.reach/);
    await shot('text',null);await p.keyboard.press('Escape');await frames(p);
    await p.$eval('#play',b=>b.addEventListener('click',()=>window.__game.setSpeed(0),{once:true}));
    await click('#play');
    await new Promise(r=>setTimeout(r,380));
    assert.match(await text('#build'),/unsaved/);
    await click('#dev');await type(num('hp'),2);await click('#save');
    await openSheet(3,'Star');await type(num('atk'),28);await click('#save');
    await reload();await p.waitForSelector('.wb-leave');
    const frozen=(await state()).catalog;
    assert.deepEqual([frozen.items.custom1.atk,frozen.foes[0].hp,frozen.foes[0].reach],[19,1.25,10]);
    const advance=async t=>{await p.evaluate(t=>window.__game.advance(t),t);await frames(p);};
    await selectRoom(p,5);
    let ticks=0;
    while(ticks++<35){await advance(.2);if((await state()).act.type==='fight')break;}
    const fight=await state(),foe=fight.groups.find(g=>g.home===5).foes[0];
    assert.deepEqual([fight.act.type,foe.kind,foe.maxHp],['fight','rat',24]);
    await shot('fight',null);await advance(8-ticks*.2);
    const piece=(await state()).hero.items.find(i=>i.def==='custom1');
    assert.ok(piece,'found the copy in room 5');
    await click('#openPack');
    await p.click('#inventory .piece[data-item="'+piece.id+'"]',{button:'right'});await frames(p);
    const worn=await state();
    assert.equal(worn.hero.items.find(i=>i.id===piece.id).place.type,'body');
    assert.equal(heroAtk(worn),4+2*worn.hero.level+19);
    await shot('worn',null);await click('#closePack');
    assert.equal(await normal(),raw);
    await p.$eval('.wb-leave',b=>b.addEventListener('click',()=>window.__game.setSpeed(0),{once:true}));
    await click('.wb-leave');
    assert.equal(await normal(),raw);
    assert.equal((await state()).catalog,undefined);
    await openSheet(3,'Star');assert.equal(await value(num('atk')),'28');
    await openSheet(2,'rat');assert.equal(await value(num('hp')),'2');
    await click('#paste');await p.type('#exchange textarea',rawText);await click('#exchange .primary');
    await ready();await openSheet(3,'Star');assert.equal(await value(num('atk')),'19');
    await openSheet(2,'rat');assert.equal(await value(num('hp')),'1.25');
    summary.sizes.push({width,height,attack:heroAtk(worn)});await p.close();
  }
});
