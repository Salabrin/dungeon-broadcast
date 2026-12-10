import {openDoorFloor} from './open-doors';
import {expect,it} from 'vitest';
import {issue} from '../src/sim';
import {doorwayChoices} from '../src/ui/roomInput';

it('offers entry only through an undrawn opening; boarding needs its own order',()=>{
  const s=openDoorFloor(4),e=s.edges[0],b=s.rooms[e.b];
  const before=structuredClone(e);
  expect(doorwayChoices(s,e.a,e.b).map(c=>c.label)).toEqual(['Look first','Close','Board up']);
  b.knowledge='unknown';
  const choices=doorwayChoices(s,e.a,e.b);
  expect(choices.map(c=>c.label)).toEqual(['Go in','Look first','Close','Board up']);
  expect(e).toEqual(before);
  expect(issue(s,choices[0].order)).toBeNull();
  e.barricade={};
  expect(doorwayChoices(s,e.a,e.b).map(c=>c.order)).toEqual([{type:'edge',from:e.a,to:e.b,method:'remove'}]);
  e.obstacle='rubble';expect(doorwayChoices(s,e.a,e.b)).toEqual([]);
});
