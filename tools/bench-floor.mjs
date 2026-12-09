// Pass production dist directories in the order to measure, e.g. base fixed fixed base.
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {preview} from 'vite';
import puppeteer from 'puppeteer-core';
import {tsImport} from 'tsx/esm/api';

const {createGame}=await tsImport('../src/sim/index.ts',import.meta.url);
const state=createGame(7);
for(const room of state.rooms) if(!room.sealed) room.knowledge='cleared';
const dirs=process.argv.slice(2);
assert.ok(dirs.length,'Pass a production dist directory');
const windows='C:/Program Files/Google/Chrome/Application/chrome.exe';
const browser=await puppeteer.launch({
  executablePath:process.env.CHROME??(existsSync(windows)?windows:'/usr/bin/google-chrome'),
  args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader',
    '--disable-frame-rate-limit','--disable-gpu-vsync'],defaultViewport:{width:1440,height:900}
});

async function sample(page) {
  return page.evaluate(async()=>{
    const canvas=document.querySelector('#map canvas'),gl=canvas.getContext('webgl2')??canvas.getContext('webgl');
    const renderer=gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL);
    const pixel=new Uint8Array(4);
    // Fence the real Phaser frame. Submission alone can outrun software rasterization.
    const frame=()=>new Promise(resolve=>requestAnimationFrame(()=>{
      gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);
      resolve(performance.now());
    }));
    for(let i=0;i<30;i++)await frame();
    const first=await frame();let last=first;
    for(let i=0;i<120;i++)last=await frame();
    const origin=window.__game.roomPoint(0);
    const zoom=(window.__game.roomPoint(1).x-origin.x)/246;
    return {renderer,origin,zoom,canvas:[canvas.width,canvas.height],mean:(last-first)/120};
  });
}

try {
  for(const dir of dirs){
    const server=await preview({configFile:false,build:{outDir:resolve(dir)},preview:{host:'127.0.0.1',port:0}});
    const page=await browser.newPage();
    try{
      // Font/layout startup can give Phaser a 616 or 618 px viewport. Use the
      // observed 618 px start size for every build before Phaser fits the camera.
      const html=readFileSync(resolve(dir,'index.html'),'utf8').replace('</head>','<style>#map{height:618px;flex:none}</style></head>');
      await page.setRequestInterception(true);
      page.on('request',r=>r.isNavigationRequest()?r.respond({contentType:'text/html',body:html}):r.continue());
      await page.evaluateOnNewDocument(s=>{
        localStorage.setItem('dungeon-broadcast-save-v1',JSON.stringify({v:11,state:s}));
        Object.defineProperty(window,'__game',{configurable:true,set(g){
          Object.defineProperty(window,'__game',{value:g});g.setSpeed(0);
        }});
      },state);
      await page.goto('http://127.0.0.1:'+server.httpServer.address().port+'/#debug');
      await page.waitForFunction(()=>window.__game && document.querySelector('#map canvas'));
      for(const view of ['start','full']){
        if(view==='full'){
          const m=await (await page.$('#map canvas')).boundingBox();
          await page.mouse.move(m.x+m.width/2,m.y+m.height/2);
          await page.mouse.wheel({deltaY:7000});await page.mouse.move(0,0);
        }
        await new Promise(r=>setTimeout(r,1200));
        const result=await sample(page);
        assert.match(result.renderer,/SwiftShader/i);
        assert.deepEqual(result.canvas,[1140,618]);
        assert.ok(Math.abs(result.zoom-(view==='start'?618/578:1140/3524))<.0001);
        assert.equal(await page.evaluate(()=>window.__game.state().time),state.time);
        console.log(JSON.stringify({dir,view,...result}));
      }
    }finally{await page.close();await server.close();}
  }
}finally{await browser.close();}
