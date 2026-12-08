import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync,existsSync} from 'node:fs';
import {preview} from 'vite';
import puppeteer from 'puppeteer-core';

export async function capture(stage, version, legacy, inspect) {
  const folder = 'artifacts/shots/'+stage+'-'+new Date().toISOString().replace(/[:.]/g,'-');
  mkdirSync(folder,{recursive:true});
  const server = await preview({configFile:false,preview:{host:'127.0.0.1',port:0}});
  const errors = [], summary = {};
  const url = 'http://127.0.0.1:'+server.httpServer.address().port+'/#debug';
  let browser;
  try {
    const windows = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
    browser = await puppeteer.launch({executablePath:process.env.CHROME ?? (existsSync(windows) ? windows : '/usr/bin/google-chrome'),
      args:['--no-sandbox','--enable-unsafe-swiftshader'],defaultViewport:{width:1440,height:900}});
    async function open(save) {
      const page = await browser.newPage();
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
    summary.replacement = await old.evaluate(()=> {
      const {v,state}=JSON.parse(localStorage.getItem('dungeon-broadcast-save-v1'));
      return {version:v,rooms:state.rooms.length,time:state.time,cleared:state.stats.cleared};
    });
    assert.deepEqual(summary.replacement,{version,rooms:32,time:0,cleared:0});
    summary.stamp = (await old.$eval('#build',el=>el.textContent)).split(' · ')[0];
    await old.close();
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
    await inspect({open:s=>open({v:version,state:s}),folder,summary,clock});
    assert.deepEqual(errors,[]);
  } catch(e) {errors.push(e.stack ?? String(e)); process.exitCode=1;}
  finally {
    writeFileSync(folder+'/result.json',JSON.stringify({summary,errors},null,2));
    console.log(JSON.stringify({folder,summary,errors}));
    await browser?.close(); await server.close();
  }
}

