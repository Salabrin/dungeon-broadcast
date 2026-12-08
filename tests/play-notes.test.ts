import { describe, expect, it } from 'vitest';
import { RULES, advance, check, createGame, issue, maxHp, maxStamina, neighbours } from '../src/sim';

describe('two successive ways forward', () => {
  it('offers independent long and short routes with useful dead ends on 30 floors', () => {
    for (let seed = 1; seed <= 30; seed++) {
      const s = createGame(seed);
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

it('wears the found tool only on completed digs and refuses the third wall', () => {
  const s = createGame(1);
  const first = neighbours(s, s.hero.at)[0]!.room;
  first.foes = [];
  first.loot = ['pickaxe'];
  issue(s, { type: 'go', room: first.id });
  advance(s, RULES.walkTime);
  expect(s.hero.tools).toEqual([{kind: 'pickaxe', usesLeft: 2}]);
  for (const r of s.rooms) if (!r.sealed) r.knowledge = 'cleared';
  const walls = s.rooms.filter(r => r.sealed);
  for (const [i, wall] of walls.entries()) {
    wall.knowledge = 'detected';
    s.hero.at = neighbours(s, wall.id, true)[0]!.room.id;
    const order = {type: 'dig' as const, room: wall.id};
    if (i === 2) {
      expect(issue(s, order)).toBe('pickaxeBroken');
      expect(wall.sealed).toBe(true);
      break;
    }
    expect(issue(s, order)).toBeNull();
    advance(s, RULES.digTime - 1);
    expect(s.hero.tools[0]!.usesLeft).toBe(2-i);
    advance(s, 1.2);
    expect(wall.sealed).toBe(false);
    expect(s.hero.tools[0]!.usesLeft).toBe(1-i);
  }
});

it('a noticed scout takes the first blow, learns nothing and may retreat', () => {
  const s = createGame(2);
  const start = s.hero.at;
  const room = neighbours(s,start)[0]!.room;
  const before = structuredClone(room.foes);
  expect(before.length).toBeGreaterThan(0);
  s.rng.s = 7; // first roll is 0.0117
  issue(s,{type:'scout',room:room.id});
  const events = advance(s,RULES.scoutTime);
  expect(events.map(e => e.type)).toEqual(['noticed','hurt']);
  expect(s.act.type).toBe('fight');
  expect(s.hero.at).toBe(room.id);
  expect(room.foes).toEqual(before);
  expect([room.knowledge,room.estLo,room.estHi,s.hero.scoutUses,s.stats.scouted]).toEqual(['detected',0,0,0,0]);
  expect(issue(s,{type:'go',room:start})).toBeNull();
});

it('quiet scouting is safe even on the notice roll', () => {
  const s = createGame(2);
  const room = neighbours(s,s.hero.at)[0]!.room;
  room.foes = [];
  s.rng.s = 7;
  issue(s,{type:'scout',room:room.id});
  expect(advance(s,RULES.scoutTime).map(e => e.type)).toEqual(['scouted']);
  expect(s.hero.scoutUses).toBe(1);
  expect(check(s,{type:'go',room:room.id})).toBeNull();
});

it('rest fills both meters in about twelve seconds', () => {
  const s = createGame(1);
  s.hero.hp = 1;
  s.hero.stamina = 0;
  advance(s, 10);
  expect(s.hero.hp).toBeLessThan(maxHp(1));
  expect(s.hero.stamina).toBeLessThan(maxStamina(1));
  advance(s, 2);
  expect(s.hero.hp).toBe(maxHp(1));
  expect(s.hero.stamina).toBe(maxStamina(1));
});
