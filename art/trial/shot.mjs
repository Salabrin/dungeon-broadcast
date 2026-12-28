// SHOT_SUITE=art0 npm run shot. Only write to ignored artifacts.
import assert from 'node:assert/strict';
import { existsSync, mkdirSync } from 'node:fs';
import puppeteer from 'puppeteer-core';

const folder='artifacts/art0/';
mkdirSync(folder,{recursive:true});
const chrome='C:/Program Files/Google/Chrome/Application/chrome.exe';
const browser=await puppeteer.launch({
  executablePath:process.env.CHROME ?? (existsSync(chrome) ? chrome : '/usr/bin/google-chrome')
});
try {
  const page=await browser.newPage(), errors=[];
  page.on('pageerror', e=>errors.push(e.message));
  page.on('requestfailed', r=>errors.push(r.url()));
  page.on('console', m=>{ if (['error','warn','warning'].includes(m.type())) errors.push(m.text()); });
  await page.setViewport({width:2024,height:1080});
  await page.goto(new URL('room.html',import.meta.url).href);
  await page.waitForSelector('body[data-ready]',{timeout:5000}).catch(e=>{throw Error(errors.join('\n')||e.message)});
  const seek=async t=>page.$eval('input',(slider,t)=>{
    slider.value=t;
    slider.dispatchEvent(new Event('input'));
  },t);
  const snap=async(selector,name)=> (await page.$(selector)).screenshot({path:folder+name+'.png'});
  await page.click('#play');
  assert.equal(await page.$eval('#play',el=>el.textContent),'Play');
  await seek(0);
  const lit={};
  for (const id of ['a','b']) lit[id]=await snap('#'+id,id+'-lit');
  await snap('#far','far-lit');
  await page.click('#unlit');
  for (const id of ['a','b']) assert(!Buffer.from(lit[id]).equals(await snap('#'+id,id+'-unlit')));
  await snap('#far','far-unlit');
  await page.click('#lit');
  for (const id of ['a','b']) assert(Buffer.from(lit[id]).equals(await snap('#'+id,id+'-restored')));
  // Different idle poses, then each quarter of a stride and the return.
  const poses={a:new Set(),b:new Set()};
  for (const t of [0,0.6,2.05,2.25,2.45,2.65,14.3]) {
    await seek(t);
    for (const id of ['a','b']) {
      const box=await (await page.$('#'+id)).boundingBox();
      const png=await page.screenshot({path:folder+id+t+'.png',clip:{x:box.x+195,y:box.y+292,width:260,height:170}});
      poses[id].add(Buffer.from(png).toString('base64'));
    }
  }
  for (const id of ['a','b']) assert.equal(poses[id].size,7);
  await seek(2.05);
  await page.click('#play');
  await page.waitForFunction(()=>+document.querySelector('input').value>2.4);
  await page.click('#play');
  await seek(0);
  for (const width of [1440,390]) {
    await page.setViewport({width,height:900});
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    if (width===1440) {
      await page.click('#size');
      assert.equal(await page.$eval('#b',el=>el.clientWidth),960);
      await page.click('#size');
    }
    await page.screenshot({path:folder+width+'.png',fullPage:true});
  }
  assert.deepEqual(errors,[]);
  console.log(await browser.version(),'ART.0 passed, two lights, seven poses per room, two viewport checks, no console warnings or errors');
} finally {
  await browser.close();
}
