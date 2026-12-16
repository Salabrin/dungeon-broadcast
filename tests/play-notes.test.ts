import {openDoorFloor} from './open-doors';
import { openRubble } from './open-rubble';
import { edgeStep, carried, toolsInPack, foesAt, groupAt } from '../src/sim';
import {searchPrice} from '../src/sim/game';
import {gameCatalog} from '../src/sim/catalog';
import type {Room,Hidden} from '../src/sim/types';

function stock(r:Room,step:number,holds?:Hidden){
  r.containerSteps=Array(5).fill(step);
  r.containers=r.containerSteps.map((_,i)=>({spot:i+1,drawing:'crate',holds:i===0?holds:undefined}));
}
import { describe, expect, it } from 'vitest';
import { ITEMS, RULES, advance, check, issue, maxHp, maxStamina, neighbours } from '../src/sim';

describe('two successive ways forward', () => {
  it('offers independent long and short routes with useful dead ends on 30 floors', () => {
    for (let seed = 1; seed <= 30; seed++) {
      const s = openDoorFloor(seed);
    openRubble(s);
      const exit = s.rooms.find(r => r.exit)!;
      const paths: number[][] = [];
      const reachable = new Set<number>();
      function walk(path: number[]): void {
        const last = path[path.length - 1]!;
        reachable.add(last);
        if (last === exit.id) { paths.push(path); return; }
        for (const {room} of neighbours(s, last)) {
          if (!path.includes(room.id)) walk([...path, room.id]);
        }
      }
      walk([s.hero.at]);
      expect(reachable.size).toBe(s.rooms.filter(r => !r.sealed).length);
      expect(s.rooms.some(r => reachable.has(r.id) && r.loot.includes('pickaxe'))).toBe(true);
      expect(new Set(s.rooms.map(r => r.col + ',' + r.row)).size).toBe(32);
      expect(exit.col).toBe(13);
      expect(neighbours(s, exit.id)).toHaveLength(1);
      expect(s.edges.filter(e => e.kind === 'ladder').length).toBeLessThan(s.edges.length / 2);
      expect(s.rooms.filter(r => r.sealed)).toHaveLength(3);
      const tips = s.rooms.filter(r => neighbours(s, r.id, true).length === 1);
      expect(tips.length).toBeLessThanOrEqual(5);
      for (const r of tips.filter(r => !r.entrance && !r.exit)) expect(r.sealed || r.supplies > 0 || r.loot.length > 0).toBe(true);

      const common = paths[0]!.filter(id => paths.every(path => path.includes(id)));
      let forks = 0;
      for (let i = 1; i < common.length; i++) {
        const branches = new Map<string, number[]>();
        for (const path of paths) {
          const interior = path.slice(path.indexOf(common[i - 1]!) + 1, path.indexOf(common[i]!));
          branches.set(interior.join(','), interior);
        }
        if (branches.size === 1) continue;
        expect(branches.size).toBe(2);
        const [short, long] = [...branches.values()].sort((a,b) => a.length - b.length);
        expect(short!.length).toBeGreaterThanOrEqual(3);
        expect(long!.length).toBeGreaterThan(short!.length);
        expect(short!.some(id => long!.includes(id))).toBe(false);
        expect(long!.some(id => s.rooms[id]!.supplies > 0)).toBe(true);
        for (const id of short!) {
          const r = s.rooms[id]!;
          const other = long!.map(n => s.rooms[n]!).find(o => o.col === r.col)!;
          expect(r.level).toBe(other.level + 1);
        }
        forks++;
      }
      expect(forks).toBe(2);
    }
  });
});

it('wears the found tool only on completed digs and removes it only when the third wall opens', () => {
  const s = openDoorFloor(1);
  const first = neighbours(s, s.hero.at)[0]!.room;
  s.groups = s.groups.filter(g => g.at !== first.id);
  first.loot = ['pickaxe'];
  issue(s, { type: 'go', room: first.id });
  advance(s, RULES.walkTime);
  expect(issue(s,{type:'pickUp',item:s.hero.items.find(i=>i.def==='pickaxe')!.id})).toBeNull();
  advance(s,2);
  expect(toolsInPack(s).map(i=>({kind:i.def,usesLeft:i.usesLeft}))).toEqual([{kind: 'pickaxe', usesLeft: 3}]);
  for (const r of s.rooms) if (!r.sealed) r.knowledge = 'cleared';
  s.groups = []; // isolate tool wear from walk-ins
  const walls = s.rooms.filter(r => r.sealed);
  for (const [i, wall] of walls.entries()) {
    wall.knowledge = 'detected';
    s.hero.at = neighbours(s, wall.id, true)[0]!.room.id;
    s.hero.step=edgeStep(s.rooms[s.hero.at],wall);
    const order = {type: 'dig' as const, room: wall.id};
    const noTool = structuredClone(s);
    noTool.hero.items = noTool.hero.items.filter(item => item.def !== 'pickaxe');
    expect(issue(noTool,order)).toBe('noPickaxe');
    expect(noTool.rooms[wall.id]!.sealed).toBe(true);
    expect(issue(s, order)).toBeNull();
    advance(s, RULES.digTime - 1);
    expect(toolsInPack(s)[0]!.usesLeft).toBe(3-i);
    const completed = advance(s, 1.2);
    expect(wall.sealed).toBe(false);
    if (i < 2) expect(toolsInPack(s)[0]!.usesLeft).toBe(2-i);
    else {
      expect(completed).toContainEqual({type:'toolBroke',tool:'pickaxe'});
      expect(toolsInPack(s)).toHaveLength(0);
    }
  }
});

it('a noticed scout takes the first blow, reads on contact and trains and may retreat', () => {
  const s = openDoorFloor(2);
  const start = s.hero.at;
  const room = neighbours(s,start)[0]!.room;
  room.visited = true; // isolate the scout encounter from a first-arrival thought
  const before = structuredClone(foesAt(s,room.id));
  expect(before.length).toBeGreaterThan(0);
  s.rng.s = 7; // first roll is 0.0117
  s.hero.step=edgeStep(s.rooms[s.hero.at],room);
  const events:import('../src/sim').GameEvent[]=[];
  issue(s,{type:'scout',room:room.id},events);
  expect(s.time).toBe(0);
  expect(events.map(e => e.type)).toEqual(['noticed','viewers']);
  expect([s.hero.at,s.act.type]).toEqual([start,'idle']);
  expect(foesAt(s,room.id)).toEqual(before);
  expect([room.knowledge,room.estLo,room.estHi,s.hero.scoutUses,s.stats.scouted]).toEqual(['scouted',1,4,1,0]);
  expect(room.memory.foes).toEqual(before);
  expect(advance(s,.5).map(e=>e.type)).toEqual(['walkIn','hurt','viewers']);
  expect([s.hero.at,s.act.type]).toEqual([start,'fight']);
  expect(issue(s,{type:'go',room:start})).toBeNull();
});

it('quiet scouting is safe even on the notice roll', () => {
  const s = openDoorFloor(2);
  const room = neighbours(s,s.hero.at)[0]!.room;
  s.groups = s.groups.filter(g => g.at !== room.id);
  s.rng.s = 7;
  s.hero.step=edgeStep(s.rooms[s.hero.at],room);
  const events:import('../src/sim').GameEvent[]=[];
  issue(s,{type:'scout',room:room.id},events);
  expect(events.map(e => e.type)).toEqual(['scouted']);
  expect(s.hero.scoutUses).toBe(1);
  expect(check(s,{type:'go',room:room.id})).toBeNull();
});

it('rest fills both meters in about twelve seconds', () => {
  const s = openDoorFloor(1);
  s.groups=[]; // Uninterrupted rest.
  s.hero.hp = 1;
  s.hero.stamina = 0;s.hero.step=s.rooms[s.hero.at].campStep;
  issue(s,{type:'rest',room:s.hero.at});
  advance(s, 10);
  expect(s.hero.hp).toBeLessThan(maxHp(1));
  expect(s.hero.stamina).toBeLessThan(maxStamina(1));
  advance(s, 2);
  expect(s.hero.hp).toBe(maxHp(1));
  expect(s.hero.stamina).toBe(maxStamina(1));
});

describe('searching a cleared room', () => {
  it.each([[0, 'gear'], [1, 'miss'], [8, 'supplies'], [19, 'spare']] as const)(
    'opens a fixed reward on stream %i once (%s), including mid-search and post-search reloads', (roll, outcome) => {
      let s = openDoorFloor(1);
      s.groups = []; // Isolate loot and reload from independent movement events.
      const id = s.hero.at;
      s.rooms[id].level=6;
      s.rng.s=roll;
      stock(s.rooms[id],s.hero.step,outcome==='gear'
        ?{kind:'find',item:'colander',table:gameCatalog.lootTables[0].id,tier:3}
        :outcome==='supplies'?{kind:'supply'}:outcome==='spare'?{kind:'pickaxe',item:'pickaxe'}:undefined);
      const order = {type: 'search' as const, room: id};
      expect(issue(s, order)).toBeNull();
      expect(s.hero.stamina).toBe(maxStamina(1));
      expect(issue(s, order)).toBe('searchUnderway');
      const early = advance(s, 5.9);
      expect(s.rooms[id]!.opened).toBe(4);
      expect(s.hero.stamina).toBeCloseTo(maxStamina(1)-4*8/5);
      expect(early.map(e=>e.type)).toEqual(outcome === 'miss' ? ['hunchRoll'] : ['hunchRoll',outcome === 'supplies' ? 'supplies' : 'loot']);
      expect(s.rooms[id]!.searched).toBe(false);
      s = JSON.parse(JSON.stringify(s));
      const events = advance(s, 0.1);
      expect(events).toEqual([{type:'searched',room:id,found:outcome !== 'miss'},
        ...(outcome === 'miss' ? [] : [expect.objectContaining({type:'viewers',reasons:['search'],amount:1})])]);
      expect(s.rooms[id]!.opened).toBe(5);
      expect(s.hero.stamina).toBeCloseTo(maxStamina(1)-8);
      expect(s.hero.supplies).toBe(RULES.startSupplies + (outcome === 'supplies' ? 1 : 0));
      for (const i of s.hero.items.filter(item=>item.place.type==='floor')) expect(issue(s,{type:'pickUp',item:i.id})).toBeNull();
      advance(s,2);
  expect(toolsInPack(s).map(i=>({kind:i.def,usesLeft:i.usesLeft}))).toEqual(outcome === 'spare' ? [{kind:'pickaxe',usesLeft:3}] : []);
      expect(carried(s).filter(i => i.def!=='pickaxe').map(i => ITEMS[i.def]!.tier)).toEqual(outcome === 'gear' ? [3] : []);
      s = JSON.parse(JSON.stringify(s));
      expect(issue(s, order)).toBe('alreadySearched');
      expect(advance(s, 20)).toEqual(outcome === 'miss' ? [] : [expect.objectContaining({type:'viewers',reasons:['quiet'],amount:-1})]);
      expect(s.hero.searchUses).toBe(5);
    });

  it('keeps a paid search spent after retreat and knockout', () => {
    const s = openDoorFloor(2);
    const home = s.hero.at;
    stock(s.rooms[home],s.hero.step,{kind:'supply'});
    issue(s,{type:'search',room:home});
    advance(s,6);
    const target = neighbours(s,home)[0]!.room;
    groupAt(s,target.id)!.behaviour = 'sit';
    groupAt(s,target.id)!.foes = [{kind:'warden',level:8,hp:500,maxHp:500,atk:90,xp:1}];
    issue(s,{type:'go',room:target.id});
    advance(s,RULES.walkTime);
    expect(s.act.type).toBe('fight');
    expect(issue(s,{type:'go',room:home})).toBeNull();
    advance(s,RULES.walkTime);
    expect(check(s,{type:'search',room:home})).toBe('alreadySearched');
    issue(s,{type:'go',room:target.id});
    advance(s,20);
    expect(s.stats.knockouts).toBe(1);
    expect(s.hero.at).toBe(home);
    expect(check(s,{type:'search',room:home})).toBe('alreadySearched');
    expect(s.hero.supplies).toBe(RULES.startSupplies + 1);
  });

  it('requires clearance and stamina for the walk and work, and grants skill on completion', () => {
    const s = openDoorFloor(3);
    const r = neighbours(s,s.hero.at)[0]!.room;
    const order = {type:'search' as const,room:r.id};
    expect(issue(s,order)).toBe('notCleared');
    s.groups = []; // safe completed search fixture
    r.knowledge = 'cleared';stock(r,4);
    s.hero.stamina = RULES.walkCost + RULES.searchCost - 1;
    expect(issue(s,order)).toBe('searchStamina');
    s.hero.stamina++;
    s.hero.searchUses = gameCatalog.mara.containersPerLevel-5;
    const before = searchPrice(s);
    expect(issue(s,order)).toBeNull();
    advance(s,RULES.walkTime + RULES.searchTime);
    expect(s.hero.stamina).toBe(0);
    expect(r.searched).toBe(true);
    expect(s.hero.searchSkill).toBe(1);
    expect(searchPrice(s).cost).toBeCloseTo(before.cost*.97);
    expect(searchPrice(s).time).toBeCloseTo(before.time*.97);
  });
});
