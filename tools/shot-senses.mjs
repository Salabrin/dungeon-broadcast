import {selectRoom} from './capture.mjs';
import assert from 'node:assert/strict';
import {tsImport} from 'tsx/esm/api';
const {createGame,advance,issue,check,firstFit,perception,reachable,RULES}=await tsImport('../src/sim/index.ts',import.meta.url);
const {equipBest,chooseCareful}=await tsImport('./botlib.ts',import.meta.url);

// Find reproducible checkpoints by playing fresh floors through real orders.
function checkpoints() {
  const result={};
  for(let seed=1;seed<=30;seed++){
    const s=createGame(seed);
    while(!s.won && s.time<1800){
      const here=s.rooms[s.hero.at];
      if(s.act.type==='idle'){
        const ground=s.hero.items.filter(i=>i.place.type==='floor' && i.place.room===here.id);
        const blocked=ground.find(i=>!firstFit(s,i));
        if(!result.full && blocked) result.full={save:structuredClone(s),id:blocked.id};
        if(!result.search && !here.searched && here.searchDraught && here.searchRoll<RULES.searchChance[here.mark] &&
          !check(s,{type:'search',room:here.id})) {
          const copy=structuredClone(s);
          issue(copy,{type:'search',room:here.id});
          const drops=advance(copy,6);
          const neighbour=copy.edges.filter(e=>!e.obstacle && !e.barricade && e.kind!=='wall' && [e.a,e.b].includes(here.id))
            .map(e=>copy.rooms[e.a===here.id?e.b:e.a]).find(r=>r.knowledge==='cleared' && !r.memory.present);
          if(neighbour && drops.some(e=>e.type==='loot') && copy.hero.items.filter(i=>i.place.type==='floor' && i.place.room===here.id).length>=2)
            result.search=structuredClone(s);
        }
        const hard=s.passages[1];
        if(!result.secret && !hard.found && [hard.a,hard.b].includes(here.id) &&
          !check(s,{type:'search',room:here.id})){
          const copy=structuredClone(s);
          const gear=copy.hero.items.filter(i=>reachable(copy,i) && ['lampcap','pendant'].includes(i.def));
          for(const i of gear) if(i.place.type==='body') issue(copy,{type:'takeOff',item:i.id});
          const lamp=gear.find(i=>i.place.type==='pack');
          if(lamp && perception(copy)===2){
            const start=structuredClone(copy);
            issue(copy,{type:'search',room:here.id});
            if(advance(copy,6).some(e=>e.type==='draught')){
              issue(copy,{type:'wear',item:lamp.id});
              issue(copy,{type:'search',room:here.id});
              if(advance(copy,6).some(e=>e.type==='passage') && copy.hero.items.some(i=>i.place.type==='floor' &&
                i.place.room===here.id && !check(copy,{type:'pickUp',item:i.id}))) result.secret={save:start,id:lamp.id};
            }
          }
        }
        equipBest(s);chooseCareful(s);
      }
      const imminent=!result.rustle && s.groups.some(g=>g.behaviour!=='sit' && g.due<=s.time+.51);
      const before=imminent?structuredClone(s):null;
      const events=advance(s,.5);
      if(before){
        const e=events.find(e=>e.type==='rustle' && before.rooms[e.room].knowledge==='unknown' &&
          Math.abs(before.rooms[e.room].col-here.col)<=2);
        if(e) result.rustle={save:before,room:e.room};
      }
      if(Object.keys(result).length===4) return result;
    }
  }
  throw Error('Missing natural checkpoint; found '+Object.keys(result));
}

export async function inspectSenses({open,folder,summary}) {
  const found=checkpoints();
  const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
  const step=(page,seconds)=>page.evaluate(t=>window.__game.advance(t),seconds);
  const turn=page=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
  const shot=(page,name)=>page.screenshot({path:folder+'/'+name+'.png'});
  async function freezeHop(page,selector){
    await page.waitForSelector(selector+'.hop');
    // Hold the actual CSS animation at its apex so PNG timing is independent of Chrome's compositor.
    await page.$eval(selector,el=>{
      const animation=el.getAnimations()[0];
      animation.pause();
      animation.currentTime=340;
      // Persist Chrome's sampled transform during the screenshot's compositor frame.
      animation.commitStyles(); animation.cancel();
      const lift=-new DOMMatrix(getComputedStyle(el).transform).m42;
      if(lift < el.offsetHeight*.65) throw Error('item is not visibly above its resting point: '+lift);
    });
  }
  const drops=await open(found.search);
  await wait(650);
  await drops.click('.map-action[data-action="search"]');
  await step(drops,6);
  const item=await drops.waitForSelector('.ground-item.hop');
  const id=await item.evaluate(el=>el.dataset.item);
  const selector='.ground-item[data-item="'+id+'"]';
  await freezeHop(drops,selector);
  await shot(drops,'09-drop-mid-hop');
  await item.evaluate(el=>{el.classList.remove('hop');el.style.removeProperty('transform');});
  await drops.hover(selector);
  await drops.waitForSelector('body>.item-card:not([hidden]) footer');
  await shot(drops,'10-floor-card');
  await drops.click(selector);
  await drops.waitForFunction(id=>!document.querySelector('.ground-item[data-item="'+id+'"]'),{},id);
  const startRoom=found.search.hero.at;
  const remaining=await drops.$('.ground-item');
  const next=found.search.edges.filter(e=>e.a===startRoom || e.b===startRoom)
    .map(e=>e.a===startRoom?e.b:e.a).find(id=>found.search.rooms[id].knowledge==='cleared' && !found.search.rooms[id].memory.present);
  assert.ok(remaining && next!==undefined);
  const otherId=await drops.evaluate(room=>window.__game.state().hero.items.find(i=>i.place.type==='floor' && i.place.room===room).id,startRoom);
  await selectRoom(drops,next);
  await drops.click('.map-action[data-action="go"]');
  await step(drops,3);await turn(drops);
  assert.equal(await drops.evaluate(()=>window.__game.state().hero.at),next);
  await drops.click('.ground-item[data-item="'+otherId+'"]');
  assert.equal(await drops.evaluate(()=>window.__game.state().act.after.type),'pickUp');
  await step(drops,3);await turn(drops);
  assert.equal(await drops.evaluate(()=>window.__game.state().hero.at),startRoom);
  assert.equal(await drops.$('.ground-item[data-item="'+otherId+'"]'),null);
  await drops.close();

  const full=await open(found.full.save);
  await wait(800);
  const blocked='.ground-item[data-item="'+found.full.id+'"]';
  const before=await full.evaluate(()=>window.__game.state());
  await full.hover(blocked);
  await full.waitForSelector('body>.item-card:not([hidden]) section');
  await shot(full,'11a-equipment-card');
  await full.click(blocked);
  await freezeHop(full,blocked);
  assert.equal(await full.$eval(blocked,el=>el.dataset.feedback),'No room');
  assert.deepEqual(await full.evaluate(()=>window.__game.state()),before);
  await shot(full,'11-no-room');
  await full.close();

  const heard=await open(found.rustle.save);
  await wait(550);
  await step(heard,.5);
  const rustle='.rustle[data-room="'+found.rustle.room+'"]';
  await heard.waitForSelector(rustle);
  assert.equal(await heard.evaluate(id=>window.__game.state().rooms[id].knowledge,found.rustle.room),'unknown');
  await heard.$eval(rustle,el=>{const animation=el.getAnimations()[0];animation.pause();animation.currentTime=510;});
  assert.ok(await heard.$eval(rustle,el=>Number(getComputedStyle(el).opacity)>0 && Number(getComputedStyle(el).opacity)<1));
  await shot(heard,'12-unseen-rustle');
  await heard.$eval(rustle,el=>el.getAnimations()[0].play());
  await heard.waitForSelector(rustle,{hidden:true,timeout:5000});
  await heard.close();

  const secret=await open(found.secret.save);
  const room=found.secret.save.hero.at;
  await wait(650);
  const search='.map-action[data-action="search"]';
  await secret.click(search);
  await step(secret,6);await turn(secret);
  assert.equal(await secret.evaluate(id=>window.__game.state().rooms[id].draught,room),true);
  assert.equal(await secret.$eval(search,b=>b.getAttribute('aria-disabled')),'true');
  await secret.mouse.move(2,2);await secret.hover(search);await secret.waitForSelector('#action-cost:not([hidden])');
  assert.match(await secret.$eval('#action-cost',e=>e.textContent),/Needs sharper senses/);
  const face=await secret.evaluate(id=>{
    const game=window.__game, s=game.state(), r=s.rooms[id], p=s.passages.find(p=>!p.found && [p.a,p.b].includes(id));
    const other=s.rooms[p.a===id?p.b:p.a], center=game.roomPoint(id), end=game.roomPoint(other.id);
    const map=document.querySelector('#map canvas').getBoundingClientRect();
    return {x:map.x+center.x+(end.x-center.x)*95/246,y:map.y+center.y+(end.y-center.y)*54/166};
  },room);
  // Dismiss the focused refusal card before inspecting the draught on the wall itself.
  await selectRoom(secret,room);
  await secret.mouse.move(face.x,face.y);
  await secret.waitForFunction(()=>{
    const hint=document.querySelector('.map-hint');
    return hint.getClientRects().length && hint.textContent.includes('draught');
  });
  await shot(secret,'13-draught');
  await secret.click('#openPack');
  await secret.click('#items .piece[data-item="'+found.secret.id+'"]',{button:'right'});
  await secret.click('#closePack');
  await secret.click(search);
  await step(secret,6);await turn(secret);
  assert.equal(await secret.evaluate(()=>window.__game.state().passages[1].found),true);
  await shot(secret,'14-found-passage');
  await secret.setViewport({width:420,height:800,isMobile:true,hasTouch:true});
  await wait(850);
  await shot(secret,'15-phone-passage');
  const loose=await secret.evaluate(()=>{const s=window.__game.state();return s.hero.items.find(i=>i.place.type==='floor' && i.place.room===s.hero.at)?.id;});
  assert.ok(loose);
  // On a narrow screen an action ring can cover the middle of the floor item.
  // Hit-test the actual item and tap the centre of its widest exposed span.
  const exposed=await secret.$eval('.ground-item[data-item="'+loose+'"]',el=>{
    const r=el.getBoundingClientRect(), cx=r.x+r.width/2, cy=r.y+r.height/2;
    let best=null;
    for(let y=Math.ceil(r.top);y<r.bottom;y++){
      let width=0;
      for(let x=Math.ceil(r.left);x<r.right;x++){
        width=el.contains(document.elementFromPoint(x,y)) ? width+1 : 0;
        const middle=x-(width-1)/2, distance=Math.hypot(middle-cx,y-cy);
        if(width && (!best || width>best.width || width===best.width && distance<best.distance))
          best={x:middle,y,width,distance};
      }
    }
    return best;
  });
  assert.ok(exposed,'floor item has a touchable point');
  await secret.touchscreen.tap(exposed.x,exposed.y);
  await secret.waitForFunction(id=>window.__game.state().hero.items.find(i=>i.id===id)?.place.type==='pack',{},loose);
  await secret.close();
  summary.senses={drop:found.search.seed,noRoom:found.full.save.seed,rustle:found.rustle.save.seed,passage:found.secret.save.seed};
}
