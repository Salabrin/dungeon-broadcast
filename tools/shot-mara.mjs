import assert from 'node:assert/strict';
import {setTimeout as wait} from 'node:timers/promises';
import {tsImport} from 'tsx/esm/api';
import {capture,frames,pressRoom} from './capture.mjs';
const {createGame,grant,issue}=await tsImport('../src/sim/index.ts',import.meta.url);

await capture('ui3-mara',20,{v:19},async({open,folder,summary,clock})=>{
  for(const [width,height] of [[390,844],[1280,720],[1440,900],[1920,1080]]){
    const phone=width===390;
    const s=createGame(4);
    function add(def,type='pickUp'){
      const item=grant(s,def).id;
      if(type)assert.equal(issue(s,{type,item}),null);
      return item;
    }
    const helm=add('lampcap'),axe=add('fireaxe'),drink=add('health','pocket');
    const tonic=add('tonic'),ring=add('ring',null);
    let p=await open(s);
    await p.setViewport({width,height,hasTouch:phone,isMobile:phone});
    const state=()=>p.evaluate(()=>window.__game.state());
    const item=async id=>(await state()).hero.items.find(i=>i.id===id);
    const press=async sel=>{
      await p.waitForSelector(sel,{visible:true});
      if(phone)await p.tap(sel);else await p.click(sel);
      await frames(p);
    };
    const tab=async name=>{
      if(!phone && name==='worn') return;
      const sel='[data-tab="'+(!phone&&name==='pack'?'gear':name)+'"]';
      if(await p.$eval(sel,b=>b.getAttribute('aria-pressed')!=='true')) await press(sel);
    };
    const tile=id=>'#inventory [data-item="'+id+'"]';
    const act=name=>press('[data-act="'+name+'"]');
    const buttons=async(...expected)=>assert.deepEqual(await p.$$eval('#itemActs button',es=>es.map(e=>e.innerText)),expected);
    const shot=async(name,opened=true)=>{
      await frames(p);
      if(opened){
        const layout=await p.evaluate(()=>{
          const panelNode=document.querySelector('#inventory');
          const all=sel=>[...panelNode.querySelectorAll(sel)].filter(e=>e.checkVisibility({visibilityProperty:true})&&e.getBoundingClientRect().width);
          const faults=[];
          const box=s=>document.querySelector(s).getBoundingClientRect();
          const panel=box('#inventory'),map=box('#map'),g=window.__game;
          const z=+document.querySelector('#map').style.getPropertyValue('--map-zoom');
          const hero=g.heroPoint(),x=hero.x+map.x,y=hero.y+map.y;
          const clear=(a,b)=>a.right<=b.left||a.left>=b.right||a.bottom<=b.top||a.top>=b.bottom;
          if(innerWidth===390 && all('.worn-pane,.pack-pane,.stats-pane').length!==1) faults.push('inactive tab visible');
          if(panelNode.querySelector('#stop')||!document.querySelector('#side #stop')) faults.push('Stop');
          const labels=all('h2,#packLevel,h3,#stats th,#stats td,#itemActs button,#packTabs button,.item-marks,#spaceLeft,#floorName');
          for(const [j,e] of labels.entries())for(const other of labels.slice(j+1))
            if(!clear(e.getBoundingClientRect(),other.getBoundingClientRect())) faults.push([e.innerText,other.innerText]);
          const cell=box('#rack').width/8;
          if(cell && cell<innerHeight*.05) faults.push(['small cell',cell]);
          if(innerWidth>=700){
            if(panel.bottom>innerHeight-8 || Math.abs(panel.width-496*innerHeight/900)>2) faults.push(['panel',panel.toJSON()]);
            const axis=['head','body','feet'].map(slot=>box('[data-slot='+slot+']'));
            const xs=axis.map(r=>r.x+r.width/2);
            if(Math.max(...xs)-Math.min(...xs)>2||axis[0].bottom>axis[1].top||axis[1].bottom>axis[2].top) faults.push(['axis',xs]);
          }
          const slots=all('.body-slot');
          for(const [j,e] of slots.entries())for(const other of slots.slice(j+1))
            if(!clear(e.getBoundingClientRect(),other.getBoundingClientRect()))faults.push([e.dataset.slot,other.dataset.slot]);
          const card=box('#itemCard');
          if(card.width && (card.top<0||card.bottom>innerHeight||card.left<0||card.right>innerWidth||
            (innerWidth>=700 && (card.right>panel.left||!clear(card,box('#side')))))) faults.push(['card',card.toJSON()]);
          for(const e of all('#rack .shape,.socket')){
            const r=e.getBoundingClientRect(),ink=e.querySelector('.item-picture path')?.getBoundingClientRect();
            if(!ink||ink.width<.7*r.width||ink.height<.7*r.height) faults.push(['picture',e.outerHTML.slice(0,110),ink?.width,ink?.height,r.width,r.height]);
          }
          const chips=['#floor-chip','#viewer-chip'].map(box);
          const figure={left:x-14*z,right:x+14*z,top:y-80*z,bottom:y};
          const bad=[...document.querySelectorAll('#inventory button')].filter(b=>{
            const r=b.getBoundingClientRect();
            return r.width && (innerWidth===390&&r.height<40 || r.left<0 || r.right>innerWidth+1);
          });
          return {faults,figure,visible:figure.left>=map.left&&figure.right<=map.right&&figure.top>=map.top&&y<=map.bottom&&
            [panel,box('#session'),...chips,...(innerWidth===390?[]:[box('#side')])].every(b=>clear(b,figure)),
            clear:chips.every(b=>clear(b,panel))&&clear(...chips),bad:bad.map(b=>b.outerHTML),
            bars:['#doing','#hp','#st'].every(k=>box((innerWidth===390?'#inventory ':'#side ')+k).width>0),
            accessible:[...document.querySelectorAll('#itemActs button,#closePack')].every(b=>{
              const r=b.getBoundingClientRect();return b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
            })};
        });
        assert.ok(!layout.faults.length&&layout.visible&&layout.clear&&layout.bars&&layout.accessible&&!layout.bad.length,name+JSON.stringify(layout));
      }
      await p.screenshot({path:folder+'/'+width+'-'+name+'.png'});
    };
    await wait(1200);await shot('01-closed',false);
    if(process.env.VITE_WORKBENCH==='0') assert.equal(await p.$('#dev,#workbench,#dev-gifts'),null);
    await press('#portrait-pack');await shot('02-opening');await wait(1300);
    assert.equal(await p.$('#sheet,#sheet-window,#inventory:modal'),null);
    assert.equal(await p.$eval('#side',e=>e.checkVisibility({visibilityProperty:true})),!phone);
    assert.equal(await p.$eval('#itemCard',e=>e.hidden),true);
    assert.equal((await p.$eval('.pack-help',e=>e.innerText)).includes('Hover'),!phone);
    assert.deepEqual(await p.$$eval('#packTabs button',es=>es.filter(e=>e.offsetWidth).map(e=>e.innerText)),phone?['Pack','Worn','Stats']:['Gear','Stats']);
    const panelHeight=()=>p.$eval('#inventory',e=>e.getBoundingClientRect().height);
    const withFloor=await panelHeight();
    const cell=await p.$eval('#rack',e=>e.getBoundingClientRect().width/8);
    assert.ok(cell>=.05*height);
    await shot('02-open');
    assert.equal(await p.$eval('#inventory',e=>e.querySelectorAll('.piece-name').length),0);
    assert.equal(await p.$eval('#packLevel',e=>e.textContent),'Level 1');
    assert.equal(await p.$eval('#who',e=>e.textContent.trim()),'Mara Level 1');
    if(!phone){
      for(const id of [drink,ring,helm]){
        await p.hover(tile(id));await frames(p);
        assert.match(await p.$eval('#itemCard',e=>e.innerText),/Press to choose what to do/);
        await buttons();
      }
      assert.match(await p.$eval('#itemCard strong',e=>e.innerText),/lamp cap/i);
      await shot('02-hover');
      await press(tile(helm));await buttons('Wear','Leave here','Turn');
      await press('#packTitle');assert.equal(await p.$eval('#itemCard',e=>e.hidden),true);
      await p.hover('[data-slot=feet]');assert.equal(await p.$eval('[data-slot=feet]',e=>e.innerText),'Feet');
    }
    if(phone){
      await tab('worn');await press('[data-slot=neck]');
      assert.equal(await p.$eval('[data-slot=neck]',e=>e.innerText),'Neck');
      await shot('02-empty-worn');await tab('pack');
    }
    await clock(p);assert.ok((await state()).time>4);
    await press(tile(helm));await buttons('Wear','Leave here','Turn');
    await shot('03-pack');
    if(!phone)assert.ok(await p.$('[data-slot=head].compatible'));
    await act('wear');assert.equal((await item(helm)).place.slot,'head');
    await tab('worn');
    if(phone) await press(tile(helm));
    else {
      await press('#packTitle');await p.hover(tile(helm));await buttons();await press(tile(helm));
    }
    await buttons('Take off','Leave here');await shot('04-worn');
    await act('takeOff');assert.equal((await item(helm)).place.type,'pack');
    await tab('worn');await press(tile(drink));await buttons('Back to the pack','Drink','Leave here');await shot('05-pocket');
    await tab('stats');assert.equal(await panelHeight(),withFloor);
    assert.deepEqual(await p.$$eval('#stats .value',es=>es.slice(-3).map(e=>e.innerText)),['0 of 3','0 of 10','0 of 3']);
    assert.equal(await p.$$eval('#stats .meaning',es=>es.filter(e=>e.offsetWidth&&e.innerText).length),7);
    assert.match(await p.$eval('#stats .meaning',e=>e.innerText),/3.*4|4.*3/);
    await shot('06-stats');
    await tab('pack');await press(tile(helm));await act('leave');
    assert.deepEqual((await item(helm)).place,{type:'floor',room:s.hero.at});
    await buttons('Pick up');
    // The normal drop bounces across her sprite. Capture the settled tray.
    await p.waitForSelector('.ground-item.hop',{hidden:true});
    await shot('07-floor');
    await act('pickUp');assert.equal((await item(helm)).place.type,'pack');
    // The pickup flies to the title. Record the next card after it arrives.
    await p.waitForSelector('.pickup-flight',{hidden:true});
    await press(tile(tonic));await buttons('Put in a pocket','Drink','Leave here');
    await act('pocket');assert.equal((await item(tonic)).place.type,'pack');
    assert.equal(await p.$eval('#packMsg',e=>e.innerText),'That item does not go there.');
    await shot('08-refused');await act('drink');assert.equal(await item(tonic),undefined);
    await press(tile(axe));await buttons('Wear','Leave here','Turn');
    await shot('09-weapon');
    const start=await (await p.$(tile(axe))).boundingBox();
    const rack=await (await p.$('#rack')).boundingBox(),unit=rack.width/8;
    const x=start.x+unit/2,y=start.y+unit/2,dx=rack.x+1.5*unit,dy=rack.y+3.5*unit;
    if(phone){
      const finger=await p.touchscreen.touchStart(x,y);
      await finger.move(dx,dy);await p.waitForSelector('#ghost .fits');await finger.end();
    }else{
      await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(dx,dy,{steps:6});
      await p.waitForSelector('#ghost .fits');await p.mouse.up();
    }
    assert.deepEqual((await item(axe)).place,{type:'pack',x:1,y:3});
    await press(tile(axe));await act('turn');assert.equal((await item(axe)).turn,1);
    await shot('10-moved');
    if(!phone){
      await p.click(tile(ring),{count:2});assert.equal((await item(ring)).place.type,'pack');
      await pressRoom(p);await p.waitForSelector('.camp-choices',{visible:true});
      const before=await p.evaluate(()=>window.__game.heroPoint().x);
      await p.mouse.move(400,200);await p.mouse.down();await p.mouse.move(340,200,{steps:5});await p.mouse.up();
      await frames(p);assert.ok(await p.evaluate(x=>window.__game.heroPoint().x<x-30,before));
      const zoom=()=>p.$eval('#map',e=>e.style.getPropertyValue('--map-zoom'));
      const z=await zoom();await p.mouse.wheel({deltaY:200});await wait(300);assert.notEqual(await zoom(),z);
    }
    await press('#closePack');await p.keyboard.press('i');await frames(p);
    assert.ok(await p.$('#inventory[open]'));await p.keyboard.press('i');assert.equal(await p.$('#inventory[open]'),null);
    await press('#openPack');await p.keyboard.press('Escape');assert.equal(await p.$('#inventory[open]'),null);
    await press('#menu');await shot('11-menu',false);await press('#session-window button');
    assert.equal(await p.$('#session-window[open]'),null);
    summary[width]={cell,withFloor,time:(await state()).time,rate:summary.rate};
    await p.close();
    // Compare against the mock's starting arrangement with the live catalog.
    const packed=structuredClone(s);
    for(const [def,x,y] of [['vest',0,2],['boots',4,3],['gloves',0,5]]){
      assert.equal(issue(packed,{type:'move',item:grant(packed,def).id,x,y,turn:0}),null);
    }
    for(let k=0;k<2;k++)assert.equal(issue(packed,{type:'pickUp',item:grant(packed,'tonic').id}),null);
    grant(packed,'pendant');
    p=await open(packed);
    await p.setViewport({width,height,hasTouch:phone,isMobile:phone});
    await wait(500);await press('#openPack');
    assert.equal(await p.$eval('#spaceLeft',e=>e.innerText),'17 free');
    await shot('14-grid');
    if(!phone){
      await p.hover(tile(helm));await buttons();await shot('15-hover');
    }
    await press(tile(helm));await buttons('Wear','Leave here','Turn');await shot('16-pin');
    await press(tile(helm));assert.equal(await p.$eval('#itemCard',e=>e.hidden),true);
    await press(tile(tonic));assert.match(await p.$eval('#itemCard',e=>e.innerText),/3 of 3/);
    await p.close();
    // Real orders, including both rings, a shield and a two-cell-high pair of gloves.
    for(const def of ['colander','pendant','plate','belt','trousers','boots','gauntlets','shield','ring','ring']){
      const item=add(def,null);
      assert.equal(issue(s,{type:'wear',item}),null);
    }
    assert.equal(s.hero.items.filter(i=>i.place.type==='body').length,11);
    assert.equal(issue(s,{type:'pickUp',item:ring}),null);
    s.hero.step=s.rooms[s.hero.at].campStep;
    assert.equal(issue(s,{type:'rest',room:s.hero.at}),null);
    assert.equal(s.act.type,'rest');
    p=await open(s);
    await p.setViewport({width,height,hasTouch:phone,isMobile:phone});
    await wait(500);await press('#openPack');await tab('worn');await frames(p);
    assert.equal(await p.$$eval('.body-slot[data-item]',es=>es.length),11);
    assert.equal(await p.$eval('#doing',e=>e.innerText),'Resting at camp');
    assert.equal(await p.$eval('#side #stop',e=>e.checkVisibility({visibilityProperty:true})),!phone);
    assert.equal(await p.$eval('#floorStrip',e=>e.offsetHeight),0);
    const empty=await panelHeight();
    if(!phone)assert.ok(empty<withFloor);
    await shot('12-equipped');
    await tab('stats');assert.equal(await panelHeight(),empty);
    summary[width].empty=empty;
    await shot('13-equipped-stats');await tab('pack');
    if(phone)await press('#closePack');
    await press('#stop');assert.equal((await state()).act.type,'idle');
    await p.close();
  }
});
