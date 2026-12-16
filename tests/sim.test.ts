import {openDoorFloor} from './open-doors';
import { openRubble } from './open-rubble';
import { carried, foesAt, groupAt } from '../src/sim';
import { describe, expect, it } from 'vitest';
import { RULES, advance, check, issue, maxStamina, neighbours, route } from '../src/sim';
import { play } from '../tools/botlib';

const SEEDS = Array.from({ length: 12 }, (_, i) => i + 1);

describe('floor', () => {
  it('is wide and shallow, with every open room reachable and the exit far from the entrance', () => {
    for (const seed of SEEDS) {
      const s = openDoorFloor(seed);
    openRubble(s);
      expect(s.rooms.length).toBeGreaterThanOrEqual(28);
      expect(Math.max(...s.rooms.map((r) => r.row))).toBeLessThan(RULES.rows);
      const exit = s.rooms.find((r) => r.exit)!;
      expect(exit.col).toBe(RULES.cols - 1);
      expect(exit.depth).toBeGreaterThanOrEqual(RULES.cols - 1);
      // Walk the graph ignoring knowledge: everything but sealed rooms connects without digging.
      const seen = new Set([s.hero.at]);
      const queue = [s.hero.at];
      while (queue.length) for (const { room } of neighbours(s, queue.shift()!)) if (!seen.has(room.id)) { seen.add(room.id); queue.push(room.id); }
      for (const room of s.rooms) expect(seen.has(room.id) || room.sealed, `seed ${seed} room ${room.id}`).toBe(true);
      expect(s.rooms.some((r) => r.loot.includes('pickaxe') && !r.sealed)).toBe(true);
    }
  });

  it('keeps the same clock whether time arrives in small frames or large chunks', () => {
    const a = openDoorFloor(4), b = openDoorFloor(4);
    for (let i = 0; i < 600; i++) advance(a, 1 / 60);
    advance(b, 10);
    expect(a.time).toBeCloseTo(10, 1);
    expect(b.time).toBeCloseTo(10, 5);
  });

  it('replays exactly from the same seed', () => {
    const a = play(7, 'careful');
    const b = play(7, 'careful');
    expect(a).toEqual(b);
  });
});

describe('knowledge', () => {
  it('starts with only the entrance cleared and its two-room sight range read with no paid look', () => {
    const s = openDoorFloor(3);
    const known = s.rooms.filter((r) => r.knowledge !== 'unknown');
    expect(known.filter((r) => r.knowledge === 'cleared').map((r) => r.entrance)).toEqual([true]);
    expect(known.map(r => r.id)).toEqual([0,1,2]);
    expect(known.map(r=>r.memory.present)).toEqual(known.map(r=>s.groups.some(g=>g.at===r.id)));
    expect(s.rooms.filter((r) => r.knowledge === 'scouted')).toHaveLength(2);expect(s.stats.scouted).toBe(0);
  });

  it('scouting at the doorway costs stamina and no time and gives a level range that contains the truth', () => {
    const s = openDoorFloor(3);
    const target = neighbours(s, s.hero.at)[0]!.room;
    s.hero.step=8; s.rng.s = 1; // successful scout
    expect(issue(s, { type: 'scout', room: target.id })).toBeNull();
    expect(s.time).toBe(0);
    expect(s.hero.stamina).toBe(maxStamina(1) - RULES.scoutCost); // charged when the scouting starts
    expect(target.knowledge).toBe('scouted');
    expect(target.estLo).toBeLessThanOrEqual(target.level);
    expect(target.estHi).toBeGreaterThanOrEqual(target.level);
  });

  it('refuses orders about rooms the player has not found', () => {
    const s = openDoorFloor(3);
    const hidden = s.rooms.find((r) => r.knowledge === 'unknown')!;
    expect(check(s, { type: 'go', room: hidden.id })).toBe('unknownRoom');
    expect(route(s, s.hero.at, hidden.id)).toBeNull();
  });
});

describe('stamina and rest', () => {
  it('walking spends stamina, and it only comes back while resting at a camp', () => {
    const s = openDoorFloor(5);
    const next = neighbours(s, s.hero.at).map((n) => n.room).find((r) => foesAt(s,r.id).length === 0) ?? neighbours(s, s.hero.at)[0]!.room;
    s.groups = []; // quiet floor for the idle regeneration check
    issue(s, { type: 'go', room: next.id });
    advance(s, RULES.walkTime + 0.2);
    expect(s.hero.at).toBe(next.id);
    const after = s.hero.stamina;
    expect(after).toBe(maxStamina(1) - RULES.walkCost);
    advance(s, 10);
    expect(s.hero.stamina).toBe(after); // not a camp: no recovery
    issue(s, { type: 'go', room: s.rooms.find((r) => r.entrance)!.id });
    advance(s, RULES.walkTime + 10);
    expect(s.hero.stamina).toBe(after - RULES.walkCost);
    issue(s,{type:'rest',room:s.hero.at});advance(s,4);
    expect(s.hero.stamina).toBeGreaterThan(after - RULES.walkCost);
  });

  it('an exhausted hero cannot scout, and walks at half speed', () => {
    const s = openDoorFloor(5);
    s.hero.stamina = 0;
    const target = neighbours(s, s.hero.at)[0]!.room;
    expect(check(s, { type: 'scout', room: target.id })).toBe('tooTired');
    s.groups = s.groups.filter(g => g.at !== target.id);
    issue(s, { type: 'go', room: target.id });
    advance(s, RULES.walkTime + 0.2);
    expect([s.act.type,s.hero.at,s.hero.step]).toEqual(['walk',target.id,0]);
    advance(s, RULES.walkTime);
    expect(s.hero.at).toBe(target.id);
  });
});

describe('rewards', () => {
  it('keeps the first kill through knockout, then pays the whole group and room win once', () => {
    const s=openDoorFloor(9), room=neighbours(s,s.hero.at)[0]!.room;
    const g=groupAt(s,room.id)!;
    s.groups=[g]; g.behaviour='sit';
    g.foes=[{kind:'rat',level:1,hp:1,maxHp:1,atk:1,xp:4},
      {kind:'warden',level:1,hp:1,maxHp:8,atk:5,xp:7}];
    room.loot=['pot']; s.hero.hp=1;
    issue(s,{type:'go',room:room.id});
    // Departing camp keeps health fixed during the walk.
    const lost=advance(s,RULES.walkTime+RULES.roundTime);
    expect(s.act.type).toBe('ko'); expect(g.foes.map(f=>f.hp)).toEqual([0,8]);
    expect(lost.filter(e=>e.type==='kill').map(e=>e.kind)).toEqual(['rat']);
    expect(s.hero.xp).toBe(0);
    expect(lost.filter(e=>e.type==='fightWon' || e.type==='loot')).toHaveLength(0);
    advance(s,RULES.koTime+1);
    issue(s,{type:'go',room:room.id});
    const won=advance(s,10);
    expect(won.filter(e=>e.type==='kill').map(e=>e.kind)).toEqual(['warden']);
    expect(s.hero.xp).toBe(11);
    expect(won.filter(e=>e.type==='loot').map(e=>e.item)).toEqual(['pot']);
    expect(won.filter(e=>e.type==='clear')).toHaveLength(1);
    expect(won.filter(e=>e.type==='viewers' && e.reasons.includes('win'))).toHaveLength(1);
    issue(s,{type:'go',room:0}); advance(s,4);
    issue(s,{type:'go',room:room.id});
    expect(advance(s,4).filter(e=>['clear','kill','loot','fightWon','viewers'].includes(e.type))).toEqual([]);
  });

  it('a room pays out once, and a knockout returns the hero to a camp with the enemies healed', () => {
    const s = openDoorFloor(9);
    const target = neighbours(s, s.hero.at)[0]!.room;
    groupAt(s,target.id)!.behaviour = 'sit';
    groupAt(s,target.id)!.foes = [{ kind: 'warden', level: 8, hp: 500, maxHp: 500, atk: 40, xp: 1 }];
    issue(s, { type: 'go', room: target.id });
    advance(s, 18);
    expect(s.stats.knockouts).toBe(1);
    expect(s.rooms[s.hero.at]!.camp).toBe(true);
    expect(foesAt(s,target.id)[0]!.hp).toBe(500);
    expect(target.knowledge).not.toBe('cleared');
    foesAt(s,target.id)[0]!.hp = 1;
    target.loot = ['pot'];
    advance(s, 5);
    issue(s, { type: 'go', room: target.id });
    advance(s, 30);
    expect(target.knowledge).toBe('cleared');
    expect(issue(s,{type:'pickUp',item:s.hero.items.find(i=>i.def==='pot')!.id})).toBeNull();
    advance(s,2);
    expect(carried(s).filter(i => i.def === 'pot')).toHaveLength(1);
    issue(s, { type: 'go', room: s.rooms.find((r) => r.entrance)!.id });
    advance(s, 10);
    issue(s, { type: 'go', room: target.id });
    advance(s, 10);
    expect(carried(s).filter(i => i.def === 'pot')).toHaveLength(1);
    expect(s.stats.cleared).toBe(1);
  });
});

describe('natural play', () => {
  it('a careful automated player finishes every floor from a fresh start, in a sensible time', () => {
    for (const seed of SEEDS) {
      const r = play(seed, 'careful');
      const floor = `seed ${seed}: ${r.minutes} minutes, ${r.blind} blind entries, ${r.scouted} paid looks`;
      expect(r.won, floor).toBe(true);
      expect(r.minutes, floor).toBeGreaterThan(6);
      expect(r.minutes, floor).toBeLessThan(45);
      expect(r.blind, floor).toBeLessThanOrEqual(2);
      expect(r.scouted, floor).toBeGreaterThanOrEqual(1);
    }
  }, 30000);

  it('rushing for the exit without scouting or resting goes badly', () => {
    const careful = SEEDS.map((seed) => play(seed, 'careful', 60));
    const rush = SEEDS.map((seed) => play(seed, 'rush', 60));
    const ko = (rs: typeof rush): number => rs.reduce((n, r) => n + r.knockouts, 0);
    expect(rush.filter((r) => r.won).length).toBeLessThan(careful.filter((r) => r.won).length);
    expect(ko(rush)).toBeGreaterThan(ko(careful) * 5);
  }, 60000);
});
