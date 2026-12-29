import puppeteer from 'puppeteer-core';
import {readFileSync,writeFileSync} from 'node:fs';
import {build,data} from './layout.mjs';
import assert from 'node:assert/strict';
const file=n=>new URL(n,import.meta.url);
const src=n=>'data:image/png;base64,'+readFileSync(file(n+'.png'),'base64');
const write=(n,url)=>writeFileSync(file(n+'.png'),Buffer.from(url.split(',')[1],'base64'));
const images=Object.fromEntries(['s1','s2','s1-2x','plan/s1','plan/s2','checks/master'].map(n=>[n,src(n)]));
const browser=await puppeteer.launch({executablePath:process.env.CHROME??'C:/Program Files/Google/Chrome/Application/chrome.exe'});
try{
 const page=await browser.newPage();
 await page.goto(file("checks/motion-s1.json").href);
 await page.evaluate(async images=>{
   window.art={};for(const [key,url] of Object.entries(images)){
     const im=new Image();im.src=url;await im.decode();art[key]=im;
   }
   window.canvas=(width,height)=>{const c=Object.assign(document.createElement('canvas'),{width,height}).getContext('2d');
     c.imageSmoothingQuality='high';return c};
 },images);
 for(const id of ['s1','s2']){
   const view=data.views[id],scene=build(id);
   const overlay=await page.evaluate(({view,scene,id})=>{
     const c=canvas(1440,900),{ox,oy,scale:s,screen}=view;
     c.drawImage(art[id],0,0);
     c.globalAlpha=.24;c.drawImage(art['plan/'+id],0,50,1440,802,0,50,1440,802);c.globalAlpha=1;
     const line=(x,y,u,v)=>{c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()};
     // The capture side comes directly from screen(), including the canvas offset.
     c.strokeStyle='#72ecf5b0';c.lineWidth=1;
     for(const [[l,t],[r,b]] of screen.solids)c.strokeRect(l,t,r-l,b-t);
     c.strokeStyle='#71ffff';c.lineWidth=1.6;
     for(const {i,kind} of scene.edges){
       const [[x,y],[u,v]]=screen.lines[i];
       if(kind==='door')c.strokeRect(x,y-2.2*s,u-x,2.2*s);
       else if(kind==='ladder'||kind==='hatch')for(const d of [-.44,.44])line(x+s*d,y,u+s*d,v);
       else line(x,y,u,v);
     }
     c.lineWidth=1;c.strokeStyle='#ff659c';
     for(const p of scene.parts.filter(p=>p.body)){
       const [[x,y],[u,v]]=screen.actors[p.actor];
       c.strokeRect(x-p.w*s/2,v,p.w*s,y-v);
       line(x-3,y,x+3,y);line(x,y-3,x,y+3);
     }
     // Independent scene coordinates. Gold dashes should run down cyan edges.
     c.setLineDash([4,4]);c.strokeStyle='#ffcf60';c.lineWidth=1.05;
     for(const p of scene.parts){
       const x=ox+p.x*s,y=oy+p.y*s,w=p.w*s,h=p.h*s;
       if(['doorway','masonry'].includes(p.kind))c.strokeRect(x,y,w,h);
       if(['deck','bridge','slab'].includes(p.kind)){
         if(p.kind==='slab'&&p.arrival!=null){
           const u=ox+s*p.arrival;line(x,y,u-.55*s,y);line(u+.55*s,y,x+w,y);
         }else line(x,y,x+w,y);
       }
       if(p.kind==='stringer')line(p.flip?x+w:x,y,p.flip?x:x+w,y+h);
       if(p.kind==='ladder'){line(x,y,x,y+h);line(x+w,y,x+w,y+h)}
       if(p.body){c.fillStyle='#fff096';for(const j of [y,y+h])c.fillRect(x+w/2-1.4,j-1.4,2.8,2.8)}
     }
     c.fillStyle='#f6edd9';c.font='bold 22px Arial';c.fillText(id.toUpperCase()+'   /   Registration at 1440 × 900',44,65);
     c.font='17px Arial';
     for(const [x,color,label] of [[44,'#71ffff','Game edges'],[200,'#ff659c','Game bodies and items'],[440,'#ffcf60','Painted plan and figure centres']]){
       c.fillStyle=color;c.fillRect(x,89,14,14);c.fillText(label,x+23,102);
     }
     return c.canvas.toDataURL();
   },{view,scene,id});
   write('checks/overlay-'+id,overlay);
 }
 const sheet=await page.evaluate(()=>{
   const c=canvas(2592,2390);
   const text=(str,x,y,size,bold=false,col='#f5eddb')=>{
     c.font=(bold?'bold ':'')+size+'px Arial';c.fillStyle=col;c.fillText(str,x,y);
   };
   c.fillStyle='#1b202a';c.fillRect(0,0,2592,2390);
   text('THE PROVING FLOOR',50,82,56,true);
   text('ART.C2    /    SCENE 01',2125,76,32,true,'#e8b86b');
   text('MAIN    /    1b6d711',50,147,26,true,'#b0c1ce');
   text('PAINTED    /    SAME CAMERA',1312,147,26,true,'#e8b86b');
   for(const [i,id] of ['s1','s2'].entries()){
     const y=168+i*833;
     for(const [j,key] of ['plan/'+id,id].entries())c.drawImage(art[key],50+1262*j,y,1232,770);
     text(i?'S2    /    Hall and barracks      ·      10.07 px per step':'S1    /    Entry      ·      30.75 px per step',50,y+810,27,true);
   }
   const details=[
     ['01    Door in section',439,614,101,123,330],
     ['02    Stone hatch',633,464,128,155,330],
     ['03    Barracks meet the hall',70.3,-5.52,28,15,752],
     ['04    The veteran',215,620,92,112,330],
     ['05    Edge of the cut',452,374,181,145,500]
   ];
   let x=50;
   for(const [i,[label,u,v,w,h,W]] of details.entries()){
     const mult=i===2?61.5:2,l=i===2?70:0,t=i===2?1050:0,H=W*h/w;
     c.drawImage(art[i===2?'checks/master':'s1-2x'],l+(u-w/2)*mult,t+(v-h/2)*mult,w*mult,h*mult,x,1849+(404-H)/2,W,H);
     text(label,x,2304,26,true,'#e8b86b');x+=W+62;
   }
   text('Details from the close master. The join uses the same painting beyond the right edge of S1.',50,2356,25,false,'#b0c1ce');
   return c.canvas.toDataURL();
 });
 write('pick-scene1',sheet);
 if(process.argv.includes('--decode')){
   const movie=readFileSync(file('loop-s1.webp'),'base64');
   const result=await page.evaluate(async raw=>{
     const d=new ImageDecoder({type:'image/webp',data:Uint8Array.fromBase64(raw)});
     await d.tracks.ready;
     const n=d.tracks.selectedTrack.frameCount,c=canvas(1200,750),strip=canvas(1200,3*250);
     const views=[];
     let duration=0;
     for(let i=0;i<n;i++){
       const {image:f}=await d.decode({frameIndex:i});
       c.drawImage(f,0,0);duration+=f.duration;
       if(i%28===0)strip.drawImage(f,0,0,1200,750,0,(i/28)*187.5,300,187.5);
       // Locate the western roof corner along each decoded frame.
       const a=c.getImageData(270,290,185,11).data;
       let x=-1;
       for(let u=0;u<185;u++){
         let sum=0;
         for(let j=0;j<11;j++)sum+=a[4*(185*j+u)+1];
         if(sum/11>40){x=270+u;break}
       }
       views.push({x,w:f.displayWidth,h:f.displayHeight,duration:f.duration});
       if([0,28,84].includes(i))strip.drawImage(f,0,241,1200,314,300,[0,28,84].indexOf(i)*250,900,235.5);
       f.close();
     }
     return {n,duration,views,strip:strip.canvas.toDataURL()};
   },movie);
   write('checks/decoded',result.strip);delete result.strip;
   const motion=JSON.parse(readFileSync(file('checks/motion-s1.json')));
   const errors=result.views.map(({x},i)=>Math.abs(x-result.views[0].x+motion.samples[i].pan*1200/2880));
   result.maxDrift=Math.max(...errors);
   console.log(result.n,result.duration,result.maxDrift);
   writeFileSync(file('checks/decode.json'),JSON.stringify(result,null,2)+'\n');
   assert.equal(result.n,112);assert.equal(result.duration,7000000);assert(result.maxDrift<=2);
 }
}finally{await browser.close()}
