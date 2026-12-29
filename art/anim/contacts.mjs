// node contacts.mjs [move] — use the actual offline Parts camera. Each
// exposure is drawn at 3x. Archive even frames at 2x and retain joint strips.
import puppeteer from 'puppeteer-core';
import {existsSync,mkdirSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const chrome='C:/Program Files/Google/Chrome/Application/chrome.exe';
const browser=await puppeteer.launch({protocolTimeout:480000,args:['--disable-accelerated-2d-canvas'],
 executablePath:process.env.CHROME??(existsSync(chrome)?chrome:'/usr/bin/google-chrome')});
const root='sheets/fix2',work='../../artifacts/fix2';
mkdirSync(root,{recursive:true});mkdirSync(work,{recursive:true});
const save=(file,data)=>writeFileSync(file,Buffer.from(data.split(',')[1],'base64'));
try{
 const page=await browser.newPage(),issues=[];
 page.on('pageerror',e=>issues.push(e.message));
 page.on('request',r=>{if(!r.url().startsWith('file:'))issues.push(r.url())});
 await page.setOfflineMode(true);
 await page.setViewport({width:1470,height:1030});
 await page.goto(pathToFileURL(resolve('bench.html')).href);
 const names=await page.evaluate(async()=>{
   playing=false;await loaded;
   document.querySelector('[data-art=parts]').click();
   $('closeup').click();
   return [...Object.keys(moves),'sequence'];
 });
 for(const name of names){
   if(process.argv[2]&&!process.argv.slice(2).includes(name))continue;
   const n=await page.evaluate(name=>{
     choose(name,true,false);playing=false;
     const n=current().frames;
     const keys=name==='sequence'?[125,234,449,593,808,1317,1626,1672]:current().keys;
     const joints=['nape','shoulder','hip',...sides.flatMap(s=>['Shoulder','Elbow','Wrist','Hip','Knee','Ankle'].map(k=>s+k))];
     const ctx=(w,h)=>{
       const el=document.createElement('canvas');el.width=w;el.height=h;
       const c=el.getContext('2d');c.fillStyle=ink;c.fillRect(0,0,w,h);return c;
     };
     const strips=Object.fromEntries(joints.map(id=>[id,ctx(260*keys.length,520)]));
     const large=ctx(2080,1690);
     window.batch=(first,coat)=>{
       const end=Math.min(n,first+32),cols=4,rows=Math.ceil((end-first)/8);
       options.coat=coat;
       // Use a fixed cell scale. Only the crop follows the action.
       const w=['swing','sequence','draw','stow'].includes(name)?1160:730,h=1120;
       const sheet=ctx(w*cols,h*rows);
       const preview=ctx(8*220,Math.ceil((end-first)/8)*260);
       for(let f=first;f<end;f++){
         clock=f;
         const raw=visible(),{p}=project(raw);
         draw(large,2080,1690,1080,raw,options);
         const scale=1080/H;
         const sign=raw.q.facing===-1?-1:1;
         const [cx,cy]=wholeCentre(p);
         const centre=pt=>[1040+sign*(pt[0]-cx)*scale,845-(pt[1]-cy)*scale];
         const xs=[p.nearGrip,p.farGrip,p.tip,p.butt,p.head,p.nearToe,p.farToe].map(pt=>centre(pt)[0]);
         const offset=Math.max(0,Math.min(2080-w*1.5,(Math.max(...xs)+Math.min(...xs)-w*1.5)/2));
         const j=f-first;
         if(!(f%2)){
           const x=j/2%cols*w,y=Math.floor(j/2/cols)*h;
           sheet.drawImage(large.canvas,offset,0,w*1.5,h*1.5,x,y,w,h);
           sheet.fillStyle='#acf1db';sheet.font='19px monospace';
           sheet.fillText(name+' F'+f+(coat?'':' off'),x+12,y+26);
         }
         const x=j%8*220,y=Math.floor(j/8)*260;
         preview.drawImage(large.canvas,Math.min(660,Math.max(0,offset+(w*1.5-1420)/2)),0,1420,1678,x,y,220,260);
         preview.fillStyle='#fff';preview.fillText(f,x+4,y+12);
         const col=keys.indexOf(f);
         if(col!==-1)for(const id of joints){
           const [x,y]=centre(p[id]),g=strips[id];
           g.drawImage(large.canvas,x-130,y-130,260,260,col*260,coat?0:260,260,260);
           g.fillStyle='#fff';g.font='13px monospace';
           g.fillText(id+' F'+f+(coat?'':' off'),col*260+4,coat?15:275);
         }
       }
       return {end,sheet:sheet.canvas.toDataURL('image/webp',.83),preview:preview.canvas.toDataURL('image/png')};
     };
     window.strips=()=>Object.fromEntries(joints.map(id=>[id,strips[id].canvas.toDataURL('image/webp',.90)]));
     return n;
   },name);
   const folder=root+'/'+name;
   mkdirSync(folder,{recursive:true});
   let count=0;
   for(const coat of [true,false])for(let first=0;first<n;first+=32){
     const {end,sheet,preview}=await page.evaluate((first,coat)=>window.batch(first,coat),first,coat);
     const tag=(coat?'on':'off')+'-'+String(first).padStart(4,'0');
     save(folder+'/'+tag+'.webp',sheet);
     save(work+'/'+name+'-'+tag+'.png',preview);
     count+=end-first;
   }
   const strips=await page.evaluate(()=>window.strips());
   for(const [id,data] of Object.entries(strips))save(folder+'/joint-'+id+'.webp',data);
   if(count!==2*n||Object.keys(strips).length!==15||issues.length)throw Error('capture '+issues.slice(0,2));
   console.log(name,count,'stepped',2*Math.ceil(n/2),'archived',Object.keys(strips).length,'strips');
 }
}finally{await browser.close()}
