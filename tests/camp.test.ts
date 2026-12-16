import {fixedFloor as createGame} from './fixed-floor';
import {expect,it} from 'vitest';
import {advance,check,edgeStep,issue,RULES} from '../src/sim';

function floor(){
  const s=createGame(7);
  s.rooms=s.rooms.slice(0,3);
  s.rooms.forEach((r,i)=>Object.assign(r,{knowledge:'cleared',visited:true,col:i===2?0:i,row:i===2?1:0,sealed:false,camp:false,exit:false}));
  s.edges=[{a:0,b:1,kind:'door'},{a:0,b:2,kind:'ladder'}];
  s.groups=[];s.hero.at=0;s.hero.step=2;s.hero.supplies=3;
  return s;
}
const camp={type:'camp',room:0} as const;
it('builds, rests and wakes on the chosen step across reload',()=>{
  const s=floor();
  expect(issue(s,camp)).toBeNull();expect(s.act.type).toBe('camp');
  const before=s.hero.stamina;
  const copy=JSON.parse(JSON.stringify(s));
  advance(s,RULES.campTime);advance(copy,RULES.campTime);
  expect(s.hero.stamina).toBe(before-RULES.campCost);expect(s).toEqual(copy);expect([s.rooms[0].camp,s.rooms[0].campStep]).toEqual([true,2]);
  s.hero.step=4;expect(issue(s,{type:'rest',room:0})).toBeNull();advance(s,5);
  expect([s.hero.step,s.act.type]).toEqual([2,'rest']);
  s.hero.at=1;s.hero.step=4;s.act={type:'ko',t:0};advance(s,RULES.koTime+.2);
  expect([s.hero.at,s.hero.step]).toEqual([0,2]);
});
it.each(['uncleared','camp','crates','tired','enemy','fight','ko','climbing','door','hatch','ladder','away'] as const)('refuses %s without charging anything',kind=>{
  const s=floor(),r=s.rooms[0];
  if(kind==='uncleared') r.knowledge='detected';
  if(kind==='camp') r.camp=true;
  if(kind==='crates') s.hero.supplies=1;
  if(kind==='tired') s.hero.stamina=0;
  if(kind==='enemy'){s.groups=createGame(7).groups.slice(0,1);s.groups[0].at=0;}
  if(kind==='fight' || kind==='ko') s.act={type:kind,t:0};
  if(kind==='climbing') s.hero.ladder={to:2,rung:3,travelled:3};
  if(kind==='door') s.hero.step=edgeStep(r,s.rooms[1]);
  if(kind==='ladder' || kind==='hatch') s.hero.step=edgeStep(r,s.rooms[2]);
  if(kind==='hatch') s.edges[1].door={state:'shut',hp:RULES.doorHp};
  const order={...camp,room:kind==='away'?1:0},before=structuredClone(s);
  const reasons={uncleared:'notCleared',camp:'alreadyCamp',crates:'noSupplies',tired:'tooTired',enemy:'fightFirst',fight:'fightFirst',ko:'knockedOut',climbing:'campAtOpening',door:'campAtOpening',hatch:'campAtOpening',ladder:'campAtOpening',away:'noRoute'};
  expect(issue(s,order)).toBe(reasons[kind]);expect(s).toEqual(before);
});
it.each(['stop','walk','arrival'])('refunds exactly the crates on %s',kind=>{
  const s=floor(),stamina=s.hero.stamina;
  expect(issue(s,camp)).toBeNull();expect(s.hero.supplies).toBe(1);
  expect(check(s,camp)).toBe('committed');
  if(kind==='arrival'){
    const g=createGame(7).groups[0];Object.assign(g,{at:1,home:1,from:1,behaviour:'hunt',hunting:true,trail:0,due:0});
    g.foes.forEach(f=>f.step=0);s.groups=[g];advance(s,1.6);expect(s.act.type).toBe('fight');
  } else expect(issue(s,kind==='walk'?{type:'go',room:0,step:3}:{type:'stop'})).toBeNull();
  expect(s.hero.supplies).toBe(3);expect(s.hero.stamina).toBe(stamina);
});
