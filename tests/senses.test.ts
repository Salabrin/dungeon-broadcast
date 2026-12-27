import {boxes,health} from './boxes';
import {openDoorFloor} from './open-doors';
import { openRubble } from './open-rubble';
import { expect, it } from 'vitest';
import { advance, carried, check, grant, hearing, issue, observe, roomThought, route, RULES, type GameEvent, type GameState } from '../src/sim';
import { play } from '../tools/botlib';

function quiet() {
  const s = openDoorFloor(7);
  s.groups = [];
  return s;
}
function search(s: GameState) {
  s.rooms[s.hero.at].containerSteps.fill(s.hero.step);
  expect(issue(s,{type:'search',room:s.hero.at})).toBeNull();
  const events:GameEvent[]=[];
  while(s.act.type==='walk') events.push(...advance(s,.1));
  return [...events,...advance(s,RULES.searchTime)];
}

it('drops clear and search items individually, even beside a carried stack, and collects once', () => {
  const s = quiet(), room = s.rooms[1]!;
  const carriedDose = grant(s,'health');
  issue(s,{type:'pickUp',item:carriedDose.id});
  room.loot = ['health','pot'];
  room.supplies = 3;
  boxes(room,[1,2],[undefined,{kind:'draught',item:'tonic'}]);
  issue(s,{type:'go',room:room.id});
  const clear = advance(s,RULES.walkTime);
  const searched = search(s);
  expect(clear.filter(e=>e.type==='loot')).toHaveLength(2);
  expect(searched.some(e=>e.type==='loot' && e.item==='tonic')).toBe(true);
  expect(s.hero.supplies).toBeGreaterThanOrEqual(RULES.startSupplies+3);
  expect(carried(s)).toEqual([carriedDose]);
  expect(carriedDose.count).toBe(1);
  for (const e of [...clear,...searched]) {
    if (e.type!=='loot') continue;
    expect(s.hero.items.find(i=>i.id===e.id)?.place).toEqual({type:'floor',room:room.id});
    expect(issue(s,{type:'pickUp',item:e.id})).toBeNull();
    while(s.act.type==='walk') advance(s,.1);
    const saved = structuredClone(s);
    expect(issue(s,{type:'pickUp',item:e.id})).toBe('outOfReach');
    expect(s).toEqual(saved);
  }
});

it('keeps a full-pack refusal atomic and never picks up in combat', () => {
  const s = quiet();
  for (let n=0;n<36;n++) expect(issue(s,{type:'pickUp',item:grant(s,'ring').id})).toBeNull();
  const order = {type:'pickUp' as const,item:grant(s,'shield').id};
  const before = structuredClone(s);
  expect(issue(s,order)).toBe('noFit');
  expect(s).toEqual(before);
  s.act={type:'fight',t:0};
  expect(issue(s,order)).toBe('busyFighting');
});

it.each([false,true])('revalidates collection on arrival; encounter interrupts it (%s)', (interrupted) => {
  const s=openDoorFloor(7);
  const room=s.rooms[1]!;
  room.knowledge='cleared';
  if (interrupted) s.groups=s.groups.filter(g=>g.at===1);
  else s.groups=[];
  const item=grant(s,'pot');
  item.place={type:'floor',room:1};
  expect(issue(s,{type:'pickUp',item:item.id})).toBeNull();
  advance(s,1);
  expect(item.place.type).toBe('floor');
  advance(s,2);
  if (interrupted) {
    expect(s.act.type).toBe('fight');
    s.groups[0]!.foes.forEach(f=>f.hp=1);
    advance(s,5);
    expect(s.act.type).toBe('idle');
  }
  expect(item.place.type).toBe(interrupted?'floor':'pack');
});

it.each([
  [2,3,'patrol',[3]], [3,4,'patrol',[3,4]], [4,5,'patrol',[4]],
  [5,6,'patrol',[]], [1,2,'patrol',[]], [3,4,'sit',[]],
] as const)('only hears actual unidentified movement at %i to %i (%s)', (from,to,behaviour,expected) => {
  const s=openDoorFloor(7), g=s.groups[0]!;
  s.groups=[g];
  Object.assign(g,{at:from,home:from,behaviour,run:[from,to],direction:1,due:0});
  s.hero.step=7;
  if(behaviour==='patrol') {g.foes.forEach(f=>f.step=7);g.stroll={to,next:.1};}
    openRubble(s);
  observe(s);
  const before=structuredClone(s.rooms);
  expect(advance(s,0.1)).toEqual([...(from<=2?[{type:'alert',kind:'squatter'}]:[]),...expected.map(room=>({type:'rustle',room}))]);
  for (const id of expected) expect(s.rooms[id]).toEqual(before[id]);
});

it('keeps a hidden link out of all senses and routes until a search opens it for Mara and hunters', () => {
  const s=openDoorFloor(23), p=s.passages[0]!, a=s.rooms[p.a]!, b=s.rooms[p.b]!;
  for (const r of s.rooms) if (!r.sealed) r.knowledge='cleared';
  s.hero.at=a.id;
  const hunter=s.groups[0]!;
  s.groups=[hunter];
  Object.assign(hunter,{at:b.id,home:b.id,behaviour:'hunt',due:0,hunting:false});
  observe(s);
  expect(route(s,a.id,b.id)!.length).toBeGreaterThanOrEqual(1+RULES.shortcutSaving);
  expect(b.visible).toBe(false);
  expect(hearing(s)).not.toContain(b.id);
  advance(s,.1);
  expect(hunter.at).toBe(b.id);
  expect(search(s)).toContainEqual({type:'passage',room:a.id});
  expect(s.edges.filter(e=>e.brokenThrough)).toEqual([]);
  expect(b.visible).toBe(true);
  expect(hearing(s)).toContain(b.id);
  expect(route(s,a.id,b.id)).toEqual([b.id]);
  advance(s,2);expect(hunter.hunting).toBe(true);
  advance(s,8);
  expect(hunter.at).toBe(a.id);
  expect(s.act.type).toBe('fight');
});

it('retains a draught through reload, opens from either side and never repays loot or skill', () => {
  function run(side:'a'|'b') {
    let s=quiet();
    const p=s.passages[1]!, room=s.rooms[p[side]]!;
    room.knowledge='cleared'; boxes(room,[1,2],[undefined,health]);
    s.hero.at=room.id; observe(s);
    expect(search(s)).toContainEqual({type:'draught',room:room.id});
    expect(room.draught).toBe(true);
    const paid=[s.hero.nextItem,s.hero.supplies,s.hero.searchUses];
    s=JSON.parse(JSON.stringify(s));
    const beforeRetry=structuredClone(s);
    expect(issue(s,{type:'search',room:room.id})).toBe('sharperSenses');
    expect(s).toEqual(beforeRetry);
    expect(s.passages[1]!.found).toBe(false);
    expect(issue(s,{type:'wear',item:grant(s,'lampcap').id})).toBeNull();
    expect(search(s)).toEqual([...(side==='b'?[{type:'hunchRoll',face:5,read:0,total:2}]:[]),
      {type:'passage',room:room.id},
      expect.objectContaining({type:'viewers',room:room.id,reasons:['passage'],amount:3})]);
    expect([s.hero.nextItem-1,s.hero.supplies,s.hero.searchUses]).toEqual(paid);
    expect(s.rooms[room.id]!.draught).toBe(false);
    expect(check(s,{type:'search',room:room.id})).toBe('alreadySearched');
    return s;
  }
  for(const side of ['a','b'] as const) expect(run(side)).toEqual(run(side));
});

it.each(Array.from({length:30},(_,i)=>i+1))('gives seed %i two real shortcuts, truthful hunches and a playable gate with both doors hidden', seed => {
  const s=openDoorFloor(seed);
  for(const r of s.rooms) if (!r.sealed) r.knowledge='cleared';
  expect(s.passages.map(p=>p.need)).toEqual([2,3]);
  for(const p of s.passages) {
    const [a,b]=[s.rooms[p.a]!,s.rooms[p.b]!];
    expect(a.exit||b.exit||a.sealed||b.sealed||p.found).toBe(false);
    expect(Math.abs(a.row-b.row)+Math.abs(a.col-b.col)).toBe(1);
    expect(route(s,a.id,b.id)!.length-1).toBeGreaterThanOrEqual(3);
    for(const room of [a,b]) {
      boxes(room,[]); s.rng.s=7;
      const events:GameEvent[]=[];
      roomThought(s,room,events);
      expect(room.hunch).not.toBe('empty');
    }
  }
  const result=play(seed,'careful',45,false);
  expect([result.won,result.passages], 'seed '+seed).toEqual([true,0]);
});
