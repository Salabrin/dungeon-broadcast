import assert from 'node:assert/strict';
import {tsImport} from 'tsx/esm/api';
import {capture,edgeSelector,approach,frames} from './capture.mjs';
const {createGame,observe,edgeStep}=await tsImport('../src/sim/index.ts',import.meta.url);
const read=p=>p.evaluate(()=>window.__game.state());
const advance=async(p,t)=>{await p.evaluate(t=>window.__game.advance(t),t);await frames(p);};
const canvas='#map canvas';
const zoom=p=>p.$eval('#map',el=>+el.style.getPropertyValue('--map-zoom'));
const pause=ms=>new Promise(r=>setTimeout(r,ms));

export async function frame(p,id,z,selector) {
  const box=await (await p.$(canvas)).boundingBox();
  const x=box.x+box.width/2,y=box.y+box.height/2;
  const clear=await p.evaluate(({box})=>{
    for(let i=10;i<box.height;i+=20) for(let j=10;j<box.width;j+=20)
      if(document.elementFromPoint(box.x+j,box.y+i)?.matches('#map canvas')) return [box.x+j,box.y+i];
  },{box});
  await p.mouse.move(...clear);
  await p.mouse.wheel({deltaY:z?-Math.log(z/await zoom(p))/.0015:4000});
  await pause(120);await frames(p);
  if(!z) return;
  assert.ok(Math.abs(await zoom(p)-z)<.003,'zoom '+z+' measured '+await zoom(p));
  for(let i=0;i<25;i++) {
    const pt=await p.evaluate(({id,selector})=>{
      if(!selector) return window.__game.roomPoint(id);
      const a=document.querySelector(selector).getBoundingClientRect(),b=document.querySelector('#map canvas').getBoundingClientRect();
      return {x:a.x+a.width/2-b.x,y:a.y+a.height/2-b.y};
    },{id,selector});
    const dx=Math.max(-box.width*.38,Math.min(box.width*.38,box.width/2-pt.x));
    const dy=Math.max(-box.height*.38,Math.min(box.height*.38,box.height/2-pt.y));
    if(Math.hypot(dx,dy)<5) break;
    await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+dx,y+dy,{steps:3});await p.mouse.up();await frames(p);
    if(i>1 && pt.x>40 && pt.x<box.width-40 && pt.y>50 && pt.y<box.height-50) break;
  }
  await p.mouse.move(1,1);await frames(p);
}

function prepare(seed) {
  const s=createGame(seed);
  for(const r of s.rooms) if(!r.sealed) Object.assign(r,{visited:true,knowledge:'cleared',wallKnown:true});
  s.groups=[];return s;
}
function crossing(mode,fight) {
  const s=prepare(mode==='wall ladder'?2:1);
  const e=s.edges.find(e=>e.way===mode && e.door && s.rooms[e.a].height>=2 && s.rooms[e.b].height>=2)
    ?? s.edges.find(e=>e.way===mode && e.door);
  const [a,b]=[s.rooms[e.a],s.rooms[e.b]].sort((r,t)=>t.row-r.row);
  s.hero.at=a.id;s.hero.step=edgeStep(a,b);
  e.door.state=fight?'open':'shut';
  if(fight) {
    const g=createGame(1).groups[0];
    Object.assign(g,{at:b.id,home:b.id,from:b.id,behaviour:'sit'});
    g.foes=[{...g.foes[0],kind:'rat',step:edgeStep(b,a),hp:40,maxHp:40,atk:4}];s.groups=[g];
    if(mode==='ladder') s.hero.stamina=0;
  }
  observe(s);
  return {s,a,b,e};
}
await capture('p18-generator',19,{v:13,state:createGame(1)},async({open,summary,folder})=>{
  const shot=async(p,name)=>{await frames(p);await p.screenshot({path:folder+'/'+name+'.png'});};
  summary.cases=[];
  for(const phone of [false,true]) for(const z of [.62,1.55]) {
    const click=async(p,sel)=>{
      const point=await p.$eval(sel,el=>{
        const b=el.getBoundingClientRect();
        for(const offset of el.dataset.thing?.endsWith('rungs')?[.2,.8,.5]:[.5,.25,.75,.12,.88]) {
          const x=b.x+b.width/2,y=b.y+b.height*offset;
          if(el.contains(document.elementFromPoint(x,y))) return [x,y];
        }
      });
      assert.ok(point,'exposed '+sel);
      if(phone) await p.touchscreen.tap(...point);else await p.mouse.click(...point);
      await frames(p);
    };
    const suffix='-'+(phone?'phone':'desktop')+'-'+z;
    async function start(s,id,sel) {
      const p=await open(s);
      if(phone) await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
      await frames(p);await frame(p,id,z,sel);return p;
    }
    for(const [name,seed,kind] of [['hall',3,'great hall'],['loft',1,'crawlspace'],['shaft',4,'shaft']]) {
      const s=prepare(seed),r=s.rooms.find(r=>r.name===kind);
      summary.cases.push(name+suffix);
      s.hero.at=r.id;s.hero.step=0;observe(s);
      const p=await start(s,r.id);
      // A tall shaft's middle can be visible while the floor is behind the card.
      const ground=r.height*83/2-16;
      const offset=await p.evaluate(({id,z,ground})=>{
        const foot=window.__game.roomPoint(id).y+ground*z;
        return foot-document.querySelector('#side').getBoundingClientRect().top;
      },{id:r.id,z,ground});
      if(offset>0){
        await p.mouse.move(195,480);await p.mouse.down();
        await p.mouse.move(195,480-offset-70,{steps:6});await p.mouse.up();await frames(p);
      }
      const spot=await p.evaluate(({id,z,ground})=>{
        const b=document.querySelector('#map canvas').getBoundingClientRect(),c=window.__game.roomPoint(id);
        for(const dx of [0,20,-20,12,-12,30,-30]) for(const dy of [ground-40,ground-30,ground-20,ground-5]) {
          const x=b.x+c.x+dx*z,y=b.y+c.y+dy*z;
          if(document.elementFromPoint(x,y)?.matches('#map canvas')) return {x,y};
        }
      },{id:r.id,z,ground});
      assert.ok(spot,name+' floor visible');
      if(phone) await p.touchscreen.tap(spot.x,spot.y);else await p.mouse.click(spot.x,spot.y);
      await frames(p);assert.equal((await read(p)).act.type,'walk');
      await advance(p,.4);
      if(!phone) await p.mouse.move(spot.x+1,spot.y);
      await shot(p,name+suffix);await p.close();
    }
    for(const [mode,fight] of [['stairs',false],['wall ladder',false],['stairs',true],['ladder',true]]) {
      const {s,a,b}=crossing(mode,fight),edge=edgeSelector(a.id,b.id);
      const sel=fight?edge.replace('"]','-rungs"]'):edge;
      const name=(fight?'fight-':'')+mode.replace(' ','-');
      summary.cases.push(name+suffix);
      const p=await start(s,a.id,sel);
      if(phone && z===1.55 && mode==='ladder' && fight) {
        const point=await p.$eval(sel,el=>{
          const b=el.getBoundingClientRect();
          const badge=document.querySelector('.map-badge:not([hidden])');
          if(!badge) return;
          document.addEventListener('pointerdown',e=>{
            window.ladderTap={touch:e.isTrusted && e.pointerType==='touch',rungs:el.contains(e.target)};
          },{once:true,capture:true});
          return [b.x+b.width/2,b.y+b.height/2];
        });
        assert.ok(point,'exhaustion badge visible');
        await p.touchscreen.tap(...point);
        await frames(p);
        summary.ladderTap=await p.evaluate(()=>window.ladderTap);
        assert.deepEqual(summary.ladderTap,{touch:true,rungs:true});
      } else await click(p,sel);
      if(fight) {
        assert.equal((await read(p)).act.type,'walk');
        await p.evaluate(()=>{
          const g=window.__game;
          for(let i=0;i<160 && g.state().act.type==='walk';i++) g.advance(.1);
        });
        await advance(p,1.5);
        const t=await read(p);
        assert.equal(t.act.type,'fight');assert.ok(t.hero.ladder && t.hero.hp<s.hero.hp);
        assert.equal(t.groups[0].foes[0].hp===40,mode==='ladder');
        await shot(p,name+suffix);
      } else {
        await approach(p);
        await p.waitForSelector('.door-choices:not([hidden]) [aria-label="Open"]',{visible:true});
        await shot(p,name+'-shut'+suffix);
        await click(p,'.door-choices [aria-label="Open"]');await advance(p,1);
        const t=await read(p);
        assert.equal(t.edges.find(e=>[e.a,e.b].includes(a.id) && [e.a,e.b].includes(b.id)).door.state,'open');
        await shot(p,name+'-open'+suffix);
      }
      await p.close();
    }
  }
  for(const phone of [false,true]) for(const plan of ['deep','long']) {
    let seed=1;while(createGame(seed).building.plan!==plan) seed++;
    const s=prepare(seed),p=await open(s);
    if(phone) await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
    await frames(p);await frame(p,0,0);
    const b=await (await p.$(canvas)).boundingBox(),z=await zoom(p);
    assert.ok(z*(s.building.width*30.75-16)<=b.width && z*(s.building.depth*83-16)<=b.height);
    const c=await p.evaluate(()=>window.__game.roomPoint(0));
    if(phone) await p.touchscreen.tap(b.x+c.x,b.y+c.y);else await p.mouse.click(b.x+c.x,b.y+c.y);
    await shot(p,plan+'-fit-'+(phone?'phone':'desktop'));await p.close();
  }
});

await capture('p18-walking',19,{v:13,state:createGame(1)},async({open,summary,folder})=>{
  summary.cases=[];
  for(const z of [.62,1.55]) {
    const snap=async(p,name)=>{
      summary.cases.push(name+'-'+z);
      await frames(p);await p.screenshot({path:folder+'/'+name+'-'+z+'.png'});
    };
    for(const [from,to,patrol] of [[11,15,false],[4,5,false],[11,7,true],[4,5,true]]) {
      const s=prepare(1),a=s.rooms[from],b=s.rooms[to];
      const e=s.edges.find(e=>[from,to].includes(e.a) && [from,to].includes(e.b));
      const start=edgeStep(a,b),end=edgeStep(b,a),sel=edgeSelector(from,to);
      e.door.state=patrol?'open':'shut';
      s.hero.at=from;
      s.hero.step=patrol?(start>4?2:10):start;
      const g=createGame(1).groups[0];
      Object.assign(g,{home:to,at:to,from:to,behaviour:patrol?'patrol':'sit',direction:1,run:[to,from],due:1,estimate:null});
      g.foes=[{...g.foes[0],kind:patrol?'rat':'slime',step:e.kind==='door'?6:end}];
      s.groups=[g];
      if(patrol) {a.camp=true;a.campStep=s.hero.step;s.hero.hp=20;}
      observe(s);
      const p=await open(s);await frames(p);await frame(p,from,z,sel);
      if(patrol) {
        await p.click('[data-thing="camp-'+from+'"]');
        const half=(b.row-a.row)*4;
        await advance(p,1+half+.9);
        const t=await read(p);
        assert.equal(t.act.type,'rest');assert.equal(t.groups[0].ladder.rung,half);
        assert.equal(t.groups[0].at,to);assert.ok(!t.groups[0].hunting);
        await snap(p,e.way==='stairs'?'patrol-stairs':'patrol-hatch');
      } else {
        await p.click(sel);await approach(p);
        await p.click('.door-choices:not([hidden]) [aria-label="Open"]');
        await advance(p,.75);
        const t=await read(p);
        assert.equal(t.act.type,'idle');assert.ok(t.groups[0].hunting);
        assert.deepEqual([t.hero.at,t.hero.step],[from,start]);
        if(e.kind==='door') {
          await snap(p,'opened-onto-slime');
          await advance(p,2.05);
          const fight=await read(p);
          assert.equal(fight.act.type,'fight');assert.deepEqual([fight.hero.at,fight.hero.step],[from,start]);
          await snap(p,'reached-at-door');
        } else {
          await advance(p,2.45);
          const climb=await read(p);
          assert.equal(climb.groups[0].ladder.rung,4);assert.equal(climb.hero.at,from);
          await snap(p,'opened-from-above');
        }
      }
      await p.close();
    }
  }
});
