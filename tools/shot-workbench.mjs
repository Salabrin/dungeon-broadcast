import assert from 'node:assert/strict';
import {tsImport} from 'tsx/esm/api';
import {capture,frames} from './capture.mjs';
const {createGame}=await tsImport('../src/sim/index.ts',import.meta.url);
const {generate}=await tsImport('../src/sim/floorgen.ts',import.meta.url);
const {defaults}=await tsImport('../src/sim/floorData.ts',import.meta.url);
const {apply}=await tsImport('../src/dev/tuning.ts',import.meta.url);

await capture('p19-workbench',16,{v:15,state:createGame(1)},async({open,folder,summary})=>{
  const trace={why:{}},f=generate({s:12},defaults,trace);
  assert.equal(f.plan,'deep');
  const cast=f.rooms.find(r=>trace.why[r.id].options?.some(o=>o.neighbours.length))??
    f.rooms.find(r=>trace.why[r.id].source==='cast');
  const room=id=>'#diagram [data-room="'+id+'"]';
  summary.sizes=[];
  for(const [width,height] of [[1440,900],[1280,720],[390,844]]) {
    const page=await open(createGame(12));
    await page.setViewport({width,height});
    const click=async sel=>{await page.click(sel);await frames(page);};
    const text=sel=>page.$eval(sel,e=>e.textContent);
    const save=()=>page.evaluate(()=>localStorage.getItem('dungeon-broadcast-save-v1'));
    const raw=await save();
    const shot=async name=>{
      await frames(page);
      assert.ok(await page.evaluate(()=>[...document.querySelectorAll('#workbench[open],#rail,#viewer,#groups,#census')]
        .every(e=>e.scrollWidth<=e.clientWidth+1)),name+' horizontal overflow');
      await page.screenshot({fullPage:width<500 && name==='12-tuned',path:folder+'/'+width+'-'+name+'.png'});
    };
    const type=async(sel,value)=>{
      await click(sel);await page.keyboard.down('Control');await page.keyboard.press('a');await page.keyboard.up('Control');
      await page.keyboard.type(value);
    };
    await click('#dev');
    await page.waitForSelector(room(0));
    const oldSets=await page.$$eval('#sets option',a=>a.length);
    if(oldSets>1) {
      await click('#sets select');await page.keyboard.press('Home');await page.keyboard.press('Enter');await frames(page);
    }
    assert.equal(await text('#changed'),'0 changed');
    await shot('01-open');
    await click('#sets button:first-of-type');
    assert.equal(await page.$$eval('#sets option',a=>a.length),oldSets+1);
    await click('#sets button:last-of-type');await click('#exchange button:last-child');
    assert.equal(await page.$$eval('#sets option',a=>a.length),oldSets);
    await click('#next');await click('#prev');
    assert.match(await text('#facts'),/deep/);
    await click('#fit');await shot('02-deep');
    const point=await page.$eval(room(cast.id),e=>{
      const r=e.getBoundingClientRect(),b=e.closest('svg').getBoundingClientRect();
      return {x:r.x+r.width/2,y:r.y+r.height/2,k:Math.min(b.width/r.width,b.height/r.height)*.87};
    });
    await page.mouse.move(point.x,point.y);
    await page.mouse.wheel({deltaY:-Math.log(point.k)/.002});
    await page.waitForFunction(()=>parseInt(document.querySelector('#zoom').textContent)>150);
    const center=await page.$eval('#diagram',e=>{const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2];});
    await page.mouse.down();await page.mouse.move(...center,{steps:6});await page.mouse.up();
    await shot('03-room');
    await click('#minus');await click('#plus');await click('#fit');
    for(let i=0;i<6;i++) {
      const sel='[data-layer="'+i+'"]';
      await click(sel);await shot('04-layer-'+i);await click(sel);
    }
    for(const [id,source] of [[cast.id,'Weighted cast'],[0,'Required by count']]) {
      await click(room(id));assert.ok((await text('#inspection')).includes(source));
      if(width<500) await page.$eval('#inspection',e=>e.scrollIntoView({block:'end'}));
      await shot('05-inspect-'+id);await click(room(id));
    }
    await click('#many');assert.equal((await page.$$('#gallery button')).length,12);await shot('06-twelve');
    await click('#gallery button:first-child');
    for(let i=0;i<4;i++) {await click('[data-pass="'+i+'"]');await shot('07-pass-'+i);}
    const plan='[data-id="plans.1.weight"]';
    await click(plan+' input[type=number]');await page.keyboard.press('ArrowUp');
    await page.waitForSelector(plan+'.dirty');
    await click('#sets button:nth-of-type(2)');
    await type('#exchange input','Deep study');
    await click('#exchange button:last-child');
    await shot('08-changed');
    await type('#tuning input[type=search]','kitchen');
    await shot('08-tables');
    await page.keyboard.press('Escape');
    await page.waitForSelector('#workbench[open]');
    await click('#tabs button:last-child');
    await page.waitForSelector('#census .metric i');
    assert.equal(await text('#tabs output'),'200/200');
    await shot('09-census');
    await click('#tabs button:first-child');
    await type('#tuning input[type=search]','Fewest rooms');
    await click('[data-id="floor.minRooms"] input[type=range]');
    await page.keyboard.press('End');
    assert.match(await text('#groups'),/floor.minRooms exceeds maxRooms/);
    await shot('10-error');
    await click('[data-id="floor.minRooms"] button');
    await click('#transfer button:first-child');
    const rawText=await page.$eval('#exchange textarea',e=>e.value);
    assert.match(rawText,/Deep study.*\nplans.1.weight = 2$/);
    await shot('11-copy');
    await click('#exchange button');
    await click('#transfer button:last-child');
    await page.keyboard.type(rawText);
    await click('#exchange button:last-child');
    assert.equal(await page.$$eval('#sets option',a=>a.length),oldSets+2);
    assert.equal(await page.evaluate(()=>JSON.stringify(window.__game.state())),JSON.stringify(JSON.parse(raw).state));
    await click('#play input');await click('#play button');
    await page.waitForSelector('.wb-leave');
    assert.match(await text('#build'),/tuned · Deep study/);
    await click('[data-speed="0"]');
    await page.$eval('#build',e=>e.scrollIntoView({block:'end'}));
    await shot('12-tuned');
    const expected=createGame(12,apply({'plans.1.weight':2}).data);
    assert.deepEqual(await page.evaluate(()=>window.__game.state().building),expected.building);
    assert.equal(await save(),raw);
    await page.reload({waitUntil:'domcontentloaded'});
    await page.waitForSelector('.wb-leave');
    const tuned=await page.evaluate(()=>JSON.parse(sessionStorage.getItem('dungeon-broadcast-tuned-v1')));
    assert.equal(tuned.version,16);
    assert.deepEqual(await page.evaluate(()=>JSON.stringify(window.__game.state())),JSON.stringify(tuned.state));
    assert.equal(await save(),raw);
    // Leaving after reload restores 1x. Pause in the same click so pagehide
    // cannot save a frame of normal play before the old-version check.
    if(width===1440) await page.evaluate(()=>document.addEventListener('click',
      ()=>window.__game.setSpeed(0),{once:true}));
    await click('.wb-leave');
    assert.equal(await save(),raw);
    assert.doesNotMatch(await text('#build'),/tuned/);
    // A pre-batch tuned run must not resume or displace the normal save.
    if(width===1440) {
      await page.evaluate(saved=>sessionStorage.setItem('dungeon-broadcast-tuned-v1',
        JSON.stringify({...saved,version:15})),tuned);
      await page.reload({waitUntil:'domcontentloaded'});
      await page.waitForFunction(()=>window.__game && document.querySelector('#map canvas'));
      assert.equal(await page.evaluate(()=>sessionStorage.getItem('dungeon-broadcast-tuned-v1')),null);
      assert.equal(await page.evaluate(()=>JSON.stringify(window.__game.state())),JSON.stringify(JSON.parse(raw).state));
      assert.equal(await save(),raw);
      assert.doesNotMatch(await text('#build'),/tuned/);
      summary.oldTunedRejected=true;
    }
    summary.sizes.push({width,height,saveUnchanged:true});
    await page.close();
  }
});
