import {openDoorFloor} from './open-doors';
import { expect, it } from 'vitest';
import { advance, changeIfWorn, firstFit, fits, footprint, grant, issue, maxHp, packWidth, pockets, RULES, type GameState, type Item, type Place } from '../src/sim';

function fixture(s: GameState, def: string, place: Place): Item {
  const item: Item={id:s.hero.nextItem++,def,place,turn:0,count:1,level:0,usesLeft:0};
  s.hero.items.push(item);
  return item;
}

it('rotates back to the original shape and rejects overlapping and out-of-bounds moves atomically', () => {
  const s=openDoorFloor(2), a=grant(s,'pickaxe'), b=grant(s,'shield');
  expect(issue(s,{type:'pickUp',item:b.id})).toBeNull();
  expect(footprint(a.def,4)).toEqual(footprint(a.def,0));
  const before=structuredClone(s), p=b.place;
  if (p.type!=='pack') throw Error('shield missing');
  for(const [x,y] of [[-1,0],[6,0],[p.x,p.y]]) expect(issue(s,{type:'move',item:a.id,x,y,turn:0})).toBe('noFit');
  expect(s).toEqual(before);
});

it('tries another turn in a narrow gap and preserves overflow on its room floor through travel and reload', () => {
  const s=openDoorFloor(5);
  for(let y=0;y<6;y++) for(let x=0;x<6;x++) if(x!==5 || y>=3) fixture(s,'ring',{type:'pack',x,y});
  const belt=grant(s,'belt');
  expect(issue(s,{type:'pickUp',item:belt.id})).toBeNull();
  expect(belt.place).toEqual({type:'pack',x:5,y:0});
  expect(belt.turn).toBe(1);
  const shield=grant(s,'shield');
  expect(firstFit(s,shield)).toBeNull();
  expect(shield.place).toEqual({type:'floor',room:0});
  expect(issue(s,{type:'go',room:1})).toBeNull(); advance(s,3);
  const loaded:GameState=JSON.parse(JSON.stringify(s));
  expect(loaded.hero.items.find(i=>i.id===shield.id)!.place).toEqual({type:'floor',room:0});
  expect(issue(loaded,{type:'wear',item:shield.id})).toBe('outOfReach');
});

it('predicts both displaced slots, stows largest first and drops overflow', () => {
  const s=openDoorFloor(3), shield=grant(s,'shield'), axe=grant(s,'fireaxe');
  expect(issue(s,{type:'wear',item:shield.id})).toBeNull();
  expect(changeIfWorn(s,axe)?.delta).toMatchObject({atk:6,def:-2});
  expect(issue(s,{type:'wear',item:axe.id})).toBeNull();
  expect(shield.place.type).toBe('pack');
  expect(issue(s,{type:'wear',item:shield.id})).toBeNull();
  expect(axe.place.type).toBe('pack');
  const room=s.hero.at;
  expect(issue(s,{type:'leave',item:axe.id})).toBeNull();
  for(let y=0;y<6;y++) for(let x=0;x<6;x++) {
    const ring:Item={...axe,id:-1,def:'ring'};
    if(fits(s,ring,x,y,0)) fixture(s,'ring',{type:'pack',x,y});
  }
  expect(issue(s,{type:'wear',item:axe.id})).toBeNull();
  expect(shield.place).toEqual({type:'floor',room});
});

it('opens the side pouch once when its search drop is collected', () => {
  const s=openDoorFloor(1), room=s.rooms.find(r=>r.containers.some(c=>c.holds?.kind==='pouch'))!;
  expect(s.rooms.flatMap(r=>r.containers.filter(c=>c.holds?.kind==='pouch'))).toHaveLength(1);
  s.groups=[]; s.hero.at=room.id; room.knowledge='cleared';
  expect(packWidth(s)).toBe(6);
  expect(issue(s,{type:'search',room:room.id})).toBeNull();
  advance(s,15);
  const pouch=s.hero.items.find(i=>i.def==='pouch')!;
  expect(pouch.place).toEqual({type:'floor',room:room.id});
  expect(packWidth(s)).toBe(6);
  const events: import('../src/sim').GameEvent[]=[];
  expect(issue(s,{type:'pickUp',item:pouch.id},events)).toBeNull();
  events.push(...advance(s,4));
  expect(events).toContainEqual({type:'pouch'});
  expect(packWidth(s)).toBe(8);
  expect(issue(s,{type:'search',room:room.id})).toBe('alreadySearched');
});

it('stows extra pockets when the belt comes off, preserving individual stacks', () => {
  const s=openDoorFloor(5), belt=grant(s,'belt');
  expect(issue(s,{type:'wear',item:belt.id})).toBeNull();
  expect(pockets(s)).toBe(3);
  const stacks=Array.from({length:3},(_,index)=>{
    const i=grant(s,'health');
    expect(issue(s,{type:'pocket',item:i.id,index})).toBeNull();
    return i;
  });
  expect(issue(s,{type:'takeOff',item:belt.id})).toBeNull();
  expect(stacks.map(i=>i.place.type)).toEqual(['pocket','pack','pack']);
  expect(pockets(s)).toBe(1);
});

it('consumes exactly one twin, caps the headline at +3 and refuses a capped target', () => {
  const s=openDoorFloor(4), a=grant(s,'fireaxe'), b=grant(s,'fireaxe');
  a.level=2; b.level=1;
  const n=s.hero.items.length;
  expect(issue(s,{type:'merge',item:a.id,target:b.id})).toBeNull();
  expect(s.hero.items).not.toContain(a);
  expect(s.hero.items).toHaveLength(n-1);
  expect(b.level).toBe(RULES.mergeCap);
  const c=grant(s,'fireaxe');
  expect(issue(s,{type:'merge',item:c.id,target:b.id})).toBe('atCap');
  expect(s.hero.items).toContain(c);
});

it('drinks one dose, caps stacks at three and only allows pocket drinking during combat', () => {
  const s=openDoorFloor(4), a=grant(s,'health');
  const b=grant(s,'health');
  for (const item of [a,grant(s,'health'),grant(s,'health'),b]) expect(issue(s,{type:'pickUp',item:item.id})).toBeNull();
  expect([a.count,b.count]).toEqual([3,1]);
  expect(issue(s,{type:'pocket',item:a.id})).toBeNull();
  s.act={type:'fight',t:0};s.hero.level=5;s.hero.hp=1;
  expect(issue(s,{type:'drink',item:b.id})).toBe('packInFight');
  expect(issue(s,{type:'drink',item:a.id})).toBeNull();
  expect(s.hero.hp).toBe(41);expect(a.count).toBe(2);
  expect(issue(s,{type:'drink',item:a.id})).toBeNull();
  expect(s.hero.hp).toBe(maxHp(5));
  s.act={type:'idle'};
  expect(issue(s,{type:'merge',item:b.id,target:a.id})).toBeNull();
  expect(a.count).toBe(2); expect(s.hero.items).not.toContain(b);
});

it('replays identical inventory orders through saves', () => {
  const run=()=>{
    const s=openDoorFloor(8),i=grant(s,'belt');
    issue(s,{type:'move',item:i.id,x:1,y:2,turn:1});
    issue(s,{type:'wear',item:i.id});advance(s,8);
    const loaded:GameState=JSON.parse(JSON.stringify(s));
    issue(loaded,{type:'leave',item:i.id});issue(loaded,{type:'pickUp',item:i.id});return loaded;
  };
  expect(run()).toEqual(run());
});


it('adds only the gained level to the surviving pickaxe uses and keeps occupied gear locked in a fight', () => {
  const s=openDoorFloor(4), a=grant(s,'pickaxe'), b=grant(s,'pickaxe');
  b.usesLeft=1;
  expect(issue(s,{type:'merge',item:a.id,target:b.id})).toBeNull();
  expect([b.level,b.usesLeft]).toEqual([1,2]);
  const axe=grant(s,'fireaxe');
  s.act={type:'fight',t:0};
  expect(issue(s,{type:'wear',item:axe.id})).toBe('busyFighting');
  expect(issue(s,{type:'leave',item:1})).toBe('busyFighting');
  expect(s.hero.items[0]!.place).toEqual({type:'body',slot:'weapon'});
});
