import {boxes,five} from './capture.mjs';
import {fixedFloor as createGame} from './capture.mjs';
import assert from 'node:assert/strict';
import {tsImport} from 'tsx/esm/api';
import {capture,selectRoom,frameEdge,frames,approach,edgeSelector} from './capture.mjs';
const {advance,issue,observe,edgeBetween,edgeStep,RULES}=await tsImport('../src/sim/index.ts',import.meta.url);
const read=p=>p.evaluate(()=>window.__game.state());
const step=async(p,t)=>{await p.evaluate(t=>window.__game.advance(t),t);await frames(p);};
const choice=name=>'.door-choices:not([hidden]) [aria-label="'+name+'"]';
function diceRoom(){
  for(let seed=1;seed<300;seed++){
    const s=createGame(seed),r=s.rooms[1];s.groups=[];s.hero.step=8;s.time=10;
    delete s.hunchBatch;
    for(const room of s.rooms) boxes(room,[]);
    edgeBetween(s,0,1).door.state='open';boxes(r,[...five],[undefined,{kind:'supply'}]);
    observe(s);
    const trial=structuredClone(s);issue(trial,{type:'go',room:1,step:0});advance(trial,RULES.hunchWindow);
    const rolls=trial.rooms[1].containerChecks;
    if(rolls && ['worth','empty',null].every(mark=>rolls.some(r=>r.mark===mark))) return s;
  }
  throw Error('No seeded mixed container result');
}
await capture('p16-second-play',19,{v:12,state:createGame(7)},async({open,folder,summary})=>{
  const shot=(p,name,z)=>p.screenshot({path:folder+'/'+name+'-'+z+'.png'});
  const base=diceRoom();
  for(const z of [.62,1.55]){
    for(const reduced of [false,true]){
      const p=await open(base);
      if(reduced) await p.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);
      await frameEdge(p,0,1,z);await selectRoom(p,1,0);await step(p,.1);
      await step(p,.24);
      assert.equal(await p.$eval('.hunch-roll',el=>el.hidden?'hidden':el.dataset.state),reduced?'hidden':'air');
      if(!reduced) await shot(p,'dice-air',z);
      await step(p,RULES.hunchWindow-.34);
      const checks=(await read(p)).rooms[1].containerChecks;
      assert.deepEqual(checks.map(d=>d.index),[0,1,2,3,4]);
      const hits=checks.filter(c=>c.face>=c.need);
      assert.ok(hits.length>0 && hits.length<5);
      assert.equal(await p.$eval('.hunch-roll',el=>el.dataset.state),'pass');
      assert.equal(await p.$eval('.hunch-roll text',el=>el.textContent),String(checks[0].face));
      if(reduced) await shot(p,'reduced-still',z);
      if(!reduced) await shot(p,'dice-pass',z);
      await step(p,RULES.dieVerdict+.5);
      if(!reduced) await shot(p,'marks',z);
      const marks=await p.$$eval('[data-thing^="clue-1-glint"],[data-thing^="clue-1-web"]',els=>els.map(e=>e.ariaLabel));
      assert.equal(marks.length,checks.filter(r=>r.mark).length);
      summary.dice={seed:base.seed,checks};await p.close();
    }
    const p=await open(createGame(7));
    await frameEdge(p,0,1,z);await p.click(edgeSelector(0,1));await approach(p);
    await p.click(choice('Open'));await step(p,RULES.doorTime);
    const opened=await read(p);
    assert.equal(opened.hero.at,0);assert.equal(opened.act.type,'idle');assert.ok(opened.groups[0].hunting);
    await shot(p,'seed7-door-open',z);
    await step(p,.6);
    assert.equal((await read(p)).hero.at,0);
    assert.equal((await read(p)).act.type,'fight');await shot(p,'seed7-door-contact',z);
    await selectRoom(p,0,7);await approach(p);
    const retreated=await read(p);assert.equal(retreated.hero.at,0);
    assert.equal(retreated.rooms[1].inSight,true);assert.ok(await p.$('[data-thing="foe-1-0"]'));
    await frameEdge(p,0,1,z);await shot(p,'seed7-squatter-from-entrance',z);
    await p.close();
    for(const vertical of [false,true]){
      const s=createGame(2),near=vertical?20:0,far=1,r=s.rooms[near],dest=s.rooms[far];
      const g=s.groups[0];Object.assign(g,{at:far,from:far,behaviour:'sit',estimate:null});
      g.foes.forEach(f=>f.step=4);s.groups=[g];s.hero.at=near;s.hero.step=edgeStep(r,dest);
      Object.assign(r,{knowledge:'cleared',visited:true});edgeBetween(s,near,far).door.state='open';observe(s);
      if(!vertical){
        edgeBetween(s,1,2).door.state='shut';
        Object.assign(s.rooms[2],{knowledge:'cleared',visited:true});
        observe(s);assert.equal(s.rooms[1].inSight,true);assert.equal(s.rooms[2].inSight,false);
      }
      const pg=await open(s);await frameEdge(pg,near,far,z);if(vertical) await pg.click(edgeSelector(near,far).replace('"]','-rungs"]'));
      else {
        const spot=await pg.evaluate(id=>{
          const g=window.__game,c=g.roomPoint(id),z=(g.roomPoint(1).x-g.roomPoint(0).x)/246;
          const b=document.querySelector('#map').getBoundingClientRect();return {x:b.x+c.x-88*z,y:b.y+c.y-62*z};
        },far);
        await pg.mouse.click(spot.x,spot.y);await frames(pg);
      }
      if(!vertical)await shot(pg,'open-row-shut-next',z);
      await approach(pg);assert.equal((await read(pg)).hero.at,far);
      await shot(pg,vertical?'ladder-arrival':'door-arrival',z);
      await pg.evaluate(()=>{for(let i=0;i<100 && window.__game.state().act.type==='idle';i++) window.__game.advance(.1);});
      await frames(pg);assert.equal((await read(pg)).act.type,'fight');
      await shot(pg,vertical?'ladder-engage':'door-engage',z);await pg.close();
    }
    for(const below of [false,true]){
      const s=createGame(2),from=below?20:1,to=below?1:20;
      s.groups=[];s.hero.at=from;s.hero.step=edgeStep(s.rooms[from],s.rooms[to]);s.rng.s=1;
      s.rooms[from].knowledge='cleared';s.rooms[from].visited=true;
      edgeBetween(s,from,to).door.state='shut';observe(s);
      const pg=await open(s);await frameEdge(pg,from,to,z);
      await pg.click(edgeSelector(from,to));await approach(pg);
      if(below){assert.equal((await read(pg)).hero.ladder.rung,7);await shot(pg,'rung-choices',z);}
      await pg.click(choice('Peep'));await frames(pg);
      assert.equal((await read(pg)).rooms[to].scouted,true);await shot(pg,below?'peep-up':'peep-down',z);
      await pg.close();
    }
    const s=createGame(7);s.groups=[];s.hero.at=1;s.hero.step=0;s.hero.supplies=3;
    Object.assign(s.rooms[1],{knowledge:'cleared',visited:true,camp:false});observe(s);
    const pg=await open(s);await frameEdge(pg,0,1,z);await selectRoom(pg,1,7);
    await pg.evaluate(()=>{
      window.walkFrames=[];
      const record=()=>{
        if(!window.walkFrames) return;
        const g=window.__game;window.walkFrames.push(g.heroPoint().x-g.roomPoint(1).x);
        requestAnimationFrame(record);
      };record();
    });
    for(let i=0;i<12;i++){
      const before=await pg.evaluate(()=>window.__game.heroPoint().x-window.__game.roomPoint(1).x);
      await selectRoom(pg,1,7);await step(pg,.1);
      const after=await pg.evaluate(()=>window.__game.heroPoint().x-window.__game.roomPoint(1).x);
      assert.ok(after>=before-.01,'repeated taps move forward');
    }
    const positions=await pg.evaluate(()=>{const trace=window.walkFrames;delete window.walkFrames;return trace;});
    assert.ok(positions.length>=12 && positions.at(-1)>positions[0]);
    assert.ok(positions.every((x,i)=>!i || x>=positions[i-1]-.01),'no backwards frame on a repeated tap');
    await shot(pg,'repeated-walk',z);await approach(pg);
    await selectRoom(pg,1,0);await approach(pg);await pg.keyboard.press('c');assert.equal(await pg.$eval('#make-camp',e=>e.disabled),true);
    await selectRoom(pg,1,1);await approach(pg);await pg.keyboard.press('c');
    assert.ok(await pg.$eval('.camp-choices',e=>e.getBoundingClientRect().right<=document.querySelector('#map').getBoundingClientRect().right));
    await shot(pg,'step-clear-camp-question',z);
    const before=(await read(pg)).hero;
    await pg.click('#make-camp');await step(pg,1);await pg.click('#stop');
    const after=(await read(pg)).hero;assert.deepEqual([after.stamina,after.supplies],[before.stamina,before.supplies]);
    await shot(pg,'camp-stopped',z);await pg.close();
  }
});
