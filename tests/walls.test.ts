import {fixedFloor as createGame} from './fixed-floor';
import { expect, it } from 'vitest';
import { breakSteps, edgeStep, advance,  edgeBetween, grant, hearing, issue, neighbours, observe, route, solidWall,
  type GameState } from '../src/sim';
import { play } from '../tools/botlib';

function equip(s: GameState) {
  const tool = grant(s,'pickaxe');
  expect(issue(s,{type:'pickUp',item:tool.id})).toBeNull();
  return tool;
}
// These tests time the work itself, starting at the relevant face.
const work = (s: GameState, to: number, method: string) => {
  const from=s.hero.at,step=solidWall(s,from,to)?breakSteps(s,s.rooms[from],s.rooms[to])[0]:undefined;
  s.hero.step=step??edgeStep(s.rooms[from],s.rooms[to]);
  return issue(s,{type:'edge',from,to,method,step});
};

it.each([['hands',40,40],['pickaxe',10,20]] as const)('opens rubble from either side using %s', (method,time,cost) => {
  for (const side of ['a','b'] as const) {
    const s = createGame(2), edge = s.edges.find(e => e.obstacle && e.kind === 'ladder')!;
    const here = edge[side], far = here === edge.a ? edge.b : edge.a;
    s.hero.at = here;
    s.rooms[far]!.knowledge = 'detected';
    const patrol = s.groups[0]!;
    s.groups = [patrol];
    Object.assign(patrol,{at:far,run:[far,here],direction:1,behaviour:'patrol',due:.1});
    observe(s);
    expect([s.rooms[far]!.visible,hearing(s).includes(far),route(s,here,far)]).toEqual([false,false,null]);
    advance(s,.1);
    expect(patrol.at).toBe(far);
    const tool = equip(s);
    s.hero.stamina = cost-1;
    expect(work(s,far,method)).toBe('tooTired');
    s.hero.stamina++;
    expect(work(s,far,method)).toBeNull();
    expect(s.hero.stamina).toBe(0);
    advance(s,time-.1);
    expect(edge.obstacle).toBe('rubble');
    expect(tool.usesLeft).toBe(3);
    advance(s,.1);
    expect(edge.obstacle).toBeUndefined();
    expect(s.edges.every(e=>!e.brokenThrough)).toBe(true);
    expect([s.rooms[far]!.visible,hearing(s).includes(far),route(s,here,far)]).toEqual([true,true,[far]]);
    expect(tool.usesLeft).toBe(method === 'hands' ? 3 : 2);
    s.hero.step=0; // clear the landing so contact cannot interrupt the crossing
    patrol.due=s.time;
    advance(s,.1);expect(patrol.at).toBe(far);
    advance(s,12);
    expect(patrol.at).toBe(here);
  }
});

it('loses interrupted clearance and keeps tool wear for completion', () => {
  const s = createGame(1), edge = s.edges.find(e => e.obstacle)!;
  s.hero.at = edge.a;
  s.groups=s.groups.filter(g=>g.at!==s.hero.at);
  const tool = equip(s);
  const neighbour = neighbours(s,edge.a)[0]!.room.id;
  const g = s.groups[0]!;
  s.groups = [g];
  Object.assign(g,{at:neighbour,behaviour:'patrol',run:[neighbour,edge.a],direction:1,due:1});
  g.foes.forEach(f=>f.step=7);g.stroll={to:edge.a,next:.1};g.due=10.1;
  observe(s);
  expect(work(s,edge.b,'pickaxe')).toBeNull();
  expect(advance(s,1)).toEqual([{type:'alert',kind:'rat'},{type:'hunchRoll',face:2,read:0,total:9}]);
  expect(g.at).toBe(edge.a);
  expect(advance(s,8.5)).toContainEqual({type:'walkIn',room:edge.a});
  expect(s.act.type).toBe('fight');
  expect(tool.usesLeft).toBe(3);
  s.groups=[]; s.act={type:'idle'};
  expect(work(s,edge.b,'pickaxe')).toBeNull();
  advance(s,9.9);
  expect(edge.obstacle).toBe('rubble');
  advance(s,.1);
  expect(edge.obstacle).toBeUndefined();
});

it('opens unseen rooms, horizontal and vertical walls and hidden passages, with one paid use', () => {
  const s=createGame(7);
  s.groups=[];
  for (const axis of ['door','ladder','secret']) {
    const pair = axis === 'secret' ? s.passages.find(p=>!p.found)! :
      s.rooms.flatMap(a => s.rooms.filter(b => solidWall(s,a.id,b.id) && (a.row===b.row)===(axis==='door') &&
        !s.passages.some(p=>[p.a,p.b].includes(a.id) && [p.a,p.b].includes(b.id))).map(b=>({a:a.id,b:b.id})))[0]!;
    s.hero.at=pair.a;
    const far=s.rooms[pair.b]!;
    far.knowledge='unknown'; far.visible=false;
    expect(work(s,far.id,'hands')).toBe('wrongMethod');
    expect(work(s,far.id,'pickaxe')).toBe('noPickaxe');
    const tool=equip(s);
    tool.usesLeft=1;
    s.hero.stamina=29;
    expect(work(s,far.id,'pickaxe')).toBe('tooTired');
    s.hero.stamina++;
    expect(work(s,far.id,'pickaxe')).toBeNull();
    expect(s.hero.stamina).toBe(0);
    advance(s,19.9);
    expect(edgeBetween(s,pair.a,pair.b)).toBeUndefined();
    const events=advance(s,.1);
    expect(events).toContainEqual({type:'toolBroke',tool:'pickaxe'});
    expect(s.hero.items).not.toContain(tool);
    expect(far.visible).toBe(true);
    expect(edgeBetween(s,pair.a,pair.b)?.kind).toBe(s.rooms[pair.a]!.row===far.row?'door':'ladder');
    expect(edgeBetween(s,pair.a,pair.b)?.brokenThrough).toBe(true);
    if(axis==='secret') expect(events).toContainEqual({type:'passage',room:pair.a});
  }
});

it('protects gate and sealed faces, even with gear', () => {
  const s=createGame(7);
  s.groups=[]; equip(s);
  for (const r of s.rooms.filter(r=>r.exit||r.sealed)) {
    const near=s.rooms.filter(a=>Math.abs(a.col-r.col)+Math.abs(a.row-r.row)===1&&!edgeBetween(s,a.id,r.id));
    for (const a of near) {
      s.hero.at=a.id;
      expect(work(s,r.id,'pickaxe')).toBe('invalidEdge');
    }
  }
});

it('marks only the completed cracked opening and preserves it across reload', () => {
  const s=createGame(7);
  const cracked=s.edges.find(e=>e.kind==='wall')!;
  s.hero.at=s.rooms[cracked.a]!.sealed ? cracked.b : cracked.a;
  const to=s.hero.at===cracked.a ? cracked.b : cracked.a;
  s.groups=[];
  equip(s);
  expect(work(s,to,'pickaxe')).toBeNull();
  advance(s,9.9);
  expect(s.edges.filter(e=>e.brokenThrough)).toEqual([]);
  advance(s,.1);
  expect(s.edges.filter(e=>e.brokenThrough)).toEqual([cracked]);
  const saved=JSON.parse(JSON.stringify(s)) as GameState;
  expect(edgeBetween(saved,s.hero.at,to)?.brokenThrough).toBe(true);
});

function boarded() {
  const s=createGame(5);
  s.groups=[];
  s.hero.at=2;
  s.rooms[1]!.knowledge='cleared';
  expect(work(s,1,'build')).toBeNull();
  expect(s.hero.supplies).toBe(1);
  advance(s,7.9);
  expect(edgeBetween(s,1,2)!.barricade).toBeUndefined();
  advance(s,.1);
  expect(edgeBetween(s,1,2)!.barricade).toEqual({});
  expect(s.edges.every(e=>!e.brokenThrough)).toBe(true);
  return s;
}

it.each([1,2])('Mara can dismantle from room %i exhausted, without gear or supplies, after reload', side => {
  const s=JSON.parse(JSON.stringify(boarded())) as GameState;
  s.hero.at=side; s.hero.stamina=s.hero.supplies=0;
  const target=3-side;
  expect(work(s,target,'remove')).toBeNull();
  advance(s,3.9);
  expect(edgeBetween(s,1,2)!.barricade).toBeDefined();
  advance(s,.1);
  expect(edgeBetween(s,1,2)!.barricade).toBeUndefined();
  expect(s.edges.every(e=>!e.brokenThrough)).toBe(true);
  expect(s.hero.supplies).toBe(0);
});

it('turns patrols away; a pursuing hunter announces and breaks through after exactly 20 s', () => {
  const s=boarded(), edge=edgeBetween(s,1,2)!;
  if(edge.door) {edge.door.state='broken';edge.door.hp=0;}
  const g=createGame(5).groups[0]!;
  g.foes=g.foes.slice(0,1);
  s.groups=[g];
  Object.assign(g,{at:1,home:1,behaviour:'patrol',run:[1,2],direction:1,due:s.time});
  observe(s);
  expect([s.rooms[1]!.visible,hearing(s).includes(1),route(s,2,1)]).toEqual([false,false,null]);
  advance(s,.1);
  expect([g.at,g.direction]).toEqual([1,-1]);
  g.foes[0].step=8;
  Object.assign(g,{behaviour:'hunt',hunting:true,trail:2,due:s.time});
  expect(advance(s,.1)).toContainEqual({type:'attackStart',room:1});
  expect(edge.barricade!.attack!.remaining).toBe(20);
  const abandoned=structuredClone(s);
  abandoned.groups[0]!.at=4;
  advance(abandoned,.1);
  expect(edgeBetween(abandoned,1,2)!.barricade).toEqual({});
  advance(s,19.9);
  expect(edge.barricade!.attack!.remaining).toBeCloseTo(.1);
  const restored=JSON.parse(JSON.stringify(s)) as GameState;
  const breach = advance(s,.1);
  expect(breach).toContainEqual({type:"barricadeBroken",room:1});
  expect(edge.brokenThrough).toBeUndefined();
  expect(breach).toEqual(advance(restored,.1));
  expect(s).toEqual(restored);
  expect(edge.barricade).toBeUndefined();
  expect([g.at,s.act.type]).toEqual([2,'fight']);
});

it('places one multi-room pocket and two long-detour rubble edges off the entrance across 30 seeds', () => {
  for(let seed=1;seed<=30;seed++) {
    const s=createGame(seed);
    const edges=s.edges.filter(e=>e.obstacle);
    expect(edges).toHaveLength(3);
    for(const r of s.rooms) if(!r.sealed) r.knowledge='cleared';
    const gate=s.rooms.find(r=>r.exit)!;
    expect(route(s,0,gate.id)).not.toBeNull();
    const inaccessible=s.rooms.filter(r=>!r.sealed && !route(s,0,r.id));
    expect(inaccessible.length).toBeGreaterThanOrEqual(2);
    const pockets=edges.filter(e=>!route(s,e.a,e.b));
    expect(pockets).toHaveLength(1);
    for(const e of edges) {
      expect([e.a,e.b]).not.toContain(0);
      if(e!==pockets[0]) expect(route(s,e.a,e.b)!.length-1).toBeGreaterThanOrEqual(3);
    }
    delete pockets[0]!.obstacle;
    expect(inaccessible.every(r=>route(s,0,r.id))).toBe(true);
  }
});

it.each(Array.from({length:30},(_,i)=>i+1))('finishes seed %i with no pickaxe and after spending crates and tools at the first opportunity', seed => {
  const hands=play(seed,'hands',60);
  expect([hands.won,hands.pick,hands.knocks],String(seed)).toEqual([true,0,0]);
  const builder=play(seed,'builder',120);
  expect(builder.won,String(seed)).toBe(true);
  expect(builder.barricades).toBeGreaterThan(0);
},30000);

it('sends nearby hunters to the excavation room only along open routes', () => {
  const s=createGame(2);
  for(const edge of s.edges) if(edge.door) edge.door.state='open';
  const pocket=s.edges.find(e=>e.obstacle && e.kind==='ladder')!;
  s.hero.at=pocket.a;
  const distances=new Map([[s.hero.at,0]]);
  for(const [id,d] of distances) for(const {room} of neighbours(s,id))
    if(!distances.has(room.id)) distances.set(room.id,d+1);
  const atDistance=(n:number)=>[...distances].find(([,d])=>d===n)![0];
  const template=s.groups[0]!;
  s.groups=[atDistance(3),atDistance(4),pocket.b].map(at=>({...structuredClone(template),at,home:at,behaviour:'hunt',hunting:false}));
  expect(work(s,pocket.b,'hands')).toBeNull();
  expect(s.groups.map(g=>g.trail)).toEqual([s.hero.at,undefined,undefined]);
  const hunter=s.groups[0]!;
  hunter.due=s.time;
  advance(s,1.6);
  expect(distances.get(hunter.at)).toBe(2);
});

it('allows dismantling in a fight without pausing the enemy or paying a crate', () => {
  const s=boarded();
  const intruder=createGame(5).groups[0]!;
  intruder.at=s.hero.at; intruder.behaviour='sit';
  intruder.foes=[{kind:'rat',hp:90,maxHp:90,level:1,atk:1,xp:1}];
  s.groups=[intruder]; s.act={type:'fight',t:0}; s.hero.supplies=s.hero.stamina=0;
  expect(work(s,3,'build')).toBe('fightFirst');
  expect(work(s,1,'remove')).toBeNull();
  const crates=s.gifts.crates.length;
  const events=advance(s,4);
  expect(s.gifts.crates).toHaveLength(crates);
  expect(events).toContainEqual({type:'barricadeRemoved',room:2});
  expect(events.some(e=>e.type==='hurt')).toBe(true);
  expect(s.act.type).toBe('fight');
  expect(edgeBetween(s,1,2)!.barricade).toBeUndefined();
});

it('replays work orders, events and the full floor through a mid-activity save', () => {
  function run(reload:boolean) {
    let s=createGame(5);
    const e=s.edges.find(e=>e.obstacle && e.kind==='ladder')!;
    s.hero.at=e.a; s.groups=[];
    const events=[];
    for(const [method,seconds] of [['hands',40],['build',8],['remove',4]] as const) {
      expect(work(s,e.b,method)).toBeNull();
      events.push(...advance(s,1));
      if(reload) s=JSON.parse(JSON.stringify(s));
      events.push(...advance(s,seconds-1));
    }
    return {s,events};
  }
  expect(run(true)).toEqual(run(false));
});
