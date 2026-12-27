import {expect,it} from 'vitest';
import {advance,check,createGame,route} from '../src/sim';
import {chooseCareful} from '../tools/botlib';

it('walks into a known empty room when it blocks the only way back to camp',()=>{
  const s=createGame(121);
  // Only the open corridor 9 — 5 — 0. Camp is beyond an uncleared room.
  s.groups=[];
  s.edges=s.edges.filter(e=>[0,5,9].includes(e.a)&&[0,5,9].includes(e.b));
  s.hero.at=9;
  s.hero.stamina=s.hero.supplies=0;
  s.rooms[9].knowledge='cleared';
  s.rooms[5].knowledge='scouted';
  // A merely detected or remembered occupied room isn't a safe fallback.
  s.rooms[5].memory.present=true;
  chooseCareful(s,true,'builder');
  expect(s.act.type).toBe('idle');
  s.rooms[5].knowledge='detected';
  s.rooms[5].memory.present=false;
  chooseCareful(s,true,'builder');
  expect(s.act.type).toBe('idle');
  s.rooms[5].knowledge='scouted';
  expect(check(s,{type:'go',room:0})).toBe('noRoute');
  expect(check(s,{type:'go',room:5})).toBeNull();
  chooseCareful(s,true,'builder');
  advance(s,25);
  expect(s.hero.at).toBe(5);
  expect(route(s,5,0)).toEqual([0]);
  chooseCareful(s,true,'builder');
  advance(s,25);
  expect(s.hero.at).toBe(0);
});
