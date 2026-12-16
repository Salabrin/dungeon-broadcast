import {expect,it} from 'vitest';
import {advance,breakSteps,createGame,edgeStep,fallCost,grant,groupPasses,issue,maxHp,route,RULES,
  type GameState,type Group} from '../src/sim';
import {link} from '../src/sim/geometry';

function pair(height=2,hole=true){
  const s=createGame(1);
  s.rooms=s.rooms.slice(0,4);
  for(const r of s.rooms)Object.assign(r,{
    row:r.id===1?height/2:0,col:r.id===2?1:r.id===3?8:0,height:r.id===1?height:2,
    wallSteps:{left:0,right:8,vertical:2},containers:[],containerSteps:[],camp:false,entrance:false,
    exit:false,sealed:false,loot:[],supplies:0,knowledge:'cleared',visited:true
  });
  s.groups=[];s.edges=[];s.passages=[];delete s.hunchBatch;
  Object.assign(s.hero,{at:0,step:3,supplies:1});
  if(hole){
    s.edges.push({...link(s.rooms[0],s.rooms[1]),hole:true,brokenThrough:true});
    s.rooms[0].landings={1:3};s.rooms[1].landings={0:3};
  }
  return s;
}

function group(s:GameState,kind:string,at=0,coming=true){
  const g:Group={home:at,at,from:at,foes:[{kind,level:1,hp:20,maxHp:20,atk:5,xp:3,step:3}],
    behaviour:'sit',run:[0,2],direction:1,hunting:coming,trail:coming?s.hero.at:undefined,
    due:0,movedAt:-1,estimate:null};
  s.groups.push(g);
  return g;
}
const reload=(s:GameState):GameState=>JSON.parse(JSON.stringify(s));
const order=(s:GameState,method:string,step?:number)=>issue(s,{type:'edge',from:s.hero.at,to:1-s.hero.at,method,step});

it.each([0,1])('cuts at a free step from room %i and keeps both landings through building and reload',from=>{
  let s=pair(2,false);
  s.hero.at=from;
  const pick=grant(s,'pickaxe');
  expect(issue(s,{type:'pickUp',item:pick.id})).toBeNull();
  s.rooms[0].containerSteps=[1];
  Object.assign(s.rooms[1],{camp:true,campStep:4});
  const item=grant(s,'vest');
  item.place={type:'floor',room:0};item.step=5;
  expect(breakSteps(s,s.rooms[0],s.rooms[1])).toEqual([2,3,6,7]);
  for(const step of [undefined,0,1,4,5,8])expect(order(s,'pickaxe',step)).toBe('blockedStep');
  expect(order(s,'pickaxe',3)).toBeNull();
  advance(s,20);
  expect(pick.usesLeft).toBe(2);
  s=reload(s);
  expect(s.edges[0].hole).toBe(true);
  expect(route(s,0,1)).toBeNull();
  expect(route(s,1,0)).toBeNull();
  if(from)expect(order(s,'drop')).toBe('wrongMethod');
  s.hero.supplies=0;
  expect(order(s,'ladder')).toBe('noSupplies');
  s.hero.supplies=1;
  expect(order(s,'ladder')).toBeNull();
  expect(s.hero.supplies).toBe(0);
  advance(s,7.9);expect(s.edges[0].hole).toBe(true);
  advance(s,.1);s=reload(s);
  expect(s.edges).toHaveLength(1);
  expect(s.edges[0].hole).toBeUndefined();
  expect(s.edges[0].door).toBeUndefined();
  expect(route(s,1,0)).toEqual([0]);
  expect(edgeStep(s.rooms[0],s.rooms[1])).toBe(3);
  expect(edgeStep(s.rooms[1],s.rooms[0])).toBe(3);
});

it('refuses a high ceiling',()=>{
  const s=pair(3,false);s.hero.at=1;
  issue(s,{type:'pickUp',item:grant(s,'pickaxe').id});
  expect(order(s,'pickaxe',3)).toBe('highCeiling');
});
it.each([[1,0,0,0],[2,4,7,0],[3,11,21,2],[4,23,42,4],[5,38,70,0],[7,38,70,0]])(
  'charges full health by height %i', (height,one,five,stun)=>{
    expect(fallCost(height,maxHp(1))).toEqual({damage:one,stun});
    expect(fallCost(height,maxHp(5))).toEqual({damage:five,stun});
    expect(fallCost(height,1).damage).toBe(height===1?0:1);
  });
it('lands blind, can be hit but cannot order or strike until the stun ends',()=>{
  const s=pair(3);group(s,'rat',1,false);
  Object.assign(s.rooms[1],{knowledge:'detected',visited:false});
  expect(order(s,'drop')).toBeNull();
  const landing=advance(s,RULES.dropTime);
  expect([s.hero.at,s.hero.step,s.hero.hp]).toEqual([1,3,27]);
  expect(landing).toContainEqual(expect.objectContaining({type:'enter',blind:true}));
  expect(issue(s,{type:'go',room:0})).toBe('stunned');
  const round=advance(s,1.5).map(e=>e.type);
  expect(round).toContain('hurt');expect(round).not.toContain('hit');
  expect(advance(s,1.5).map(e=>e.type)).toContain('hit');
});
it('knocks her out on landing and wakes her at camp',()=>{
  const s=pair(4);s.hero.hp=19;s.rooms[1].camp=true;s.rooms[1].campStep=6;
  expect(order(s,'drop')).toBeNull();
  expect(advance(s,RULES.dropTime)).toContainEqual({type:'ko'});
  expect([s.stats.knockouts,s.hero.hp,s.act.type]).toEqual([1,0,'ko']);
  expect(advance(s,RULES.koTime+RULES.step)).toContainEqual({type:'wake',room:1});
  expect([s.hero.at,s.hero.step,s.act.type]).toEqual([1,6,'rest']);
});

it('hurts and stuns a pursuing hound',()=>{
  const s=pair(3);s.hero.at=1;
  const g=group(s,'hound');advance(s,1.2);
  expect([g.at,g.foes[0].hp]).toEqual([1,14]);
  expect(g.foes[0].stunnedUntil).toBeCloseTo(3.2);
  expect(advance(s,1.5).map(e=>e.type)).not.toContain('hurt');
});
it('pays experience and leaves a fallen rat’s find on the landing',()=>{
  const s=pair(4);s.hero.at=1;s.rooms[0].loot=['vest'];s.rooms[1].knowledge='detected';
  const g=group(s,'rat');g.foes[0].hp=2;
  advance(s,1.6);
  expect(s.groups).toHaveLength(0);
  expect([s.stats.kills,s.hero.xp,s.rooms[1].knowledge]).toEqual([1,3,'cleared']);
  expect(s.hero.items).toContainEqual(expect.objectContaining({def:'vest',place:{type:'floor',room:1},step:3}));
});
it('a rat at peace refuses the same drop',()=>{
  const s=pair(4);s.hero.at=3;
  const g=group(s,'rat',0,false);g.behaviour='patrol';g.foes[0].hp=2;
  advance(s,20);expect([g.at,g.foes[0].hp]).toEqual([0,2]);
});
function round(s:GameState){
  s.edges.push(link(s.rooms[0],s.rooms[2]),{a:2,b:1,kind:'ladder'});
}
it('a squatter goes round',()=>{
  const s=pair(3);s.hero.at=1;round(s);
  const g=group(s,'squatter');advance(s,3);
  expect(g.at).toBe(2);
});
it.each([0,1])('a bat chases from %i without harm',from=>{
  const s=pair(4);s.hero.at=1-from;
  const g=group(s,'bat',from);advance(s,1.6);
  expect([g.at,g.foes[0].hp,g.foes[0].stunnedUntil]).toEqual([s.hero.at,20,undefined]);
});
it('a bat cannot take a rat up with it',()=>{
  const s=pair(1);s.hero.at=0;
  const g=group(s,'bat',1);g.foes.push({...g.foes[0],kind:'rat'});
  expect(groupPasses(s,g,1,s.rooms[0])).toBe(false);
  advance(s,3);expect(g.at).toBe(1);
});
it.each(['rat','bat'])('%s visits the side room and resumes the same patrol',kind=>{
  const s=pair(kind==='rat'?1:4);s.hero.at=3;round(s);
  const g=group(s,kind,0,false);g.behaviour='patrol';
  const seen=[0];
  for(let i=0;i<60&&seen.length<4;i++){
    advance(s,1);if(g.at!==seen.at(-1))seen.push(g.at);
  }
  expect(seen).toEqual(kind==='bat'?[0,1,0,2]:[0,1,2,0]);
  expect(g.run).toEqual([0,2]);
});
it('a roaming imp takes a safe drop',()=>{
  const s=pair(1);s.hero.at=3;
  const g=group(s,'imp',0,false);g.behaviour='hunt';
  advance(s,4);expect(g.at).toBe(1);
});
it.each(['rat','bat'])('%s strikes on a ladder only if flying',kind=>{
  const s=pair();delete s.edges[0].hole;
  const g=group(s,kind);g.ladder={to:1,rung:1};g.engaged=true;
  s.act={type:'fight',t:0};
  expect(advance(s,RULES.roundTime).some(e=>e.type==='hurt')).toBe(kind==='bat');
});


it('keeps a peaceful patrol on its detour when a different group knocks Mara out',()=>{
  const s=pair(1);round(s);
  s.hero.at=3;s.rooms[3].camp=true;s.hero.hp=1;
  const patrol=group(s,'rat',0,false);patrol.behaviour='patrol';
  advance(s,3);expect(patrol.at).toBe(1);
  const enemy=group(s,'squatter',3);
  enemy.engaged=true;enemy.foes[0].atk=50;s.act={type:'fight',t:0};
  expect(advance(s,2)).toContainEqual({type:'ko'});
  s.groups=[patrol];
  const visits:number[]=[];
  for(let t=0;t<50;t++){
    advance(s,1);
    if(visits.at(-1)!==patrol.at)visits.push(patrol.at);
  }
  expect(visits.slice(0,3)).toEqual([1,2,0]);
});
it.each(['camp','entrance','sealed','exit'])('keeps the patrol out of a %s side room',reason=>{
  const s=pair(1);s.hero.at=3;round(s);
  Object.assign(s.rooms[1],{[reason]:true});
  const g=group(s,'bat',0,false);g.behaviour='patrol';
  advance(s,7);expect(g.at).toBe(2);
});
it('takes an occupied side room and comes back to the same round',()=>{
  const s=pair(1);s.hero.at=3;round(s);
  const sitting=group(s,'imp',1,false),g=group(s,'bat',0,false);
  g.behaviour='patrol';
  advance(s,7);expect([sitting.at,g.at]).toEqual([1,1]);
  advance(s,8);expect([sitting.at,g.at]).toEqual([1,0]);
});
it.each([1,3])('a returning hound weighs a height of %i at peace',height=>{
  const s=pair(height);s.hero.at=3;
  const g=group(s,'hound',0,false);g.home=1;g.returning=true;
  advance(s,3);
  expect([g.at,g.foes[0].hp]).toEqual([height===1?1:0,20]);
});
it('resumes a pursuit mid-fall and repeats the same events, damage and stun',()=>{
  const s=pair(4);s.hero.at=1;
  const g=group(s,'hound');
  advance(s,.6);expect(g.ladder).toMatchObject({airborne:true,rung:6});
  const resumed=reload(s);
  expect(advance(resumed,1)).toEqual(advance(s,1));
  expect(resumed.groups[0].foes[0].hp).toBe(8);
  expect(resumed.groups[0].foes[0].stunnedUntil).toBeCloseTo(5.6);
  expect(reload(resumed)).toEqual(reload(s));
});
