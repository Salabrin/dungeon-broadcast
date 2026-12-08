import assert from 'node:assert/strict';
import {tsImport} from 'tsx/esm/api';
const {createGame,grant,issue,footprint}=await tsImport('../src/sim/index.ts',import.meta.url);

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
  const page=await open(s);
  await page.click('#openPack');
  const captions=id=>'#items .shape:has([data-item="'+id+'"]) .piece-name';
  assert.match(await page.$eval(captions(axe.id),el=>el.textContent),/\+1.*↑/);
  assert.doesNotMatch(await page.$eval(captions(ordinary.id),el=>el.textContent),/\+0|↑/);
  assert.equal(await page.$$eval('#bodySlots .socket',els=>els.length),11);
  assert.equal(await page.$$eval('[data-slot=head] .socket i',els=>els.length),footprint(head.def,head.turn).length);
  assert.equal(await page.$$eval('[data-slot=feet] .socket i',els=>els.length),3);
  await page.hover('[data-slot=feet]');
  await page.waitForFunction(()=>document.querySelector('#slotHint').textContent==='Feet');
  await page.screenshot({path:folder+'/show-slots-and-upgrade.png'});
  const first='#items .piece[data-item="'+axe.id+'"]';
  await page.hover(first);await page.mouse.down();
  // Drop on the old rectangle, outside the occupied cells of the socket.
  const box=await (await page.$('[data-slot=weapon]')).boundingBox();
  await page.mouse.move(box.x+3,box.y+3,{steps:8});await page.mouse.up();
  await page.waitForFunction(id=>document.querySelector('[data-slot=weapon]').dataset.item===String(id),{},axe.id);
  assert.equal(await page.$$eval('[data-slot=weapon] .socket svg',els=>els.length),1);
  await page.setViewport({width:420,height:800});
  await page.mouse.move(1,1);
  await page.screenshot({path:folder+'/show-slots-phone.png'});
  await page.close();
  summary.slots={labelledUpgrade:true,emptyHover:true,outerDrop:true};
}
