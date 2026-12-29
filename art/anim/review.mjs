import puppeteer from 'puppeteer-core';
import {existsSync,writeFileSync,readFileSync,mkdirSync} from 'node:fs';
const url=p=>new URL(p,import.meta.url);
const windows='C:/Program Files/Google/Chrome/Application/chrome.exe';
const browser=await puppeteer.launch({protocolTimeout:3600000,args:['--disable-accelerated-2d-canvas'],executablePath:process.env.CHROME??(existsSync(windows)?windows:'/usr/bin/google-chrome')});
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
 mkdirSync(url('sheets/fix5/'),{recursive:true});
 const save=(path,data)=>writeFileSync(url(path),Buffer.from(data.split(',')[1],'base64'));
 const sheet=async(list,cols,size=220,art='parts',width=1.08)=>page.evaluate(({list,cols,size,art,width})=>{
   const el=document.createElement('canvas'),c=el.getContext('2d');
   const w=Math.round(size*width),h=Math.round(size*1.4);
   const label=size===60?22:0;
   el.width=w*cols;el.height=(h+label)*Math.ceil(list.length/cols);
   c.fillStyle=ink;c.fillRect(0,0,el.width,el.height);
   const frames=scene(options).frames;
   camera(frames);
   for(const [i,[name,f,coat=true,armed=false]] of list.entries()){
     const pose=name==='sequence'?onPath(frames,f,coat):dressed(name,f,3,true,coat,armed);
     if(name==='climb')pose.q.ladder=true;
     c.save();c.translate(i%cols*w,Math.floor(i/cols)*(h+label)+label);
     draw(c,w,h,size,pose,{...options,art,coat,armed,compare:false});
     c.fillStyle='#aed6cb';c.font='12px monospace';
     if(size>12)c.fillText(name+' '+f+(coat?'':' off')+(armed?' armed':''),6,17-label);
     c.restore();
   }
   return el.toDataURL();
 },{list,cols,size,art,width});
 if(process.argv.includes('flip')){
   const result=await page.evaluate(()=>{
     document.querySelector('[data-art=parts]').click();
     if(!quickTurn||timing('pivot').frames!==24)throw Error('flip default');
     const frames=scene(options).frames;
     camera(frames);
     const start=frames.findIndex(q=>q.quick&&q.t===0);
     const canvas=document.createElement('canvas');
     canvas.width=1200;canvas.height=960;
     const ctx=canvas.getContext('2d'),paint=parts;
     let direction,head,body,count=0;
     parts=(c,p,g,t,trace,neutral,o)=>paint(c,p,g,t,(role,key,m,r,meta)=>{
       if(meta.id==='vest'){direction=Math.sign(m.a);body=meta.view}
       if(meta.id==='head')head=meta.view;
     },neutral,o);
     for(const coat of [true,false])for(const flip of [true,false])for(const seq of [true,false]){
       for(let i=0;i<(seq?frames.length-start:24);i++){
         const pose=seq?onPath(frames,start+i,coat):dressed('pivot',i,3,true,coat,false);
         direction=0;
         draw(ctx,1200,960,360,pose,{...options,coat,flip});
         if(direction!==(flip?-1:1)*(i>=4?-1:1)||i===3&&head===body)
           throw Error('painted facing '+[seq,coat,flip,i,direction,head,body]);
         count++;
       }
     }
     $('turnFlip').click();
     if(quickTurn||timing('pivot').frames!==40)throw Error('drawn comparison');
     return {count,start,length:frames.length};
   });
   console.log('Flip and walk',result);
 } else if(process.argv.includes('fix5')){
   const dir='sheets/fix5/';
   await page.evaluate(()=>document.querySelector('[data-art=parts]').click());
   const tiny=await page.evaluate(()=>[true,false].map(coat=>{
     function mask(f){
       const canvas=document.createElement('canvas');
       canvas.width=48;canvas.height=32;
       const c=canvas.getContext('2d',{willReadFrequently:true});
       c.translate(24,22);c.scale(12/H,-12/H);
       parts(c,project(dressed('idle',f,2,true,coat)),false,true);
       return Array.from(c.getImageData(0,0,48,32).data).filter((_,i)=>i%4===3).map(a=>a>=128);
     }
     const a=mask(0),b=mask(110);
     const union=a.filter((v,i)=>v||b[i]).length,changed=a.filter((v,i)=>v!==b[i]).length;
     return {coat,union,changed,percent:100*changed/union};
   }));
   console.log('Idle at 12px',tiny);
   if(tiny.some(t=>!(t.percent>=10)))process.exitCode=1;
   const keys=await page.evaluate(()=>Object.fromEntries(Object.keys(moves).map(name=>[name,timing(name,3).keys])));
   const cases=Object.entries(keys).flatMap(([n,frames])=>frames.map(f=>[n,f]));
   cases.push(...[0,57,66,74,80,100].map(f=>['idle',f,true,true]));
   for(const coat of [true,false])for(const size of [12,60])
     save(dir+'all-'+size+(coat?'-on':'-off')+'.png',await sheet(cases.map(([n,f,,armed])=>[n,f,coat,armed]),8,size,'parts',size===60?2.4:5));
   console.log('key poses',cases.length);
   for(const id of ['physics','turnFlip']){
     const [a,b]=await page.evaluate(id=>{
       choose(id==='physics'?'run':'pivot',true,false);playing=false;seek(id==='physics'?18:20);
       const take=()=>$('study').toDataURL();
       const a=take();$(id).click();const b=take();$(id).click();
       if(a===b||take()!==a)throw Error(id+' replay');
       return [a,b];
     },id);
     save(dir+id+'-default.png',a);save(dir+id+'-alternate.png',b);
   }
   await page.evaluate(()=>{choose('run',true,false);seek(18);$('compare').click()});
   await page.screenshot({path:dir+'compare.png',fullPage:true});
   await page.evaluate(()=>{$('compare').click();$('layers').click();$('focusPart').value='near';$('focusPart').onchange()});
   await page.screenshot({path:dir+'depth.png',fullPage:true});
   console.log('FIX-5 previews, browser issues',issues.length);
 } else if(process.argv.includes('fix1')){
   const dir='sheets/fix1/';
   const range=(a,b)=>Array.from({length:b-a+1},(_,i)=>i+a);
   const rows=(name,keys,coat=true)=>keys.map(f=>[name,f,coat]);
   const keys=await page.evaluate(()=>Object.fromEntries(Object.keys(moves).map(name=>[name,timing(name,3).keys])));
   keys.walk=[0,12,24,32,34,36,48,60,72,80,82,84];
   keys.pivot=[0,4,9,15,17,18,19,20,21,22,25,39];
   for(const coat of [true,false]){
     const saveSheet=async(label,list,cols,width,size=360)=>save(dir+label+(coat?'-on':'-off')+'.png',
       await sheet(list,cols,size,'parts',width));
     await saveSheet('stride',[['idle',0,coat],...rows('walk',[24,34,82],coat)],4,.92);
     await saveSheet('swing',rows('swing',[38,52,74],coat),3,1.94);
     await saveSheet('turns',[...rows('pivot',range(17,22),coat),...rows('turn',[45,60,80],coat)],3,.95);
     await saveSheet('exit',rows('sequence',range(1616,1640),coat),5,1.12);
     const all=Object.entries(keys).flatMap(([name,list])=>rows(name,list,coat));
     all.push(...[0,57,66,74,80,100].map(f=>['idle',f,coat,true]));
     for(const size of [60,12])await saveSheet('all-'+size,all,8,size===60?2.4:5,size);
   }
   {
     save(dir+'eyes.png',await sheet([...rows('turn',[12,15,17,22]),...rows('pivot',[0,3,5,9])],4,360,'parts',.88));
     const rest=['run','climb','draw','stow','flinch'].flatMap(n=>rows(n,keys[n]));
     save(dir+'other.png',await sheet(rest,6,182,'parts',1.44));
   }
   await page.click('[data-art=parts]');
   await page.click('[data-move=swing]');
   await page.click('#compare');
   await page.evaluate(()=>{playing=false;seek(52)});
   await page.screenshot({path:dir+'compare.png',fullPage:true});
   // Repeat the ART.A1 map-scale idle silhouette test for the painted body.
   const tiny=await page.evaluate(()=>[true,false].map(coat=>{
     function mask(f){
       const canvas=document.createElement('canvas');
       canvas.width=48;canvas.height=32;
       const c=canvas.getContext('2d',{willReadFrequently:true});
       c.translate(24,22);c.scale(12/H,-12/H);
       parts(c,project(dressed('idle',f,2,true,coat)),false,true);
       return Array.from(c.getImageData(0,0,48,32).data).filter((_,i)=>i%4===3).map(a=>a>=128);
     }
     const a=mask(0),b=mask(110);
     const union=a.filter((v,i)=>v||b[i]).length,changed=a.filter((v,i)=>v!==b[i]).length;
     return {coat,union,changed,percent:100*changed/union};
   }));
   console.log('Parts Idle 12px F0 vs F110',tiny);
   if(tiny.some(t=>!(t.percent>=10)))process.exitCode=1;
   console.log('Saved FIX-1 contacts, browser issues',issues.length);
 } else if(process.argv.includes('live')){
   const report=await page.evaluate(async()=>{
     const runs=[];
     for(const [art,coat] of [['parts',true],['parts',false],['pair',true]]){
       document.querySelector('[data-art="'+art+'"]').click();
       if(options.coat!==coat)$('coat').click();
       choose('sequence',true,false);
       $('play').click();
       const started=performance.now(),seen=new Set(),clips=new Set();
       while(playing){
         await new Promise(requestAnimationFrame);
         seen.add(+$('scrub').value);clips.add(visible().q.name);
         if(performance.now()-started>48000)throw Error('timed out');
       }
       if(+$('scrub').value!==route.length-1||clips.size!==Object.keys(moves).length)throw Error('incomplete');
       runs.push({art,coat,seen:seen.size,end:route.length-1,seconds:(performance.now()-started)/1000});
     }
     return runs;
   });
   console.log(report);
 } else if(process.argv.includes('slide')){
   console.log(JSON.stringify(await page.evaluate('('+readFileSync(url('slide.js'),'utf8').trim()+')()')));
 } else if(process.argv.includes('carry')){
   const report=await page.evaluate(()=>{
     document.querySelector('[data-art=parts]').click();
     const c=document.createElement('canvas').getContext('2d');
     const frames=scene(options).frames,k=360/H,result={};
     c.setTransform(k,0,0,-k,0,0);
     for(const weapon of Object.keys(paper.carry.weapons)){
       const spec=paper.carry.weapons[weapon];
       const row=result[weapon]={draws:0,views:Array(5).fill(0),offset:0,angle:0,errors:0,exchange:[]};
       for(const name of [...Object.keys(moves),'sequence']){
         const n=name==='sequence'?frames.length:timing(name,3).frames;
         for(const coat of [true,false])for(let i=0;i<n;i++){
           const pose=partsPose(name==='sequence'?onPath(frames,i,coat):dressed(name,i,3,true,coat,false));
           const exchange=name==='draw'&&i===21||name==='stow'&&i===35;
           if(pose.q.inHand&&!(weapon==='stick'&&exchange))continue;
           if(name==='climb')pose.q.ladder=true;
           let club,vest,view,order=[];
           parts(c,pose,false,false,(role,key,m,[x,y,w,h],meta)=>{
             order.push(meta.id);
             const at=([u,v])=>[m.a*(x+u*w)+m.c*(y+v*h)+m.e,m.b*(x+u*w)+m.d*(y+v*h)+m.f];
             if(meta.id==='club'){
               club=at;
               if(key!==(weapon==='stick'?'club':weapon))row.errors++;
             }
             if(meta.id==='vest'){vest=at;view=meta.view}
           },false,{...options,art:'parts',physics:true,weapon});
           const a=club(spec.carry),mount=paper.carry.views[Math.min(view,4-view)];
           const b=vest(mount.anchor);
           const delta=Math.hypot(a[0]-b[0],a[1]-b[1]);
           const angle=at=>{const [x,y]=at([.5,0]),[u,v]=at([.5,1]);return Math.atan2(v-y,u-x)/rad};
           const err=Math.abs(mod(angle(club)-angle(vest)+paper.views[view].sign*mount.angle,360)-180);
           if(exchange){row.exchange.push({name,i,coat,delta,err});continue}
           row.draws++;row.views[view]++;
           row.offset=Math.max(row.offset,delta);row.angle=Math.max(row.angle,err);
           if(delta>2||err>6.001||order.indexOf('club')!==1||order[0]!=='keeperBack'||order[2]!=='keeperFront')row.errors++;
         }
       }
     }
     return result;
   });
   console.log(JSON.stringify(report));
   if(Object.values(report).some(v=>v.errors))process.exitCode=1;
 } else if(process.argv.includes('whole')){
   const count=await page.evaluate(()=>{
     document.querySelector('[data-art=parts]').click();
     $('closeup').click();
     const ids=['coat','twos','effects','bones','ghosts','flip','armed','compare','layers','physics','turnFlip'];
     let count=0;
     for(const name of [...Object.keys(moves),'sequence'])for(const frame of
       name==='swing'?[34,36,38,52]:name==='sequence'?[792,808,1626]:[0]){
       for(const live of [false,true])for(const id of ids){
         playing=false;choose(name,true,false);seek(frame);playing=live;
         $(id).click();render();$(id).click();count++;
       }
     }
     playing=false;
     return count;
   });
   console.log('whole camera cases', count,'browser issues',issues.length);
 } else if(process.argv.includes('controls')){
   page.on('console',m=>{if(m.type()==='info')console.log(m.text())});
   const counts=await page.evaluate(index=>{
     const selected=['sequence',...Object.keys(moves)].filter((n,j)=>!Number.isInteger(index)||j%6===index);
     const states=['mannequin','parts','frames','pair'];
     const ids=['coat','twos','effects','bones','ghosts','flip','armed','compare'];
     let pairs=0,changes=0;
     const view=art=>document.querySelector('[data-art="'+art+'"]').click();
     for(const name of selected)for(const live of [false,true]){
       console.info('matrix '+name+' '+live);
       for(const art of states){
         view(art);
         const keys=art==='parts'?[...ids,'closeup','layers','physics','turnFlip']:art==='mannequin'?ids:ids.slice(0,-1);
         for(const [i,a] of keys.entries())for(const b of keys.slice(0,i)){
           playing=false;choose(name,true,false);seek(name==='sequence'?1619:current().keys[2]);
           playing=live;
           $(a).click();$(b).click();render();
           $(b).click();$(a).click();
           pairs++;
         }
         for(const id of keys){
           playing=false;choose(name,true,false);playing=live;
           $(id).click();view(states[(states.indexOf(art)+1)%4]);view(art);
           if(id!=='compare')$(id).click();
           changes++;
         }
       }
     }
     playing=false;
     for(const pace of [2,3,4]){
       $('paceRun').value=pace;$('paceRun').onchange({target:$('paceRun')});
       choose('run',true,false);seek(11);
     }
     let focusPairs=0,menu=0;
     view('parts');
     for(const name of selected)for(const live of [false,true]){
       console.info('focus '+name+' '+live);
       choose(name,true,false);playing=live;
       const select=$('weapon');
       if(select.options.length!==5)throw Error('missing put-away weapon');
       for(const w of select.options){
         select.value=w.value;select.dispatchEvent(new Event('change'));
         if(options.weapon!==w.value)throw Error('menu failed');
         for(const id of [...ids,'closeup','physics','turnFlip','layers']){
           $(id).click();render();$(id).click();menu++;
         }
       }
       select.value='stick';select.dispatchEvent(new Event('change'));
       for(const option of $('focusPart').options){
         $('focusPart').value=option.value;$('focusPart').onchange();
         for(const id of [...ids,'layers','physics','turnFlip']){
           $(id).click();render();$(id).click();focusPairs++;
         }
       }
     }
     if(options.closeup)$('closeup').click();
     let seed=20261229;
     const random=n=>Math.floor(((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)*n);
     const buttons=[...document.querySelectorAll('button')].filter(b=>b.id!=='play');
     for(let i=0;i<220;i++){
       playing=true;
       const enabled=buttons.filter(b=>!b.hidden&&!b.disabled);
       enabled[random(enabled.length)].click();
       if(i%10===0)window.dispatchEvent(new KeyboardEvent('keydown',{key:i%20?'ArrowLeft':'ArrowRight'}));
       render();
     }
     playing=false;
     return {pairs,changes,focusPairs,menu,presses:220,arrows:22};
   },Number(process.argv[3]));
   console.log(counts,'browser issues',issues.length);
 } else if(process.argv.includes('sheets')){
   const lists=await page.evaluate(()=>Object.fromEntries(Object.keys(moves).map(name=>[name,timing(name,3).keys])));
   lists.walk=[0,12,24,32,34,36,48,60,72,78,82,86];
   lists.pivot=[0,6,11,14,16,18,19,20,21,22,23,25,26,28,32,39];
   lists.sequence=[0,128,220,250,452,596,698,808,971,1114,1328,1440,1609,1614,1619,1624,1629,1634,1644,1652,1669,1701,1750,1812];
   lists.armed=[0,57,66,74,80,100,140,185];
   for(const [n,keys] of Object.entries(lists)){
     const armed=n==='armed',name=armed?'idle':n;
     const rows=keys.map(f=>[name,f,true,armed]);
     save('sheets/parts-'+n+'.png',await sheet(rows,4,210,'parts',['sequence','swing','draw','stow'].includes(n)?1.56:1.1));
   }
   save('sheets/under.png',await sheet(Object.entries(lists).flatMap(([n,keys])=>keys.slice(2,4).map(f=>[n==='armed'?'idle':n,f,false,n==='armed'])),4,180,'parts',1.56));
   for(const mode of ['parts','frames']){
     const tiny=Object.entries(mode==='parts'?lists:await page.evaluate(()=>exposures)).flatMap(([n,keys])=>keys.map(f=>[n==='armed'?'idle':n,f,true,n==='armed']));
     save('sheets/small-'+mode+'.png',await sheet(tiny,6,60,mode,2.2));
     save('sheets/map-'+mode+'.png',await sheet(tiny,8,12,mode,5));
   }
 } else if(process.argv.includes('preview')){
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
     // Preserve the accepted pre-refinement guides in source/.
     save('sheets/guide-'+n+'.png',data);
   }
 } else if(process.argv.includes('audit')){
   await page.evaluate(()=>document.querySelector('[data-art=parts]').click());
   const {result,picture}=await page.evaluate('('+readFileSync(url('audit.js'),'utf8').trim()+')()');
   save('sheets/fix5/reassembly.png',picture);
   console.log(JSON.stringify(result));
   if(Object.keys(result.gaps).length||result.mesh.errors||result.mesh.coats*2!==result.poses||
      result.ladder.misses||!result.ladder.holds||result.directions>60||result.reversals||
      result.neutral.difference/result.neutral.union>.12)process.exitCode=1;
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
