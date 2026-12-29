import assert from 'node:assert/strict';
import {setTimeout as wait} from 'node:timers/promises';
import {tsImport} from 'tsx/esm/api';
import {capture,frames,pressRoom} from './capture.mjs';
const {createGame,grant,issue}=await tsImport('../src/sim/index.ts',import.meta.url);

await capture('ui3-mara',20,{v:19},async({open,folder,summary,clock})=>{
  for(const [width,height] of [[390,844],[1280,720],[1920,1080],[1440,900]]){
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
    const tab=async name=>{if(phone)await press('[data-tab="'+name+'"]');};
    const tile=id=>'#inventory [data-item="'+id+'"]';
    const act=name=>press('[data-act="'+name+'"]');
    const buttons=async(...expected)=>assert.deepEqual(await p.$$eval('#itemActs button',es=>es.map(e=>e.innerText)),expected);
    const shot=async(name,opened=true)=>{
      await frames(p);
      if(opened){
        const layout=await p.evaluate(()=>{
          const panelNode=document.querySelector('#inventory');
          const all=sel=>[...panelNode.querySelectorAll(sel)].filter(e=>e.getBoundingClientRect().width);
          const faults=[];
          const box=s=>document.querySelector(s).getBoundingClientRect();
          const panel=box('#inventory'),map=box('#map'),g=window.__game;
          const z=+document.querySelector('#map').style.getPropertyValue('--map-zoom');
          const hero=g.heroPoint(),x=hero.x+map.x,y=hero.y+map.y;
          const clear=(a,b)=>a.right<=b.left||a.left>=b.right||a.bottom<=b.top||a.top>=b.bottom;
          if(innerWidth===390 && all('.pack-columns>section').length!==1) faults.push('inactive tab visible');
          if(panelNode.querySelector('#stop')||!document.querySelector('#side #stop')) faults.push('Stop');
          const labels=all('h2,#packLevel,h3,#stats dt,#stats dd,#itemActs button,#packTabs button,.item-marks,#spaceLeft,#floorName');
          for(const [j,e] of labels.entries())for(const other of labels.slice(j+1))
            if(!clear(e.getBoundingClientRect(),other.getBoundingClientRect())) faults.push([e.innerText,other.innerText]);
          const bands=all('.window-head,h3,.body-slot,#pockets,#rack,#floorStrip .shape,#floorStrip>span:not(.shape),#stats>div,#statHint,.pack-help,#itemCard,#packMsg,#itemActs button')
            .map(e=>e.getBoundingClientRect()).filter(b=>b.height&&b.top<panel.bottom&&b.bottom>panel.top).sort((a,b)=>a.top-b.top);
          let edge=panel.top;
          for(const b of [...bands,{top:panel.bottom,bottom:panel.bottom}]){
            if(b.top-edge>48)faults.push(['gap',edge,b.top]);
            edge=Math.max(edge,b.bottom);
          }
          // Anatomical regions in the silhouette's 106 x 160 viewBox, independent of slot placement.
          const regions={head:[56,15],neck:[56,40],body:[56,65],belt:[56,90],legs:[56,116],feet:[56,144],
            weapon:[22,78],shield:[87,78],hands:[87,92],ring1:[20,92],ring2:[96,92]};
          const body=box('#bodyFigure>svg');
          const slots=all('.body-slot');
          for(const [j,e] of slots.entries()){
            const r=e.getBoundingClientRect(),[cx,cy]=regions[e.dataset.slot];
            const x=(r.left+r.width/2-body.left)*106/body.width,y=(r.top+r.height/2-body.top)*160/body.height;
            if(Math.abs(cx-x)>9||Math.abs(cy-y)>12)faults.push([e.dataset.slot,x,y]);
            for(const other of slots.slice(j+1))if(!clear(e.querySelector('.socket').getBoundingClientRect(),other.querySelector('.socket').getBoundingClientRect()))
              faults.push([e.dataset.slot,other.dataset.slot]);
            const unit=parseFloat(panelNode.style.getPropertyValue('--unit'));
            if(Math.abs(e.querySelector('.socket i').getBoundingClientRect().width-unit)>.1)faults.push('slot unit');
          }
          for(const e of all('.shape,.body-slot[data-item] .socket,.pocket[data-item] .socket')){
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
    assert.equal((await p.$eval('#inventory',e=>e.innerText)).includes('Right-click'),!phone);
    await shot('02-open');
    assert.equal(await p.$eval('#inventory',e=>e.querySelectorAll('.piece-name').length),0);
    assert.equal(await p.$eval('#packLevel',e=>e.textContent),'Level 1');
    assert.equal(await p.$eval('#who',e=>e.textContent.trim()),'Mara Level 1');
    if(!phone){
      await p.hover(tile(axe));await frames(p);
      assert.match(await p.$eval('#itemCard strong',e=>e.innerText),/axe/i);
      await p.hover('[data-slot=feet]');await frames(p);
      assert.equal(await p.$eval('#slotHint',e=>e.textContent),'Feet');
    }
    if(phone){
      await tab('worn');await press('[data-slot=neck]');
      assert.equal(await p.$eval('#slotHint',e=>e.textContent),'Neck');
      await shot('02-empty-worn');await tab('pack');
    }
    await clock(p);assert.ok((await state()).time>4);
    await press(tile(helm));await buttons('Wear','Leave here','Turn');
    await tab('worn');assert.ok(await p.$('[data-slot=head].compatible'));
    await tab('pack');await shot('03-pack');
    await act('wear');assert.equal((await item(helm)).place.slot,'head');
    await tab('worn');await press(tile(helm));await buttons('Take off','Leave here');await shot('04-worn');
    await act('takeOff');assert.equal((await item(helm)).place.type,'pack');
    await tab('worn');await press(tile(drink));await buttons('Take off','Leave here');await shot('05-pocket');
    await tab('numbers');assert.equal(await p.$$eval('#stats dd',es=>es.filter(e=>e.offsetWidth).length),7);
    assert.deepEqual(await p.$$eval('#stats dd',es=>es.slice(-3).map(e=>e.innerText)),['0 of 3','0 of 10','0 of 3']);
    for(let j=1;j<=7;j++){
      const row='#stats>div:nth-child('+j+') button';
      if(!phone){await p.hover(row);assert.ok(await p.$eval('#statHint',e=>!!e.innerText));}
      await press(row);
      assert.ok(await p.$eval('#statHint',e=>{
        const range=document.createRange();range.selectNodeContents(e);
        return !!e.innerText && range.getClientRects().length===1;
      }),'one-line explanation '+j);
    }
    await press('#stats button');
    assert.match(await p.$eval('#statHint',e=>e.innerText),/3.*4|4.*3/);
    await shot('06-numbers');
    await tab('pack');await press(tile(helm));await act('leave');
    assert.deepEqual((await item(helm)).place,{type:'floor',room:s.hero.at});
    await press(tile(helm));await buttons('Pick up');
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
    // Real orders, including both rings, a shield and a two-cell-high pair of gloves.
    for(const def of ['colander','pendant','plate','belt','trousers','boots','gauntlets','shield','ring','ring']){
      const item=add(def,null);
      assert.equal(issue(s,{type:'wear',item}),null);
    }
    assert.equal(s.hero.items.filter(i=>i.place.type==='body').length,11);
    s.hero.step=s.rooms[s.hero.at].campStep;
    assert.equal(issue(s,{type:'rest',room:s.hero.at}),null);
    assert.equal(s.act.type,'rest');
    p=await open(s);
    await p.setViewport({width,height,hasTouch:phone,isMobile:phone});
    await wait(500);await press('#openPack');await tab('worn');await frames(p);
    assert.equal(await p.$$eval('.body-slot[data-item]',es=>es.length),11);
    assert.equal(await p.$eval('#doing',e=>e.innerText),'Resting at camp');
    assert.equal(await p.$eval('#side #stop',e=>e.checkVisibility({visibilityProperty:true})),!phone);
    await shot('12-equipped');
    if(phone){
      await p.$eval('#pockets',e=>e.scrollIntoView({block:'nearest'}));await shot('13-equipped-feet');
    }
    if(phone)await press('#closePack');
    await press('#stop');assert.equal((await state()).act.type,'idle');
    await p.close();
  }
});
