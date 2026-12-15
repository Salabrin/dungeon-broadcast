import {boxes} from './boxes';
import {fixedFloor as createGame} from './fixed-floor';
import { describe, expect, it } from 'vitest';
import { edgeStep, advance, check,  grant, issue, RULES, type GameState, type Order } from '../src/sim';

function floor() {
  const s=createGame(7);
  s.groups=[]; s.passages=[];delete s.hunchBatch; // the fixture replaces the rooms and their spots
  s.rooms=s.rooms.slice(0,5);
  for(const r of s.rooms) Object.assign(r,{col:r.id,row:1,knowledge:r.id===4?'detected':'cleared',
    visited:r.id!==4,opened:0,searched:false,camp:false,sealed:false,exit:false,draught:false});
  for(const r of s.rooms)boxes(r,[1,2]);
  s.edges=[0,1,2,3].map(a=>({a,b:a+1,kind:'door'}));
  s.hero.at=0;s.hero.supplies=8;
  expect(issue(s,{type:'pickUp',item:grant(s,'pickaxe').id})).toBeNull();
  return s;
}
const stop={type:'stop'} as const;
interface Job { name:string; order:Order; prepare?:(s:GameState)=>void }
const job=(method:string):Order=>({type:'edge',from:0,to:1,method});
const jobs:Job[]=[
  {name:'search',order:{type:'search',room:0}},
  {name:'camp',order:{type:'camp',room:0}},
  ...['hands','pickaxe'].map(method=>({name:'clear rubble with '+method,order:job(method),prepare:(s:GameState)=>{s.edges[0].obstacle='rubble';}})),
  {name:'cracked wall',order:job('pickaxe'),prepare:s=>{s.edges[0].kind='wall';s.rooms[1].sealed=true;}},
  {name:'solid wall',order:job('pickaxe'),prepare:s=>{s.edges.shift();}},
  {name:'build barricade',order:job('build')},
  {name:'remove barricade',order:job('remove'),prepare:s=>{s.edges[0].barricade={};}},
];
describe('stop',()=>{
  it.each(jobs)('ends $name in place with all spending and completed progress intact',({name,order,prepare})=>{
    const s=floor();prepare?.(s);
    const room=s.rooms[0];
    s.hero.step=order.type==='camp'?room.campStep:order.type==='search'?room.containerSteps[0]:edgeStep(room,s.rooms[1]);
    // Isolate the work clock in this cancellation fixture.
    if(order.type==='search') room.containerSteps.fill(s.hero.step);
    expect(issue(s,order)).toBeNull();
    advance(s,name==='search'?RULES.searchTime/2+.2:.5);
    if(name==='search') expect(s.rooms[0].opened).toBe(1);
    const before=structuredClone(s);
    if(name==='camp') before.hero.supplies+=RULES.campSupplies;
    expect(check(s,stop)).toBeNull();expect(issue(s,stop)).toBeNull();
    expect(s).toEqual({...before,act:{type:'idle'}});
    expect(issue(s,order)).toBeNull();
    expect('t' in s.act && s.act.t).toBe(name==='search'?RULES.searchTime/2:0);
    const finish=s.act.type==='work'?s.act.duration:name==='search'?RULES.searchTime/2:RULES.campTime;
    advance(s,finish+.2);
    expect(s.act.type).toBe('idle');
    switch(name) {
      case 'search': expect(s.rooms[0].searched).toBe(true);break;
      case 'camp': expect(s.rooms[0].camp).toBe(true);break;
      case 'build barricade': expect(s.edges[0].barricade).toBeDefined();break;
      default:{
        const edge=s.edges.find(e=>e.a===0 && e.b===1);
        expect(edge?.kind).toBe('door');expect(edge?.barricade).toBeUndefined();expect(edge?.obstacle).toBeUndefined();
      }
    }
  });
  it.each(['idle','fight','ko','won'] as const)('refuses %s without changing state',kind=>{
    const s=floor();
    if(kind==='won') s.won=true;
    else if(kind!=='idle') s.act={type:kind,t:.1};
    const before=structuredClone(s);
    const why={idle:'nothingRunning',fight:'busyFighting',ko:'knockedOut',committed:'committed',won:'won'}[kind];
    expect(check(s,stop)).toBe(why);expect(issue(s,stop)).toBe(why);expect(s).toEqual(before);
  });
  it('stops at the reached step and drops the remaining scout order',()=>{
    const s=floor();expect(issue(s,{type:'scout',room:4})).toBeNull();advance(s,.5);
    expect(s.hero.step).toBe(5);
    const before=structuredClone(s);
    expect(issue(s,stop)).toBeNull();
    expect(s).toEqual({...before,act:{type:'idle'}});
    advance(s,20);expect(s.hero.at).toBe(0);expect(s.stats.scouted).toBe(0);
  });
});
