// A chronological loupe for the 6 px joint test. Run from art/anim.
// 24 x 24 cells show the full 12 px diameter at two times bench scale.
// Within each frame read left to right, coat on then off. Each column
// of frames runs top to bottom. Labels in contacts.mjs provide context.
import puppeteer from 'puppeteer-core';
import {existsSync,mkdirSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const dir='../../artifacts/fix2/sockets/';
mkdirSync(dir,{recursive:true});
const windows='C:/Program Files/Google/Chrome/Application/chrome.exe';
const browser=await puppeteer.launch({protocolTimeout:480000,args:['--disable-accelerated-2d-canvas'],
 executablePath:process.env.CHROME??(existsSync(windows)?windows:'/usr/bin/google-chrome')});
try{
 const page=await browser.newPage(),issues=[];
 page.on('pageerror',e=>issues.push(e.message));
 page.on('request',r=>{if(!r.url().startsWith('file:'))issues.push(r.url())});
 await page.setOfflineMode(true);
 await page.goto(pathToFileURL(resolve('bench.html')).href);
 const clips=await page.evaluate(async()=>{
   playing=false;await loaded;
   document.querySelector('[data-art=parts]').click();
   $('closeup').click();
   const cells=['nape','shoulder','hip',...sides.flatMap(s=>['Shoulder','Elbow','Wrist','Hip','Knee','Ankle'].map(k=>s+k))];
   const live=document.createElement('canvas');
   live.width=2080;live.height=1690;
   const c=live.getContext('2d',{willReadFrequently:true});
   // Take pivots from the same drawing as the visible pixels.
   const original=parts;
   let pins;
   const record=(s,k,m,rect,meta)=>{pins=meta.pins};
   parts=(ctx,pose,guide,tiny,trace,neutral,opts)=>original(ctx,pose,guide,tiny,ctx===c?record:trace,neutral,opts);
   window.inspectSockets=(name,start)=>{
     choose(name,true,false);playing=false;
     const end=Math.min(current().frames,start+128);
     const el=document.createElement('canvas');
     el.width=(end-start<=64?1:2)*768;el.height=Math.min(end-start,64)*24;
     const g=el.getContext('2d');
     g.fillStyle='#182832';g.fillRect(0,0,el.width,el.height);
     for(let f=start;f<end;f++){
       const at=(f-start)%64, x=f-start>=64?768:0;
       g.fillStyle=at%8?'#acb6bd':'#ffbc79';g.font='11px monospace';
       g.fillText(f,x+2,24*at+16);
       for(const coat of [true,false]){
         clock=f;options.coat=coat;pins=null;
         draw(c,2080,1690,1080,visible(),options);
         cells.forEach((id,i)=>{
           const [u,v]=pins[id].map(Math.round);
           if(u<18||v<18||u>2062||v>1672)throw Error(name+' F'+f+' '+id);
           g.drawImage(live,u-18,v-18,36,36,x+(coat?32:400)+24*i,24*at,24,24);
         });
       }
     }
     return {end,data:el.toDataURL()};
   };
   return Object.fromEntries([...Object.keys(moves),'sequence'].map(n=>{choose(n,true,false);return [n,current().frames]}));
 });
 for(const [name,n] of Object.entries(clips)){
   if(process.argv[2]&&!process.argv.slice(2).includes(name))continue;
   for(let start=0;start<n;start+=128){
     const {end,data}=await page.evaluate((n,f)=>window.inspectSockets(n,f),name,start);
     writeFileSync(dir+name+'-'+start+'.png',Buffer.from(data.split(',')[1],'base64'));
     console.log(name,start,end-1,30*(end-start));
   }
 }
 if(issues.length)throw Error(issues.join(' '));
}finally{await browser.close()}
