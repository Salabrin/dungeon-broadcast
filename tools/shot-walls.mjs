import {fixedFloor as createGame} from './capture.mjs';
import {openDoorFloor} from './capture.mjs';
import {selectRoom,edgeSelector,approach as reach} from './capture.mjs';
import assert from 'node:assert/strict';
import {tsImport} from 'tsx/esm/api';
const {advance,breakSteps,check,issue,edgeStep,neighbours,solidWall,observe}=await tsImport('../src/sim/index.ts',import.meta.url);
const {chooseCareful,equipBest}=await tsImport('./botlib.ts',import.meta.url);

function checkpoints() {
  const found={};
  for(let seed=1;seed<=150;seed++) {
    const s=createGame(seed);
    while(!s.won && s.time<2400) {
      if(s.act.type==='idle' || s.act.type==='rest') {
        equipBest(s);
        const from=s.hero.at;
        const record=(key,to)=>{if((s.act.type==='idle' || s.act.type==='rest') && !found[key]) found[key]={s:structuredClone(s),from,to};};
        for(const e of s.edges.filter(e=>e.obstacle && [e.a,e.b].includes(from))) {
          const to=e.a===from?e.b:e.a;
          const method=check(s,{type:'edge',from,to,method:'pickaxe'})===null?'pick':'hands';
          const trial=structuredClone(s);
          if(issue(trial,{type:'edge',from,to,method:method==='pick'?'pickaxe':'hands'})) continue;
          while(trial.act.type==='walk') advance(trial,.1);
          advance(trial,3);
          if(trial.act.type==='work') record(e.kind+'-'+method,to);
        }
        for(const r of s.rooms.filter(r=>solidWall(s,from,r.id))) {
          const step=breakSteps(s,s.rooms[from],r)[0];
          const why=check(s,{type:'edge',from,to:r.id,method:'pickaxe',step});
          if(why==='noPickaxe') record('no-tool',r.id);
          if(!why){
            // A patrol can now reach Mara while she walks over to the wall.
            // Capture a naturally uninterrupted opening for the before/after pair.
            const trial=structuredClone(s);
            issue(trial,{type:'edge',from,to:r.id,method:'pickaxe',step});
            if(!advance(trial,24).some(e=>e.type==='edgeOpened' && e.wall)) continue;
            record(s.rooms[from].row===r.row?'door':'ladder',r.id);
            if(r.knowledge==='unknown') record('unseen',r.id);
          }
        }
        chooseCareful(s,true,'tool');
      }
      if(['door-hands','ladder-pick','door','ladder','unseen','no-tool'].every(k=>found[k])) return found;
      advance(s,.5);
    }
  }
  throw Error('Missing wall checkpoints: '+Object.keys(found).join(', '));
}

export async function inspectWalls({open,folder,summary}) {
  const found=checkpoints();
  const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
  const step=async(p,t)=>{await p.evaluate(t=>window.__game.advance(t),t);await wait(140);};
  const snap=(p,name)=>p.screenshot({path:folder+'/'+name+'.png'});
  const marker=edgeSelector;
  for(const name of ['door-hands','ladder-pick','no-tool','door','ladder','unseen']){
    const {s,from,to}=found[name];
    const p=await open(s);
    const aim='aim-'+Math.min(from,to)+'-'+Math.max(from,to);
    const spot=breakSteps(s,s.rooms[from],s.rooms[to])[0];
    const rubble=name==='door-hands'||name==='ladder-pick';
    const sel=rubble?marker(from,to):'[data-thing="'+aim+(spot===undefined?'':'-'+spot)+'"]';
    await wait(550);
    if(!rubble){
      assert.equal(await p.$(marker(from,to)),null);
      assert.equal(await p.$(sel),null);
      await p.keyboard.press('p');
      if(name==='no-tool'){
        assert.equal(await p.$eval('#pickaxe',e=>e.hidden),true);
        assert.equal(await p.$(sel),null);
        assert.equal(await p.evaluate(o=>window.__game.issue(o),{type:'edge',from,to,method:'pickaxe',step:spot}),'noPickaxe');
        assert.equal(await p.evaluate(()=>window.__game.state().act.type),'idle');
        await snap(p,'18-wall-refusal');await p.close();continue;
      }
      await p.waitForSelector(sel);
    }
    await p.hover(sel);
    await p.waitForSelector('.thing-name:not([hidden])');
    const hint=await p.$eval('.thing-name',el=>el.textContent);
    if(name.includes('-') && name!=='no-tool'){
      assert.match(hint,/Rubble/);assert.doesNotMatch(hint,/stamina|\d/);
      await snap(p,'16-rubble-'+name);
      await p.click(sel);await reach(p);
      const method=name==='door-hands'?'hands':'pickaxe';
      assert.equal(await p.evaluate(()=>window.__game.state().act.order.method),method);
      await step(p,3);
      assert.equal(await p.evaluate(()=>window.__game.state().act.type),'work');
      await p.hover(sel);await p.waitForFunction(()=>{
        const name=document.querySelector('.thing-name'),clock=document.querySelector('.work-count');
        return !name.hidden && name.textContent==='Rubble' && !clock.hidden &&
          name.getBoundingClientRect().bottom<=clock.getBoundingClientRect().top;
      });await snap(p,'17-clearing-'+method);
    } else {
      assert.match(hint,/Stone wall|Break floor|Break ceiling/i);
      await snap(p,'19-marked-'+name);
      await p.click(sel);await reach(p);
      assert.equal(await p.evaluate(()=>window.__game.state().act.type),'work');
      await step(p,20);
      const opened=await p.evaluate(({from,to})=>{
        const s=window.__game.state();
        return {edge:s.edges.find(e=>[e.a,e.b].includes(from)&&[e.a,e.b].includes(to)),visible:s.rooms[to].visible};
      },{from,to});
      assert.ok(opened.edge,'opened '+name+' on seed '+s.seed+' between '+from+' and '+to);
      assert.equal(opened.edge.kind,s.rooms[from].row===s.rooms[to].row?'door':'ladder');
      if(spot!==undefined)assert.equal(opened.edge.hole,true);
      assert.ok(opened.visible);
      if(name==='unseen') assert.equal(s.rooms[to].knowledge,'unknown');
      await snap(p,'20-opened-'+name);
    }
    await p.close();
  }
  // Isolate a timed collision at a known door; both construction and breaching
  // still run through the game's live orders and clock.
  const s=openDoorFloor(7), from=5;
  const to=neighbours(s,from).find(n=>n.room.col===from+1 && n.room.row===s.rooms[from].row).room.id;
  s.hero.at=from;s.hero.step=8;s.rooms[from].knowledge='cleared';
  s.rooms[to].knowledge='cleared';
  const patrol=s.groups[0], hunter=s.groups[1];
  const watch=neighbours(s,from).find(n=>n.room.row!==s.rooms[from].row).room.id;
  s.rooms[watch].knowledge='cleared';
  const approach=neighbours(s,from).find(n=>n.room.id!==to && n.room.id!==watch).room.id;
  Object.assign(patrol,{estimate:[1,3],at:approach,home:approach,behaviour:'patrol',run:[approach,from,to],direction:1,due:12});
  s.groups=[patrol];observe(s);
  const p=await open(s);await wait(550);
  await p.click(marker(from,to));await reach(p);
  await p.click('[aria-label="Board up"]');await step(p,8.3);
  await selectRoom(p,watch);await step(p,14);
  assert.equal(await p.evaluate(()=>window.__game.state().groups[0].direction),-1);
  assert.match(await p.$eval('#log',el=>el.textContent),/patrol turns back/);
  const sel=marker(from,to);await p.hover(sel);await snap(p,'21-patrol-turned');
  // Start with a pursuer already on the other side for the attack shots.
  const attacked=await p.evaluate(()=>window.__game.state());
  await p.close();
  attacked.hero.at=from;
  attacked.groups=[hunter];hunter.foes=[{...hunter.foes[0],kind:'imp',step:edgeStep(attacked.rooms[to],attacked.rooms[from])}];
  Object.assign(hunter,{at:to,home:to,behaviour:'hunt',hunting:true,trail:from,due:attacked.time});
  observe(attacked);
  const alert=await open(attacked);await wait(400);await step(alert,7);
  const warning='.breach .show';
  await alert.waitForSelector(warning);
  await wait(9500);
  assert.equal(await alert.$eval('#alerts .breach.bad .show',b=>b.textContent),'Show me');
  assert.equal(await alert.$$eval('.breach button:not(.dismiss)',bs=>bs.length),1);
  await alert.click(warning);await wait(200);
  assert.match(await alert.$eval('.breach span',b=>b.textContent),/Barricade under attack/);
  assert.match(await alert.$eval('#log',e=>e.textContent),/under attack/);
  await snap(alert,'22-attack-on-camera');
  const map=await (await alert.$('#map canvas')).boundingBox();
  for(let i=0;i<4;i++){
    await alert.mouse.move(map.x+map.width*.88,map.y+map.height*.45);await alert.mouse.down();
    await alert.mouse.move(map.x+map.width*.1,map.y+map.height*.45,{steps:8});await alert.mouse.up();
  }
  const off=await (await alert.$(sel)).boundingBox();
  assert.ok(off.x+off.width<map.x || off.x>map.x+map.width);
  await snap(alert,'23-attack-off-camera');
  await alert.click('#openPack');await alert.waitForSelector('#inventory[open] .breach .show');
  await alert.click('#inventory .breach .show');await alert.waitForSelector('#inventory:not([open])');
  await alert.waitForFunction(sel=>{
    const mark=document.querySelector(sel).getBoundingClientRect(), map=document.querySelector('#map').getBoundingClientRect();
    return Math.abs(mark.x+mark.width/2-map.x-map.width/2)<3;
  },{},sel);
  await alert.setViewport({width:420,height:800,isMobile:true,hasTouch:true});
  // Enabling mobile emulation reloads the page. Wait for the live attack to render again.
  await alert.waitForSelector(warning,{visible:true});
  await alert.tap(warning);await wait(350);
  await snap(alert,'24-phone-attack');
  await alert.tap('.breach .dismiss');await wait(350);
  assert.equal(await alert.$('.breach'),null);
  await alert.reload({waitUntil:'domcontentloaded'});
  await alert.waitForSelector(warning);
  await step(alert,14);
  assert.equal(await alert.$('.breach:not([hidden])'),null);
  assert.match(await alert.$eval('#log',e=>e.textContent),/breaks/);
  assert.ok(await alert.$$eval('#alerts .bad span',es=>es.some(e=>e.offsetHeight && /breaks/.test(e.textContent))));
  await snap(alert,'25-breached');
  await alert.close();
  summary.walls={checkpoints:Object.fromEntries(Object.entries(found).map(([key,v])=>[key,[v.s.seed,v.from,v.to]])),
    patrolTurn:true,offscreenWarning:true,phoneRecenter:true,attackReload:true};
}
