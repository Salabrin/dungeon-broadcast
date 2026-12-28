import {boxes,five} from './capture.mjs';
import {fixedFloor as createGame} from './capture.mjs';
import {openDoorFloor} from './capture.mjs';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {tsImport} from 'tsx/esm/api';
import {capture,frames,frameEdge} from './capture.mjs';

const {grant,issue,edgeStep}=await tsImport('../src/sim/index.ts',import.meta.url);
const legacy=JSON.parse(readFileSync(new URL('../tests/fixtures/p07-save.json',import.meta.url)));
const wait=ms=>new Promise(r=>setTimeout(r,ms));

const state=()=>{const s=openDoorFloor(7);s.groups=[];return s;};
function known(s){for(const r of s.rooms)if(!r.sealed)r.knowledge='cleared';}

await capture('p13-cut-open',20,legacy,async({open,folder,summary,clock})=>{
  const snap=(p,name,clip)=>p.screenshot({path:folder+'/'+name+'.png',clip});
  const s=state();known(s);
  const door=s.edges.find(e=>e.kind==='door' && !e.obstacle && e.a>=3 && e.b===e.a+1);
  const a=s.rooms[door.a],b=s.rooms[door.b];
  b.knowledge='scouted';b.scouted=true;
  const next=s.rooms.find(r=>r.row===b.row && r.col===b.col+1);
  next.knowledge='detected';next.visited=next.scouted=next.readOnApproach=false;
  s.rooms.find(r=>r.row===next.row && r.col===next.col+1).knowledge='unknown';
  s.hero.at=a.id;
  const p=await open(s);
  await snap(p,'01-knowledge',await frameEdge(p,a.id,b.id,.62));
  await snap(p,'rail-desktop');
  await snap(p,'02-spill',await frameEdge(p,a.id,b.id,1.55));
  await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
  await frameEdge(p,a.id,b.id,1.05);await snap(p,'03-phone');await p.close();
  for(const [name,kind,block] of [
    ['04-boards','door','boards'],['05-attack','door','attack'],['06-rubble','door','rubble'],
    ['07-hatch','ladder','open'],['08-boarded-hatch','ladder','boards'],['09-hatch-rubble','ladder','rubble'],
    ['10-secret','door','secret']
  ]) {
    const s=state();known(s);
    const e=s.edges.find(e=>{
      if(e.kind!==kind || e.obstacle || e.a<2)return false;
      if(kind!=='ladder')return true;
      const upper=s.rooms[e.a].row<s.rooms[e.b].row?s.rooms[e.a]:s.rooms[e.b];
      return s.edges.some(d=>d.kind==='door' && !d.obstacle && d.a===upper.id && s.rooms[d.b].col===upper.col+1);
    });
    assert.ok(e,'hatch fixture needs a right-hand arch');
    s.hero.at=e.a;
    if(block==='boards' || block==='attack') {e.door.state='shut';e.barricade={};}
    if(block==='attack')e.barricade.attack={from:e.b,hunter:e.b,remaining:12};
    if(block==='rubble') {delete e.door;e.obstacle='rubble';}
    if(block==='secret')e.passage=true;
    const p=await open(s);
    const box=await frameEdge(p,e.a,e.b);
    if(kind==='ladder'){
      const strip=await p.evaluate(({a,b})=>{
        const g=window.__game,rect=document.querySelector('#map canvas').getBoundingClientRect();
        const z=(g.roomPoint(1).x-g.roomPoint(0).x)/246;
        const upper=g.state().rooms[a].row<g.state().rooms[b].row?a:b;
        const c=g.roomPoint(upper);
        // Sample the middle of the eight-unit floor, clear of its pixel-rounded top edge.
        return {x:Math.round(rect.x+c.x+(220-115)*z),y:Math.round(rect.y+c.y+71*z),width:3,height:2};
      },e);
      const data=await p.screenshot({clip:strip,encoding:'base64'});
      const floor=await p.evaluate(async data=>{
        const im=new Image();im.src='data:image/png;base64,'+data;await im.decode();
        const ctx=document.createElement('canvas').getContext('2d');ctx.drawImage(im,0,0);
        const px=ctx.getImageData(0,0,im.width,im.height).data;
        return Array.from({length:px.length/4},(_,i)=>Array.from(px.slice(i*4,i*4+3)));
      },data);
      assert.ok(floor.every(rgb=>rgb.every((v,i)=>Math.abs(v-[135,154,195][i])<=2)),name+' clear floor strip: '+JSON.stringify(floor));
    }
    await snap(p,name,box);await p.close();
  }
  // Use persisted P1.1 ground positions at the two ends nearest the threshold.
  // A second shot without the finds exposes the silhouettes of the containers.
  {
    const s=state();known(s);
    const left=s.rooms[door.a],right=s.rooms[door.b];
    for(const r of [left,right]){boxes(r,[...five]);r.visited=true;r.inSight=true;}
    const p=await open(s);
    await snap(p,'arch-containers-both-sides',await frameEdge(p,left.id,right.id));await p.close();
    const layout=[];
    for(const [r,x,def] of [[left,203,'pickaxe'],[right,27,'ring']]){
      const item=grant(s,def);item.place={type:'floor',room:r.id};item.step=(x-27)/22;
      layout.push({id:item.id,room:r.id,x,row:0,size:24});
      s.gifts.crates.push({id:s.gifts.crates.length,room:r.id,tier:'common',realTier:'common',def:'pot',pending:false,opened:false});
    }
    const q=await open(s,layout);
    const box=await frameEdge(q,left.id,right.id);
    const errors=await q.evaluate(layout=>{
      const g=window.__game,rect=document.querySelector('#map canvas').getBoundingClientRect();
      const zoom=(g.roomPoint(1).x-g.roomPoint(0).x)/246;
      return layout.map(r=>{
        const b=document.querySelector('.ground-item[data-item="'+r.id+'"]').getBoundingClientRect();
        return Math.abs(b.x+b.width/2-(rect.x+g.roomPoint(r.room).x+(r.x-115)*zoom));
      });
    },layout);
    assert.ok(errors.every(px=>px<1));assert.equal(await q.$$eval('.map-crate',els=>els.length),2);
    await snap(q,'arch-loot-and-crates-both-sides',box);await q.close();
  }
  for(const axis of ['wall','slab']){
    const s=state(),e=s.edges.find(e=>e.kind==='wall');
    let from=s.rooms[e.a].sealed?e.b:e.a,to=from===e.a?e.b:e.a;
    if(axis==='slab'){
      // Generated treasure tips are horizontal in this seed. Use the same cracked
      // edge and sealed far room on a vertical pair for the slab drawing fixture.
      const link=s.edges.find(e=>e.kind==='ladder' && !e.obstacle);
      link.kind='wall';delete link.door;from=s.rooms[link.a].row<s.rooms[link.b].row?link.a:link.b;
      to=from===link.a?link.b:link.a;s.rooms[to].sealed=true;
    }
    s.hero.at=from;s.hero.step=edgeStep(s.rooms[from],s.rooms[to]);s.rooms[from].knowledge='cleared';s.rooms[to].knowledge='unknown';s.rooms[to].wallKnown=true;
    assert.equal(issue(s,{type:'pickUp',item:grant(s,'pickaxe').id}),null);
    const p=await open(s),clip=await frameEdge(p,from,to);
    await snap(p,axis+'-0-crack',clip);
    const cost=await p.evaluate(({from,to})=>{
      const g=window.__game;
      if(g.issue({type:'edge',from,to,method:'pickaxe'}))return 0;
      return g.state().act.duration;
    },{from,to});assert.ok(cost);
    for(let i=0;i<3;i++){
      await p.evaluate(dt=>window.__game.advance(dt),i===0?.2:cost/3);await frames(p);
      assert.ok(await p.$('.work-count:not([hidden])'));
      await snap(p,axis+'-'+(i+1)+'-work',clip);
    }
    await p.evaluate(dt=>window.__game.advance(dt),cost/3+.2);await frames(p);
    assert.ok(await p.evaluate(()=>window.__game.state().edges.some(e=>e.brokenThrough)));
    await snap(p,axis+'-4-burst',clip);await wait(340);
    await snap(p,axis+'-5-open',clip);
    const saved=await p.evaluate(()=>window.__game.state());
    const opened=saved.edges.find(e=>e.brokenThrough);
    assert.equal(opened.kind,axis==='wall'?'door':'ladder');
    await p.close();
    if(axis==='wall'){
      delete opened.brokenThrough;
      const old=await open(saved);
      const restored=await old.evaluate(()=>window.__game.state());
      assert.equal(restored.seed,saved.seed);assert.equal(restored.time,saved.time);
      assert.deepEqual(restored.edges,saved.edges);
      await snap(old,'older-save-arch',await frameEdge(old,from,to));
      await clock(old);await old.close();
      const reduced=await open(s);
      await reduced.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);
      const box=await frameEdge(reduced,from,to);
      await reduced.evaluate(({from,to})=>{
        const game=window.__game;
        game.issue({type:'edge',from,to,method:'pickaxe'});
        game.advance(game.state().act.duration);
      },{from,to});
      await frames(reduced);
      assert.ok(await reduced.evaluate(()=>window.__game.state().edges.some(e=>e.brokenThrough)));
      assert.equal(await reduced.$eval('#map',el=>el.style.translate),'');
      await snap(reduced,'reduced-motion-fade',box);await reduced.close();
    }
  }
  summary.knowledge=['cleared','scouted','detected','unknown'];
  summary.work=['wall','slab'].map(axis=>({axis,steps:3,burst:true,persistentOpening:true}));
});
