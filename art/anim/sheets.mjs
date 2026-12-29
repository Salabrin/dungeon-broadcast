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
        figure(ctx,project(dressed('idle',f,2,true,coat)),false,true);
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
  // Pair every switch on a paused walk, then exercise each move with both
  // figures and both overlays. This reproduces the missed FIX-1 belt case.
  const count=await page.evaluate(()=>{
    choose('walk',true,false);
    const switches=['armed','coat','compare','bones','ghosts','effects','twos','flip'];
    let count=0;
    for(let i=0;i<switches.length;i++) for(let j=0;j<i;j++) {
      for(const k of [i,j,i,j]) {$(switches[k]).click(); render()}
      count++;
    }
    for(const id of ['compare','bones','ghosts']) $(id).click();
    for(const name of Object.keys(moves)) {
      choose(name,true,false);
      for(const f of current().keys) seek(f);
    }
    for(const id of ['compare','bones','ghosts']) $(id).click();
    return count;
  });
  console.log(count,'switch pairs and comparison guides OK');
  assert.deepEqual(issues,[]);
  // Run the actual sequence at 1x. Sample the three canvases on the
  // same animation frame. Save a compact review strip for each scene beat.
  const sequence=await page.evaluate(async ()=>{
    choose('sequence',true);
    const plan=spans.flatMap(([f,title],j)=>{
      const length=(spans[j+1]?.[0]??route.length)-f;
      return Array.from({length:Math.min(5,Math.ceil(length/14))},(_,n)=>
        [f+Math.floor(length*n/Math.min(5,Math.ceil(length/14))),title]);
    });
    for(const [i,q] of route.entries()) {
      if(q.name==='swing' && (Math.abs(q.post-target)>.00001 || !q.inHand))
        throw Error('swing continuity at '+i);
    }
    const canvas=document.createElement('canvas');
    canvas.width=264*6;canvas.height=Math.ceil(plan.length/6)*304;
    const g=canvas.getContext('2d');
    let j=0,seen=0,last=-1;
    const start=performance.now();
    $('play').click();
    while(playing) {
      await new Promise(requestAnimationFrame);
      if(performance.now()-start>48000) throw Error('sequence stalled');
      const t=Math.floor(clock);
      if(last!==t) {seen++;last=t}
      while(j<plan.length && t>=plan[j][0]) {
        const x=(j%6)*264,y=Math.floor(j/6)*304;
        for(const [id,top,h,w] of [['study',0,201,650],['room',201,76,264],['map',277,27,264]]) {
          const el=$(id),height=id==='study'?494:h;
          g.drawImage(el,(el.width-w)/2,(el.height-height)/2,w,height,x,y+top,264,h);
        }
        g.fillStyle='#ffbe77';g.font='12px monospace';
        g.fillText(t+' '+plan[j][1],x+4,y+12);
        j++;
      }
    }
    return {n:route.length,seen,url:canvas.toDataURL(),samples:j};
  });
  save('sheets/sequence.png',sequence.url);
  console.log('Sequence live',sequence.seen,'/',sequence.n,'sampled',sequence.samples);
  // Follow the buttons through real interruptions. The clips are one-shots.
  const result=await page.evaluate(async ()=>{
    const wait=async test=>{
      const start=performance.now();
      while(!test()) {
        await new Promise(requestAnimationFrame);
        if(performance.now()-start>6000) throw Error('interrupt stalled '+move);
      }
    };
    const select=id=>document.querySelector('nav [data-move="'+id+'"]').click();
    select('idle'); $('play').click();
    $('armed').click();
    await wait(()=>!route.length && visible().q.inHand);
    select('swing');await wait(()=>move==='swing'&&!route.length && clock>=50);
    select('swing');await wait(()=>move==='swing'&&!route.length && clock>=20);
    if(!visible().q.inHand) throw Error('swing disarmed');
    select('stow');await wait(()=>move==='idle'&&!route.length&&!visible().q.inHand);
    select('draw');await wait(()=>move==='idle'&&!route.length&&visible().q.inHand);
    for(const id of ['walk','run','flinch','turn','climb','pivot']) {
      select(id);await new Promise(requestAnimationFrame);
      if(!route.length) throw Error('did not interrupt '+id);
    }
    $('play').click();
    return 'arm, swing twice, stow, draw and rapid interrupts OK';
  });
  console.log(result);
  assert.deepEqual(issues,[]);
  const cases=await page.evaluate(()=>Object.keys(moves).flatMap(name=>
    name==='run'?[2,3,4].map(speed=>[name,speed,false]):[[name,3,false]]));
  for(const name of ['idle','walk','run','flinch']) cases.push([name,3,true]);
  for(const [name,speed,armed] of cases) {
    const label=(armed?'armed-':'')+name+(speed===3?'':speed);
    const data=await page.evaluate(([name,speed,armed])=>{
      options.pace=speed;
      choose(name,true,armed);
      const m=current(),n=m.frames;
      const canvas=(w,h)=>{
        const el=document.createElement('canvas');
        el.width=w; el.height=h;
        return el.getContext('2d',{willReadFrequently:true});
      };
      function copy(ctx,id,x,y,w,h,scale=1) {
        const el=$(id);
        const lookAhead=name==='idle' && armed && id==='study'?48:0;
        ctx.drawImage(el,lookAhead+(el.width-w/scale)/2,(el.height-h/scale)/2,w/scale,h/scale,x,y,w,h);
      }
      const width=({idle:136,walk:192,run:210,climb:132,swing:208,flinch:202,turn:166,pivot:170,draw:204,stow:204})[name];
      const sheet=canvas(width*n,310);
      // Separate full-size review grids in reading order, on even frames.
      // Keep the three-scale strips on ones so no transition is skipped.
      const cols=name==='turn'?8:name==='pivot'?5:0;
      const grid=cols && canvas(cols*264,Math.ceil(n/(2*cols))*438);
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
        if(grid && i%2===0) {
          const left=(i/2%cols)*264, top=Math.floor(i/(2*cols))*438;
          grid.fillStyle='#192027'; grid.fillRect(left,top,264,438);
          copy(grid,'study',left,top+20,264,416);
          grid.fillStyle='#ffbe77'; grid.font='bold 14px monospace';
          grid.fillText('F'+String(i).padStart(3,'0'),left+10,top+15);
          grid.fillStyle='#b7c2ce'; grid.font='13px monospace';
          grid.fillText(m.title,left+71,top+15);
          grid.fillStyle='#36424a'; grid.fillRect(left,top,1,438);
        }
        sheet.fillStyle='#303b43'; sheet.fillRect(x,0,1,310);
        for (const id of ['study','room','map']) {
          const el=$(id), k=id==='study'?230:id==='room'?50:14;
          probe.clearRect(0,0,500,500);probe.drawImage(el,k-(el.width>>1),k-(el.height>>1));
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

      return {n,sheet:sheet.canvas.toDataURL(),grid:grid && grid.canvas.toDataURL()};
    },[name,speed,armed]);
    save('sheets/'+label+'.png',data.sheet);
    if(data.grid) save('sheets/'+label+'-twos.png',data.grid);
    console.log(label,data.n,'stepped');
  }
  assert.deepEqual(issues,[]);
} finally {
  await browser.close();
}
