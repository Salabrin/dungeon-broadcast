import {fixedFloor as createGame} from './capture.mjs';
import assert from 'node:assert/strict';
import {tsImport} from 'tsx/esm/api';
import {capture,frames,frameEdge,edgeSelector,approach,selectRoom} from './capture.mjs';
const {observe,edgeStep}=await tsImport('../src/sim/index.ts',import.meta.url);
function fixture(kind,state='shut') {
  const s=createGame(7),e=s.edges.find(e=>e.kind===kind && e.door && e.a>=1);
  s.groups=[];
  const a=s.rooms[e.a],b=s.rooms[e.b];
  for(const r of [a,b]) Object.assign(r,{knowledge:'detected',camp:false,sealed:false});
  Object.assign(a,{visited:true,knowledge:'cleared',mark:'ordinary',searched:false,opened:0});
  s.hero.at=a.id;s.hero.step=edgeStep(a,b);s.rng.s=1;
  e.door={state,hp:state==='broken'?0:10};observe(s);
  return {s,e,a,b};
}
const advance=async(p,t)=>{await p.evaluate(t=>window.__game.advance(t),t);await frames(p);};
const choice=name=>'.door-choices:not([hidden]) [aria-label="'+name+'"]';
await capture('p16-doors',20,{v:12,roomFix:1,state:createGame(7)},async({open,folder,summary})=>{
  const snap=(p,name)=>p.screenshot({path:folder+'/'+name+'.png'});
  for(const kind of ['door','ladder']) for(const zoom of [.62,1.55]) {
    const noun=kind==='door'?'door':'hatch';
    for(const start of ['shut','broken']) {
      const {s,e}=fixture(kind,start);
      const p=await open(s),sel=edgeSelector(e.a,e.b),tag=noun+'-'+zoom;
      const rungs=sel.replace('"]','-rungs"]');
      const display=async(state,labels)=>{
        await frameEdge(p,e.a,e.b,zoom);
        await snap(p,tag+'-'+state+'-rest');
        await p.hover(sel);await frames(p);
        const title=state[0].toUpperCase()+state.slice(1)+' '+noun;
        assert.equal(await p.$eval('.thing-name',n=>n.textContent),title);
        await snap(p,tag+'-'+state+'-hover');
        await p.click(sel);await approach(p);await p.waitForSelector(choice(labels[0]));
        assert.deepEqual(await p.$$eval('.door-choices button',els=>els.map(n=>n.ariaLabel)),labels);
        await snap(p,tag+'-'+state+'-choices');
      };
      if(start==='broken') await display(start,['Board up']);
      else {
        if(kind==='ladder') {
          await frameEdge(p,e.a,e.b,zoom);await p.hover(rungs);await frames(p);
          assert.equal(await p.$eval('.thing-name',n=>n.textContent),'Ladder');await snap(p,tag+'-rungs');
          await p.click(rungs);await approach(p);
          assert.equal(await p.evaluate(()=>window.__game.state().hero.at),e.a);
          await p.waitForSelector(choice('Open'));
          await selectRoom(p,e.a,4);await approach(p);
        }
        await display('shut',['Open','Peep','Board up']);
        await p.click(choice('Peep'));await frames(p);
        assert.equal(await p.evaluate(()=>window.__game.state().stats.peeps),1);
        await snap(p,tag+'-peep');
        await p.waitForSelector(choice('Open'));
        await p.click(choice('Open'));await advance(p,.75);
        await display('open',['Close','Board up']);
        assert.equal(await p.$(choice('Look first')),null);
        await p.click(choice('Close'));await advance(p,.375);
        assert.equal(await p.evaluate(()=>!!window.__game.state().swing),true);
        assert.equal(await p.$('.work-count:not([hidden])'),null);
        await snap(p,tag+'-half-close');await advance(p,.375);
      }
      await p.close();
    }
  }
  // A known level removes the look choice. An unreadable level across an open
  // hatch still has the original hover, click and scouting-practice checks.
  for(const zoom of [.62,1.55]) {
    const {s,a,b}=fixture('ladder','open'),g=createGame(7).groups[0];
    Object.assign(g,{at:b.id,from:b.id,behaviour:'sit',estimate:null});g.foes[0].kind='warden';
    s.groups=[g];s.rng.s=1;observe(s);
    const p=await open(s);await frameEdge(p,a.id,b.id,zoom);
    await p.click(edgeSelector(a.id,b.id));await approach(p);
    await p.hover(choice('Look first'));await frames(p);
    assert.equal(await p.$eval('.thing-name',n=>n.textContent),'Look first');
    await snap(p,'hatch-'+zoom+'-look-first');
    const uses=await p.evaluate(()=>window.__game.state().hero.scoutUses);
    await p.click(choice('Look first'));await frames(p);
    assert.equal(await p.evaluate(()=>window.__game.state().hero.scoutUses),uses+1);
    await p.close();
  }
  const quiet=fixture('door');
  quiet.s.rng.s=12;
  const quietPage=await open(quiet.s);
  await frameEdge(quietPage,quiet.e.a,quiet.e.b,1.55);
  await quietPage.click(edgeSelector(quiet.e.a,quiet.e.b));await approach(quietPage);
  await quietPage.click(choice('Peep'));await frames(quietPage);
  assert.match(await quietPage.$eval('.thing-name',n=>n.textContent),/learned nothing/);
  await quietPage.waitForSelector(choice('Open'));await snap(quietPage,'quiet-peep-choices');
  await quietPage.click(choice('Open'));await advance(quietPage,.75);
  assert.equal(await quietPage.evaluate(({a,b})=>window.__game.state().edges.find(e=>e.a===a && e.b===b).door.state,quiet.e),'open');
  await quietPage.close();
  const {s,e,a,b}=fixture('door','open');
  const h=createGame(7).groups[0];h.foes=[{...h.foes[0],kind:'hound'}];
  Object.assign(h,{at:b.id,home:b.id,from:b.id,behaviour:'hunt',hunting:true,trail:a.id,due:1});s.groups=[h];
  const attacked=await open(s),sel=edgeSelector(a.id,b.id);
  await frameEdge(attacked,a.id,b.id,1.55);
  await attacked.click(sel);await frames(attacked);await attacked.click(choice('Close'));
  await advance(attacked,2.6);await attacked.click('.breach .show');await frames(attacked);
  for(const [i,dt] of [1,3,4].entries()){
    await advance(attacked,dt);await snap(attacked,'splinters-'+(i+1));
    assert.equal(await attacked.$eval('.breach span',n=>n.textContent.split(' — ')[0]),'Door under attack');
  }
  await advance(attacked,2);assert.equal(await attacked.evaluate(({a,b})=>window.__game.state().edges.find(x=>x.a===a && x.b===b).door.state,e),'broken');
  await snap(attacked,'hound-through');await attacked.close();
  for(const job of ['search','boards','camp']) {
    const {s,a,b}=fixture('door');s.hero.supplies=3;
    if(job==='camp') s.hero.step=3;
    const p=await open(s);await frameEdge(p,a.id,b.id,1.55);
    if(job==='boards') {await p.click(edgeSelector(a.id,b.id));await frames(p);await p.click(choice('Board up'));}
    else if(job==='camp'){await p.keyboard.press('c');await p.click('#make-camp');}
    else await p.click('[data-thing="container-'+a.id+'-0"]');
    await approach(p);await advance(p,.8);await p.waitForSelector('.work-count:not([hidden])');
    assert.equal(await p.$eval('.work-count',n=>n.textContent),'');
    await snap(p,'ring-'+job);await p.close();
  }
  const phone=fixture('ladder'),p=await open(phone.s);
  await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});await frames(p);
  await frameEdge(p,phone.a.id,phone.b.id,1);
  await p.tap(edgeSelector(phone.a.id,phone.b.id));await approach(p);await p.waitForSelector(choice('Open'));
  await snap(p,'phone-shut-hatch');await p.tap(choice('Open'));await advance(p,.75);
  const rung=edgeSelector(phone.a.id,phone.b.id).replace('"]','-rungs"]');
  await p.tap(rung);await approach(p);
  assert.equal(await p.evaluate(()=>window.__game.state().hero.at),phone.b.id);
  await snap(p,'phone-climbed');await p.close();
  summary.zooms=[.62,1.55];summary.phone=[390,844];
});
