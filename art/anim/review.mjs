import puppeteer from 'puppeteer-core';
import {existsSync,writeFileSync,readFileSync} from 'node:fs';
const url=p=>new URL(p,import.meta.url);
const windows='C:/Program Files/Google/Chrome/Application/chrome.exe';
const browser=await puppeteer.launch({args:['--disable-accelerated-2d-canvas'],executablePath:process.env.CHROME??(existsSync(windows)?windows:'/usr/bin/google-chrome')});
const issues=[];
try {
 const page=await browser.newPage();
 page.on('console',m=>{if(['warning','error'].includes(m.type()))issues.push(m.text())});
 page.on('request',r=>{if(!r.url().startsWith('file:'))issues.push(r.url().slice(0,100))});
 page.on('pageerror',e=>issues.push(e.message));
 await page.setViewport({width:1240,height:948});
 await page.setOfflineMode(true);
 await page.goto(url('bench.html').href);
 await page.evaluate(async()=>{playing=false; await loaded});
 const save=(path,data)=>writeFileSync(url(path),Buffer.from(data.split(',')[1],'base64'));
 const sheet=async(list,cols,size=220,art='parts',width=1.08)=>page.evaluate(({list,cols,size,art,width})=>{
   const el=document.createElement('canvas'),c=el.getContext('2d');
   const w=Math.round(size*width),h=Math.round(size*1.4);
   el.width=w*cols;el.height=h*Math.ceil(list.length/cols);
   const frames=scene(options).frames;
   camera(frames);
   for(const [i,[name,f,coat=true,armed=false]] of list.entries()){
     const pose=name==='sequence'?onPath(frames,f,coat):dressed(name,f,3,true,coat,armed);
     if(name==='climb')pose.q.ladder=true;
     c.save();c.translate(i%cols*w,Math.floor(i/cols)*h);
     draw(c,w,h,size,pose,{...options,art,coat,armed,compare:false});
     c.fillStyle='#aed6cb';c.font='12px monospace';
     c.fillText(name+' '+f+(coat?'':' off')+(armed?' armed':''),6,17);
     c.restore();
   }
   return el.toDataURL();
 },{list,cols,size,art,width});
 if(process.argv.includes('preview')){
   await page.click('[data-art=pair]');
   await page.click('[data-move=swing]');
   await page.evaluate(()=>seek(52));
   await page.screenshot({path:'sheets/bench-a2.png',fullPage:true});
 } else if(process.argv.includes('frames')){
   for(const [name,keys] of Object.entries(await page.evaluate(()=>exposures))){
     save('sheets/frames-'+name+'.png',await sheet(keys.map(f=>[name,f]),name==='idle'?2:4,285,'frames',name==='swing'?1.55:1));
   }
 } else if(process.argv.includes('guides')){
   for(const [n,name,keys] of [
     ['rest','idle',[0,140]],['stride','walk',[0,12,24,36]],['step','walk',[48,60,72,84]],
     ['load','swing',[0,17,38,48]],['blow','swing',[52,64,74,120]]
   ]){
     const data=await page.evaluate(({name,keys})=>{
       const el=document.createElement('canvas'),c=el.getContext('2d');
       const w=name==='swing'?760:420,h=610;
       el.width=2*w;el.height=h*keys.length/2;
       c.fillStyle='#808080';c.fillRect(0,0,el.width,el.height);
       keys.forEach((f,i)=>{
         const pose=project(dressed(name,f));
         c.save();c.translate((i%2+.5)*w-(name==='swing'?105:0),Math.floor(i/2)*h+570);
         c.scale(1,-1);figure(c,pose,false);c.restore();
       });
       return el.toDataURL();
     },{name,keys});
     save('source/guide-'+n+'.png',data);
   }
 } else if(process.argv.includes('audit')){
   const {result,picture}=await page.evaluate('('+readFileSync(url('audit.js'),'utf8').trim()+')()');
   save('sheets/reassembly.png',picture);
   console.log(JSON.stringify(result));
 } else if(process.argv.includes('quick')){
   save('quick.png',await sheet([['idle',0],['idle',0,false],['walk',16],['pivot',19],['run',7],['turn',44],['swing',52],['climb',31]],4,290,'parts',1.35));
 } else {
   const stats=await page.evaluate(()=>{
     const frames=scene(options).frames;
     let samples=0, max=0;
     const ctx=document.createElement('canvas').getContext('2d');
     for(const coat of [false,true])for(const name of ['sequence',...Object.keys(moves)]){
       const n=name==='sequence'?frames.length:timing(name,3).frames;
       for(let i=0;i<n;i++){
         const pose=project(name==='sequence'?onPath(frames,i,coat):dressed(name,i,3,true,coat));
         parts(ctx,pose,false,false);
         const {torso,head}=paintedViews(pose);
         max=Math.max(max,Math.abs(torso-head)*45);
         samples++;
       }
     }
     return {samples,max};
   });
   console.log(stats);
 }
 if(issues.length)throw Error(issues.slice(0,5).join(' '));
}finally{await browser.close()}
