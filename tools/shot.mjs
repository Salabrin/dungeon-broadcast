import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {tsImport} from 'tsx/esm/api';
import {capture} from './capture.mjs';
const {createGame,advance}=await tsImport('../src/sim/index.ts',import.meta.url);
const {chooseCareful,equipBest}=await tsImport('./botlib.ts',import.meta.url);
const legacy=process.env.OLD_SAVE ? JSON.parse(readFileSync(process.env.OLD_SAVE,'utf8')) : {v:2,state:{rooms:[],time:20}};
await capture('p02',3,legacy,async({open,folder,summary,clock})=>{
  const opening = await open(createGame(3));
  await opening.click('button[data-speed="4"]');
  const first = await opening.evaluate(()=>window.__game.roomPoint(1));
  const map = await (await opening.$('#map canvas')).boundingBox();
  await opening.mouse.click(map.x+first.x,map.y+first.y);
  await opening.click('#room button[data-order="scout"]');
  await opening.waitForFunction(()=>['idle','fight'].includes(window.__game.state().act.type));
  if(await opening.evaluate(()=>window.__game.state().act.type==='idle')) await opening.click('#room button[data-order="go"]');
  await opening.waitForFunction(()=>window.__game.state().stats.cleared>0);
  await opening.click('#room button[data-order="search"]');
  await opening.waitForFunction(()=>window.__game.state().time>=60);
  await opening.click('button[data-speed="0"]');
  const before = await opening.evaluate(()=>JSON.stringify(window.__game.state()));
  await opening.reload({waitUntil:'domcontentloaded'});
  await opening.waitForFunction(()=>window.__game);
  assert.equal(await opening.evaluate(()=>JSON.stringify(window.__game.state())),before);
  summary.openingMinuteAndReload = true;
  await opening.close();
  const frames=new Map();
  for(let seed=1;seed<=30 && frames.size<5;seed++) {
    const s=createGame(seed);
    const keep=(name,id)=>{if(!frames.has(name)) frames.set(name,{s:structuredClone(s),id});};
    while(!s.won && s.time<1800 && frames.size<5) {
      if(s.act.type==='idle'){equipBest(s); chooseCareful(s);}
      advance(s,.1);
      const r=s.rooms[s.hero.at], a=s.act;
      if(r.hunch && !r.entrance) keep('room-hunch',r.id);
      if(r.direction!==null) keep('direction-hunch',r.id);
      if(r.col>=2 && s.rooms.some(o=>!o.visible && o.knowledge!=='unknown' && Math.abs(o.col-r.col)<=2)) keep('fog',r.id);
      if(a.type==='walk' && a.via!==null && a.path.length && a.t>=0.2 && a.t<0.4 && s.rooms[a.via].row===r.row && s.rooms[a.path[0]].row===r.row && s.rooms[a.path[0]].col!==s.rooms[a.via].col) keep('crossing',r.id);
      for(const g of s.groups) {
        const from=s.rooms[g.from],to=s.rooms[g.at];
        const elapsed=s.time-g.movedAt;
        if(from.row===to.row && from.visible && to.visible && Math.abs(to.col-r.col)<=1 &&
          elapsed >= (from.col < to.col ? .85 : 1.05) && elapsed < (from.col < to.col ? .95 : 1.15) && g.from!==g.at && a.type!=='fight') keep('patrol-door',to.id);
      }
    }
  }
  assert.equal(frames.size,5,'all natural-play capture states');
  for(const [name,{s,id}] of frames) {
    const page=await open(s);
    await page.evaluate(id=>window.__game.select(id),id);
    await new Promise(r=>setTimeout(r,750));
    if(name==='fog'){
      const box=await (await page.$('#map canvas')).boundingBox();
      await page.mouse.move(box.x+box.width/2,box.y+box.height/2);
      await page.mouse.wheel({deltaY:210});
      await new Promise(r=>setTimeout(r,200));
    }
    await page.screenshot({path:folder+'/'+name+'.png'});
    if(name==='fog') {
      await page.setViewport({width:420,height:800});
      await page.click('#find');
      await new Promise(r=>setTimeout(r,600));
      await page.screenshot({path:folder+'/phone.png'});
    }
    if(name==='crossing'){
      for(const [label,dt] of [['next',1],['last',1]]) {
        await page.evaluate(dt=>window.__game.advance(dt),dt);
        await new Promise(r=>setTimeout(r,100));
        await page.screenshot({path:folder+'/crossing-'+label+'.png'});
      }
      await clock(page);
    }
    summary[name]={seed:s.seed,time:+s.time.toFixed(1),room:id};
    await page.close();
  }
});

