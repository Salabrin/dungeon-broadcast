import {fixedFloor as createGame} from './capture.mjs';
import assert from 'node:assert/strict';
import {tsImport} from 'tsx/esm/api';
import {capture,edgeSelector,frames,frameEdge,selectRoom} from './capture.mjs';
const {observe}=await tsImport('../src/sim/index.ts',import.meta.url);
const read=p=>p.evaluate(()=>window.__game.state());
const step=async(p,t)=>{await p.evaluate(t=>window.__game.advance(t),t);await frames(p);};

function row(...places) {
  const s=createGame(7);
  s.edges=s.rooms.slice(1,10).map((r,a)=>({a,b:r.id,kind:'door',door:{state:'open',hp:10}}));
  for(const r of s.rooms.slice(0,10)) Object.assign(r,{knowledge:'cleared',camp:r.id===4,campStep:4,visited:true});
  s.hero.at=4;s.hero.step=4;s.hero.hp=14;
  s.groups=places.map(([at,kind,step=4],i)=>{
    const g=s.groups[i];
    Object.assign(g,{at,from:at,home:at,behaviour:'sit',estimate:null});
    g.foes=[{...g.foes[0],kind,step,level:2,hp:26,maxHp:26}];
    return g;
  });
  observe(s);return s;
}

await capture('p17-line',16,{v:12,state:createGame(7)},async({open,summary,folder})=>{
  const tent='[data-thing="camp-4"]';
  for(const z of [.62,1.55]) {
    const shot=async(p,name,sign)=>{
      if(sign) await p.waitForSelector('.notice-sign:not([hidden])'+sign,{visible:true});
      await p.screenshot({path:folder+'/'+name+'-'+z+'.png'});
    };
    const start=async(s,phone=false)=>{
      const p=await open(s);
      if(phone) await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
      await frames(p);await frameEdge(p,4,5,z);
      return p;
    };
    for(const phone of [false,true]) {
      const p=await start(row([5,'squatter']),phone);
      if(phone && z>1) await frameEdge(p,4,4,z);
      if(phone) await p.tap(tent);else await p.click(tent);
      await step(p,5);
      assert.equal((await read(p)).act.type,'rest');
      assert.ok(Math.abs((await read(p)).groups[0].notice-.5)<.01);
      if(phone && z>1) await frameEdge(p,5,5,z);
      await shot(p,phone?'phone-eye':'eye','[data-state=eye]');
      if(!phone) {
        await p.hover('[data-thing="foe-5-0"]');await frames(p);
        assert.match(await p.$eval('.thing-name',n=>n.textContent),/Sees 16 steps/);
        await shot(p,'reach');await p.mouse.move(1,1);
      }
      await step(p,5.5);
      await shot(p,phone?'phone-coming':'coming','[data-state=chase]');
      await step(p,2.5);
      const fight=await read(p);
      assert.equal(fight.stats.brokenRests,1);assert.equal(fight.act.type,'fight');
      if(phone) await frameEdge(p,4,4,z);
      await shot(p,phone?'phone-broken-rest':'broken-rest');
      await p.close();
    }
    const hidden=await start(row([7,'hound']));
    await hidden.click(tent);await step(hidden,9);
    assert.equal((await read(hidden)).groups[0].estimate,null);
    assert.ok((await read(hidden)).groups[0].notice>0);
    assert.equal(await hidden.$('.notice-sign:not([hidden])'),null);
    await shot(hidden,'unseen-no-eye');
    await step(hidden,9);
    assert.ok((await read(hidden)).groups[0].hunting);
    assert.equal(await hidden.$('.notice-sign:not([hidden])'),null);
    assert.doesNotMatch(await hidden.$eval('#log',e=>e.textContent),/starting to notice|coming for Mara/);
    await shot(hidden,'unseen-no-chase-mark');await hidden.close();

    const join=await start(row([3,'rat'],[5,'squatter']));
    await join.click(tent);await step(join,13);
    assert.equal((await read(join)).stats.joined,1);
    await frameEdge(join,4,4,z);await shot(join,'joined');await join.close();

    const s=row([5,'rat',6]);s.hero.step=8;s.rooms[4].campStep=8;
    const door=await start(s);
    await door.click(tent);await step(door,9);
    await door.click(edgeSelector(4,5));await frames(door);
    await door.click('.door-choices:not([hidden]) [aria-label="Close"]');
    await step(door,4);
    assert.ok((await read(door)).edges[4].door.attack);
    await door.mouse.move(1,1);await frames(door);await shot(door,'door-attack');await door.close();

    const lost=await start(row([5,'rat']));
    await lost.click(tent);await step(lost,10);
    await selectRoom(lost,1);
    await lost.evaluate(()=>{
      const game=window.__game;
      for(let i=0;i<300 && game.state().groups[0].lostAt===undefined;i++) game.advance(.1);
    });
    await frames(lost);
    const end=await read(lost),at=end.groups[0].at;
    assert.ok(end.groups[0].returning && end.rooms[at].inSight);
    await frameEdge(lost,at-1,at,z);await shot(lost,'lost','[data-state=lost]');
    await step(lost,1.1);assert.equal(await lost.$('.notice-sign:not([hidden])[data-state=lost]'),null);
    await lost.close();
  }
  summary.zooms=[.62,1.55];summary.phone='390x844 touch';
});
