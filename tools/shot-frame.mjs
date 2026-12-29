import assert from 'node:assert/strict';
import {setTimeout as wait} from 'node:timers/promises';
import {tsImport} from 'tsx/esm/api';
import {capture,frames,pressRoom,approach,boxes,belt,fixedFloor} from './capture.mjs';
const {createGame,grant,issue,observe,advance,RULES,heroPower,heroAtk,heroDef,perception}=await tsImport('../src/sim/index.ts',import.meta.url);

function storeRoom(){
  const s=fixedFloor(7);
  s.groups=[];
  Object.assign(s.hero,{at:1,step:3,supplies:3});
  Object.assign(s.rooms[1],{visited:true,knowledge:'cleared',camp:false,searched:false,opened:0});
  boxes(s.rooms[1],[4,6],[belt,belt]);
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

await capture('ui1-frame',20,{v:18,state:createGame(1)},async({open,folder,summary})=>{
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
          // On Stats, Gear still supplies the panel height but must be hidden.
          if(b.closest('#inventory[data-page=stats] .gear-pane'))
            return b.checkVisibility({visibilityProperty:true});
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
      ['1','2','4','newfloor',...(dev?['proving','dev','fog','free','whole','gift-better',
        'gift-common','gift-uncommon','gift-rare','gift-epic','gift-legendary']:[])]);
    assert.ok((await text('#floor-seed')).includes(String(s.seed)));
    assert.ok(await bottom()<base && await p.evaluate(()=>document.querySelector('#side').getBoundingClientRect().bottom<
      document.querySelector('#strip').getBoundingClientRect().top));
    await shot('strip');
    if(dev){
      await press('#dev');await p.waitForSelector('#workbench[open] #exit');
      await press('#exit');await p.waitForSelector('#workbench',{hidden:true});
    }else{
      assert.equal(await p.$('#dev-tools,#dev,.watch,#workbench,#dev-gifts,#gift-better,.gift-tiers'),null);
      await key('f');await key('v');await key('Home');assert.equal(await p.$('#workbench'),null);
    }
    await key('=');await key('=');assert.ok(await p.$('[data-speed="2"][aria-pressed=true]'));
    await key('-');assert.ok(await p.$('[data-speed="1"][aria-pressed=true]'));
    await key('Space');await press('#mark');assert.equal(await bottom(),base);
    await press('#portrait-pack');assert.ok(await p.$('#inventory[open]'));await key('Escape');
    await press('#openPack');await bounds();await press('[data-tab=stats]');
    assert.deepEqual(await p.$$eval('#stats th',es=>es.map(e=>e.textContent.trim())),
      ['Combat power','Attack','Armour','Sight','Scouting skill','Searching skill','Intuition']);
    assert.deepEqual(await p.$$eval('#stats .value',es=>es.map(e=>parseInt(e.textContent))),
      [heroPower(s),heroAtk(s),heroDef(s),perception(s),s.hero.scoutSkill,s.hero.searchSkill,s.hero.intuition]);
    await shot('numbers');await press('#closePack');await wait(1200);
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
    await press(crate);await approach(p);await tick(RULES.searchTime/2);
    const plain='#alerts .alert:not(.bad) span';
    const find=await text(plain);assert.match(find,/belt.*landed/i);
    const first=await p.$(plain);
    await shot('find');await wait(2500);
    await tick(15);
    assert.deepEqual(await p.$$eval(plain,es=>es.map(e=>e.textContent)),[find]);
    assert.ok(await first.evaluate(e=>e.isConnected),'refresh the existing row');
    assert.equal(await p.$$eval('#log li.gold',(es,msg)=>es.filter(e=>e.textContent===msg).length,find),2);
    await wait(7500); // Past the first find's lifetime but within the second's.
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
    p=await start(drop());
    await press('[data-thing="edge-12-13"]');await press('.hole-choices button');await tick(.5);
    assert.equal(await text(red+' span'),knockout);
    await tick(RULES.koTime);
    assert.equal((await state()).act.type,'rest');assert.equal(await p.$(red),null);
    await p.close();

    // Let the enemy make contact so the real walkIn precedes the damage.
    const fight=createGame(6),group=fight.groups[0];
    Object.assign(group,{at:fight.hero.at,behaviour:'sit'});
    group.foes=[{...group.foes[0],kind:'rat',step:fight.hero.step,atk:1,hp:165,maxHp:165}];
    fight.rooms[group.home].loot=['belt','health','pot','pickaxe'];
    fight.groups=[group];observe(fight);
    p=await start(fight);
    const caught=async()=>{
      assert.equal((await state()).act.type,'fight');
      assert.equal(await text('#doing'),'Fighting');
      assert.deepEqual(await p.$$eval('#alerts .alert',es=>es.map(e=>[e.classList.contains('bad'),
        e.offsetHeight>0,e.querySelector('span').textContent])),[[true,true,'An enemy catches Mara.']]);
    };
    await tick(RULES.step);await caught();
    await tick(RULES.hunchWindow);await caught();
    assert.match(await text('#log li.bad'),/Hunch .*nothing stands out/);
    await tick(RULES.roundTime);await caught();
    assert.match(await text('#log li.bad'),/Mara takes/);
    assert.match(await text('#log'),/Hunch .*nothing stands out/);
    await tick(19*RULES.roundTime);await caught();
    const lines=await p.$$eval('#log li',es=>es.map(e=>e.textContent));
    assert.equal(lines.length,30);assert.match(lines[0],/Mara takes/);assert.match(lines[1],/Mara hits/);
    assert.equal(await p.$('#alerts .show'),null);
    await shot('fight');
    await tick(6);
    assert.equal((await state()).act.type,'idle');assert.equal(await p.$(red),null);
    assert.equal(await text('#doing'),'Waiting');
    assert.match(await text('#log'),/Mara takes/);
    // Exercise the same display caps with four different finds after victory.
    assert.equal(await p.$$eval(plain,es=>es.filter(e=>e.offsetHeight).length),phone?2:4);
    await shot('won-fight');await p.close();

    // Two reinforcements, one joined row. Defeating a group isn't the end of the fight.
    const crowd=createGame(6);
    crowd.groups=crowd.groups.slice(0,3);
    for(const g of crowd.groups){
      Object.assign(g,{at:crowd.hero.at,behaviour:'sit'});
      g.foes=[{...g.foes[0],kind:'rat',step:crowd.hero.step,atk:1,hp:2,maxHp:2}];
      crowd.rooms[g.home].loot=[];
    }
    observe(crowd);
    p=await start(crowd);await tick(RULES.step);
    const joined='Another group joins the fight!';
    assert.equal(await p.$$eval('#log li.bad',(es,msg)=>es.filter(e=>e.textContent===msg).length,joined),2);
    for(let groups=3;groups;groups--){
      assert.equal((await state()).groups.length,groups);
      assert.deepEqual(await p.$$eval(red+' span',es=>es.map(e=>e.textContent)),[joined,'An enemy catches Mara.']);
      await tick(RULES.roundTime);
    }
    assert.equal((await state()).act.type,'idle');assert.equal(await p.$(red),null);
    await p.close();
    summary[width]={camp:true,stop:true,find,knockout,history:lines.length,joined:true};
  }
});
