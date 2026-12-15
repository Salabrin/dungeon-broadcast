import {boxes} from './capture.mjs';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {tsImport} from 'tsx/esm/api';
import {capture,frames,edgeSelector,approach} from './capture.mjs';
import {frame} from './shot-generator.mjs';
const {advance,issue,createGame,RULES}=await tsImport('../src/sim/index.ts',import.meta.url);
const {play}=await tsImport('./botlib.ts',import.meta.url);
const {roomWidth,stepX}=await tsImport('../src/view/roomScale.ts',import.meta.url);

// Pause a real careful run at the door. Reissue Open by click or tap.
function checkpoint(seed,id) {
  let save;
  play(seed,'careful',240,true,(s,t)=>{
    if(!save && !s.hunchBatch && s.swing?.to===id && s.swing.method==='open') {
      save=structuredClone(s);
      assert.equal(issue(save,{type:'stop'}),null);
    }
    return advance(s,t);
  });
  assert.ok(save && !save.rooms[id].containerChecks);
  return {save,id};
}

const read=p=>p.evaluate(()=>window.__game.state());
const die='.hunch-roll:not([hidden])';
async function verdict(p,face,word,ok) {
  const result=await p.$eval(die,el=>{
    const map=document.querySelector('#map').getBoundingClientRect(),hero=window.__game.heroPoint();
    const boxes=[el,el.querySelector('span')].map(x=>x.getBoundingClientRect());
    return {state:el.dataset.state,face:el.querySelector('text').textContent,word:el.querySelector('b').textContent,
      visible:getComputedStyle(el.querySelector('span')).visibility,
      fits:boxes.every(b=>b.top>=map.top && b.left>=map.left && b.bottom<=map.bottom && b.right<=map.right),
      clear:boxes.every(b=>b.bottom<=map.y+hero.y-75*Number(document.querySelector('#map').style.getPropertyValue('--map-zoom')) ||
        b.top>map.y+hero.y)};
  });
  assert.deepEqual(result,{state:ok?'pass':'fail',face:String(face),word,visible:'visible',fits:true,clear:true});
}

await capture('p18-hunch',18,{v:15,state:createGame(1)},async({open,folder,summary})=>{
  // The new deal changes the careful player's path. Keep the exact doorway,
  // ripple, fight and die checks from 7a272ea, and exercise fresh runs too.
  // Fixture = JSON of [checkpoint(3,23),checkpoint(2,9),checkpoint(6,14)]
  // with the simulation and player from that revision.
  const [hall,fail,ten]=JSON.parse(readFileSync(new URL('../tests/fixtures/p113-hunch.json',import.meta.url),'utf8'));
  // Preserve the three exact P1.14 doorways too (same checkpoint helper at 47faddf).
  const previous=JSON.parse(readFileSync(new URL('../tests/fixtures/p114-hunch.json',import.meta.url),'utf8'));
  for(const {save} of [hall,fail,ten,...previous]){
    save.budget=createGame(save.seed).budget;
    for(const r of save.rooms){
      const steps=r.mark==='bare'?[]:r.containerSteps;
      boxes(r,steps);
      // Carry over the successful reward positions of these frozen saves.
      if(r.searchRoll < ({bare:.1,ordinary:.3,cluttered:.6})[r.mark]+save.hero.searchSkill*.05)
        for(const [i,box] of r.containers.entries())
          if(i===r.id%steps.length || i===0&&r.pouchCache || i===1&&r.searchDraught)box.holds={kind:'supply'};
    }
  }
  const current=[checkpoint(13,15),checkpoint(21,6),checkpoint(8,17)];
  summary.cases=[];
  for(const phone of [false,true]) for(const z of [.62,1.55]) for(const reduced of [false,true]) {
    for(const sample of [hall,fail,ten,...previous,...current]) {
      const {save,id}=sample,from=save.hero.at,edge=edgeSelector(from,id);
      const p=await open(save);
      if(phone) await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
      if(reduced) await p.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);
      await frames(p);await frame(p,from,z,edge);
      const suffix=(reduced?'-reduced':'')+(phone?'-phone':'-desktop')+'-'+z;
      const snap=async name=>{
        summary.cases.push(name+suffix);
        await p.screenshot({path:folder+'/'+name+suffix+'.png'});
      };
      const click=async point=>{
        assert.ok(point,'exposed target in '+id+suffix);
        if(phone) await p.touchscreen.tap(...point);else await p.mouse.click(...point);
        await p.mouse.move(1,1);await frames(p);
      };
      const press=async sel=>click(await p.$eval(sel,el=>{
        const b=el.getBoundingClientRect();
        for(const offset of [.5,.25,.75,.12,.88]) {
          const x=b.x+b.width/2,y=b.y+b.height*offset;
          if(el.contains(document.elementFromPoint(x,y))) return [x,y];
        }
      }));
      const step=async t=>{await p.evaluate(t=>window.__game.advance(t),t);await frames(p);};
      const marks=()=>p.$$eval('[data-thing^="clue-'+id+'-glint"],[data-thing^="clue-'+id+'-web"]',els=>els.map(e=>e.dataset.thing));
      await press(edge);await approach(p);
      await press('.door-choices:not([hidden]) [aria-label="Open"]');
      await step(RULES.doorTime+.24);
      assert.equal((await read(p)).hero.at,from);
      assert.equal((await marks()).length,0);
      if(!reduced) {
        assert.equal(await p.$eval(die,el=>el.dataset.state),'air');
        assert.equal(await p.$eval(die+' span',el=>getComputedStyle(el).visibility),'hidden');
        if(sample===hall) await snap('tumbling');
      } else assert.equal(await p.$(die),null);
      await step(RULES.hunchWindow-.24);
      const [face,count,total]=sample===hall?[14,4,4]:sample===ten?[16,9,10]:sample===previous[0]?[10,4,4]:sample===previous[2]?[18,10,10]:
        sample===current[0]?[16,3,3]:sample===current[1]?[1,0,6]:sample===current[2]?[18,3,3]:[1,0,7];
      const landed=await read(p);
      assert.deepEqual(landed.hunchBatch?.result,{type:'hunchRoll',face,read:count,total});
      assert.equal(landed.rooms[id].visited,false);
      await verdict(p,face,count?count+' of '+total+' read':'Nothing stands out',count>0);
      const lines=await p.$$eval('#log li',els=>els.map(e=>e.textContent).filter(t=>t.startsWith('Hunch ')));
      assert.deepEqual(lines,['Hunch '+face+': '+(count?'read '+count+' of '+total:'nothing stands out')]);
      assert.equal((await marks()).length,reduced?count:0);
      await snap(previous.includes(sample)?'p114-'+id:current.includes(sample)?'current-'+id:sample===hall?'doorway':sample===ten?'pass-ten':'fail');
      const mid=.25+2.5*RULES.dieRipple;
      await step(mid);
      if(sample===hall && !reduced) {
        const midMarks=await marks();
        assert.deepEqual(midMarks.map(key=>key.split('-')[2]),['web','glint','web']);
        await snap('ripple');
      }
      await step(RULES.dieVerdict-mid-.01);assert.ok(await p.$(die));
      await step(.02);assert.equal(await p.$(die),null);
      assert.equal((await marks()).length,count);
      if(sample!==hall) {await p.close();continue;}
      const r=landed.rooms[id];
      assert.deepEqual(r.containerSteps,[2,6,10,14,18,22]);
      assert.deepEqual(r.containerChecks.map(c=>c.index),[0,1,2,3]);
      await snap('doorway-marks');
      if(phone && z>1) {
        await frame(p,id,z,'[data-thing="container-'+id+'-4"]');
        await snap('hall-far');
      }
      await frame(p,id,z);
      await snap('hall-near');
      // Walk on to the middle. The group intercepts her on step three.
      await click(await p.evaluate(({id,z,dx})=>{
        const b=document.querySelector('#map canvas').getBoundingClientRect(),c=window.__game.roomPoint(id);
        for(const dy of [0,-14,-24,16,25]) for(const offset of [0,5,9,-5]) {
          const x=b.x+c.x+(dx+offset)*z,y=b.y+c.y+dy*z;
          if(document.elementFromPoint(x,y)?.matches('#map canvas')) return [x,y];
        }
      },{id,z,dx:stepX(12,r)-roomWidth(r)/2}));
      await step(1.5);
      const fight=await read(p);
      assert.equal(fight.act.type,'fight');
      assert.deepEqual(fight.hunchBatch?.spots,[{room:id,index:4}]);
      // Keep the enemy in frame too on a narrow phone at high zoom.
      await frame(p,id,z,'[data-thing="container-'+id+'-1"]');
      if(!reduced) {
        assert.equal(await p.$eval(die,el=>el.dataset.state),'air');
        await snap('hall-second-die');
      }
      await step(.5);
      const second=await read(p);
      assert.equal(second.act.type,'fight');
      assert.deepEqual(second.hunchBatch.result,{type:'hunchRoll',face:15,read:1,total:1});
      await verdict(p,15,'1 of 1 read',true);
      await snap('fight');
      await step(.6);assert.equal((await marks()).length,5);
      await frame(p,id,z,phone && z>1?'[data-thing="container-'+id+'-4"]':undefined);
      await snap('hall-fifth');
      await p.close();
    }
  }
});
