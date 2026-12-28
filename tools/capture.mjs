import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync,existsSync} from 'node:fs';
import {preview} from 'vite';
import {tsImport} from 'tsx/esm/api';
const {createGame}=await tsImport('../src/sim/index.ts',import.meta.url);
export const {boxes,five,pouch,health,belt}=await tsImport('../tests/boxes.ts',import.meta.url);
export const {fixedFloor}=await tsImport('../tests/fixed-floor.ts',import.meta.url);
export const {openDoorFloor}=await tsImport('../tests/open-doors.ts',import.meta.url);
import puppeteer from 'puppeteer-core';

export async function capture(stage, version, legacy, inspect) {
  if(process.env.SHOT_SUITE && !process.env.SHOT_SUITE.split(',').includes(stage)) return;
  const folder = 'artifacts/shots/'+stage+'-'+new Date().toISOString().replace(/[:.]/g,'-');
  mkdirSync(folder,{recursive:true});
  const server = await preview({configFile:false,preview:{host:'127.0.0.1',port:0}});
  const errors = [], summary = {readbackWarnings:0};
  // Chromium adds a context ID and, on the last occurrence, a repetition notice.
  const readback=/^\[\.WebGL-0x[0-9a-f]+\]GL Driver Message \(OpenGL, Performance, GL_CLOSE_PATH_NV, High\): GPU stall due to ReadPixels(?: \(this message will no longer repeat\))?$/;

  const url = 'http://127.0.0.1:'+server.httpServer.address().port+'/#debug';
  let browser;
  try {
    const windows = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
    const software=process.env.SHOT_SOFTWARE==='1';
    browser = await puppeteer.launch({executablePath:process.env.CHROME ?? (existsSync(windows) ? windows : '/usr/bin/google-chrome'),
      // Use Chrome's software compositor and SwiftShader for the WebGL canvas.
      args:['--no-sandbox','--enable-unsafe-swiftshader',...(software?['--use-gl=angle','--use-angle=swiftshader-webgl']:[])],defaultViewport:{width:1440,height:900}});
    async function open(save) {
      const page = await browser.newPage();
      page.setDefaultTimeout(7000);
      page.on('pageerror', e => errors.push(String(e)));
      page.on('console', m => {
        if(m.type()!=='error' && m.type()!=='warn') return;
        if(m.type()==='warn' && m.args().length===0 && readback.test(m.text())) summary.readbackWarnings++;
        else errors.push(m.text());
      });
      await page.evaluateOnNewDocument(raw => {
        if (!sessionStorage.injected) localStorage.setItem('dungeon-broadcast-save-v1',raw);
        sessionStorage.injected='1';
        Object.defineProperty(window,'__game',{configurable:true,set(game) {
          Object.defineProperty(window,'__game',{value:game,configurable:true});
          game.setSpeed(0);
        }});
      }, JSON.stringify(save));
      await page.goto(url,{waitUntil:'domcontentloaded'});
      await page.waitForFunction(() => window.__game && document.querySelector('#map canvas'));
      await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
      return page;
    }
    const old = await open(legacy);
    summary.renderer=await old.$eval('#map canvas',canvas=>{
      const gl=canvas.getContext('webgl2')??canvas.getContext('webgl');
      return gl?.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL);
    });
    if(software) assert.match(summary.renderer,/SwiftShader/i);
    summary.replacement = await old.evaluate(()=> {
      const {v,state}=JSON.parse(localStorage.getItem('dungeon-broadcast-save-v1'));
      return {version:v,rooms:state.rooms.length,time:state.time,cleared:state.stats.cleared};
    });
    const fresh=await old.evaluate(()=>JSON.parse(localStorage.getItem('dungeon-broadcast-save-v1')).state);
    const expected=JSON.parse(JSON.stringify(createGame(fresh.seed)));
    assert.deepEqual(summary.replacement,{version,rooms:expected.rooms.length,time:0,cleared:0});
    assert.deepEqual(fresh,expected,'older save should restart on the full fresh floor');
    summary.stamp = (await old.$eval('#build',el=>el.textContent)).split(' · ')[0];

    async function clock(page) {
      await page.evaluate(()=>window.__game.setSpeed(1));
      summary.rate = await page.evaluate(async()=> {
        const sample=()=>new Promise(resolve=>requestAnimationFrame(ms=>{
          const s=window.__game.state(); resolve([ms,s.time+s.carry]);
        }));
        const a=await sample();
        await new Promise(r=>setTimeout(r,5000));
        const b=await sample();
        return (b[1]-a[1])*1000/(b[0]-a[0]);
      });
      await page.evaluate(()=>window.__game.setSpeed(0));
      assert.equal(summary.rate.toFixed(2),'1.00','real-time clock');
    }
    await inspect({open:(s,layout)=>open({v:version,roomFix:2,state:s,layout}),folder,summary,clock});
    if(summary.rate===undefined) await clock(old);
    await old.close();
    if(summary.readbackWarnings) assert.match(summary.renderer,/SwiftShader/i,'readback allowance is for software rendering only');
    assert.deepEqual(errors,[]);
  } catch(e) {errors.push(e.stack ?? String(e)); process.exitCode=1;}
  finally {
    writeFileSync(folder+'/result.json',JSON.stringify({summary,errors},null,2));
    console.log(JSON.stringify({folder,summary,errors}));
    await browser?.close(); await server.close();
  }
}


// The 200/400 ms breaths can end mid-screenshot on software Chrome.
// Freeze only a second take after the real clicks. The full playthrough
// (including payout, timing and card assertions) uses normal browser time.
export async function shortBreath(open,state,path) {
  const page=await open(state);
  await page.waitForSelector('.map-crate',{visible:true});
  await page.click('.map-crate');
  await page.waitForSelector('.big-crate',{visible:true});
  const session=await page.createCDPSession();
  await page.click('.big-crate');
  await new Promise(resolve=>setTimeout(resolve,65));
  await session.send('Emulation.setVirtualTimePolicy',{policy:'pause'});
  await page.screenshot({path});
  assert.equal(await page.$eval('.gift-opening',d=>d.dataset.phase),'breath');
  await page.close();
}

export const frames=p=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));

export async function showStrip(p) {
  if(await p.$eval('#strip',el=>el.hidden)) await p.keyboard.press('Backquote');
  await p.waitForSelector('#strip',{visible:true});
  await frames(p);
}

// Click the room above Mara's feet, leaving the walking surface free.
export async function pressRoom(p,touch=false) {
  const {x,y}=await p.evaluate(()=>{
    const g=window.__game,c=g.roomPoint(g.state().hero.at);
    const z=+document.querySelector('#map').style.getPropertyValue('--map-zoom');
    for(const dy of [15,10,0,-10,-30]) for(const dx of [0,30,-30,55,-55]){
      const x=c.x+dx*z,y=c.y+dy*z;
      if(document.elementFromPoint(x,y)?.matches('#map canvas')) return {x,y};
    }
    throw Error('No exposed room above Mara');
  });
  if(touch) await p.touchscreen.tap(x,y);else await p.mouse.click(x,y);
  await frames(p);
}

export async function selectRoom(p,id,step=4) {
  const coords=()=>p.evaluate(id=>{
    const b=document.querySelector('#map canvas').getBoundingClientRect(), c=window.__game.roomPoint(id);
    return {x:b.x+c.x,y:b.y+c.y-22,l:b.left,t:b.top,w:b.width,h:b.height};
  },id);
  for(let n=0;n<24;n++) {
    const a=await coords();
    if(a.x>a.l+85 && a.x<a.l+a.w-85 && a.y>a.t+50 && a.y<a.t+a.h-60) {
      // Click exposed canvas within the room, away from icons.
      const spot=await p.evaluate(({a,id,step})=>{
        const c=window.__game.roomPoint(id),rooms=window.__game.state().rooms;
        const other=rooms.find(r=>r.col!==rooms[id].col);
        const zoom=(window.__game.roomPoint(other.id).x-c.x)/((other.col-rooms[id].col)*246);
        // In Mara's own room target the walkable floor below the room choices.
        const here=id===window.__game.state().hero.at;
        for(const dy of here?[23,32,41,52,62,70]:[-40,-12,0,20,45]) for(const offset of [0,-7,7]){
          const dx=27+22*step-115+offset;
          const x=a.l+c.x+dx*zoom,y=a.t+c.y+dy*zoom;
          if(document.elementFromPoint(x,y)?.matches('#map canvas')) return {x,y};
        }
      },{a,id,step});
      if(spot){await p.mouse.click(spot.x,spot.y);await frames(p);return;}
    }
    const x=a.l+a.w*.5,y=a.t+110;
    await p.mouse.move(x,y);await p.mouse.down();
    await p.mouse.move(x+Math.max(-a.w*.44,Math.min(a.w*.44,a.l+a.w/2-a.x)),
      y+Math.max(-20,Math.min(a.h*.68,a.t+a.h/2-a.y)),{steps:5});await p.mouse.up();await frames(p);
  }
  throw Error('Could not pan to room '+id);
}

export const edgeSelector=(a,b)=>'[data-thing="edge-'+Math.min(a,b)+'-'+Math.max(a,b)+'"]';
export async function approach(page) {
  await page.evaluate(()=>{
    for(let i=0;i<240 && window.__game.state().act.type==='walk';i++) window.__game.advance(.1);
  });
  await frames(page);
}
export const searchSelector=(s)=>{const r=s.rooms[s.hero.at];
  return '[data-thing="'+(r.draught?'draught-'+r.id:!r.containers.length?'bare-'+r.id:'container-'+r.id+'-'+r.opened)+'"]';
};

// Place the live camera by wheel and drag. Preserve all normal overlays in the capture.
export async function frameEdge(page,a,b,zoom=1.5) {
  const measure=()=>page.evaluate(({a,b})=>{
    const box=document.querySelector('#map canvas').getBoundingClientRect(),g=window.__game;
    const p=g.roomPoint(a),q=g.roomPoint(b);
    const z=(g.roomPoint(1).x-g.roomPoint(0).x)/246;
    const vertical=g.state().rooms[a].row!==g.state().rooms[b].row;
    return {x:box.x,y:box.y,w:box.width,h:box.height,z,
      cx:(p.x+q.x)/2+(vertical?88:0)*z,cy:(p.y+q.y)/2+(vertical?0:34)*z};
  },{a,b});
  let m=await measure();
  const wheel=await page.evaluate(m=>{
    for(const dy of [24,40,m.h*.35,m.h*.65])for(const col of [.54,.25,.75,.1,.9]){
      const x=m.x+m.w*col,y=m.y+dy;
      if(document.elementFromPoint(x,y)?.matches('#map canvas'))return {x,y};
    }
  },m);
  assert.ok(wheel,'exposed canvas for zoom');
  await page.mouse.move(wheel.x,wheel.y);
  await page.mouse.wheel({deltaY:-Math.log(zoom/m.z)/.0015});await new Promise(resolve=>setTimeout(resolve,100));
  for(let i=0;i<16;i++){
    m=await measure();
    const dx=Math.max(-m.w*.35,Math.min(m.w*.35,m.w/2-m.cx));
    const dy=Math.max(-m.h*.32,Math.min(m.h*.32,m.h/2-m.cy));
    if(Math.hypot(dx,dy)<6)break;
    // Use a clear part of the canvas as the drag handle.
    const h=await page.evaluate(({m,dx,dy})=>{
      for(const sy of [.45,.33,.56,.67,.22])for(const sx of [.5,.4,.6,.3,.7]){
        const x=m.x+sx*m.w,y=m.y+sy*m.h;
        if(x+dx>m.x && x+dx<m.x+m.w && y+dy>m.y && y+dy<m.y+m.h &&
          document.elementFromPoint(x,y)?.matches('#map canvas'))return {x,y};
      }
    },{m,dx,dy});
    assert.ok(h,'exposed map for camera pan');
    await page.mouse.move(h.x,h.y);await page.mouse.down();
    await page.mouse.move(h.x+dx,h.y+dy,{steps:4});await page.mouse.up();await frames(page);
    const next=await measure();
    if(Math.hypot(next.cx-m.cx,next.cy-m.cy)<1)break;
  }
  await page.mouse.move(1,1);await frames(page);
  m=await measure();
  assert.ok(m.cx>10 && m.cx<m.w-10 && m.cy>10 && m.cy<m.h-10,'opening visible');
  return {x:Math.round(m.x),y:Math.round(m.y),width:Math.floor(m.w),height:Math.floor(m.h)};
}
