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
  assert.equal(await page.$eval('#play',b=>b.textContent),'Play');
  assert.equal(await page.$$eval('output',list=>list.filter(n=>parseFloat(n.textContent)<=2).length),3);
  const samples=[];
  for(const t of [0.5,1.5,2.1,2.34,2.58,2.82,3.06,3.3,8.1]) {
    await seek(t);
    // Local files taint the page canvases. Measure actual screen pixels.
    const png=await page.screenshot({fullPage:true,encoding:'base64'});
    samples.push(await page.evaluate(async png=>{
      const image=new Image(); image.src='data:image/png;base64,'+png;
      await image.decode();
      function sample({x,y,width,height}) {
        const c=layer(Math.floor(width),Math.floor(height));
        c.drawImage(image,-Math.round(x),-Math.round(y));
        return c.canvas.toDataURL();
      }
      const d=document.querySelector('#d').getBoundingClientRect();
      return [...Array.from(document.querySelectorAll('#people canvas'),c=>sample(c.getBoundingClientRect())),
        ...Array.from({length:3},(_,i)=>sample({x:d.x+22+i*91,y:d.y+120,width:87,height:42}))];
    },png));
  }
  for(let i=0;i<6;i++) {
    assert.ok(samples[0][i]!==samples[1][i],'idle '+i);
    assert.equal(new Set(samples.slice(2).map(s=>s[i])).size,7,'walk '+i);
  }
  await seek(0);
  await page.screenshot({path:out+'study.png',fullPage:true});
  await seek(3);
  await snap('#people','stride');
  await seek(3.5);
  await snap('#people','passing');
  for(const [i,name] of ['mara','goblin','knight'].entries())
    await snap('article:nth-child('+(i+1)+') canvas',name);
  await seek(9.3);
  await snap('#people','return');
  await page.click('#bind');
  await snap('#people','bind');
  await page.click('#bind');
  await seek(4.1);
  const rooms=async()=>{
    const results=[];
    for(const c of await page.$$('#rooms canvas')) results.push(await c.screenshot({encoding:'base64'}));
    return results;
  };
  const original=await rooms();
  for(const mode of ['lit','unlit']) {
    await page.click('#'+mode);
    await snap('#a','a-'+mode);
    if(mode==='unlit') assert.ok((await rooms()).every((room,i)=>room!==original[i]));
    for(const [i,scale] of [1,3,5].entries()) {
      await page.click('#rooms button:nth-child('+(i+1)+')');
      const size=await page.$eval('#d',c=>[c.clientWidth,c.clientHeight]);
      assert.deepEqual(size,[384*scale,208*scale]);
      if(scale===5) await page.setViewport({width:2048,height:1250});
      await snap('#d','d-'+mode+'-'+scale);
    }
    await page.click('#rooms button');
    await page.setViewport({width:1440,height:1080});
  }
  await page.click('#lit');
  assert.ok((await rooms()).every((room,i)=>room===original[i]),'lighting restoration');
  await page.setViewport({width:390,height:900});
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await page.click('#play');
  await page.waitForFunction(()=>+document.querySelector('input').value>4.2);
  assert.deepEqual(errors,[]);
  console.log(await browser.version(),'No errors or warnings');
} finally { await browser.close(); }
