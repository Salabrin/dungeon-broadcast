import {openDoorFloor} from './open-doors';
import {expect,it} from 'vitest';
import {advance,carried,grant,issue,RULES,ITEMS} from '../src/sim';
import {equipBest} from '../tools/botlib';

it('drops gear only for a proven fit and leaves it there until a new visit',()=>{
  const s=openDoorFloor(7);s.groups=[];
  expect(issue(s,{type:'wear',item:grant(s,'ribbon').id})).toBeNull();
  const count=RULES.packWidth*RULES.packHeight/ITEMS.ribbon!.shape.length;
  for(let i=0;i<count;i++) {
    expect(issue(s,{type:'pickUp',item:grant(s,'ribbon').id})).toBeNull();
  }
  const packed=carried(s),ribbon=packed[0]!;
  const pick=grant(s,'pickaxe');
  equipBest(s);
  expect(carried(s)).toEqual(packed);
  expect(pick.place.type).toBe('floor');

  const draught=grant(s,'health');
  equipBest(s);
  expect(draught.place.type).toBe('pocket');
  expect(ribbon.place.type).toBe('floor');
  equipBest(s);
  expect(ribbon.place.type).toBe('floor'); // Pocketing freed a cell, still the same visit.

  const camp=s.hero.at;
  for(const room of [1,camp]) {
    expect(issue(s,{type:'go',room})).toBeNull();advance(s,10);
    expect(s.hero.at).toBe(room);equipBest(s);
  }
  expect(ribbon.place.type).toBe('pack');
});
