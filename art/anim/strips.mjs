// node strips.mjs after drawn.mjs base. Measured in pixels of the 1080 px canvas.
// No interpolation when taking or stacking the matching windows.
import puppeteer from 'puppeteer-core';
import {mkdirSync,existsSync,writeFileSync,readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
const chrome='C:/Program Files/Google/Chrome/Application/chrome.exe';
const root='sheets/fix4/notes',base='../../artifacts/fix4/base.html';
mkdirSync(root,{recursive:true});
if(!readFileSync(base).equals(execFileSync('git',['show','1fe02e5:art/anim/bench.html'],{maxBuffer:16e6})))throw Error('Run drawn.mjs base first');
const cases=[
 ['Face crossing','head',584,672,['draw',14,15,28,29],['stow',26,27,42]],
 ['Look behind','whole',790,1250,['turn',32,44,45,64,81,99]],
 ['Grip at the cuff','nearhand',360,432,['swing',0,8,35,46,49,53]],
 ['Counterweight','farhand',470,490,['swing',50,53,56,60,64,76]],
 ['Temple and ear','head',584,516,['swing',37,46,48,49,50,51,52]],
 ['Heel','feet',816,440,['walk',33,37,80,82,85,86]],
 ['Balance','whole',850,1230,['flinch',18,26,29,34,40,56]],
 ['Far palm','farhand',484,450,['sequence',1393,1395,1398,1402,1408,1414]],
 ['First contact','contact',560,530,['sequence',1408,1411,1424,1426,1427,1428,1429,1430]],
 ['Turn around','whole',735,1220,['pivot',14,17,20,21,22,24,25,26,27]],
 ['Vest and seat','hip',476,472,['walk',87],['draw',11,16],['flinch',22,29],['swing',35,38]],
 ['Airborne toe','feet',836,505,['walk',0,6,12,32,82],['pivot',17,24]]
];
const browser=await puppeteer.launch({protocolTimeout:900000,args:['--disable-accelerated-2d-canvas'],
 executablePath:process.env.CHROME??(existsSync(chrome)?chrome:'/usr/bin/google-chrome')});
try{
 const issues=[],pages=[];
 for(const path of [base,'bench.html']){
   const page=await browser.newPage();pages.push(page);
   page.on('request',r=>{if(!r.url().startsWith('file:'))issues.push(r.url())});
   page.on('pageerror',e=>issues.push(e.message));
   await page.setOfflineMode(true);
   await page.goto(pathToFileURL(resolve(path)).href);
   await page.evaluate(async()=>{
     playing=false;await loaded;options.art='parts';
     const frames=scene(options).frames;camera(frames);
     const source=document.createElement('canvas'),ctx=source.getContext('2d');
     source.width=3000;source.height=2700;
     const render=parts;
     let centres={};
     parts=(c,p,g,t,trace,neutral,o)=>{
       render(c,p,g,t,(_,key,m,[x,y,w,h],meta)=>{
         const a=x+w/2,b=y+h/2;
         centres[meta.id]=[m.a*a+m.c*b+m.e,m.b*a+m.d*b+m.f];
         centres.hip=meta.pins.hip;
       },neutral,o);
     };
     window.capture=([label,focus,width,height,...runs],row)=>{
       const cases=runs.flatMap(([name,...frames])=>frames.map(f=>[name,f]));
       const out=document.createElement('canvas');out.width=cases.length*width;out.height=height;
       const g=out.getContext('2d');
       for(const [i,[name,f]] of cases.entries()){
         const pose=name==='sequence'?onPath(frames,f,false):dressed(name,f,3,true,false,false);
         centres={};draw(ctx,3000,2700,1080,pose,{...options,coat:false,focus:'whole',closeup:true});
         const feet=lerp(centres.nearbootBack,centres.farbootBack,.5);
         const target=focus==='whole'?lerp(centres.head,feet,.485):focus==='feet'?feet:
           focus==='contact'?centres.farhand:centres[focus];
         const l=Math.round(target[0]-width/2),t=Math.round(target[1]-height/2);
         if(l<0||t<0||l+width>3000||t+height>2700)throw Error('outside '+label);
         g.drawImage(source,l,t,width,height,i*width,0,width,height);
         g.fillStyle='#223039';g.fillRect(i*width,0,width,34);g.fillRect(i*width,0,2,height);
         g.fillStyle='#a8dcea';g.font='19px monospace';
         g.fillText('FIX-'+(3+row)+'   '+name+' F'+f,i*width+10,24);
       }
       return out.toDataURL('image/png');
     };
   });
 }
 for(const [i,item] of cases.entries()){
   const rows=[];
   for(const [j,page] of pages.entries())rows.push(await page.evaluate((item,j)=>capture(item,j),item,j));
   const data=await pages[1].evaluate(async rows=>{
     const el=document.createElement('canvas');
     for(const [i,src] of rows.entries()){
       const bytes=Uint8Array.from(atob(src.split(',')[1]),v=>v.charCodeAt(0));
       const img=await createImageBitmap(new Blob([bytes],{type:'image/png'}));
       if(!i){el.width=img.width;el.height=img.height*2}
       el.getContext('2d').drawImage(img,0,i*img.height);
     }
     return el.toDataURL('image/webp',.93);
   },rows);
   if(issues.length)throw Error(issues.join(' '));
   writeFileSync(root+'/'+String(i+1).padStart(2,'0')+'.webp',Buffer.from(data.split(',')[1],'base64'));
   console.log(i+1,item[0]);
 }
}finally{await browser.close()}
