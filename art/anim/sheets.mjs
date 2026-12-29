// node art/anim/sheets.mjs  (project puppeteer-core and Chrome, or set CHROME)
// Read the actual three canvases, including the moving floor, in offline Chrome.
import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { strict as assert } from 'node:assert';
import puppeteer from 'puppeteer-core';

const root = new URL('./',import.meta.url);
const chrome='C:/Program Files/Google/Chrome/Application/chrome.exe';
// Keep the rasterizer fixed across the first and subsequent readbacks.
const browser=await puppeteer.launch({args:['--disable-accelerated-2d-canvas'],executablePath:process.env.CHROME ??
  (existsSync(chrome)?chrome:'/usr/bin/google-chrome')});
const issues=[];
const save=(path,url)=>writeFileSync(new URL(path,root),Buffer.from(url.split(',')[1],'base64'));
try {
  const page=await browser.newPage();
  page.on('pageerror',e=>issues.push(e.message));
  page.on('console',e=>{if(['error','warning'].includes(e.type())) issues.push(e.text())});
  page.on('request',r=>{if(!r.url().startsWith('file:')) issues.push(r.url())});
  await page.setViewport({width:1240,height:806});
  await page.setOfflineMode(true);
  await page.goto(new URL('bench.html',root).href);
  await page.click('#play');
  await page.click('[data-move="walk"]');
  await page.click('#prev');
  assert.equal(await page.$eval('#scrub',e=>e.value),'79');
  await page.click('#next');
  assert.equal(await page.$eval('#scrub',e=>e.value),'0');
  await page.select('#speed','.5');
  await page.click('#marks button:nth-child(3)');
  assert.equal(await page.$eval('#scrub',e=>e.value),'20');
  const image=()=>page.$eval('#study',el=>el.toDataURL());
  const plain=await image();
  for (const id of ['bones','ghosts','flip']) {
    await page.click('#'+id);
    assert(await image()!==plain,id+' had no effect');
    await page.click('#'+id);
    assert(await image()===plain,id+' did not restore the pose');
  }
  await page.select('#speed','1');
  mkdirSync(new URL('sheets/',root),{recursive:true});
  console.log(await browser.version(),'offline, controls OK');
  for (const name of await page.$$eval('nav button',bs=>bs.map(b=>b.dataset.move))) {
    await page.click('[data-move="'+name+'"]');
    // Record a cycle at normal speed, then step every frame including wrap.
    const result=await page.evaluate(async name=>{
      const m=moves[name], n=m.frames;
      const canvas=(w,h)=>{
        const el=document.createElement('canvas');
        el.width=w; el.height=h;
        return el.getContext('2d',{willReadFrequently:true});
      };
      const playback=canvas(1440,680);
      function copy(ctx,id,x,y,w,h,scale=1) {
        const el=$(id);
        ctx.drawImage(el, (el.width-w/scale)/2, (el.height-h/scale)/2,w/scale,h/scale,x,y,w,h);
      }
      const live=[];
      $('play').click();
      const start=performance.now();
      while(Math.floor(clock)<n) {
        await new Promise(requestAnimationFrame);
        if (performance.now()-start>6000) throw Error('stalled playback');
        const f=Math.floor(clock);
        if(f<n && (!live.length || f!==live[live.length-1])) live.push(f);
        const index=Math.floor(f*12/n);
        if(index>=12) break;
        const x=(index%6)*240,y=Math.floor(index/6)*340;
        copy(playback,'study',x,y,240,222,.49);
        copy(playback,'room',x,y+222,240,84);
        copy(playback,'map',x,y+306,240,34);
        playback.fillStyle='#ffbe77'; playback.font='13px monospace';
        playback.fillText(name+' '+f,x+6,y+14);
      }
      $('play').click();
      document.querySelector('[data-move="'+name+'"]').click();
      const width=({idle:92,walk:110,run:134,climb:100,swing:180,flinch:134,turn:92})[name];
      const sheet=canvas(width*n,310);
      const probe=canvas(500,500);
      const changes={};
      for (let i=0;i<n;i++) {
        if (+$('scrub').value!==i || playing) throw Error(name+' step '+i);
        const x=i*width;
        sheet.fillStyle='#192027';
        sheet.fillRect(x,0,width,310);
        sheet.font='13px monospace';
        sheet.fillStyle=m.keys.includes(i)?'#ffbe77':'#b7c2ce';
        sheet.fillText(name+' '+String(i).padStart(3,'0'),x+6,16);
        copy(sheet,'study',x,24,width,172,.375);
        copy(sheet,'room',x,196,width,84);
        copy(sheet,'map',x,280,width,30);
        sheet.fillStyle='#303b43'; sheet.fillRect(x,0,1,310);
        for (const id of ['study','room','map']) {
          const el=$(id), k=id==='study'?230:id==='room'?50:14;
          probe.drawImage(el,k-(el.width>>1),k-(el.height>>1));
          const pixels=probe.getImageData(0,0,k*2,k*2).data;
          let bright=0;
          for(let j=0;j<pixels.length;j+=4) if(pixels[j]>135) bright++;
          if(!bright) throw Error(name+' blank '+id+' at '+i);
          if (id==='study') {
            const edge=sheet.getImageData(x,24,width,286).data;
            for (let row=0;row<286;row++) {
              const j=row*width*4;
              if(edge[j]>125 || edge[j+width*4-4]>125) throw Error(name+' clipped at '+i);
            }
          }
          (changes[id]??=new Set()).add(bright);
        }
        $('next').click();
      }
      for (const id in changes) if(changes[id].size<2) throw Error(id+' frozen');
      if(+$('scrub').value!==0) throw Error('wrap');
      return {n,count:live.length,sheet:sheet.canvas.toDataURL(),playback:playback.canvas.toDataURL()};
    },name);
    assert(result.count>1);
    save('sheets/'+name+'.png',result.sheet);
    if(process.argv.includes('--review')) save('review-'+name+'.png',result.playback);
    console.log(name,result.count+' distinct live frames,',result.n+' stepped at all sizes');
  }
  assert.deepEqual(issues,[]);
} finally {
  await browser.close();
}
