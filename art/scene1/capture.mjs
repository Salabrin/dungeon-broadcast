// Run from the stage with a clean detached main worktree as argument.
import {createServer} from 'vite';
import {execFileSync} from 'node:child_process';
import {writeFileSync} from 'node:fs';
import {resolve,join} from 'node:path';
import assert from 'node:assert/strict';
import puppeteer from 'puppeteer-core';
const out=join(import.meta.dirname,'plan');
process.chdir(resolve(process.argv[2]));
const git=(...args)=>execFileSync('git',args,{encoding:'utf8'}).trim();
const commit=git('rev-parse','HEAD');
assert.equal(commit,'1b6d711f52f8c43eb6b04c621fedd1992af9dfe8');
assert.equal(git('status','--porcelain','--','src','index.html','vite.config.ts'),'');
const server=await createServer({server:{host:'127.0.0.1',port:0}});
await server.listen();
const browser=await puppeteer.launch({executablePath:process.env.CHROME??'C:/Program Files/Google/Chrome/Application/chrome.exe',
  args:['--enable-unsafe-swiftshader'],defaultViewport:{width:1440,height:900}});
try{
 const p=await browser.newPage(),errors=[];
 p.on('pageerror',e=>errors.push(String(e)));
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 const wait=()=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
 await p.goto(server.resolvedUrls.local[0]+'#debug',{waitUntil:'networkidle0'});
 await p.keyboard.press('Backquote');
 await p.waitForSelector('#proving',{visible:true});
 await p.evaluate(()=>{
   document.querySelector('#proving').click();
   document.querySelector('#proving-floor [data-speed="0"]').click();
 });
 await wait();
 const plan=await p.evaluate(async()=>{
   const data=await import('/src/sim/provingFloor.ts');
   const {floorIcon}=await import('/src/ui/floorArt.ts');
   const icons=Object.fromEntries([...new Set(data.items.map(i=>i.look))].filter(k=>k!=='crate').map(def=>
     [def,floorIcon({def}).replace('<svg','<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"')]));
   return {...data,icons,stamp:document.querySelector('#proving-floor footer').textContent};
 });
 assert(plan.stamp.includes(commit.slice(0,7)));
 const views={};
 for(const id of ['s1','s2']){
   if(id==='s2'){
     // The wheel zooms about the cursor. Bounds hold the western margin at -2.
     await p.mouse.move(62,430);
     await p.mouse.wheel({deltaY:Math.log(views.s1.scale/10.07)/.0015});
     await wait();await wait();
   }
   await p.mouse.move(1,1);await wait();
   views[id]=await p.evaluate(async()=>{
     const {sample}=await import('/src/sim/proving.ts'),{RULES}=await import('/src/sim/rules.ts');
     const {state:s,screen}=window.__proving;
     const r=document.querySelector('#proving-floor canvas').getBoundingClientRect();
     const at=({x,y})=>{const q=screen({x,y});return [q.x+r.x,q.y+r.y]};
     const [ox,oy]=at({x:0,y:0}),scale=at({x:1,y:0})[0]-ox;
     const {spaces,lines,solids,items}=await import('/src/sim/provingFloor.ts');
     const people=[s.hero,...s.enemies].map(b=>{
       const {x,y}=sample(b,s.carry/RULES.step);
       return {look:b.look,w:b.w,h:b.h,face:b.face,x,y};
     });
     return {ox,oy,scale,canvas:r.toJSON(),ticks:s.ticks,people,
       screen:{lines:lines.map(l=>[at(l.a),at(l.b)]),solids:solids.map(t=>[at(t),at({x:t.x+t.w,y:t.y+t.h})]),
         actors:[...people,...items].map(t=>[at(t),at({x:t.x,y:t.y-t.h})]),spaces:spaces.map(at)}};
   });
   const {ox,oy,scale,people}=views[id];console.log(id,ox,oy,scale,people.length);
   await p.screenshot({path:join(out,id+'.png')});
 }
 assert.deepEqual(views.s1.people,views.s2.people);
 assert(views.s2.ox+140.6*views.s2.scale<=1440);
 assert.deepEqual(errors,[]);
 writeFileSync(join(out,'floor.json'),JSON.stringify({commit,...plan,views},null,2)+'\n');
}finally{await browser.close();await server.close()}
