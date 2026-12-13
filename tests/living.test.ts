import {openDoorFloor} from './open-doors';
import { openRubble } from './open-rubble';
import { describe, expect, it } from 'vitest';
import { grant, advance, advanceHunches, containerCount, arrive, check, issue, neighbours, observe, perception, roomThought, RULES, type GameEvent } from '../src/sim';

describe('a living floor', () => {
  it('holds a frozen sighting outside perception and remembers a scouted group at its next position', () => {
    const s = openDoorFloor(1), g = s.groups[0]!;
    openRubble(s);
    s.rooms[g.home]!.scouted = s.rooms[9]!.scouted = true;
    g.estimate = [1, 3];
    observe(s);
    const home = s.rooms[g.home]!;
    expect(home.memory.kind).toBe(g.foes[0]!.kind);
    s.hero.at = 10;
    observe(s);
    const remembered = {...home.memory};
    g.at = 9;
    observe(s);
    expect(home.visible).toBe(false);
    expect(home.memory).toEqual(remembered);
    expect(s.rooms[9]!.memory.kind).toBe(remembered.kind);
    expect(s.rooms[7]!.visible).toBe(false);
    expect(issue(s,{type:'wear',item:grant(s,'lampcap').id})).toBeNull();
    observe(s);
    expect(perception(s)).toBe(3);
    expect(s.rooms[7]!.visible).toBe(true);
    expect(s.rooms.filter(r => r.sealed).every(r => !r.visible)).toBe(true);
  });

  it('keeps unalerted patrols, sitters and occupied rooms legal for ten minutes', () => {
    const s = openDoorFloor(7);
    s.hero.at=s.rooms.find(r=>r.sealed)!.id;
    const moved = new Set<number>();
    for (let i = 0; i < 600; i++) {
      advance(s, 1);
      expect(new Set(s.groups.map(g => g.at)).size).toBe(s.groups.length);
      for (const g of s.groups) {
        if (g.behaviour === 'sit') expect(g.at).toBe(g.home);
        else {
          const r = s.rooms[g.at]!;
          expect(r.camp || r.exit || r.sealed).toBe(false);
          if (g.behaviour === 'patrol') {
            expect(g.run).toContain(g.at);
            expect(g.run.length).toBeGreaterThanOrEqual(2);
            if (g.at !== g.home) moved.add(g.home);
          }
        }
      }
    }
    expect(moved.size).toBeGreaterThan(0);
  });

  it('hunts at two rooms and returns home once Mara escapes', () => {
    const s = openDoorFloor(7), g = s.groups.find(g => g.behaviour === 'hunt')!;
    s.groups = [g];
    g.at = g.home = 8;
    s.hero.at = 6;
    advance(s,8);expect(g.hunting).toBe(true);expect(g.at).toBe(8);
    advance(s,2);
    expect(g.at).toBe(7);
    s.hero.at = 0;
    advance(s,592);
    expect(g.at).toBe(8);
    expect(g.hunting).toBe(false);
  });

  it('interrupts a search with an immediate blow and leaves its reward unpaid', () => {
    const s = openDoorFloor(7), g = s.groups[0]!;
    s.hero.at = 2;
    s.rooms[2]!.knowledge = 'cleared';
    Object.assign(g, {at:1, behaviour:'patrol', run:[1,2], direction:1, due:1});
    s.groups = [g];
    s.hero.step=s.rooms[2].containerSteps[0];
    g.foes.forEach(f=>f.step=5);g.stroll={to:2,next:1};
    expect(issue(s,{type:'search',room:2})).toBeNull();
    const events = advance(s,1);
    expect(events.map(e => e.type)).toEqual(['alert','walkIn','hurt','hunchRoll','viewers']);
    expect(s.rooms[2]!.searched).toBe(false);
    expect(s.hero.searchUses).toBe(0);
    expect(s.act.type).toBe('fight');
  });

  it('replays the same orders and ten minutes exactly', () => {
    function replay() {
      const s = openDoorFloor(4);
      for (let t = 0; t < 600; t++) {
        if (t % 30 === 0) issue(s,{type:'go',room:(t / 30) % 2});
        advance(s,1);
      }
      return s;
    }
    expect(replay()).toEqual(replay());
  });

  it('resolves each room thought against actual searches across thirty seeds, logging both container outcomes', () => {
    let hits = 0, misses = 0, directions = 0;
    for (let seed = 1; seed <= 30; seed++) {
      const s = openDoorFloor(seed);
      s.groups = [];
      for (const room of s.rooms.filter(r => !r.sealed && !r.exit && !r.entrance)) {
        s.hero.at = room.id;room.containerSteps.fill(s.hero.step);
        room.knowledge = 'cleared';
        const events: GameEvent[] = [];
        // Isolate this search from batches left by the previous room fixture.
        delete s.hunchBatch;delete room.containerChecks;
        arrive(s, room, events);
        if (room.direction !== null) {
          directions++;
          expect(neighbours(s, room.id).some(n => n.room.id === room.direction)).toBe(true);
          const once: GameEvent[] = [];
          arrive(s,room,once);
          expect(once).toEqual([]);
        }
        events.length=0;
        if(containerCount(room)){
          const spots=s.hunchBatch!.spots;
          advanceHunches(s,s.time+RULES.hunchWindow,events);
          const rolls=room.containerChecks!,face=rolls[0].face;
          expect(rolls).toHaveLength(containerCount(room));
          const batch=spots.map(p=>s.rooms[p.room].containerChecks!.find(c=>c.index===p.index)!);
          expect(events).toEqual([{type:'hunchRoll',face,read:batch.filter(c=>face>=c.need).length,total:batch.length}]);
          const won=room.searchRoll<RULES.searchChance[room.mark]+s.hero.searchSkill*RULES.searchSkillBonus;
          for(const {index,mark} of rolls){
            const reward=index===room.id%rolls.length || index===0 && room.pouchCache || index===1 && !!room.searchDraught;
            if(mark==='worth') expect(reward && won).toBe(true);
            if(mark==='empty') expect(reward && room.searchRoll<RULES.searchChance[room.mark]+RULES.maxSearchSkill*RULES.searchSkillBonus).toBe(false);
          }
          if(rolls.some(d=>d.mark)) hits++;else misses++;
          s.hero.stamina=100;expect(issue(s,{type:'search',room:room.id})).toBeNull();
          expect(advance(s,6)).toContainEqual({type:'searched',room:room.id,found:won});
          continue;
        }
        roomThought(s,room,events);
        if (!room.hunch) { misses++; expect(events).toEqual([]); continue; }
        hits++;
        if (room.hunch === 'empty') s.hero.searchSkill = RULES.maxSearchSkill;
        s.hero.stamina = 100;
        expect(issue(s,{type:'search',room:room.id})).toBeNull();
        expect(advance(s,6)).toContainEqual({type:'searched',room:room.id,found:room.hunch === 'worth'});
        expect(check(s,{type:'search',room:room.id})).toBe(room.draught ? 'sharperSenses' : 'alreadySearched');
      }
    }
    expect(Math.min(hits, misses, directions)).toBeGreaterThan(0);
  });
});

