import {readFileSync,writeFileSync} from 'node:fs';
import puppeteer from 'puppeteer-core';
import {camera} from './camera.mjs';
import {build,data,kit} from './layout.mjs';
import {stockroom,sources} from './stock.mjs';
import {movie} from './movie.mjs';
const file=name=>new URL(name,import.meta.url);
const master='data:image/png;base64,'+readFileSync(file('checks/master.png'),'base64');
const textiles=JSON.parse(readFileSync(file('checks/textiles.json')));
const browser=await puppeteer.launch({executablePath:process.env.CHROME??'C:/Program Files/Google/Chrome/Application/chrome.exe'});
try{
 const page=await browser.newPage();
 await page.evaluate(stockroom);await page.evaluate((...a)=>window.prepare(...a),sources,kit,data.icons);
 for(const id of ['s2','s1']){
   const view=data.views[id],scene=build(id);
   const {full,screen,state}=await page.evaluate(camera,{kit,scene,view,master,textiles});
   for(const [key,img] of [[id+'-2x',full],[id,screen]])writeFileSync(file(key+'.png'),Buffer.from(img.split(',')[1],'base64'));
   console.log(id,state);
   if(id==='s1'&&process.argv.includes('--loop'))await movie(page,{...scene,width:2880+2*state.margin,height:1800},kit);
 }
}finally{await browser.close()}
