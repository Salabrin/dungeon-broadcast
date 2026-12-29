import {boxes,five} from './capture.mjs';
import {fixedFloor as createGame} from './capture.mjs';
import {openDoorFloor} from './capture.mjs';
import {edgeSelector,approach} from './capture.mjs';
import assert from 'node:assert/strict';
import {tsImport} from 'tsx/esm/api';
const {grant,issue,observe,neighbours,RULES}=await tsImport('../src/sim/index.ts',import.meta.url);

export async function inspectSight({open,folder,summary}) {
  // Two copies of the same junction, observed for the first time with and without rubble.
  const base=openDoorFloor(7);
  base.hero.at=1;
  base.rooms[1].knowledge='cleared';
  base.rooms[1].visited=true;
  for(const edge of base.edges) delete edge.obstacle;
  const far=4, target=2;
  const g=base.groups[0];
  base.groups=[g];
  Object.assign(g,{at:target,from:target,behaviour:'sit',foes:[{...g.foes[0],kind:'warden',level:4}]});
  assert.equal(issue(base,{type:'wear',item:grant(base,'lampcap').id}),null);
  boxes(base.rooms[target],five.slice(0,2));
  const helm=grant(base,'pot');
  helm.place={type:'floor',room:target};
  base.rng.s=1; // A successful scout, for the before/after pair.
  const floorHelm='.ground-item[data-item="'+helm.id+'"]';
  const branch=neighbours(base,1).find(n=>n.edge.kind==='ladder').room;
  const bend=neighbours(base,branch.id).find(n=>n.edge.kind==='door').room;
  const shot=(p,name)=>p.screenshot({path:folder+'/sight-'+name+'.png'});
  async function point(p,id,dx=0,dy=0) {
    return p.evaluate(({id,dx,dy})=>{
      const game=window.__game, center=game.roomPoint(id);
      const zoom=(game.roomPoint(1).x-game.roomPoint(0).x)/246;
      const b=document.querySelector('#map canvas').getBoundingClientRect();
      return {x:b.x+center.x+dx*zoom,y:b.y+center.y+dy*zoom};
    },{id,dx,dy});
  }
  const settle=p=>p.evaluate(()=>new Promise(r=>setTimeout(r,900)));
  for(const rubble of [false,true]){
    const s=structuredClone(base);
    // Forget the preparatory gear change, then make the first observation in this layout.
    for(const r of s.rooms) if(!r.visited) r.knowledge='unknown';
    if(rubble) neighbours(s,2).find(n=>n.room.id===3).edge.obstacle='rubble';
    observe(s);
    assert.equal(s.rooms[far].inSight,!rubble);
    assert.equal(bend.visited,false);
    assert.equal(s.rooms[bend.id].knowledge,'unknown');
    const p=await open(s); await settle(p);
    // Zoom toward the junction so the entire sight line fits beside the new edge margin.
    await p.mouse.move(240,390);
    await p.mouse.wheel({deltaY:300}); await settle(p);
    const end=await point(p,far,114,0);
    assert.ok(end.x < (await (await p.$('#map canvas')).boundingBox()).width);
    const at=await point(p,target,14,48);
    await p.mouse.move(at.x,at.y);await settle(p);
    assert.ok(await p.$('[data-thing="foe-2-0"]'));
    await shot(p,rubble?'junction-rubble':'junction-open');
    if(!rubble){
      const where=await point(p,target,0,-24);
      assert.ok(await p.$('[data-thing^="container-2-"]'));
      await p.hover(edgeSelector(1,2));
      assert.doesNotMatch(await p.$eval('.thing-name',e=>e.textContent),/warden|helm|clutter/i);
      await p.mouse.move(where.x,where.y);
      assert.ok(await p.$(floorHelm));
      await shot(p,'seen-only-hover-panel');
      await p.click('#openPack');
      assert.equal(await p.$('#floorStrip [data-item="'+helm.id+'"]'),null);
      await p.click('#closePack');
      await shot(p,'unentered-occupied');
      // Closing Mara's window returns to follow. Press the same point in the room.
      const entry=await point(p,target,0,-24);
      await p.mouse.click(entry.x,entry.y);
      await p.evaluate(t=>window.__game.advance(t),RULES.walkTime); await settle(p);
      assert.equal(await p.evaluate(()=>window.__game.state().act.type),'fight');
      await p.hover('[data-thing="foe-2-0"]');
      assert.match(await p.$eval('.thing-name',e=>e.textContent),/Vault warden/);
      await shot(p,'blind-entry');
      assert.ok(await p.$(floorHelm));
      // Scout the same occupied room from the original junction without entering.
      const scout=await open(s); await settle(scout);
      await scout.mouse.move(240,390); await scout.mouse.wheel({deltaY:300}); await settle(scout);
      await scout.click(edgeSelector(1,2));await approach(scout);
      await scout.click('[aria-label="Look first"]');
      await settle(scout);
      const read=await scout.evaluate(id=>{const r=window.__game.state().rooms[id];return [r.scouted,r.visited,r.inSight,r.memory.present];},target);
      assert.deepEqual(read,[true,false,true,true]);
      await scout.waitForSelector(floorHelm);
      await scout.mouse.move(2,2); await shot(scout,'junction-scouted');
      const perch=await point(scout,branch.id,0,-24);
      await scout.mouse.click(perch.x,perch.y);
      await approach(scout);
      await scout.evaluate(t=>window.__game.advance(t),RULES.walkTime); await settle(scout);
      const memory=await scout.evaluate(id=>{
        const s=window.__game.state(),r=s.rooms[id],next=s.rooms[id+1];
        return [r.inSight,r.scouted,r.memory.present,next.knowledge,next.inSight];
      },target);
      assert.deepEqual(memory,[false,true,true,'scouted',false]);
      assert.ok(await scout.$(floorHelm+'.remembered'));
      await shot(scout,'remembered-beside-seen-only');
      await scout.close();
    }
    await p.close();
  }
  const crowded=structuredClone(base);
  crowded.hero.at=target;
  const room=crowded.rooms[target];
  boxes(room,[...five]);Object.assign(room,{visited:true,opened:5,searched:true});
  crowded.act={type:'fight',t:0};
  for(const def of ['ring','gloves','belt','ring','pot','health','health','tonic']) grant(crowded,def);
  observe(crowded);
  const p=await open(crowded);await settle(p);
  const count=await p.$eval('.ground-item[data-count]:not([data-count=""])',e=>Number(e.dataset.count));
  assert.ok(count>1);
  await shot(p,'crowded-floor');
  await p.close();
  summary.sight={seed:base.seed,junction:1,straightEnd:far,aroundCorner:bend.id,unentered:target,stack:count};
}
