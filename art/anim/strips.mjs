// node strips.mjs after drawn.mjs base. Measured in pixels of the 1080 px canvas.
// No interpolation when taking or stacking the matching windows.
import puppeteer from 'puppeteer-core';
import {mkdirSync,existsSync,writeFileSync,readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
const chrome='C:/Program Files/Google/Chrome/Application/chrome.exe';
const root='sheets/fix5/notes',base='../../artifacts/fix5/base.html';
mkdirSync(root,{recursive:true});
if(!readFileSync(base).equals(execFileSync('git',['show','763ad40:art/anim/bench.html'],{maxBuffer:16e6})))throw Error('Run drawn.mjs base first');
const cases=[
 ['Picture changes','whole',720,1220,['pivot',2,3,4,5,13,14],['sequence',1657,1676,1677,1679,1680,1700],['turn',44,45]],
 ['Closing','nearhand',358,360,['sequence',1426,1427,1429,1430],['climb',37,38,40,41],['draw',15,16,20,21],['stow',35,36,41,42]],
 ['Skin','farhand',370,400,['sequence',1395,1426,1429,1430],['swing',45,47,53],['climb',30,42]],
 ['Clean cuts','hip',560,620,['draw',11,16],['swing',34,53,70],['run',18,21,39,42],['walk',14]],
 ['Boots and balance','feet',842,580,['walk',0,13,24,50,60,66],['run',17,35],['turn',99],['flinch',16,55,63]],
 ['Shoulder','head',724,790,['turn',32,44,45,64,81],['pivot',17,20]]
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
     playing=false;await loaded;document.querySelector('[data-art=parts]').click();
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
     window.capture=([label,focus,width,height,...runs],row,coat)=>{
       const cases=runs.flatMap(([name,...frames])=>frames.map(f=>[name,f]));
       const out=document.createElement('canvas');out.width=cases.length*width;out.height=height;
       const g=out.getContext('2d');
       const compare=label==='Shoulder'&&row===1;
       if(compare)$('turnFlip').click();
       for(const [i,[name,f]] of cases.entries()){
         const pose=name==='sequence'?onPath(frames,f,coat):dressed(name,f,3,true,coat,false);
         if(name==='climb')pose.q.ladder=true;
         centres={};draw(ctx,3000,2700,1080,pose,{...options,coat,focus:'whole',closeup:true});
         const feet=lerp(centres.nearbootBack,centres.farbootBack,.5);
         const target=focus==='whole'?lerp(centres.head,feet,.485):focus==='feet'?feet:
           name==='sequence'?centres.farhand:name==='walk'?centres.nearhand:[...centres[focus]];
         if(focus==='hip'&&name==='run')target[1]+=146;
         if(focus==='head')target[1]+=130;
         const l=Math.round(target[0]-width/2),t=Math.round(target[1]-height/2);
         if(l<0||t<0||l+width>3000||t+height>2700)throw Error('outside '+label);
         g.drawImage(source,l,t,width,height,i*width,0,width,height);
         g.fillStyle='#223039';g.fillRect(i*width,0,width,34);g.fillRect(i*width,0,2,height);
         g.fillStyle='#a8dcea';g.font='19px monospace';
         g.fillText('FIX-'+(4+row)+(coat?' on  ':' off ')+name+' F'+f,i*width+10,24);
       }
       if(compare)$('turnFlip').click();
       return out.toDataURL('image/png');
     };
   });
 }
 for(const [i,item] of cases.entries()){
   if(process.argv.length>2&&!process.argv.includes(String(i+1)))continue;
   const rows=[];
   for(const [j,page] of pages.entries())for(const coat of [true,false])
     rows.push(await page.evaluate((...args)=>capture(...args),item,j,coat));
   const data=await pages[1].evaluate(async rows=>{
     const el=document.createElement('canvas');
     for(const [i,src] of rows.entries()){
       const bytes=Uint8Array.from(atob(src.split(',')[1]),v=>v.charCodeAt(0));
       const img=await createImageBitmap(new Blob([bytes],{type:'image/png'}));
       if(!i){el.width=img.width;el.height=img.height*rows.length}
       el.getContext('2d').drawImage(img,0,i*img.height);
     }
     return el.toDataURL('image/webp',.93);
   },rows);
   if(issues.length)throw Error(issues.join(' '));
   writeFileSync(root+'/'+String(i+1).padStart(2,'0')+'.webp',Buffer.from(data.split(',')[1],'base64'));
   console.log(i+1,item[0]);
 }
}finally{await browser.close()}
