import assert from 'node:assert/strict';
import {tsImport} from 'tsx/esm/api';
import {capture,frames,edgeSelector} from './capture.mjs';
import {frame} from './shot-generator.mjs';
const {advance,issue,createGame,edgeStep,RULES}=await tsImport('../src/sim/index.ts',import.meta.url);
const {play}=await tsImport('./botlib.ts',import.meta.url);
const {roomWidth,roomHeight,stepX}=await tsImport('../src/view/roomScale.ts',import.meta.url);

// Stop one order short of crossing a real threshold on a careful run.
// Both rooms, the skill, rewards and roll are the ones from play.
function checkpoint(seed,id) {
  let save;
  play(seed,'careful',240,true,(s,t)=>{
    if(!save && s.act.type==='walk' && s.act.path[0]===id && !s.rooms[id].visited) {
      const copy=structuredClone(s);
      if(advance(copy,t).some(e=>e.type==='hunchRoll' && e.room===id)) {
        save=structuredClone(s);
        assert.equal(issue(save,{type:'stop'}),null);
      }
    }
    return advance(s,t);
  });
  assert.ok(save && !save.rooms[id].containerChecks);
  return {save,id};
}

async function enter(p,{save,id},zoom,phone) {
  const a=save.rooms[save.hero.at],r=save.rooms[id];
  const step=edgeStep(r,a);
  const dx=stepX(step,r)-roomWidth(r)/2;
  const spot=await p.evaluate(({id,dx,zoom,height})=>{
    const box=document.querySelector('#map canvas').getBoundingClientRect(),c=window.__game.roomPoint(id);
    for(const dy of [0,-14,-24,16,25]) for(const offset of [0,5,9,-5]) {
      const x=box.x+c.x+(dx+offset)*zoom,y=box.y+c.y+dy*zoom;
      if(Math.abs(dy)<height/2 && document.elementFromPoint(x,y)?.matches('#map canvas')) return [x,y];
    }
  },{id,dx,zoom,height:roomHeight(r)});
  assert.ok(spot,'exposed room floor '+id);
  if(phone) await p.touchscreen.tap(...spot);else await p.mouse.click(...spot);
  await p.mouse.move(1,1);
  await frames(p);
  const result=await p.evaluate(id=>{
    const game=window.__game;
    for(let i=0;i<20 && !game.state().rooms[id].containerChecks;i++) game.advance(.1);
    return game.state().rooms[id].containerChecks;
  },id);
  await frames(p);
  assert.ok(result,'entered room '+id+' by '+(phone?'tap':'click'));
  return result;
}

await capture('p18-hunch',15,{v:14,state:createGame(1)},async({open,folder,summary})=>{
  const pass=checkpoint(3,22),fail=checkpoint(1,15);
  summary.cases=[];
  for(const phone of [false,true]) for(const z of [.62,1.55]) for(const reduced of [false,true]) {
    for(const sample of [pass,fail]) {
      const {save,id}=sample,ok=sample===pass;
      const p=await open(save);
      if(phone) await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
      if(reduced) await p.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);
      await frames(p);
      await frame(p,save.hero.at,z,edgeSelector(save.hero.at,id));
      const checks=await enter(p,sample,z,phone);
      const {face,containers}=checks;
      const hits=containers.filter(c=>face>=c.need);
      assert.deepEqual([face,hits.length,containers.length],ok?[16,7,10]:[11,0,7]);
      const suffix=(reduced?'-reduced':'')+(phone?'-phone':'-desktop')+'-'+z;
      const snap=async name=>{
        summary.cases.push(name+suffix);
        await p.screenshot({path:folder+'/'+name+suffix+'.png'});
      };
      const at=async t=>{
        await p.evaluate(({start,t})=>{
          const game=window.__game,s=game.state();
          game.advance(Math.max(0,start+t-s.time-s.carry));
        },{start:checks.at,t});
        await frames(p);
      };
      const marks=()=>p.$$eval('[data-thing^="clue-'+id+'-glint"],[data-thing^="clue-'+id+'-web"]',els=>els.map(e=>e.dataset.thing));
      const die='.hunch-roll:not([hidden])';
      if(!reduced) {
        await at(.24);
        assert.equal(await p.$eval(die,el=>el.dataset.state),'air');
        assert.equal(await p.$eval(die+' span',el=>getComputedStyle(el).visibility),'hidden');
        assert.equal((await marks()).length,0);
        if(ok) await snap('tumbling');
      }
      const land=reduced?0:RULES.dieTumble;
      await at(land);
      const verdict=await p.$eval(die,el=>{
        const map=document.querySelector('#map').getBoundingClientRect(),hero=window.__game.heroPoint();
        const boxes=[el,el.querySelector('span')].map(x=>x.getBoundingClientRect());
        return {state:el.dataset.state,face:el.querySelector('text').textContent,word:el.querySelector('b').textContent,
          visible:getComputedStyle(el.querySelector('span')).visibility,
          fits:boxes.every(b=>b.top>=map.top && b.left>=map.left && b.bottom<=map.bottom && b.right<=map.right),
          clear:boxes.every(b=>b.bottom<=map.y+hero.y-75*Number(document.querySelector('#map').style.getPropertyValue('--map-zoom')) ||
            b.top>map.y+hero.y)};
      });
      assert.deepEqual(verdict,{state:ok?'pass':'fail',face:String(face),word:ok?'7 of 10 read':'Nothing stands out',
        visible:'visible',fits:true,clear:true});
      const lines=await p.$$eval('#log li',els=>els.map(e=>e.textContent).filter(t=>t.startsWith('Hunch ')));
      assert.deepEqual(lines,[ok?'Hunch 16: read 7 of 10':'Hunch 11: nothing stands out']);
      assert.equal((await marks()).length,ok && reduced?7:0);
      await snap(ok?'pass-ten':'fail');
      if(ok && !reduced) {
        await at(land+.25+2.5*RULES.dieRipple);
        const mid=await marks();
        assert.equal(mid.length,3);
        assert.ok(mid[2].includes('glint'));
        await snap('ripple');
      }
      await at(land+RULES.dieVerdict-.01);assert.ok(await p.$(die));
      await at(land+RULES.dieVerdict+.01);assert.equal(await p.$(die),null);
      await at(2.5);
      assert.equal((await marks()).length,ok?7:0);
      if(ok) await snap('marks');
      await p.close();
    }
  }
});
