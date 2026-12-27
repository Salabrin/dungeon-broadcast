import assert from 'node:assert/strict';
import {tsImport} from 'tsx/esm/api';
import {capture,frames,approach} from './capture.mjs';
const {createGame,issue,grant,observe,advance}=await tsImport('../src/sim/index.ts',import.meta.url);
const from=12,to=13,step=7;
function fixture(){
  const s=createGame(6);
  s.groups=[];delete s.hunchBatch;
  Object.assign(s.hero,{at:from,step,supplies:1});
  for(const r of s.rooms)if([from,to].includes(r.id))Object.assign(r,{knowledge:'cleared',visited:true});
  assert.equal(issue(s,{type:'pickUp',item:grant(s,'pickaxe').id}),null);
  observe(s);
  return s;
}
function chase(kind){
  const s=fixture();
  assert.equal(issue(s,{type:'edge',from,to,step,method:'pickaxe'}),null);
  advance(s,24);
  const at=kind==='bat'?to:from;
  s.hero.at=at===from?to:from;
  s.groups=[{at,home:at,from:at,foes:[{kind,level:2,hp:20,maxHp:20,atk:4,xp:3,step}],
    behaviour:'hunt',run:[],direction:1,hunting:true,trail:s.hero.at,due:0,movedAt:-1,estimate:[2,2]}];
  observe(s);
  return s;
}
await capture('p116-holes',19,{v:18,state:createGame(6)},async({open,folder,summary})=>{
  for(const width of [1440,390]){
    const page=async s=>{
      const p=await open(s);
      await p.setViewport({width,height:width===390?844:900});
      await p.click('#find');
      await new Promise(resolve=>setTimeout(resolve,1100));
      await frames(p);
      return p;
    };
    const snap=async(p,name)=>{await frames(p);await p.screenshot({path:folder+'/'+width+'-'+name+'.png'});};
    const tick=async(p,t)=>{await p.evaluate(t=>window.__game.advance(t),t);await frames(p);};
    const p=await page(fixture()),edge='[data-thing="edge-12-13"]';
    const aim=i=>'[data-thing="aim-12-13-'+i+'"]';
    assert.equal(await p.$(aim(step)),null);
    await snap(p,'01-off');
    await p.keyboard.press('p');await p.waitForSelector(aim(step));await snap(p,'02-on');
    await p.keyboard.press('Escape');await p.waitForSelector(aim(step),{hidden:true});
    await p.click('#pickaxe');await p.waitForSelector(aim(step));
    await p.click('#pickaxe');await p.waitForSelector(aim(step),{hidden:true});
    await p.click('#pickaxe');await p.waitForSelector(aim(step));
    assert.equal(await p.$(aim(2)),null);
    for(const i of [5,10,step]){
      await p.hover(aim(i));await frames(p);
      assert.match(await p.$eval('.thing-name',e=>e.textContent),/Break floor/);
      await snap(p,'03-aim-'+i);
    }
    await p.click(aim(step));await approach(p);
    assert.equal(await p.$eval('#pickaxe',e=>e.getAttribute('aria-pressed')),'false');
    await tick(p,16);await snap(p,'04-blows');await tick(p,4);
    assert.equal(await p.evaluate(()=>window.__game.state().rooms[12].landings[13]),step);
    await p.click(edge);await p.waitForSelector('.hole-choices:not([hidden])');
    const labels=await p.$$eval('.hole-choices button',bs=>bs.map(b=>b.textContent));
    assert.match(labels[0],/Drop · hard fall/);assert.match(labels[1],/Build a way down/);
    await snap(p,'05-choices');
    await p.click('.hole-choices button');await tick(p,.3);await snap(p,'06-drop');
    await tick(p,.1);await snap(p,'07-stun');
    assert.deepEqual(await p.evaluate(()=>{const h=window.__game.state().hero;return [h.at,h.step,h.hp];}),[to,step,27]);
    await tick(p,2.1);await p.click(edge);await p.waitForSelector('.hole-choices:not([hidden])');
    assert.match(await p.$eval('.hole-choices',e=>e.textContent),/Build a way up/);
    await p.click('.hole-choices button');await tick(p,8);
    assert.equal(await p.evaluate(()=>window.__game.state().edges.at(-1).hole),undefined);
    await snap(p,'08-built');await p.close();
    // A lethal choice remains a real choice. The other way explains its refusal.
    const low=fixture();
    assert.equal(issue(low,{type:'edge',from,to,step,method:'pickaxe'}),null);
    advance(low,24);low.hero.hp=10;low.hero.supplies=0;
    const risk=await page(low);
    await risk.click(edge);await risk.waitForSelector('.hole-choices:not([hidden])');
    assert.match(await risk.$eval('.hole-choices button',b=>b.textContent),/knockout/);
    assert.match(await risk.$eval('.hole-choices button:disabled',b=>b.textContent),/Not enough supply crates/);
    await snap(risk,'11-risk');
    await risk.click('.hole-choices button');await tick(risk,.5);
    assert.match(await risk.$eval('#log',el=>el.textContent),/fall knocks Mara out/);
    await new Promise(resolve=>setTimeout(resolve,900));
    await snap(risk,'12-knockout');await risk.close();
    for(const kind of ['hound','bat']){
      const q=await page(chase(kind));
      await tick(q,.6);await snap(q,'09-'+kind);
      await tick(q,.7);await snap(q,'10-'+kind);
      assert.deepEqual(await q.evaluate(()=>{const g=window.__game.state().groups[0];return [g.at,g.foes[0].hp];}),
        kind==='bat'?[from,20]:[to,14]);
      await q.close();
    }
    summary[width]={steps:[5,10,step],labels,landed:true,built:true,bat:true,hound:true};
  }
});
