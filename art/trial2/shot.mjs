// Opt-in local file smoke and review captures. SHOT_SUITE=art0b npm run shot
import {mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
import {launch} from './browser.mjs';
const out='artifacts/art0b/';
mkdirSync(out,{recursive:true});
const browser=await launch();
try {
  const page=await browser.newPage(), errors=[];
  page.on('console',m=>{if(['error','warning','warn'].includes(m.type())) errors.push(m.text());});
  page.on('pageerror',e=>errors.push(e.message));
  page.on('requestfailed',r=>errors.push(r.url()));
  await page.setViewport({width:1440,height:1080});
  await page.goto(new URL('room.html',import.meta.url).href);
  await page.waitForSelector('[data-ready]',{timeout:5000}).catch(e=>{throw Error(errors.join('\n')||e.message)});
  const seek=t=>page.$eval('input',(s,t)=>{s.value=t; s.dispatchEvent(new Event('input'));},t);
  const snap=async(sel,name)=>(await page.$(sel)).screenshot({path:out+name+'.png'});
  await page.waitForFunction(()=>+document.querySelector('input').value>0.12);
  await page.click('#play');
  await seek(0);
  await page.screenshot({path:out+'study.png',fullPage:true});
  await seek(3);
  await snap('#people','stride');
  await seek(3.5);
  await snap('#people','passing');
  await seek(9.3);
  await snap('#people','return');
  await page.click('#bind');
  await snap('#people','bind');
  await page.click('#bind');
  await seek(4.1);
  for(const mode of ['lit','unlit']) {
    await page.click('#'+mode);
    await snap('#a','a-'+mode);
    for(const scale of [1,3,5]) {
      await page.click('#rooms button:nth-child('+[0,1,0,2,0,3][scale]+')');
      const size=await page.$eval('#d',c=>[c.clientWidth,c.clientHeight]);
      assert.deepEqual(size,[384*scale,208*scale]);
      if(scale===5) await page.setViewport({width:2048,height:1250});
      await snap('#d','d-'+mode+'-'+scale);
    }
    await page.click('#rooms button');
    await page.setViewport({width:1440,height:1080});
  }
  assert.deepEqual(errors,[]);
  console.log(await browser.version(),'No errors or warnings');
} finally { await browser.close(); }
