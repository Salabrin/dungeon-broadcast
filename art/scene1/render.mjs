import puppeteer from 'puppeteer-core';
import {writeFileSync} from 'node:fs';
import {sources,stockroom} from './stock.mjs';
import {build,data,kit} from './layout.mjs';
import {check} from './audit.mjs';
import {placement} from '../concept/round14/placement.mjs';
import {wall} from '../concept/round14/wall.mjs';
import {paint} from './paint.mjs';
import {finish} from './light.mjs';
const save=(name,d)=>writeFileSync(new URL(name,import.meta.url),d);
const png=(name,d)=>save(name+'.png',Buffer.from(d.split(',').at(-1),'base64'));
const json=(name,d)=>save('checks/'+name+'.json',JSON.stringify(d,(_,v)=>typeof v==='number'?+v.toFixed(6):v)+'\n');
const browser=await puppeteer.launch({executablePath:process.env.CHROME??'C:/Program Files/Google/Chrome/Application/chrome.exe'});
try{
 const page=await browser.newPage(),scene=build('s1');
 page.on('console',m=>console.log(m.text()));page.on('pageerror',console.error);
 await page.evaluate(stockroom);
 await page.evaluate((...a)=>window.prepare(...a),sources,kit,data.icons);
 const {bare,W,H,S,ox,oy}=await page.evaluate(paint,scene,kit);
 console.log('lighting');const trace=await page.evaluate(finish,scene,kit);
 console.log('painted');png('checks/master',await page.evaluate(()=>window.master.base.canvas.toDataURL()));
 const cloth=await page.evaluate(()=>window.master.cloth.map(({img,p,l,t,up})=>({img:img.toDataURL(),p,l,t,up})));
 json('textiles',cloth);
 json('trace',trace);
 for(const id of ['s1','s2']){
   const s=build(id),a=check(s),b=placement(s,a,trace.feet);
   console.log(id,a.good,a.bad,b.good,b.bad,b.marks.filter(t=>!t.good).slice(0,6));
 }
 const fields=await page.evaluate(wall,{src:bare,scene:{width:W,height:H,parts:scene.parts,ox,oy,scale:S},spec:kit.wallTest});
 json('fields',fields);
}finally{await browser.close()}
