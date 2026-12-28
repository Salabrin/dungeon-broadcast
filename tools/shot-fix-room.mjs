import {boxes,five} from './capture.mjs';
import {fixedFloor as createGame} from './capture.mjs';
import {openDoorFloor} from './capture.mjs';
import assert from 'node:assert/strict';
import {tsImport} from 'tsx/esm/api';
import {capture,approach,frames,selectRoom} from './capture.mjs';
const {edgeStep,grant,observe,issue,advance}=await tsImport('../src/sim/index.ts',import.meta.url);
const wait=t=>new Promise(resolve=>setTimeout(resolve,t));
const thing=id=>'[data-thing="'+id+'"]';
function room() {
  const s=openDoorFloor(7);s.groups=[];delete s.hunchBatch;boxes(s.rooms[0],five.slice(0,2));
  const g=createGame(7).groups[0];Object.assign(g,{at:1,from:1,behaviour:'sit'});g.foes[0].kind='warden';
  s.groups=[g];observe(s);s.rng.s=0;
  const item=grant(s,'pot');item.step=3;
  return s;
}
await capture('p15-fix-1',19,{v:11,state:room()},async({open,folder,summary,clock})=>{
  for(const touch of [false,true]) {
    async function page(s) {
      const p=await open(s);
      if(touch) await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
      await wait(600);return p;
    }
    const snap=(p,name)=>p.screenshot({path:folder+'/'+(touch?'phone':'desktop')+'-'+name+'.png'});
    const tap=(p,sel)=>touch?p.tap(sel):p.click(sel);
    async function mark(p,sel) {
      if(!touch) await p.hover(sel);
      else {
        const b=await (await p.$(sel)).boundingBox();
        await p.touchscreen.touchStart(b.x+b.width/2,b.y+b.height/2);
        await wait(650);await p.touchscreen.touchEnd();
      }
      await wait(180);
    }
    const p=await page(room());
    for(const [sel,name] of [[thing('container-0-1'),'container'],[thing('edge-0-1'),'doorway'],['.ground-item','loot']]) {
      await mark(p,sel);assert.ok(await p.$eval(sel,e=>e.classList.contains('outlined')));
      assert.ok(await p.$eval('.thing-name',e=>!e.hidden && !!e.textContent));
      await snap(p,name);
    }
    if(!touch) {
      await p.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);
      await wait(180);
      assert.equal(await p.$eval('.floor-picture',e=>getComputedStyle(e).scale),'none');
      await p.emulateMediaFeatures([]);
    }
    await tap(p,thing('camp-0'));await approach(p);
    assert.equal(await p.evaluate(()=>window.__game.state().act.type),'rest');
    await snap(p,'resting');
    await tap(p,thing('edge-0-1'));await approach(p);
    const look='[aria-label="Look first"]';
    for(const label of ['Board up','Look first']) {
      await mark(p,'[aria-label="'+label+'"]');
      assert.equal(await p.$eval('.thing-name',e=>e.textContent),label);
      assert.equal(await p.evaluate(()=>window.__game.state().hero.scoutUses),0);
    }
    await snap(p,'choice-name');await tap(p,look);await frames(p);
    assert.match(await p.$eval('.thing-name',e=>e.textContent),/learned nothing/);
    assert.match(await p.$eval('body',e=>e.textContent),/Look failed/);
    await snap(p,'failed-look');
    if(!touch) await clock(p);await p.close();

    const dark=room();dark.rooms[1].knowledge='unknown';
    const threshold=await page(dark);
    await tap(threshold,thing('edge-0-1'));await approach(threshold);
    // A fast-forwarded walk can move the menu by more than a button
    // width while a finger is held on it. Let the follow camera arrive.
    if(touch) await wait(1100);
    const enter='[aria-label="Go in"]';
    await mark(threshold,enter);assert.equal(await threshold.$eval('.thing-name',e=>e.textContent),'Go in');
    assert.equal(await threshold.evaluate(()=>window.__game.state().hero.at),0);
    await tap(threshold,enter);await approach(threshold);
    assert.equal(await threshold.evaluate(()=>window.__game.state().hero.at),1);
    await threshold.close();
    const boarded=room(),guard=createGame(3).groups[0];
    guard.at=boarded.hero.at;guard.behaviour='sit';boarded.groups=[guard];boarded.act={type:'fight',t:0};
    boarded.edges.find(e=>e.a===0 && e.b===1).barricade={};
    const battle=await page(boarded);
    await tap(battle,thing('edge-0-1'));await frames(battle);
    const remove='[aria-label="Take it down"]';
    await mark(battle,remove);assert.equal(await battle.$eval('.thing-name',e=>e.textContent),'Take it down');
    assert.equal(await battle.evaluate(()=>!!window.__game.state().act.removal),false);
    await tap(battle,remove);assert.equal(await battle.evaluate(()=>window.__game.state().act.removal.order.method),'remove');
    await battle.close();
    const s=room(),e=s.edges.find(e=>e.kind==='ladder' && !e.obstacle);s.groups=[];
    for(const id of [e.a,e.b]) Object.assign(s.rooms[id],{knowledge:'cleared',visited:true,sealed:false});
    s.hero.at=e.a;s.hero.step=edgeStep(s.rooms[e.a],s.rooms[e.b]);observe(s);
    issue(s,{type:'go',room:e.b,step:edgeStep(s.rooms[e.b],s.rooms[e.a])});advance(s,1.2);
    const rung=s.hero.ladder.rung,l=await page(s);
    await selectRoom(l,e.a,5);
    assert.equal(await l.evaluate(()=>window.__game.state().hero.ladder.rung),rung);
    await l.evaluate(()=>window.__game.advance(.2));
    const back=await l.evaluate(()=>window.__game.state().hero.ladder.rung);assert.ok(back>0 && back<rung);
    await wait(500);await snap(l,'turned-on-ladder');await l.close();
    summary[touch?'phone':'desktop']={rung,afterReversal:back};
  }
});
