import {fixedFloor as createGame} from './capture.mjs';
import assert from 'node:assert/strict';
import {tsImport} from 'tsx/esm/api';
const {grant,issue,footprint}=await tsImport('../src/sim/index.ts',import.meta.url);

export async function inspectSlots({open,folder,summary}) {
  const s=createGame(4);
  const add=(def)=>{
    const i=grant(s,def);
    assert.equal(issue(s,{type:'pickUp',item:i.id}),null);
    return i;
  };
  const head=add('lampcap');
  assert.equal(issue(s,{type:'wear',item:head.id}),null);
  const axe=add('cleaver'), twin=add('cleaver');
  assert.equal(issue(s,{type:'merge',item:twin.id,target:axe.id}),null);
  const ordinary=add('pot');
  const longWeapon=add('halberd');
  const page=await open(s);
  await page.click('#openPack');
  const captions=id=>'#items .shape:has([data-item="'+id+'"]) .item-marks';
  assert.match(await page.$eval(captions(axe.id),el=>el.textContent),/\+1.*↑/);
  assert.doesNotMatch(await page.$$eval(captions(ordinary.id),els=>els.map(el=>el.textContent).join('')),/\+0|↑/);
  assert.equal(await page.$$eval('#bodySlots .body-slot',els=>els.length),11);
  assert.equal(await page.$$eval('[data-slot=head] .socket i',els=>els.length),footprint(head.def,head.turn).length);
  assert.deepEqual(await page.$eval('[data-slot=feet]',e=>[e.offsetWidth,e.offsetHeight]),[68,68]);
  await page.hover('[data-slot=feet]');
  assert.equal(await page.$eval('[data-slot=feet]',e=>e.innerText),'Feet');
  await page.screenshot({path:folder+'/show-slots-and-upgrade.png'});
  const first='#items .piece[data-item="'+axe.id+'"]';
  await page.hover(first);await page.mouse.down();
  const packCell=await page.$eval('#rack',e=>e.getBoundingClientRect().width/8);
  const heldCell=()=>page.$eval('#heldIcon i',e=>e.getBoundingClientRect().width);
  assert.ok(Math.abs(await heldCell()-packCell)<0.1);
  await page.screenshot({path:folder+'/sight-held-pack.png'});
  // Drop on the old rectangle, outside the occupied cells of the socket.
  const box=await (await page.$('[data-slot=weapon]')).boundingBox();
  await page.mouse.move(box.x+3,box.y+3,{steps:8});
  assert.ok(box.width>=44 && box.height>=44,'the whole hand remains a drop target');
  assert.equal(await heldCell(),await page.$eval('[data-slot=weapon] .socket i',e=>e.getBoundingClientRect().width));
  const positions=sel=>page.$$eval(sel,els=>els.map(e=>{
    const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height].map(Math.round);
  }));
  const snapped=await positions('#heldIcon i');
  await page.screenshot({path:folder+'/sight-held-socket.png'});
  await page.mouse.up();
  await page.waitForFunction(id=>document.querySelector('[data-slot=weapon]').dataset.item===String(id),{},axe.id);
  assert.equal(await page.$$eval('[data-slot=weapon] .socket > svg.item-picture',els=>els.length),1);
  const equipped=await positions('[data-slot=weapon] .socket i');
  assert.deepEqual(equipped,snapped);
  // A four-cell weapon needs more height than the default hand socket.
  await page.hover('#items .piece[data-item="'+longWeapon.id+'"]');
  await page.mouse.down();await page.hover('[data-slot=weapon]');
  const longPreview=await positions('#heldIcon i');
  assert.equal(longPreview.length,footprint(longWeapon.def,longWeapon.turn).length);
  await page.mouse.up();
  assert.deepEqual(await positions('[data-slot=weapon] .socket i'),longPreview);
  await page.setViewport({width:420,height:800});
  await page.click('[data-tab=worn]');await page.mouse.move(1,1);
  assert.ok(await page.$eval('[data-slot=ring1]',e=>e.getBoundingClientRect().width>=44));
  await page.waitForFunction(()=>window.__game.heroPoint().y<document.querySelector('#inventory').getBoundingClientRect().top);
  await page.screenshot({path:folder+'/show-slots-phone.png'});
  await page.close();
  // Drag from the phone pack to the head socket across tabs.
  const phone=await open(s);
  await phone.setViewport({width:390,height:800,hasTouch:true,isMobile:true});
  await phone.tap('#openPack');
  const piece='#items .piece[data-item="'+ordinary.id+'"]';
  await phone.$eval(piece,e=>e.scrollIntoView({block:'center'}));
  const source=await (await phone.$(piece)).boundingBox();
  const finger=await phone.touchscreen.touchStart(source.x+source.width/2,source.y+source.height/2);
  const tab=await (await phone.$('[data-tab=worn]')).boundingBox();
  await finger.move(tab.x+tab.width/2,tab.y+tab.height/2);
  await phone.waitForSelector('[data-slot=head]',{visible:true});
  await phone.waitForFunction(()=>document.querySelector('.pack-scroll').scrollTop===0);
  const headBox=await (await phone.$('[data-slot=head]')).boundingBox();
  await finger.move(headBox.x+headBox.width/2,headBox.y+headBox.height/2);
  await phone.waitForSelector('#heldIcon.snapped');
  await finger.end();
  await phone.waitForFunction(id=>window.__game.state().hero.items.find(i=>i.id===id).place.slot==='head',{},ordinary.id);
  await phone.close();
  summary.slots={labelledUpgrade:true,emptyHover:true,outerDrop:true,phoneTabEquip:true};
}
