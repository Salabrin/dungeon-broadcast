import {fixedFloor as createGame} from './capture.mjs';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {tsImport} from 'tsx/esm/api';
import {inspectFixedActions} from './shot-fixed-actions.mjs';
import {capture, selectRoom, frames, approach} from './capture.mjs';
const {issue,grant,observe,edgeStep,isUpperHatch,atTop,route}=await tsImport('../src/sim/index.ts',import.meta.url);


function storeroom() {
  const s=createGame(7);
  // Keep the camera's normal world and the staged west/east/below faces from the brief.
  const r=s.rooms[1],west=s.rooms[0],east=s.rooms[2];
  s.groups=[];s.hero.at=r.id;
  Object.assign(r,{knowledge:'cleared',visited:true,name:'store',mark:'ordinary',opened:1,camp:false});
  Object.assign(west,{knowledge:'cleared',visited:true});
  // Isolate the three faces from option A; production floor generation stays untouched.
  s.rooms=s.rooms.slice(0,5);s.passages=[];
  Object.assign(s.rooms[4],{col:r.col,row:r.row+1,sealed:true,wallKnown:true});
  s.edges=[{a:0,b:1,kind:'door',obstacle:'rubble'},{a:1,b:2,kind:'door'},
    {a:2,b:3,kind:'door'},{a:1,b:4,kind:'wall'}];
  assert.equal(issue(s,{type:'pickUp',item:grant(s,'pickaxe').id}),null);
  observe(s);
  assert.equal(east.knowledge,'scouted');
  return s;
}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const {advance,check,changeIfWorn,staminaLimit,maxHp,RULES}=await tsImport('../src/sim/index.ts',import.meta.url);

// Record a fresh, normally played route in the current rules. The browser must
// reproduce the entire floor through map clicks and the pack, including the win.
function playRoute(seed) {
  const s=createGame(seed),steps=[];
  const send=(o,face)=>{if(issue(s,o))return false;steps.push({o,face,t:s.time,room:s.hero.at,step:s.hero.step,act:JSON.parse(JSON.stringify(s.act))});return true;};
  for(let tick=0;!s.won && tick<2400;tick++){
    if(s.act.type==='idle' || s.act.type==='rest') {
      for(const i of s.hero.items.filter(i=>i.place.type==='floor' && i.place.room===s.hero.at)){
        const d=changeIfWorn(s,i)?.delta;
        if(d && d.atk*3+d.def*2+d.stamina/10+d.sight>0) send({type:'wear',item:i.id});
      }
      const room=s.rooms[s.hero.at],low=s.act.type==='rest'
        ? s.hero.hp<maxHp(s.hero.level)-.5 || s.hero.stamina<staminaLimit(s)-.5
        : s.hero.hp<30 || s.hero.stamina<30;
      const camps=s.rooms.filter(r=>r.camp && r.visited);
      if(low && room.camp && s.act.type!=='rest') send({type:'rest',room:room.id});
      else if(low && !room.camp && !check(s,{type:'camp',room:room.id})) send({type:'camp',room:room.id});
      else if(low && !room.camp && check(s,{type:'camp',room:room.id})==='campAtOpening' && s.hero.supplies>=RULES.campSupplies && s.hero.stamina>0)
        send({type:'go',room:room.id,step:4});
      else if(low && !room.camp && camps.length) send({type:'go',room:camps.at(-1).id});
      else if(!low || !room.camp) {
        const nextRoom=s.rooms.filter(r=>!r.sealed && ['scouted','detected'].includes(r.knowledge) && !check(s,{type:'go',room:r.id}))
          .sort((a,b)=>b.col-a.col)[0];
        const frontier=s.edges.flatMap(e=>e.door?.state==='shut' && !e.barricade?
          [[e.a,e.b],[e.b,e.a]].filter(([from,to])=>s.rooms[from].knowledge==='cleared' &&
            s.rooms[to].knowledge!=='cleared' && route(s,s.hero.at,from)):[])
          .sort((a,b)=>s.rooms[b[1]].col-s.rooms[a[1]].col)[0];
        if(frontier && (!nextRoom || s.rooms[frontier[1]].col>nextRoom.col)) {
          const [from,to]=frontier;
          if(s.hero.at!==from) send({type:'go',room:from});
          else {
            const step=edgeStep(s.rooms[from],s.rooms[to]);
            const above=isUpperHatch(s,from,to);
            if(step!==s.hero.step || above && !atTop(s,to)) send({type:'go',room:from,step,hatch:above?to:undefined},frontier);
            else send({type:'edge',method:'open',from,to});
          }
        } else if(nextRoom) send({type:'go',room:nextRoom.id});
      }
    }
    advance(s,.5);
  }
  return s.won?{seed,steps,end:s.time}:null;
}
export async function playFloor(open,folder,summary) {
  let plan;for(const seed of [9,...Array.from({length:30},(_,i)=>i+1)]){plan=playRoute(seed);if(plan)break;}
  assert.ok(plan,'a floor won with map and pack orders');
  const p=await open(createGame(plan.seed));
  const elapse=async t=>{await p.evaluate(t=>window.__game.advance(Math.max(0,t-window.__game.state().time)),t);await frames(p);};
  for(const {o,face,t,room,step,act} of plan.steps){
    await elapse(t);
    if(o.type==='wear'){
      await p.click('#openPack');
      await p.click('#inventory .piece[data-item="'+o.item+'"]',{button:'right'});
      if(!summary.surgeWindow && await p.$('.surge-bar:not([hidden])')){
        assert.ok(await p.$eval('#inventory',el=>el.getBoundingClientRect().top>
          document.querySelector('.surge-bar').getBoundingClientRect().bottom));
        await p.screenshot({path:folder+'/09-surge-window.png'});
        summary.surgeWindow=true;
      }
      await p.click('#closePack');
      assert.equal(await p.evaluate(id=>window.__game.state().hero.items.find(i=>i.id===id).place.type,o.item),'body');
    } else {
      // Fast-forward moves Mara at once. Wait for the projected map to settle before aiming.
      await p.waitForFunction(async()=>{
        const a=window.__game.roomPoint(0);
        await new Promise(requestAnimationFrame);
        const b=window.__game.roomPoint(0);
        return Math.hypot(a.x-b.x,a.y-b.y)<.25;
      });
      if(o.type==='camp'){await p.keyboard.press('c');await p.click('#make-camp');}
      else if(o.type==='rest') await p.click('[data-thing="camp-'+o.room+'"]');
      else if(face) await p.click('[data-thing="edge-'+Math.min(...face)+'-'+Math.max(...face)+'"]');
      else if(o.type==='edge') {
        await p.click('[data-thing="edge-'+Math.min(o.from,o.to)+'-'+Math.max(o.from,o.to)+'"]');
        await p.click('[aria-label="Open"]');
      } else await selectRoom(p,o.room,o.step ?? 4);
    }
    const observed=await p.evaluate(()=>{
      const s=window.__game.state();return {room:s.hero.at,step:s.hero.step,act:s.act};
    });
    assert.deepEqual(observed,{room,step,act},'map and pack replay at '+t+'s: '+o.type);
  }
  await elapse(plan.end);assert.ok(await p.evaluate(()=>window.__game.state().won));
  await p.screenshot({path:folder+'/10-gatekeeper.png'});summary.clickFloor={seed:plan.seed,orders:plan.steps.length,gameSeconds:plan.end};await p.close();
}
const legacy=JSON.parse(readFileSync(new URL('../tests/fixtures/p07-save.json',import.meta.url),'utf8'));
await capture('p08-actions',20,legacy,async({open,folder,summary,clock})=>{
  const s=storeroom(),p=await open(s),snap=name=>p.screenshot({path:folder+'/'+name+'.png'});
  await wait(400);assert.equal(await p.$('.map-action,.edge-mark,.action-card'),null);await snap('01-room');
  await p.hover('[data-thing="edge-0-1"]');await frames(p);assert.match(await p.$eval('.thing-name',e=>e.textContent),/Rubble/);
  await p.click('[data-thing="edge-0-1"]');await approach(p);assert.equal(await p.evaluate(()=>window.__game.state().act.order.method),'pickaxe');
  await snap('02-working');await selectRoom(p,1,5);await approach(p);
  await p.click('[data-thing="edge-1-2"]');await approach(p);await snap('03-door-choices');
  assert.deepEqual(await p.$$eval('.door-choices button',els=>els.map(e=>e.ariaLabel)),['Board up']);
  await p.click('[aria-label="Board up"]');await p.evaluate(()=>window.__game.advance(8));await frames(p);
  assert.ok(await p.evaluate(()=>window.__game.state().edges.find(e=>e.b===2).barricade));
  await p.click('[data-thing="edge-1-2"]');await approach(p);await p.waitForSelector('[aria-label="Take it down"]',{visible:true});await p.click('[aria-label="Take it down"]');await p.evaluate(()=>window.__game.advance(4));
  await clock(p);await p.close();await inspectFixedActions(open,s,folder,summary);await playFloor(open,folder,summary);
});
