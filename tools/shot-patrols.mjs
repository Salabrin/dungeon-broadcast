import assert from 'node:assert/strict';
import {tsImport} from 'tsx/esm/api';
import {capture,frames,approach,frameEdge} from './capture.mjs';
const {createGame,observe}=await tsImport('../src/sim/index.ts',import.meta.url);

function fixture(){
  const s=createGame(1);
  s.rooms=s.rooms.slice(0,3);
  for(const r of s.rooms)Object.assign(r,{
    row:1,col:3+r.id,height:2,wallSteps:{left:0,right:8,vertical:2},name:'Hall',
    containers:[],containerSteps:[],camp:false,entrance:r.id===0,exit:false,
    sealed:false,loot:[],supplies:0,knowledge:'cleared',visited:true,inSight:false
  });
  s.edges=[{a:0,b:1,kind:'door'},{a:1,b:2,kind:'door'}];s.passages=[];
  delete s.hunchBatch;
  Object.assign(s.hero,{at:0,step:8});
  s.groups=['slime','rat'].map((kind,i)=>({
    home:i+1,at:i+1,from:i+1,run:i?[2,1]:[],behaviour:i?'patrol':'sit',direction:1,
    estimate:[1,1],hunting:false,due:0,movedAt:-100,
    foes:[{kind,level:1,hp:12,maxHp:12,atk:1,xp:3,step:4}]
  }));
  observe(s);
  return s;
}

await capture('p117-patrols',19,{v:18,state:createGame(1)},async({open,folder,summary})=>{
  for(const width of [1440,390]){
    const p=await open(fixture());
    await p.setViewport({width,height:width===390?844:900});
    await p.click('#find');
    await new Promise(resolve=>setTimeout(resolve,1100));
    await frameEdge(p,1,1,width===390?1:1.65);
    const snap=async name=>{await frames(p);await p.screenshot({path:folder+'/'+width+'-'+name+'.png'});};
    const tick=async t=>{await p.evaluate(t=>window.__game.advance(t),t);await frames(p);};
    const positions=()=>p.$$eval('[data-thing^="foe-1-"]',els=>els.map(e=>{
      const r=e.getBoundingClientRect();return Math.round(r.x+r.width/2);
    }).sort((a,b)=>a-b));
    const before=await positions();
    assert.equal(before.length,1);
    await tick(5.4);
    const arrival=await positions();
    await snap('01-arrival');
    await tick(3.6);
    const atRest=await positions();
    summary[width]={before,arrival,atRest};
    assert.equal(atRest.length,2);
    assert.ok(arrival[1]>atRest[1]+10,'visitor walked in from the right');
    assert.ok(Math.abs(atRest[0]-before[0])<2,'resident stayed put');
    assert.ok(atRest[1]-atRest[0]>=40,'separate figures');
    await snap('02-doorway');
    await p.click('[data-thing="foe-1-0"]');
    await p.mouse.move(1,1);
    await approach(p);
    assert.equal(await p.evaluate(()=>window.__game.state().groups.filter(g=>g.engaged).length),2);
    await snap('03-joined');
    await p.close();
  }
});
