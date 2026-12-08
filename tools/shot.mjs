import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {tsImport} from 'tsx/esm/api';
import {capture} from './capture.mjs';
const {createGame,advance}=await tsImport('../src/sim/index.ts',import.meta.url);
const {chooseCareful,equipBest}=await tsImport('./botlib.ts',import.meta.url);
const legacy=process.env.OLD_SAVE ? JSON.parse(readFileSync(process.env.OLD_SAVE,'utf8')) : {v:2,state:{rooms:[],time:20}};
await capture('p02',3,legacy,async({open,folder,summary,clock})=>{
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
      if(a.type==='walk' && a.via!==null && a.path.length && a.t>=1.3 && a.t<1.5 && s.rooms[a.via].row===r.row) keep('crossing',r.id);
      for(const g of s.groups) {
        const from=s.rooms[g.from],to=s.rooms[g.at];
        const elapsed=s.time-g.movedAt;
        if(from.row===to.row && from.visible && to.visible && Math.abs(to.col-r.col)<=1 &&
          elapsed >= .85 && elapsed <= 1.15 && g.from!==g.at) keep('patrol-door',to.id);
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
    if(name==='crossing'){
      for(const [label,dt] of [['next',.4],['last',.4]]) {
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

