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
  assert.equal(await page.$eval('#scrub',e=>e.value),'95');
  await page.click('#next');
  assert.equal(await page.$eval('#scrub',e=>e.value),'0');
  await page.select('#speed','.5');
  await page.click('#marks button:nth-child(3)');
  assert.equal(await page.$eval('#scrub',e=>e.value),'16');
  const image=()=>page.$eval('#study',el=>el.toDataURL());
  const plain=await image();
  for (const id of ['bones','ghosts','flip','coat','compare']) {
    await page.click('#'+id);
    assert(await image()!==plain,id+' had no effect');
    await page.click('#'+id);
    assert(await image()===plain,id+' did not restore the pose');
  }
  await page.select('#speed','1');
  mkdirSync(new URL('sheets/',root),{recursive:true});
  console.log(await browser.version(),'offline, controls OK');
  for (const coat of [true,false]) {
    // Compare only the rendered body, never the grid or scrolling ground.
    const pixels=await page.evaluate(coat=>{
      const mask=f=>{
        const canvas=document.createElement('canvas');canvas.width=48;canvas.height=32;
        const ctx=canvas.getContext('2d',{willReadFrequently:true});
        ctx.translate(24,22);ctx.scale(12/H,-12/H);
        figure(ctx,dressed('idle',f,2,true,coat),false,true);
        const bytes=ctx.getImageData(0,0,48,32).data;
        return Array.from(bytes).filter((_,i)=>i%4===3).map(a=>a>=128);
      };
      const a=mask(0),b=mask(110);
      const union=a.filter((bit,i)=>bit||b[i]).length, changed=a.filter((bit,i)=>bit!==b[i]).length;
      return {coat,union,changed,percent:changed/union*100};
    },coat);
    console.log('Idle 12px F0 vs F110',pixels);
    assert(pixels.percent>=10);
  }
  await page.click('[data-move="swing"]');
  await page.click('#marks button:nth-child(5)');
  const hit=await image();
  await page.click('#effects');
  assert(await image()!==hit);
  await page.click('#effects');
  assert(await image()===hit);
  await page.click('#twos');
  await page.click('#next');
  assert(await image()===hit,'odd exposure moved on twos');
  await page.click('#twos');
  assert(await image()!==hit,'smooth was frozen on the same pixels');
  const clips=await page.$$eval('nav button',bs=>bs.map(b=>b.dataset.move));
  const cases=clips.flatMap(name=>name==='run'?[2,3,4].map(speed=>[name,speed]):[[name,3]]);
  // Real-time replay with opposing switch states. Keep the old figure on
  // its original clock when comparing the new run at all three paces.
  for(const [pass,compare,twos,coat,effects,flip] of [
    ['bare',false,false,false,false,false],
    ['pair',true,true,true,false,false],
    ['reverse',true,true,false,true,true],
    ['guides',false,false,true,true,false],
    ['normal',false,false,true,true,false]
  ]) {
    for(const [id,enabled] of Object.entries({compare,twos,coat,effects,flip,
      bones:pass==='guides',ghosts:pass==='guides'})) {
      if(await page.$eval('#'+id,el=>el.getAttribute('aria-pressed')==='true')!==enabled) await page.click('#'+id);
    }
    for(const [name,speed] of cases) {
      const label=name==='run' && speed!==3?'run'+speed:name;
      await page.select('#paceRun',String(speed));
      await page.click('[data-move="'+name+'"]');
      // Record a cycle at normal speed, then step every frame including wrap.
      const result=await page.evaluate(async ([name,speed,pass])=>{
        const m=current(), n=m.frames;
        if(options.pace!==speed || name!==move) throw Error('selection mismatch');
        const canvas=(w,h)=>{
          const el=document.createElement('canvas');
          el.width=w; el.height=h;
          return el.getContext('2d',{willReadFrequently:true});
        };
        const screen=options.compare?496:264;
        const playback=canvas(screen*4,3*328);
        function copy(ctx,id,x,y,w,h,scale=1) {
          const el=$(id);
          ctx.drawImage(el, (el.width-w/scale)/2, (el.height-h/scale)/2,w/scale,h/scale,x,y,w,h);
        }
        const live=new Set(), captured=new Set();
        function capture(f) {
          live.add(f);
          const index=Math.floor(f*12/n);
          if(captured.has(index)) return;
          captured.add(index);
          const x=(index%4)*screen,y=Math.floor(index/4)*328;
          copy(playback,'study',x,y,screen,210,.435);
          copy(playback,'room',x+(screen-300)/2+(options.compare?0:18),y+210,options.compare?300:264,86);
          copy(playback,'map',x+(screen-300)/2+(options.compare?0:18),y+296,options.compare?300:264,32);
          playback.fillStyle='#ffbe77'; playback.font='13px monospace';
          playback.fillText(name+' '+f,x+6,y+14);
        }
        // A busy machine can skip frames, especially on short runs. Replay
        // at 1× to fill any missing intervals from live canvases only.
        for(let attempt=0;attempt<5 && captured.size<12;attempt++) {
          if(attempt) document.querySelector('[data-move="'+name+'"]').click();
          $('play').click();
          const start=performance.now();
          while(Math.floor(clock)<n) {
            await new Promise(requestAnimationFrame);
            if (performance.now()-start>6000) throw Error('stalled playback');
            const f=Math.floor(clock);
            if(f<n) capture(f);
          }
          $('play').click();
        }
        if(captured.size!==12) throw Error(name+' incomplete live review');
        if(pass!=='normal') return {n,count:live.size,playback:playback.canvas.toDataURL()};
        document.querySelector('[data-move="'+name+'"]').click();
        const width=({idle:108,walk:144,run:152,climb:112,swing:204,flinch:154,turn:122})[name];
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
          copy(sheet,'study',x,24,width,172,.35);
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
        return {n,count:live.size,sheet:sheet.canvas.toDataURL(),playback:playback.canvas.toDataURL()};
      },[name,speed,pass]);
      assert(result.count>1);
      if (pass==='normal') save('sheets/'+label+'.png',result.sheet);
      if(process.argv.includes('--review')) save('review-'+pass+'-'+label+'.png',result.playback);
      console.log(pass,label,result.count+'/'+result.n,'distinct live times'+(pass==='normal'?', all stepped':''));
    }
  }
  assert.deepEqual(issues,[]);
} finally {
  await browser.close();
}
