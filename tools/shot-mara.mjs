import assert from 'node:assert/strict';
import {setTimeout as wait} from 'node:timers/promises';
import {tsImport} from 'tsx/esm/api';
import {capture,frames,pressRoom} from './capture.mjs';
const {createGame,grant,issue}=await tsImport('../src/sim/index.ts',import.meta.url);

await capture('ui3-mara',20,{v:19},async({open,folder,summary,clock})=>{
  for(const width of [390,1440]){
    const phone=width===390,height=phone?844:900;
    const s=createGame(4);
    function add(def,type='pickUp'){
      const item=grant(s,def).id;
      if(type)assert.equal(issue(s,{type,item}),null);
      return item;
    }
    const helm=add('lampcap'),axe=add('fireaxe'),drink=add('health','pocket');
    const tonic=add('tonic'),ring=add('ring',null);
    const p=await open(s);
    await p.setViewport({width,height,hasTouch:phone,isMobile:phone});
    const state=()=>p.evaluate(()=>window.__game.state());
    const item=async id=>(await state()).hero.items.find(i=>i.id===id);
    const press=async sel=>{
      await p.waitForSelector(sel,{visible:true});
      if(phone)await p.tap(sel);else await p.click(sel);
      await frames(p);
    };
    const tab=async name=>{if(phone)await press('[data-tab="'+name+'"]');};
    const tile=id=>'#inventory [data-item="'+id+'"]';
    const act=name=>press('[data-act="'+name+'"]');
    const buttons=async(...expected)=>assert.deepEqual(await p.$$eval('#itemActs button',es=>es.map(e=>e.innerText)),expected);
    const shot=async(name,opened=true)=>{
      await frames(p);
      if(opened){
        const layout=await p.evaluate(()=>{
          const box=s=>document.querySelector(s).getBoundingClientRect();
          const panel=box('#inventory'),map=box('#map'),g=window.__game;
          const z=+document.querySelector('#map').style.getPropertyValue('--map-zoom');
          const hero=g.heroPoint(),x=hero.x+map.x,y=hero.y+map.y;
          const clear=(a,b)=>a.right<=b.left||a.left>=b.right||a.bottom<=b.top||a.top>=b.bottom;
          const chips=['#floor-chip','#viewer-chip'].map(box);
          const figure={left:x-14*z,right:x+14*z,top:y-80*z,bottom:y};
          const bad=[...document.querySelectorAll('#inventory button')].filter(b=>{
            const r=b.getBoundingClientRect();
            return r.width && (innerWidth===390&&r.height<40 || r.left<0 || r.right>innerWidth+1);
          });
          return {figure,visible:figure.left>=map.left&&figure.right<=map.right&&figure.top>=map.top&&y<=map.bottom&&
            [panel,box('#session'),...chips].every(b=>clear(b,figure)),
            clear:chips.every(b=>clear(b,panel))&&clear(...chips),bad:bad.map(b=>b.outerHTML),
            bars:['#doing','#hp','#st'].every(k=>box('#inventory '+k).width>0),
            accessible:[...document.querySelectorAll('#itemActs button,#closePack')].every(b=>{
              const r=b.getBoundingClientRect();return b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
            })};
        });
        assert.ok(layout.visible&&layout.clear&&layout.bars&&layout.accessible&&!layout.bad.length,name+JSON.stringify(layout));
      }
      await p.screenshot({path:folder+'/'+width+'-'+name+'.png'});
    };
    await wait(1200);await shot('01-closed',false);
    if(process.env.VITE_WORKBENCH==='0') assert.equal(await p.$('#dev,#workbench,#dev-gifts'),null);
    await press('#portrait-pack');await shot('02-opening');await wait(1300);
    assert.equal(await p.$('#sheet,#sheet-window,#inventory:modal'),null);
    assert.equal(await p.$eval('#side',e=>e.checkVisibility({visibilityProperty:true})),false);
    assert.equal(await p.$eval('#itemCard',e=>e.hidden),true);
    assert.equal((await p.$eval('#inventory',e=>e.innerText)).includes('Right-click'),!phone);
    await shot('02-open');
    await clock(p);assert.ok((await state()).time>4);
    await press(tile(helm));await buttons('Wear','Leave here','Turn');
    await tab('worn');assert.ok(await p.$('[data-slot=head].compatible'));
    await tab('pack');await shot('03-pack');
    await act('wear');assert.equal((await item(helm)).place.slot,'head');
    await tab('worn');await press(tile(helm));await buttons('Take off','Leave here');await shot('04-worn');
    await act('takeOff');assert.equal((await item(helm)).place.type,'pack');
    await tab('worn');await press(tile(drink));await buttons('Take off','Leave here');await shot('05-pocket');
    await tab('numbers');assert.equal(await p.$$eval('#stats dd',es=>es.filter(e=>e.offsetWidth).length),6);
    await shot('06-numbers');
    await tab('pack');await press(tile(helm));await act('leave');
    assert.deepEqual((await item(helm)).place,{type:'floor',room:s.hero.at});
    await press(tile(helm));await buttons('Pick up');
    // The normal drop bounces across her sprite. Capture the settled tray.
    await p.waitForSelector('.ground-item.hop',{hidden:true});
    await shot('07-floor');
    await act('pickUp');assert.equal((await item(helm)).place.type,'pack');
    await press(tile(tonic));await buttons('Put in a pocket','Drink','Leave here');
    await act('pocket');assert.equal((await item(tonic)).place.type,'pack');
    assert.equal(await p.$eval('#packMsg',e=>e.innerText),'That item does not go there.');
    await shot('08-refused');await act('drink');assert.equal(await item(tonic),undefined);
    await press(tile(axe));await buttons('Hold','Leave here','Turn');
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
    summary[width]={time:(await state()).time,rate:summary.rate};
    await p.close();
  }
});
