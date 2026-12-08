import { expect, it } from 'vitest';
import { advance, containerCount, createGame, grant, issue, neighbours, observe, readLevel, route, RULES } from '../src/sim';
import { FAMILY } from '../src/sim/content';
import { openRubble } from './open-rubble';

it('sees exactly three open doors with Perception 3, including terrain but never around a bend', () => {
  const s = createGame(7);
  openRubble(s);
  const branch = neighbours(s, 1).find(n => n.edge.kind === 'ladder')!.room;
  observe(s);
  expect([s.rooms[2]!.inSight,s.rooms[3]!.inSight,branch.knowledge]).toEqual([true,false,'unknown']);
  expect(issue(s,{type:'wear',item:grant(s,'lampcap').id})).toBeNull();
  const far = s.rooms[3]!;
  expect([far.inSight,far.visited,branch.knowledge]).toEqual([true,false,'unknown']);
  expect(s.rooms[4]!.inSight).toBe(false);
  s.hero.at = 1;
  observe(s);
  expect(branch.inSight).toBe(true);
  s.hero.at = 0;
  observe(s);
  expect([branch.inSight,branch.knowledge]).toEqual([false,'detected']);
});

it.each(['rubble','barricade','wall'] as const)('stops at %s and resumes when it opens', blocker => {
  const s = createGame(1);
  const edge = neighbours(s,1).find(n => n.room.id === 2)!.edge;
  if (blocker === 'wall') edge.kind = 'wall';
  else if (blocker === 'rubble') edge.obstacle = 'rubble';
  else edge.barricade = {};
  observe(s);
  expect([s.rooms[1]!.inSight,s.rooms[2]!.inSight]).toEqual([true,false]);
  edge.kind = 'door'; delete edge.obstacle; delete edge.barricade;
  observe(s);
  expect(s.rooms[2]!.inSight).toBe(true);
});

it('gives the same room details, floor item and route warning for hidden occupants as for an empty room', () => {
  const s = createGame(7), r = s.rooms[1]!;
  const item = grant(s,'pot');
  item.place = {type:'floor',room:r.id};
  expect(s.groups.some(g => g.at === r.id)).toBe(true);
  function known() {
    observe(s);
    return {room:structuredClone(r),family:FAMILY[r.name as keyof typeof FAMILY],containers:containerCount(r),
      loot:s.hero.items.filter(i=>i.place.type==='floor' && i.place.room===r.id),
      danger:route(s,s.hero.at,r.id)!.some(id=>s.rooms[id]!.memory.present)};
  }
  const occupied = known();
  expect(occupied).toMatchObject({room:{inSight:true,visited:false,memory:{foes:[],present:false,count:0,kind:''}},loot:[item],danger:false});
  expect(occupied.family).toBeTruthy();
  s.groups = [];
  expect(known()).toEqual(occupied);
});

it('reads each foe on blind entry without a notice draw, scout cost, or training', () => {
  const s = createGame(7), g = s.groups[0]!, r = s.rooms[1]!;
  s.groups = [g]; g.behaviour = 'sit'; g.at = 1;
  g.foes = ['rat','bat','warden'].map(kind=>({...g.foes[0]!,kind,level:4}));
  r.visited = true; // isolate entry from the separate first-visit junction hunch
  s.hero.scoutSkill = 1;
  const rng = s.rng.s, stamina = s.hero.stamina;
  expect(issue(s,{type:'go',room:1})).toBeNull();
  const events = advance(s,RULES.walkTime);
  expect(events).toEqual([{type:'enter',room:1,foes:3,kind:'rat',blind:true}]);
  expect([s.rng.s,s.hero.stamina,s.hero.scoutSkill,s.hero.scoutUses,s.stats.scouted,s.stats.blind])
    .toEqual([rng,stamina-RULES.walkCost,1,0,0,1]);
  expect(r.memory.foes).toEqual(g.foes);
  const levels = r.memory.foes.map(f=>readLevel(s,r,f));
  expect(levels[0]).toEqual([4,4]);
  expect(levels[1]![1]-levels[1]![0]).toBe(2);
  expect(levels[2]).toBeNull();
});

it('reads a walk-in immediately and remembers an identified group only at its observed destination', () => {
  const s = createGame(7), g = s.groups[0]!;
  openRubble(s); s.hero.at = 2;
  Object.assign(g,{at:1,behaviour:'patrol',run:[1,2],due:0,direction:1}); s.groups = [g];
  observe(s);
  expect(s.rooms[1]!.memory.present).toBe(false);
  expect(advance(s,RULES.step)).toContainEqual({type:'walkIn',room:2});
  expect([s.rooms[2]!.memory.kind,s.hero.scoutUses]).toEqual([g.foes[0]!.kind,0]);
  s.hero.at = 0; s.act = {type:'idle'}; g.due = 0; observe(s);
  expect(advance(s,RULES.step)).toEqual([]);
  expect([s.rooms[2]!.memory.present,s.rooms[1]!.memory.kind]).toEqual([false,g.foes[0]!.kind]);
});
