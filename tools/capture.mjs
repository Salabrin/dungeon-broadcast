import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync,existsSync} from 'node:fs';
import {preview} from 'vite';
import {tsImport} from 'tsx/esm/api';
export const {openDoorFloor}=await tsImport('../tests/open-doors.ts',import.meta.url);
import puppeteer from 'puppeteer-core';

export async function capture(stage, version, legacy, inspect) {
  if(process.env.SHOT_SUITE && !process.env.SHOT_SUITE.split(',').includes(stage)) return;
  const folder = 'artifacts/shots/'+stage+'-'+new Date().toISOString().replace(/[:.]/g,'-');
  mkdirSync(folder,{recursive:true});
  const server = await preview({configFile:false,preview:{host:'127.0.0.1',port:0}});
  const errors = [], summary = {};
  const url = 'http://127.0.0.1:'+server.httpServer.address().port+'/#debug';
  let browser;
  try {
    const windows = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
    const software=process.env.SHOT_SOFTWARE==='1';
    browser = await puppeteer.launch({executablePath:process.env.CHROME ?? (existsSync(windows) ? windows : '/usr/bin/google-chrome'),
      args:['--no-sandbox','--enable-unsafe-swiftshader',...(software?['--use-gl=angle','--use-angle=swiftshader']:[])],defaultViewport:{width:1440,height:900}});
    async function open(save) {
      const page = await browser.newPage();
      page.setDefaultTimeout(7000);
      page.on('pageerror', e => errors.push(String(e)));
      page.on('console', m => {if(m.type()==='error') errors.push(m.text());});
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
    if(software){
      summary.renderer=await old.$eval('#map canvas',canvas=>{
        const gl=canvas.getContext('webgl2')??canvas.getContext('webgl');
        return gl?.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL);
      });
      assert.match(summary.renderer,/SwiftShader/i);
    }
    summary.replacement = await old.evaluate(()=> {
      const {v,state}=JSON.parse(localStorage.getItem('dungeon-broadcast-save-v1'));
      return {version:v,rooms:state.rooms.length,time:state.time,cleared:state.stats.cleared};
    });
    assert.deepEqual(summary.replacement,{version,rooms:32,time:0,cleared:0});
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
    await inspect({open:(s,layout)=>open({v:version,roomFix:1,state:s,layout}),folder,summary,clock});
    if(summary.rate===undefined) await clock(old);
    await old.close();
    assert.deepEqual(errors,[]);
  } catch(e) {errors.push(e.stack ?? String(e)); process.exitCode=1;}
  finally {
    writeFileSync(folder+'/result.json',JSON.stringify({summary,errors},null,2));
    console.log(JSON.stringify({folder,summary,errors}));
    await browser?.close(); await server.close();
  }
}


export const frames=p=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));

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
        for(const dy of [-40,-12,0,20,45]) {
          const dx=27+22*step-115;
          const x=a.l+c.x+dx*zoom,y=a.t+c.y+dy*zoom;
          if(document.elementFromPoint(x,y)?.matches('#map canvas')) return {x,y};
        }
      },{a,id,step});
      if(spot){await p.mouse.click(spot.x,spot.y);await frames(p);return;}
    }
    const x=a.l+a.w*.5,y=a.t+32;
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
  return '[data-thing="'+(r.draught?'draught-'+r.id:r.mark==='bare'?'bare-'+r.id:'container-'+r.id+'-'+r.opened)+'"]';
};
