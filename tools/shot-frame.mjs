import assert from 'node:assert/strict';
import {setTimeout as wait} from 'node:timers/promises';
import {tsImport} from 'tsx/esm/api';
import {capture,frames,pressRoom,approach,boxes,belt,fixedFloor} from './capture.mjs';
const {createGame,grant,issue,observe,advance,RULES,heroAtk,heroDef,perception}=await tsImport('../src/sim/index.ts',import.meta.url);

function storeRoom(){
  const s=fixedFloor(7);
  s.groups=[];
  Object.assign(s.hero,{at:1,step:3,supplies:3});
  Object.assign(s.rooms[1],{visited:true,knowledge:'cleared',camp:false,searched:false,opened:0});
  boxes(s.rooms[1],[4],[belt]);
  assert.equal(issue(s,{type:'pickUp',item:grant(s,'pickaxe').id}),null);
  observe(s);
  return s;
}

// The same real lethal drop as p116-holes, with the way already cut.
function drop(){
  const s=createGame(6);
  s.groups=[];
  Object.assign(s.hero,{at:12,step:7,supplies:1});
  for(const id of [12,13]) Object.assign(s.rooms[id],{knowledge:'cleared',visited:true});
  assert.equal(issue(s,{type:'pickUp',item:grant(s,'pickaxe').id}),null);
  observe(s);
  assert.equal(issue(s,{type:'edge',from:12,to:13,step:7,method:'pickaxe'}),null);
  advance(s,24);s.hero.hp=10;s.hero.supplies=0;
  return s;
}

await capture('ui1-frame',19,{v:18,state:createGame(1)},async({open,folder,summary})=>{
  const dev=process.env.VITE_WORKBENCH!=='0';
  summary.dev=dev;
  for(const width of [1440,390]){
    const phone=width===390,height=phone?844:900;
    const start=async s=>{
      const p=await open(s);
      await p.setViewport({width,height,hasTouch:phone});
      await p.click('#find');await wait(1100);await frames(p);
      return p;
    };
    const s=storeRoom();
    let p=await start(s);
    const key=async k=>{await p.keyboard.press(k);await frames(p);};
    const press=async sel=>{if(phone)await p.tap(sel);else await p.click(sel);await frames(p);};
    const state=()=>p.evaluate(()=>window.__game.state());
    const tick=async t=>{await p.evaluate(t=>window.__game.advance(t),t);await frames(p);};
    const text=sel=>p.$eval(sel,e=>e.textContent);
    const bounds=async()=>{
      const bad=await p.evaluate(()=>{
        const modal=document.querySelector('dialog[open]');
        const buttons=(modal??document).querySelectorAll(modal?'button':'.app button:not(.map-crate,.ground-item)');
        return [...buttons].filter(b=>{
          const r=b.getBoundingClientRect();
          return r.width && (r.x<0||r.y<0||r.right>innerWidth||r.bottom>innerHeight||
            innerWidth===390&&r.height<40||!b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)));
        }).map(b=>[b.outerHTML,b.getBoundingClientRect().toJSON()]);
      });
      assert.deepEqual(bad,[],'controls fit and are reachable '+JSON.stringify(bad));
    };
    const shot=async name=>{
      await p.mouse.move(2,2);await frames(p);await bounds();
      await p.screenshot({path:folder+'/'+width+'-'+name+'.png'});
    };
    assert.equal(await p.$('.app>header,.app>footer,.under,#camp-question,#camp-control,#strip:not([hidden]),.window[open]'),null);
    for(const sel of ['#map','#map canvas']) assert.deepEqual(await p.$eval(sel,e=>{
      const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height];
    }),[0,0,width,height]);
    assert.equal(await p.$eval('#who',e=>!!e.offsetWidth),!phone);
    assert.equal(await p.$eval('#bars',b=>b.textContent.trim()),'');
    assert.ok(await p.$$eval('.track',bars=>bars.length===3 && bars.every(b=>/\d+ \/ \d+/.test(b.title))));
    const bottom=()=>p.$eval('#side',e=>e.getBoundingClientRect().bottom);
    const base=await bottom();
    await shot('rest');
    await key('=');await wait(250);assert.equal((await state()).time,0);
    await key('Backquote');
    assert.equal(await p.$('#workbench[open]'),null);
    assert.deepEqual(await p.$$eval('#strip button',bs=>bs.map(b=>b.id||b.dataset.speed)),
      ['1','2','4','newfloor',...(dev?['dev','fog','free','whole']:[])]);
    assert.ok((await text('#floor-seed')).includes(String(s.seed)));
    assert.ok(await bottom()<base && await p.evaluate(()=>document.querySelector('#side').getBoundingClientRect().bottom<
      document.querySelector('#strip').getBoundingClientRect().top));
    await shot('strip');
    if(dev){
      await press('#dev');await p.waitForSelector('#workbench[open] #exit');
      await press('#exit');await p.waitForSelector('#workbench',{hidden:true});
    }else{
      assert.equal(await p.$('#dev-tools,#dev,.watch,#workbench'),null);
      await key('f');await key('v');await key('Home');assert.equal(await p.$('#workbench'),null);
    }
    await key('=');await key('=');assert.ok(await p.$('[data-speed="2"][aria-pressed=true]'));
    await key('-');assert.ok(await p.$('[data-speed="1"][aria-pressed=true]'));
    await key('Space');await press('#mark');assert.equal(await bottom(),base);
    await press('#portrait-pack');assert.ok(await p.$('#inventory[open]'));await key('Escape');
    await press('#sheet');
    assert.deepEqual(await p.$$eval('#stats dt',es=>es.map(e=>e.textContent.trim())),
      ['Attack','Armour','Sight','Scouting skill','Searching skill','Intuition']);
    assert.deepEqual(await p.$$eval('#stats dd',es=>es.map(e=>parseInt(e.textContent))),
      [heroAtk(s),heroDef(s),perception(s),s.hero.scoutSkill,s.hero.searchSkill,s.hero.intuition]);
    await shot('sheet');await press('#sheet-window button');
    await press('#pickaxe');assert.ok(await p.$('#pickaxe[aria-pressed=true]'));
    assert.match(await text('#aiming'),/Aiming/);assert.ok(await p.$('#aiming:not([hidden])'));
    await shot('aim');await key('Escape');
    await pressRoom(p,phone);
    assert.ok(await p.$('.camp-choices #rest:disabled'));assert.match(await text('#make-camp'),/Make camp.*2 supplies/);
    await shot('choices');await press('#make-camp');assert.equal((await state()).act.type,'camp');
    await tick(RULES.campTime);assert.equal((await state()).rooms[1].camp,true);assert.equal((await state()).hero.supplies,1);
    await key('c');assert.ok(await p.$('#make-camp:disabled'));assert.match(await text('#camp-reason'),/already a camp/);
    await press('#rest');assert.equal((await state()).act.type,'rest');await press('#stop');
    const crate='[data-thing="container-1-0"]';
    await press(crate);await approach(p);
    assert.equal((await state()).act.type,'search');assert.match(await text('#doing'),/Searching · \d+\s+s/);
    await shot('search');await press('#stop');assert.equal((await state()).act.type,'idle');
    assert.ok(await p.$('#stop[hidden]'));assert.equal((await state()).rooms[1].searched,false);
    await press(crate);await approach(p);await tick(15);
    const find=await text('#alerts .alert:not(.bad) span');assert.match(find,/belt.*landed/i);
    await shot('find');await wait(7500);
    assert.equal(await text('#alerts .alert:not(.bad) span'),find);await wait(1900);
    assert.equal(await p.$('#alerts .alert:not(.bad)'),null);
    await press('#menu');const log=await text('#log');
    assert.ok(log.includes(find));assert.match(log,/Camp set up/);assert.match(await text('#clock'),/^\d+:\d\d$/);
    await shot('menu');await key('Escape');
    await press('#mark');await press('#newfloor');assert.notEqual((await state()).seed,s.seed);
    assert.equal(await p.$$eval('#log li',es=>es.length),1);
    await p.reload({waitUntil:'domcontentloaded'});await p.waitForSelector('#map canvas');
    assert.ok(await p.$('#strip[hidden]'));await p.close();

    p=await start(drop());
    await press('[data-thing="edge-12-13"]');await press('.hole-choices button');await tick(.5);
    assert.equal((await state()).act.type,'ko');
    const red='#alerts .alert.bad';
    const knockout=await text(red+' span');assert.match(knockout,/knocks Mara out/);
    await wait(9500);assert.equal(await text(red+' span'),knockout);
    await shot('ko');await press(red+' .dismiss');assert.ok(!(await text('#alerts')).includes(knockout));
    await press('#floor-chip');assert.equal(await text('#log li'),knockout);
    await p.close();
    // A long fight exercises both display caps and the history boundary.
    const fight=createGame(6),group=fight.groups[0];
    Object.assign(group,{at:fight.hero.at,behaviour:'sit',engaged:true});
    group.foes=[{...group.foes[0],kind:'rat',step:fight.hero.step,atk:1,hp:500,maxHp:500}];
    fight.groups=[group];fight.act={type:'fight',t:0};observe(fight);
    p=await start(fight);await tick(20*RULES.roundTime);
    const lines=await p.$$eval('#log li',es=>es.map(e=>e.textContent));
    assert.equal(lines.length,30);assert.match(lines[0],/Mara takes/);assert.match(lines[1],/Mara hits/);
    assert.equal(await p.$$eval(red,es=>es.filter(e=>e.offsetHeight).length),phone?2:4);
    assert.equal(await p.$('#alerts .show'),null);
    await shot('fight');await p.close();
    summary[width]={camp:true,stop:true,find,knockout,history:lines.length};
  }
});
