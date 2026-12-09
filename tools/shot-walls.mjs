import {selectRoom} from './capture.mjs';
import assert from 'node:assert/strict';
import {tsImport} from 'tsx/esm/api';
const {createGame,advance,check,neighbours,solidWall,observe}=await tsImport('../src/sim/index.ts',import.meta.url);
const {chooseCareful,equipBest}=await tsImport('./botlib.ts',import.meta.url);

function checkpoints() {
  const found={};
  for(let seed=1;seed<=30;seed++) {
    const s=createGame(seed);
    while(!s.won && s.time<2400) {
      if(s.act.type==='idle') {
        equipBest(s);
        const from=s.hero.at;
        const record=(key,to)=>{if(!found[key]) found[key]={s:structuredClone(s),from,to};};
        for(const e of s.edges.filter(e=>e.obstacle && [e.a,e.b].includes(from))) {
          const to=e.a===from?e.b:e.a;
          const method=check(s,{type:'edge',from,to,method:'pickaxe'})===null?'pick':'hands';
          if(!check(s,{type:'edge',from,to,method:'hands'})) record(e.kind+'-'+method,to);
        }
        for(const r of s.rooms.filter(r=>solidWall(s,from,r.id))) {
          const why=check(s,{type:'edge',from,to:r.id,method:'pickaxe'});
          if(why==='noPickaxe') record('no-tool',r.id);
          if(!why){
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
  const marker=(from,to)=>'.edge-mark[data-edge="'+[from,to].sort((a,b)=>a-b).join('-')+'"]';
  const face=(to)=>'.map-action[data-to="'+to+'"]';
  for(const name of ['door-hands','ladder-pick','no-tool','door','ladder','unseen']){
    const {s,from,to}=found[name];
    const p=await open(s), sel=face(to);
    await wait(550);
    await p.hover(sel);
    await p.waitForSelector('#action-cost:not([hidden])');
    const hint=await p.$eval('#action-cost',el=>el.textContent);
    if(name.includes('-') && name!=='no-tool'){
      assert.match(hint,/40 s/);
      if(name==='door-hands') assert.doesNotMatch(hint,/10 s/); else assert.match(hint,/10 s/);
      assert.equal(hint.includes('Needs a pickaxe'),name==='door-hands');
      await snap(p,'16-rubble-'+name);
      await p.click(sel);
      const method=name==='door-hands'?'hands':'pickaxe';
      if(method==='pickaxe'){
        const choices=await p.$$('#action-cost button');
        const pick=await Promise.all(choices.map(b=>b.evaluate(el=>el.textContent)));
        const index=pick.findIndex(label=>/pickaxe/i.test(label));assert.ok(index>=0);
        await choices[index].click();
      }
      assert.equal(await p.evaluate(()=>window.__game.state().act.order.method),method);
      await step(p,3);
      assert.equal(await p.evaluate(()=>window.__game.state().act.type),'work');
      await p.hover(sel);await snap(p,'17-clearing-'+method);
    } else if(name==='no-tool'){
      assert.match(hint,/Needs a pickaxe/);
      await p.click(sel);
      assert.equal(await p.$eval(sel,el=>el.getAttribute('aria-disabled')),'true');
      assert.equal(await p.evaluate(()=>window.__game.state().act.type),'idle');
      await snap(p,'18-wall-refusal');
    } else {
      await snap(p,'19-marked-'+name);
      await p.click(sel);
      assert.equal(await p.evaluate(()=>window.__game.state().act.type),'work');
      await step(p,20);
      const opened=await p.evaluate(({from,to})=>{
        const s=window.__game.state();
        return {edge:s.edges.find(e=>[e.a,e.b].includes(from)&&[e.a,e.b].includes(to)),visible:s.rooms[to].visible};
      },{from,to});
      assert.equal(opened.edge.kind,s.rooms[from].row===s.rooms[to].row?'door':'ladder');
      assert.ok(opened.visible);
      if(name==='unseen') assert.equal(s.rooms[to].knowledge,'unknown');
      await snap(p,'20-opened-'+name);
    }
    await p.close();
  }
  // Isolate a timed collision at a known door; both construction and breaching
  // still run through the game's live orders and clock.
  const s=createGame(7), from=5;
  const to=neighbours(s,from).find(n=>n.room.col===from+1 && n.room.row===s.rooms[from].row).room.id;
  s.hero.at=from;s.rooms[from].knowledge='cleared';
  s.rooms[to].knowledge='cleared';
  const patrol=s.groups[0], hunter=s.groups[1];
  const watch=neighbours(s,from).find(n=>n.room.row!==s.rooms[from].row).room.id;
  s.rooms[watch].knowledge='cleared';
  const approach=neighbours(s,from).find(n=>n.room.id!==to && n.room.id!==watch).room.id;
  Object.assign(patrol,{estimate:[1,3],at:approach,home:approach,behaviour:'patrol',run:[approach,from,to],direction:1,due:12});
  s.groups=[patrol];observe(s);
  const p=await open(s);await wait(550);
  await p.hover(face(to)+'[data-action=through]');
  await p.click(face(to)+'[data-action=build]');await step(p,8.3);
  await selectRoom(p,watch);
  await p.click('.map-action[data-action="go"][data-room="'+watch+'"]');await step(p,14);
  assert.equal(await p.evaluate(()=>window.__game.state().groups[0].direction),-1);
  assert.match(await p.$eval('#log',el=>el.textContent),/patrol turns back/);
  const sel=marker(from,to);await p.hover(sel);await snap(p,'21-patrol-turned');
  // Start with a pursuer already on the other side for the attack shots.
  const attacked=await p.evaluate(()=>window.__game.state());
  await p.close();
  attacked.hero.at=from;
  attacked.groups=[hunter];
  Object.assign(hunter,{at:to,home:to,behaviour:'hunt',hunting:true,trail:from,due:attacked.time});
  observe(attacked);
  const alert=await open(attacked);await wait(400);await step(alert,7);
  const warning='#breaches button';
  await alert.waitForSelector(warning);
  await alert.click(warning);await wait(200);
  assert.match(await alert.$eval(warning,b=>b.textContent),/Barricade under attack/);
  assert.match(await alert.$eval('#log',e=>e.textContent),/under attack/);
  await snap(alert,'22-attack-on-camera');
  const map=await (await alert.$('#map canvas')).boundingBox();
  for(let i=0;i<4;i++){
    await alert.mouse.move(map.x+map.width*.88,map.y+60);await alert.mouse.down();
    await alert.mouse.move(map.x+map.width*.1,map.y+60,{steps:8});await alert.mouse.up();
  }
  const off=await (await alert.$(sel)).boundingBox();
  assert.ok(off.x+off.width<map.x || off.x>map.x+map.width);
  await snap(alert,'23-attack-off-camera');
  await alert.click('#openPack');await alert.waitForSelector('#inventory[open] #breaches button');
  await alert.click('#inventory #breaches button');await alert.waitForSelector('#inventory:not([open])');
  await alert.waitForFunction(sel=>{
    const mark=document.querySelector(sel).getBoundingClientRect(), map=document.querySelector('#map').getBoundingClientRect();
    return Math.abs(mark.x+mark.width/2-map.x-map.width/2)<3;
  },{},sel);
  await alert.setViewport({width:420,height:800,isMobile:true,hasTouch:true});
  await alert.tap(warning);await wait(350);
  await snap(alert,'24-phone-attack');
  await alert.reload({waitUntil:'domcontentloaded'});
  await alert.waitForSelector(warning);
  await step(alert,14);
  assert.equal(await alert.$('#breaches:not([hidden])'),null);
  assert.match(await alert.$eval('#log',e=>e.textContent),/breaks/);
  await snap(alert,'25-breached');
  await alert.close();
  summary.walls={checkpoints:Object.fromEntries(Object.entries(found).map(([key,v])=>[key,[v.s.seed,v.from,v.to]])),
    patrolTurn:true,offscreenWarning:true,phoneRecenter:true,attackReload:true};
}
