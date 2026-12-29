import {fixedFloor as createGame} from './capture.mjs';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {tsImport} from 'tsx/esm/api';
import {capture, selectRoom, showStrip} from './capture.mjs';
import {inspectSlots} from './shot-slots.mjs';
import {inspectSight} from './shot-sight.mjs';
import {inspectShow} from './shot-show.mjs';
import {inspectWalls} from './shot-walls.mjs';
import {inspectSenses} from './shot-senses.mjs';
const {advance,issue,reachable,changeIfWorn,ITEMS}=await tsImport('../src/sim/index.ts',import.meta.url);
const {chooseCareful,equipBest}=await tsImport('./botlib.ts',import.meta.url);
const legacy=process.env.OLD_SAVE ? JSON.parse(readFileSync(process.env.OLD_SAVE,'utf8')) : JSON.parse(readFileSync(new URL('../tests/fixtures/p07-save.json',import.meta.url),'utf8'));

// Find these specific pieces by playing. Arrange them through the same gear orders as a player.
function findPack(){
  for(let seed=1;seed<=30;seed++){
    const s=createGame(seed);
    while(!s.won && s.time<1800){
      if(s.act.type==='idle' || s.act.type==='rest'){
        const get=id=>s.hero.items.find(i=>i.def===id && reachable(s,i));
        const axe=get('fireaxe')??get('halberd'), shield=get('shield'), belt=get('belt');
        if(axe && shield && belt && s.rooms[s.hero.at].camp){
          const copy=structuredClone(s);
          issue(copy,{type:'wear',item:shield.id});
          issue(copy,{type:'wear',item:belt.id});
          const oneHand=copy.hero.items.find(i=>reachable(copy,i) && ITEMS[i.def].hands===1);
          if (oneHand) issue(copy,{type:'wear',item:oneHand.id});
          const weapon=copy.hero.items.find(i=>i.id===axe.id);
          if(weapon.place.type==='floor') issue(copy,{type:'pickUp',item:weapon.id});
          const delta=changeIfWorn(copy,weapon)?.delta;
          // The right-click check needs room to stow the weapon after both displaced pieces.
          const trial=structuredClone(copy);
          issue(trial,{type:'leave',item:axe.id});
          issue(trial,{type:'wear',item:axe.id});
          issue(trial,{type:'takeOff',item:axe.id});
          const canStow=trial.hero.items.find(i=>i.id===axe.id).place.type==='pack';
          const pocket=copy.hero.items.some(i=>i.def==='health' && i.place.type==='pocket');
          if(canStow && pocket && oneHand && weapon.place.type==='pack' && delta?.atk>0 && delta.def<0){
            // Present the two-hander upright. If held by its bottom-right
            // cell it can actually fit the corner used for the refused drop.
            if(weapon.turn!==0)
              assert.equal(issue(copy,{type:'move',item:weapon.id,x:weapon.place.x,y:weapon.place.y,turn:0}),null);
            return {s:copy,axe:axe.id};
          }
        }
        equipBest(s);chooseCareful(s);
      }
      advance(s,.5);
    }
  }
  throw Error('no natural two-hand, shield and belt capture state');
}
for(const [name,inspect] of Object.entries({sight:inspectSight,slots:inspectSlots,show:inspectShow,walls:inspectWalls,senses:inspectSenses})) {
  await capture('p08-'+name,20,legacy,inspect);
}
await capture('p08-pack-and-opening',20,legacy,async({open,folder,summary,clock})=>{
  const opening=await open(createGame(4));
  await showStrip(opening);
  await opening.click('button[data-speed="4"]');
  if(await opening.evaluate(()=>window.__game.state().edges[0].door?.state==='shut')) {
    await opening.click('[data-thing="edge-0-1"]');
    await opening.waitForSelector('.door-choices:not([hidden]) [aria-label="Open"]');
    await opening.click('[aria-label="Open"]');
    await opening.waitForFunction(()=>window.__game.state().edges[0].door.state==='open');
  }
  // Seed 4's rat now reaches Mara outside. A click during the fight
  // is refused, and the room is only cleared when she actually walks in.
  await opening.click('button[data-speed="1"]');
  await opening.waitForFunction(()=>!window.__game.state().groups.some(g=>g.home===1 && g.foes.some(f=>f.hp>0)));
  assert.equal(await opening.evaluate(()=>window.__game.state().hero.at),0);
  await selectRoom(opening,1);
  await opening.waitForFunction(()=>window.__game.state().stats.cleared>0);
  await opening.click('[data-thing="container-1-0"], [data-thing="bare-1"]');
  await opening.click('button[data-speed="4"]');
  await opening.waitForFunction(()=>window.__game.state().rooms[1].searched);
  await opening.click('#openPack');
  await opening.waitForFunction(()=>window.__game.state().time>=60,{timeout:30000});
  await opening.close();
  summary.playedOpeningMinute=true;
  const {s,axe}=findPack();
  const page=await open(s);
  const shot=name=>page.screenshot({path:folder+'/'+name+'.png'});
  const wait=ms=>new Promise(r=>setTimeout(r,ms));
  const state=()=>page.evaluate(()=>window.__game.state());
  const point=async selector=>{
    const box=await (await page.waitForSelector(selector,{visible:true})).boundingBox();
    return {x:box.x+box.width/2,y:box.y+box.height/2};
  };
  const pos=async(sel)=>{const p=await point(sel);await page.mouse.move(p.x,p.y);return p;};
  await page.keyboard.press('i');
  await page.waitForSelector('#inventory[open]');
  await shot('01-open-pack');
  const piece='#items .piece[data-item="'+axe+'"]';
  await page.click(piece);
  await page.waitForSelector('#itemCard:not([hidden]) .gain');
  assert.ok(await page.$('#itemCard .loss'));
  await shot('02-two-handed-card');
  const initial=s.hero.items.find(i=>i.id===axe);
  const rack=await (await page.$('#rack')).boundingBox(), unit=rack.width/8;
  const heldCell=await page.$eval(piece,e=>[Number(e.dataset.cx),Number(e.dataset.cy)]);
  await page.mouse.down();
  const atCell=async(x,y)=>page.mouse.move(rack.x+(x+.5)*unit,rack.y+(y+.5)*unit,{steps:5});
  await atCell(initial.place.x+heldCell[0],initial.place.y+heldCell[1]);
  await page.waitForSelector('#ghost .fits');await shot('03-green-footprint');
  const preview=()=>page.$$eval('#ghost i',els=>els.map(e=>e.getAttribute('style')));
  const original=await preview();
  await page.keyboard.press('r');assert.notDeepEqual(await preview(),original);
  await shot('04-turned-R');
  await page.keyboard.press('q');assert.deepEqual(await preview(),original);
  for(const key of ['e','Space']){await page.keyboard.press(key);assert.notDeepEqual(await preview(),original);await page.keyboard.press('q');}
  for(const button of ['right','middle']){
    await page.mouse.down({button});await page.mouse.up({button});
    assert.notDeepEqual(await preview(),original,button+' turns held item');
    await page.keyboard.press('q');assert.deepEqual(await preview(),original);
  }
  await page.mouse.wheel({deltaY:100});await wait(100);assert.notDeepEqual(await preview(),original);
  await page.mouse.wheel({deltaY:-100});await wait(100);assert.deepEqual(await preview(),original);
  await atCell(7,5);
  await page.waitForSelector('#ghost .blocked');await shot('05-red-footprint');
  await page.mouse.up();
  assert.deepEqual((await state()).hero.items.find(i=>i.id===axe),initial);
  await pos(piece);await page.mouse.down();await pos('#floorStrip');await page.mouse.up();
  assert.deepEqual((await state()).hero.items.find(i=>i.id===axe).place,{type:'floor',room:s.hero.at});
  await page.mouse.move(10,10);await shot('06-floor-outline');
  const floorItem='#floorStrip .piece[data-item="'+axe+'"]';
  await pos(floorItem);await page.mouse.down();await pos('[data-slot="weapon"]');await page.mouse.up();
  assert.equal((await state()).hero.items.find(i=>i.id===axe).place.slot,'weapon');
  assert.equal((await state()).hero.items.some(i=>i.place.slot==='shield'),false);
  await page.click('[data-slot="weapon"]',{button:'right'});
  assert.equal((await state()).hero.items.find(i=>i.id===axe).place.type,'pack');
  assert.equal(await page.$$eval('#pockets button:not(.hatched)',els=>els.length),3);
  await page.mouse.move(10,10);await shot('07-three-pockets');
  await clock(page);
  await page.keyboard.press('i');await page.click('#openPack');
  await page.setViewport({width:420,height:800});await wait(200);
  assert.ok(await page.$eval('.pack-scroll',e=>e.scrollWidth<=e.clientWidth+1));
  await shot('08-phone');
  await page.setViewport({width:1440,height:900});
  // Drink directly from the hovered belt pocket. Verify the same stack the player used.
  const pocket=(await state()).hero.items.find(i=>i.def==='health' && i.place.type==='pocket');
  assert.ok(pocket);
  await pos('#pockets [data-item="'+pocket.id+'"]');
  const drinks=(await state()).stats.drunk;
  await page.keyboard.press('d');
  assert.equal((await state()).stats.drunk,drinks+1);
  const stored=await state();
  await page.reload({waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.__game);
  assert.deepEqual((await state()).hero.items,stored.hero.items);
  summary.seed=s.seed;summary.room=s.hero.at;summary.captureTime=s.time;
  summary.inputs='I, button, drag, R, E, Space, Q, right, middle, wheel both ways, floor to body, right-click take off';
  await page.close();
});


// Run every suite even if a previous capture reported a failed check.
await import('./shot-actions.mjs');
await import('./shot-viewers.mjs');
await import('./shot-gifts.mjs');
await import('./shot-opening.mjs');
await import('./shot-cut-open.mjs');
await import('./shot-on-the-floor.mjs');

await import('./shot-room-steps.mjs');
await import('./shot-fix-room.mjs');

await import('./shot-doors.mjs');

await import('./shot-play-notes.mjs');
await import('./shot-second-play.mjs');
await import('./shot-line.mjs');
await import('./shot-generator.mjs');
await import('./shot-hunch.mjs');
await import('./shot-workbench.mjs');
await import('./shot-content.mjs');
await import('./shot-rooms.mjs');
await import('./shot-budgets.mjs');
await import('./shot-layouts.mjs');
await import('./shot-holes.mjs');
await import('./shot-patrols.mjs');
await import('./shot-watch.mjs');
await import('./shot-frame.mjs');
await import('./shot-mara.mjs');
await import('./shot-proving.mjs');

// Standalone art study, opt-in only. Does not load a game build.
if (process.env.SHOT_SUITE==='art0') await import('../art/trial/shot.mjs');
if (process.env.SHOT_SUITE==='art0b') await import('../art/trial2/shot.mjs');
