import {fixedFloor as createGame} from './capture.mjs';
import {selectRoom,approach,searchSelector} from './capture.mjs';
import assert from 'node:assert/strict';
import {tsImport} from 'tsx/esm/api';
const {advance,issue,check,firstFit,perception,reachable,RULES}=await tsImport('../src/sim/index.ts',import.meta.url);
const {equipBest,chooseCareful}=await tsImport('./botlib.ts',import.meta.url);

// Find reproducible checkpoints by playing fresh floors through real orders.
function checkpoints() {
  const result={};
  for(let seed=1;seed<=30;seed++){
    const s=createGame(seed);
    while(!s.won && s.time<1800){
      const here=s.rooms[s.hero.at];
      if(s.act.type==='idle' || s.act.type==='rest'){
        const ground=s.hero.items.filter(i=>i.place.type==='floor' && i.place.room===here.id);
        const blocked=ground.find(i=>!firstFit(s,i));
        if(!result.full && blocked) result.full={save:structuredClone(s),id:blocked.id};
        if(!result.search && !here.searched && here.searchDraught && here.searchRoll<RULES.searchChance[here.mark] &&
          !check(s,{type:'search',room:here.id})) {
          const copy=structuredClone(s);
          issue(copy,{type:'search',room:here.id});
          const drops=advance(copy,14);
          const items=copy.hero.items.filter(i=>i.place.type==='floor' && i.place.room===here.id);
          if(drops.some(e=>e.type==='loot') && items.length>=2) {
            // A walking patrol can reach the landing during the pickup trip.
            // Choose a played checkpoint where both clicks can finish.
            for(const e of copy.edges) {
              if(e.obstacle || e.barricade || e.kind==='wall' || e.door?.state==='shut' || ![e.a,e.b].includes(here.id)) continue;
              const next=e.a===here.id?e.b:e.a;
              if(copy.rooms[next].knowledge!=='cleared' || copy.rooms[next].memory.present) continue;
              const trial=structuredClone(copy);
              const complete=o=>{
                if(issue(trial,o)) return false;
                for(let i=0;i<240 && trial.act.type==='walk';i++) advance(trial,.1);
                return trial.act.type==='idle';
              };
              if(!complete({type:'pickUp',item:items[0].id}) || !complete({type:'go',room:next,step:4}) ||
                trial.hero.at!==next || !complete({type:'pickUp',item:items[1].id}) || trial.hero.at!==here.id) continue;
              result.search=structuredClone(s);result.next=next;break;
            }
          }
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
            if(advance(copy,14).some(e=>e.type==='draught')){
              issue(copy,{type:'wear',item:lamp.id});
              issue(copy,{type:'search',room:here.id});
              if(advance(copy,14).some(e=>e.type==='passage')) {
                const loose=copy.hero.items.find(i=>i.place.type==='floor' && i.place.room===here.id &&
                  !check(copy,{type:'pickUp',item:i.id}) && i.def!=='pouch' && !['health','tonic'].includes(i.def));
                if(loose) {
                  // A roaming patrol can interrupt the pickup between the search step and the item.
                  issue(copy,{type:'pickUp',item:loose.id});
                  while(copy.act.type==='walk') advance(copy,.1);
                  if(loose.place.type==='pack') result.secret={save:start,id:lamp.id,loose:loose.id};
                }
              }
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
      if(result.search && result.full && result.secret && result.rustle) return result;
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
      animation.currentTime=animation.effect.getTiming().duration*.34;
      // Persist Chrome's sampled transform during the screenshot's compositor frame.
      animation.commitStyles(); animation.cancel();
      const lift=-new DOMMatrix(getComputedStyle(el).transform).m42;
      if(lift < el.offsetHeight*.65) throw Error('item is not visibly above its resting point: '+lift);
    });
  }
  const drops=await open(found.search);
  await wait(650);
  await drops.click(searchSelector(found.search));
  await step(drops,14);
  const item=await drops.waitForSelector('.ground-item.hop');
  const id=await item.evaluate(el=>el.dataset.item);
  const selector='.ground-item[data-item="'+id+'"]';
  await freezeHop(drops,selector);
  await shot(drops,'09-drop-mid-hop');
  await item.evaluate(el=>{el.classList.remove('hop');el.style.removeProperty('transform');});
  await drops.hover(selector);
  await drops.waitForSelector('.thing-name:not([hidden])');
  await shot(drops,'10-floor-card');
  await drops.click(selector);await approach(drops);
  await drops.waitForFunction(id=>!document.querySelector('.ground-item[data-item="'+id+'"]'),{},id);
  const startRoom=found.search.hero.at;
  const remaining=await drops.$('.ground-item');
  const next=found.next;
  assert.ok(remaining && next!==undefined);
  const otherId=await drops.evaluate(room=>window.__game.state().hero.items.find(i=>i.place.type==='floor' && i.place.room===room).id,startRoom);
  await selectRoom(drops,next);
  await approach(drops);await turn(drops);
  assert.equal(await drops.evaluate(()=>window.__game.state().hero.at),next);
  await drops.click('.ground-item[data-item="'+otherId+'"]');
  assert.equal(await drops.evaluate(()=>window.__game.state().act.after.type),'pickUp');
  await approach(drops);await turn(drops);
  assert.equal(await drops.evaluate(()=>window.__game.state().hero.at),startRoom);
  assert.equal(await drops.$('.ground-item[data-item="'+otherId+'"]'),null);
  await drops.close();

  const full=await open(found.full.save);
  await wait(800);
  const blocked='.ground-item[data-item="'+found.full.id+'"]';
  const before=await full.evaluate(()=>window.__game.state());
  await full.hover(blocked);
  await full.waitForSelector('.thing-name:not([hidden])');
  await shot(full,'11a-equipment-card');
  await full.click(blocked);
  assert.match(await full.$eval('.thing-name',el=>el.textContent),/no room/i);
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
  // Loose loot can cover the centre of the container in a naturally played room.
  const visiblePoint=await secret.$eval(searchSelector(found.secret.save),el=>{
    const r=el.getBoundingClientRect();
    for(let y=r.top+1;y<r.bottom;y+=2) for(let x=r.left+1;x<r.right;x+=2)
      if(el.contains(document.elementFromPoint(x,y))) return {x,y};
  });
  assert.ok(visiblePoint,'container has an exposed clickable surface');
  await secret.mouse.click(visiblePoint.x,visiblePoint.y);await step(secret,14);await turn(secret);
  assert.equal(await secret.evaluate(id=>window.__game.state().rooms[id].draught,room),true);
  const search='[data-thing="draught-'+room+'"]';
  await secret.hover(search);await turn(secret);
  assert.match(await secret.$eval('.thing-name',e=>e.textContent),/Needs sharper senses/);
  await shot(secret,'13-draught');
  await secret.click('#openPack');
  await secret.click('#items .piece[data-item="'+found.secret.id+'"]',{button:'right'});
  await secret.click('#closePack');
  await secret.click(search);
  await step(secret,14);await turn(secret);
  assert.equal(await secret.evaluate(()=>window.__game.state().passages[1].found),true);
  await shot(secret,'14-found-passage');
  await secret.setViewport({width:420,height:800,isMobile:true,hasTouch:true});
  await wait(850);
  await shot(secret,'15-phone-passage');
  const loose=found.secret.loose;
  assert.ok(loose);
  const looseSelector='.ground-item[data-item="'+loose+'"]';
  assert.ok(await secret.$eval(looseSelector,el=>{
    const r=el.getBoundingClientRect();
    return el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
  }),'the middle of the item is a touch target');
  await secret.tap(looseSelector);await approach(secret);
  await secret.waitForFunction(id=>window.__game.state().hero.items.find(i=>i.id===id)?.place.type==='pack',{},loose);
  await secret.close();
  summary.senses={drop:found.search.seed,noRoom:found.full.save.seed,rustle:found.rustle.save.seed,passage:found.secret.save.seed};
}
