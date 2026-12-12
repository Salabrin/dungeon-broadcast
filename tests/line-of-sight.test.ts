import {fixedFloor as createGame} from './fixed-floor';
import {expect,it} from 'vitest';
import {advance,edgeBetween,floorReach,inReach,issue,lineDistance,observe,RULES,seesSteps,type Group} from '../src/sim';
import {secureRest} from '../tools/botlib';

function row(kind='squatter',at=1) {
  const s=createGame(7);
  s.rooms=s.rooms.slice(0,6);
  for(const r of s.rooms) Object.assign(r,{knowledge:'cleared',visited:true,sealed:false,exit:false});
  s.edges=s.rooms.slice(1).map((r,a)=>({a,b:r.id,kind:'door',door:{state:'open',hp:10}}));
  const g=s.groups[0];
  g.foes=[{...g.foes[0],kind,step:4,atk:0,hp:40,maxHp:40,xp:3}];
  Object.assign(g,{at,home:at,from:at,behaviour:'sit',estimate:null});
  s.groups=[g];s.passages=[];observe(s);
  return {s,g};
}

for(const [kind,reach] of Object.entries({slime:0,rat:8,armour:8,squatter:16,warden:16,imp:24,bat:24,hound:32,gatekeeper:0})) {
  it('checks both boundaries on floor and shaft for '+kind,()=>{
    const {s,g}=row(kind,reach/8);
    expect(seesSteps(kind)).toBe(reach);
    expect(inReach(s,g)).toBe(reach);
    s.hero.step--;
    expect(inReach(s,g)).toBe(reach?Infinity:1);
    if(!reach) {s.hero.step=0;expect(inReach(s,g)).toBe(Infinity);}
    for(const r of s.rooms) {r.row=r.id;r.col=0;}
    for(const e of s.edges) e.kind='ladder';
    s.hero.step=g.foes[0].step=8;
    expect(inReach(s,g)).toBe(reach);
    g.foes[0].step=7;
    expect(inReach(s,g)).toBe(reach?Infinity:1);
    if(!reach) {
      s.hero.ladder={to:1,rung:2,travelled:0};
      expect(inReach(s,g)).toBe(3);
      s.hero.ladder.rung=3;expect(inReach(s,g)).toBe(Infinity);
    }
    s.hero.step=7;expect(inReach(s,g)).toBe(Infinity);
  });
}
it('sees down or up only an open or broken hatch, counting partial rungs',()=>{
  const {s,g}=row();
  s.rooms[1].col=0;s.rooms[1].row=0;s.edges[0].kind='ladder';
  expect(inReach(s,g)).toBe(Infinity);
  s.hero.step=8;expect(inReach(s,g)).toBe(12);
  s.hero.ladder={to:1,rung:3.5,travelled:.5};
  expect(inReach(s,g)).toBe(8.5);
  s.edges[0].door!.state='shut';expect(inReach(s,g)).toBe(Infinity);
  s.edges[0].door!.state='broken';expect(inReach(s,g)).toBe(8.5);
  Object.assign(g,{hunting:true,due:.5});
  advance(s,3);expect(g.ladder?.rung).toBe(2);expect(s.act.type).toBe('fight');
});
it.each(['wall','boards','rubble','sealed','shut'])('blocks sight and hover at %s',block=>{
  const {s,g}=row('warden',2), e=s.edges[1];
  expect(floorReach(s,2,g.foes[0],-1)).toEqual({room:0,step:4});
  if(block==='wall') e.kind='wall';
  if(block==='boards') e.barricade={};
  if(block==='rubble') e.obstacle='rubble';
  if(block==='sealed') s.rooms[1].sealed=true;
  if(block==='shut') e.door!.state='shut';
  expect(lineDistance(s,g)).toBe(Infinity);
  expect(floorReach(s,2,g.foes[0],-1)).toEqual({room:2,step:0});
  advance(s,16);expect(g.notice ?? 0).toBe(0);
});
it.each([[1,10],[2,14]])('builds for %i rooms, drains over ten seconds and moves every half second',(at,seconds)=>{
  const {s,g}=row('warden',at);
  const blocker=structuredClone(g);Object.assign(blocker,{home:4,at:1});blocker.foes[0].kind='slime';s.groups.push(blocker);
  advance(s,seconds/2);expect(g.notice).toBeCloseTo(.5);
  s.edges[0].door!.state='shut';advance(s,4.9);expect(g.notice).toBeCloseTo(.01);
  advance(s,.1);expect(g.notice).toBe(0);
  s.edges[0].door!.state='open';advance(s,seconds-.1);expect(g.hunting).toBe(false);
  expect(advance(s,.1)).toContainEqual({type:'coming',kind:'warden'});
  advance(s,.4);expect(g.foes[0].step).toBe(4);
  advance(s,.1);expect(g.foes[0].step).toBe(3);
  s.hero.step=5;advance(s,.1);expect(g.lastStep).toBe(5);
  s.edges[0].door!.state='shut';s.hero.step=6;advance(s,.4);
  expect([g.lastStep,g.foes[0].step]).toEqual([5,2]);
});
it('uses the first survivor, never moves the gatekeeper and engages across a clear threshold',()=>{
  const {s,g}=row('gatekeeper');
  g.foes.unshift({...g.foes[0],kind:'hound',hp:0});
  advance(s,60);expect([g.at,g.foes[1].step]).toEqual([1,4]);
  g.foes[1].step=3;s.hero.step=8;
  advance(s,.1);expect([g.at,s.hero.at,s.act.type]).toEqual([1,0,'fight']);
});
it('picks one seeded exit, gives up, goes home, then resumes the patrol',()=>{
  const {s,g}=row('rat',2);
  Object.assign(g,{at:1,from:2,trail:1,lastStep:4,behaviour:'patrol',run:[2,3],hunting:true,due:.5});
  s.hero.at=5;
  advance(s,.5);expect(g.searchRoom).toBe(0);
  const copy=structuredClone(s);
  const events=advance(s,4);advance(copy,4);
  expect(s).toEqual(copy);expect(events.some(e=>e.type==='lost')).toBe(false);
  expect([g.at,g.hunting,g.returning]).toEqual([0,false,true]);
  advance(s,9);expect([g.at,g.returning]).toEqual([2,undefined]);
  advance(s,10);expect(g.at).toBe(2);expect(g.stroll?.to).toBe(3);
  advance(s,4);expect(g.at).toBe(3);
});
function arena() {
  const {s,g}=row('rat',1);s.hero.at=1;
  g.foes[0].hp=g.foes[0].maxHp=9;
  g.foes.push({...g.foes[0],step:7,hp:1,maxHp:1,kind:'bat'});
  const other:Group=structuredClone(g);other.home=2;
  other.foes=[{...g.foes[0],kind:'imp',step:3,hp:1,maxHp:1}];
  s.rooms[1].loot=['pot'];s.rooms[2].loot=['ring'];
  advance(s,1.6);expect(g.foes[0].hp).toBeGreaterThan(0);
  s.groups.push(other);observe(s);
  const t=s.act.type==='fight' && s.act.t;
  expect(advance(s,.1)).toContainEqual({type:'joined',room:1});
  expect(s.act.type==='fight' && s.act.t).toBeCloseTo(Number(t)+.1);
  return {s,g,other};
}
it('finishes the target, strikes the nearest next and pays the two groups separately through reload',()=>{
  const {s}=arena();
  const round=advance(s,1.4);
  expect(round).toContainEqual(expect.objectContaining({type:'kill',kind:'rat',xp:0}));
  expect(round).toContainEqual({type:'hurt',dmg:2});
  const first=advance(s,1.5);
  expect(first).toContainEqual(expect.objectContaining({type:'kill',kind:'imp',xp:3}));
  expect(s.act.type).toBe('fight');expect(s.hero.xp).toBe(3);
  const copy=JSON.parse(JSON.stringify(s));
  const second=advance(s,4);
  expect(advance(copy,4)).toEqual(second);
  expect(second).toContainEqual(expect.objectContaining({type:'kill',kind:'bat',xp:6}));
  expect(s.hero.xp).toBe(9);expect(s.act.type).toBe('idle');
  expect([...first,...second].filter(e=>e.type==='loot').map(e=>e.item)).toEqual(['ring','pot']);
  expect(s.viewers.changes.filter(c=>c.reasons.includes('win'))).toHaveLength(2);
  expect(s.stats.joined).toBe(1);
});
it.each(['ko','retreat'])('heals all living members, clears notice and pays nothing on %s',outcome=>{
  const {s,g,other}=arena();
  other.foes[0].maxHp=17;g.foes[0].hp=8;g.foes[0].maxHp=12;s.hero.stamina=0;
  if(outcome==='retreat') expect(issue(s,{type:'go',room:0})).toBeNull();
  else {
    s.hero.hp=1;advance(s,1.5);expect(s.act.type).toBe('ko');
    expect([g.at,other.at]).toEqual([1,2]);
    advance(s,RULES.koTime);expect([s.hero.at,s.act.type]).toEqual([0,'rest']);
  }
  expect([g.notice,other.notice,s.hero.xp]).toEqual([0,0,0]);
  for(const f of [...g.foes,...other.foes]) expect(f.hp).toBe(f.maxHp);
  expect(s.viewers.changes.some(c=>c.reasons.includes('win'))).toBe(false);
});
it('breaks rest at the first camp without attacking the tent or gaining a free blow',()=>{
  const {s,g}=row();s.hero.step=s.rooms[0].campStep;
  expect(issue(s,{type:'rest',room:0})).toBeNull();
  const events=advance(s,11.5);
  expect([s.stats.brokenRests,g.at,s.act.type,s.rooms[0].camp]).toEqual([1,0,'fight',true]);
  expect(events.some(e=>e.type==='hurt')).toBe(false);
});
it('gives no warning for a chaser outside sight, even when remembered',()=>{
  const {s,g}=row('hound',3);
  expect(g.estimate).toBeNull();
  const events=advance(s,18);
  expect(g.hunting).toBe(true);
  expect(events.some(e=>e.type==='alert' || e.type==='coming')).toBe(false);
  g.estimate=[1,1];g.hunting=false;g.notice=0;
  expect(advance(s,18).some(e=>e.type==='alert' || e.type==='coming')).toBe(false);
  expect(g.hunting).toBe(true);
});
it('closes every usable camp face, including the upper hatch, before resting',()=>{
  const {s}=row();s.groups=[];
  s.rooms[2].col=0;s.rooms[2].row=0;s.edges=[s.edges[0],{a:0,b:2,kind:'ladder',door:{state:'open',hp:10}}];
  for(let i=0;i<100 && s.act.type!=='rest';i++) {
    if(s.act.type==='idle') secureRest(s,s.rooms[0]);
    advance(s,.5);
  }
  expect(s.act.type).toBe('rest');
  for(const to of [1,2]) expect(edgeBetween(s,0,to)?.door?.state).toBe('shut');
});
it.each(['work','search','rest','fight'] as const)('keeps noticing while occupied with %s',activity=>{
  const {s,g}=row('squatter');
  s.hero.step=s.rooms[0].campStep=4;
  if(activity==='work') {
    s.hero.step=8;
    expect(issue(s,{type:'edge',from:0,to:1,method:'close'})).toBeNull();
  } else if(activity==='fight') {
    const intruder=structuredClone(g);intruder.at=intruder.home=0;
    s.groups.push(intruder);
  } else {
    s.rooms[0].containerSteps.fill(4);
    expect(issue(s,{type:activity,room:0})).toBeNull();
  }
  advance(s,.5);
  expect(s.act.type).toBe(activity);
  expect(g.notice).toBeCloseTo(.5/(activity==='work'?8:10));
});

it('holds a travelling group’s loot through an empty clear, reload and eventual win',()=>{
  const {s,g}=row();
  s.rooms[1].knowledge='scouted';s.rooms[1].loot=['pot'];
  g.at=2;g.foes[0].hp=1;
  expect(issue(s,{type:'go',room:1})).toBeNull();
  const walk=advance(s,3);
  expect(walk.some(e=>e.type==='clear')).toBe(true);
  expect(walk.some(e=>e.type==='loot')).toBe(false);
  const saved=JSON.parse(JSON.stringify(s));
  const events=advance(saved,20);
  expect(events.filter(e=>e.type==='loot').map(e=>e.item)).toEqual(['pot']);
  expect(saved.rooms[1].loot).toEqual([]);
  expect(saved.hero.items.find((i:{def:string})=>i.def==='pot').place.room).toBe(1);
  expect(advance(saved,20).some(e=>e.type==='loot' || e.type==='fightWon')).toBe(false);
});

it('counts both groups attacking a shared barricade without issuing a second warning',()=>{
  const {s,g}=row('rat');
  s.edges[0].barricade={hp:20};
  Object.assign(g,{hunting:true,trail:0,lastStep:4,due:0});
  g.foes[0].step=0;
  const second=structuredClone(g);second.home=2;s.groups.push(second);
  expect(advance(s,1.1).filter(e=>e.type==='attackStart')).toHaveLength(1);
  expect(s.edges[0].barricade?.hp).toBeCloseTo(18);
});

it.each(['retreat','ko'])('keeps a paid win through %s, reload and a rematch with the survivors',outcome=>{
  const {s}=arena();
  advance(s,1.4);
  if(outcome==='ko') s.hero.hp=1;
  const paid=advance(s,1.5);
  expect(paid.filter(e=>e.type==='loot').map(e=>e.item)).toEqual(['ring']);
  expect(s.hero.xp).toBe(3);
  if(outcome==='ko') expect(s.act.type).toBe('ko');
  else expect(issue(s,{type:'go',room:0})).toBeNull();
  const saved:typeof s=JSON.parse(JSON.stringify(s));
  advance(saved,outcome==='ko'?RULES.koTime+.2:4);
  expect(saved.hero.at).toBe(0);
  expect(saved.groups).toHaveLength(1);
  expect(saved.groups[0].foes[0].hp).toBe(0);
  expect(issue(saved,{type:'go',room:1,step:6})).toBeNull();
  const rematch=advance(saved,9);
  expect(rematch.filter(e=>e.type==='loot').map(e=>e.item)).toEqual(['pot']);
  expect(saved.hero.xp).toBe(9);
  expect(saved.viewers.changes.filter(c=>c.reasons.includes('win'))).toHaveLength(2);
  expect(saved.groups).toHaveLength(0);
});
