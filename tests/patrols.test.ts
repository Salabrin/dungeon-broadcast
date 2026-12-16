import {expect,it} from 'vitest';
import {advance,createGame,edgeBetween,issue,observe,RULES,type Group,type GameState,type GameEvent} from '../src/sim';
import {creatureCard,logLine} from '../src/ui/strings';

// Three adjoining rooms. Mara starts elsewhere, beyond hearing and sight.
function hall(){
  const s=createGame(1);
  s.rooms=s.rooms.slice(0,5);
  for(const r of s.rooms)Object.assign(r,{
    row:0,col:r.id<3?r.id:r.id+5,height:2,wallSteps:{left:0,right:8,vertical:2},
    containers:[],containerSteps:[],camp:r.id===3,entrance:r.id===3,exit:r.id===4,
    sealed:false,loot:[],supplies:0,knowledge:'cleared',visited:true,inSight:false
  });
  s.groups=[];s.edges=[{a:0,b:1,kind:'door'},{a:1,b:2,kind:'door'}];s.passages=[];
  delete s.hunchBatch;
  Object.assign(s.hero,{at:3,step:4});
  return s;
}
function add(s:GameState,kind:string,run:number[],behaviour:Group['behaviour']='patrol'){
  const home=run[0],g:Group={home,at:home,from:home,run,behaviour,direction:1,estimate:null,
    hunting:false,due:0,movedAt:-100,foes:[{kind,level:1,hp:1,maxHp:1,atk:1,xp:3,step:4}]};
  s.groups.push(g);
  return g;
}

it('walks in on a sitter, pauses in the shared room and continues the round',()=>{
  const s=hall(),guest=add(s,'rat',[0,1,2]),guard=add(s,'slime',[1],'sit');
  advance(s,5);expect(guest.at).toBe(1);
  advance(s,5);expect([guest.at,guest.foes[0].step]).toEqual([1,4]);
  advance(s,6);expect([guest.at,guard.at]).toEqual([2,1]);
});
it('lets two patrols cross and return',()=>{
  const s=hall(),a=add(s,'bat',[0,1,2]),b=add(s,'rat',[2,1,0]);
  advance(s,9);expect([a.at,b.at]).toEqual([1,1]);
  advance(s,10);expect([a.at,b.at]).toEqual([2,0]);
  advance(s,20);expect([a.at,b.at]).toEqual([0,2]);
});
it('roams into an occupied room and refuses camp',()=>{
  const s=hall(),hound=add(s,'hound',[1],'hunt');
  add(s,'slime',[0],'sit');s.rooms[2].camp=true;
  advance(s,8);expect(hound.at).toBe(0);
  for(let i=0;i<60;i++){advance(s,1);expect(hound.at).not.toBe(2);}
});
it('goes home after a chase through occupied rooms',()=>{
  const s=hall(),g=add(s,'rat',[0,1]);
  add(s,'slime',[1],'sit');g.at=2;g.returning=true;
  advance(s,13);expect(g.at).toBe(0);
});
it('does not drop through a harmless hole with only a shut door back',()=>{
  const s=hall(),g=add(s,'rat',[0,1]);
  Object.assign(s.rooms[2],{height:1,row:.5,col:0});
  s.edges[1].door={state:'shut',hp:10};
  s.edges.push({a:0,b:2,kind:'ladder',hole:true});
  advance(s,9);expect(g.at).toBe(1);
  s.edges[1].door.state='open';
  advance(s,18);expect(g.at).toBe(2);
  advance(s,10);expect(g.at).toBe(1);
});
it('routes around rubble, opens all round doors and calls an isolated bat a guard',()=>{
  let guards=0,bends=0;
  for(let seed=1;seed<=200;seed++){
    const s=createGame(seed);
    for(const g of s.groups){
      if(g.behaviour==='patrol'){
        expect(g.run.length).toBeGreaterThanOrEqual(2);
        if(s.edges.some(e=>e.obstacle&&(e.a===g.home||e.b===g.home)))bends++;
        for(const [i,id] of g.run.slice(1).entries()){
          const e=edgeBetween(s,g.run[i],id)!;
          expect(e.obstacle).toBeUndefined();expect(e.door?.state).toBe('open');
          expect(s.rooms[id].entrance||s.rooms[id].sealed||s.rooms[id].exit).toBe(false);
        }
      }else if(g.foes[0].kind==='bat'){
        expect(g.run).toEqual([g.home]);expect(g.behaviour).toBe('sit');
        expect(creatureCard.behaviour[g.behaviour]).toBe('Guards its room.');
        guards++;
      }
    }
  }
  expect(guards).toBeGreaterThan(0);expect(bends).toBeGreaterThan(0);
},20000);

function sharing(){
  const s=hall(),guard=add(s,'slime',[1],'sit'),guest=add(s,'rat',[2,1]);
  guest.at=1;guest.due=100;
  s.hero.at=0;s.hero.step=8;
  s.rooms[1].loot=['pot'];s.rooms[2].loot=['vest'];
  Object.assign(s.rooms[1],{knowledge:'detected',visited:false,readOnApproach:false,scouted:false});
  s.edges[0].door={state:'shut',hp:10};
  observe(s);s.rng.s=1;
  return {s,guard,guest};
}
it('reports both groups on a paid look through a shut door and remembers both',()=>{
  const {s,guard,guest}=sharing(),events:GameEvent[]=[];
  expect(issue(s,{type:'scout',from:0,room:1},events)).toBeNull();
  expect(guard.estimate).toBeTruthy();expect(guest.estimate).toBeTruthy();
  const look=events.find(e=>e.type==='scouted')!;
  expect(look).toMatchObject({foes:2,kinds:['slime','rat']});
  expect(logLine(look,()=> 'room')![0]).toMatch(/slime.*rat/i);
  expect(s.rooms[1].memory.foes.map(f=>f.kind)).toEqual(['slime','rat']);
  expect(s.edges[0].door?.state).toBe('shut');
});
it('opens blind onto a second unread group even if the first group is known',()=>{
  const {s,guard,guest}=sharing();guard.estimate=[1,1];
  expect(issue(s,{type:'edge',from:0,to:1,method:'open'})).toBeNull();
  advance(s,RULES.doorTime);
  expect([guard.opening,guest.opening,s.stats.blind]).toEqual(['read','blind',1]);
  expect(s.rooms[1].memory.count).toBe(2);
});
it('joins both on entry, pays each on defeat and clears only after the second, including after reload',()=>{
  const {s}=sharing();s.edges[0].door!.state='open';observe(s);
  expect(issue(s,{type:'go',room:1,step:4})).toBeNull();
  advance(s,.6);
  expect(s.hero.at).toBe(1);
  expect(s.groups.filter(g=>g.engaged)).toHaveLength(2);
  const loaded:GameState=JSON.parse(JSON.stringify(s));
  for(const state of [s,loaded]){
    for(let i=1;i<=2;i++){
      const events=advance(state,RULES.roundTime);
      expect(events.filter(e=>e.type==='fightWon'&&e.payout)).toHaveLength(1);
      expect(state.hero.xp).toBe(3*i);
      expect(state.hero.items.filter(item=>item.place.type==='floor').map(item=>item.def)).toEqual(['pot','vest'].slice(0,i));
      expect(state.rooms[1].knowledge==='cleared').toBe(i===2);
    }
  }
  expect(JSON.stringify(loaded)).toBe(JSON.stringify(s));
});


function watch(){
  const samples=[];
  for(let seed=1;seed<=30;seed++){
    const s=createGame(seed);
    const groups=s.groups.filter(g=>g.behaviour!=='sit')
      .map(g=>({seed,g,met:false,seen:new Set([g.at])}));
    for(let second=0;second<300;second++){
      advance(s,1);
      for(const sample of groups){
        sample.seen.add(sample.g.at);
        sample.met ||= !!sample.g.engaged||!s.groups.includes(sample.g);
      }
    }
    samples.push(...groups);
  }
  return samples;
}
let observed:ReturnType<typeof watch>;
it('visits the entire round in five minutes unless the patrol meets Mara, seeds 1–30',()=>{
  observed??=watch();
  const patrols=observed.filter(({g,met})=>g.behaviour==='patrol'&&!met);
  expect(patrols.length).toBeGreaterThan(0);
  for(const {seed,g,seen} of patrols)
    expect(g.run.filter(id=>!seen.has(id)),'seed '+seed+', home '+g.home).toEqual([]);
},30000);
it('at least two in three hunting kinds leave home within five minutes, seeds 1–30',()=>{
  observed??=watch();
  const hunters=observed.filter(({g})=>g.behaviour==='hunt');
  expect(hunters.length).toBeGreaterThan(0);
  expect(hunters.filter(({seen})=>seen.size>1).length*3).toBeGreaterThanOrEqual(hunters.length*2);
},30000);
