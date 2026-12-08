/**
 * Automated players, used only by tests and by `npm run bot`. Nothing here ships in the game.
 * They play through the same orders a person can give, so a floor they finish is a floor
 * that can be finished by normal play.
 */
import { RULES, perception, changeIfWorn, carried, firstFit, headline, bonus, staminaLimit, advance, check, createGame, heroAtk, heroDef, issue, maxHp, neighbours, route, type GameState, type Room } from '../src/sim';

export type Policy = 'careful' | 'rush';

export interface Result {
  seed: number;
  won: boolean;
  minutes: number;
  level: number;
  knockouts: number;
  cleared: number;
  rooms: number;
  scouted: number;
  camps: number;
  left: number;
  drunk: number;
  passages: number;
}

export function equipBest(s: GameState): void {
  const here = s.hero.items.filter(i => i.place.type==='floor' && i.place.room===s.hero.at);
  for (const item of [...carried(s),...here]) {
    if (item.place.type==='floor') {
      const score=(i:typeof item)=>i.def==='pouch' || i.def==='pickaxe' && i.usesLeft ? 100 : i.def==='health' ? 8 : headline(i) ? bonus(i,headline(i)!) : 0;
      if (!firstFit(s,item)) {
        const worst=carried(s).sort((a,b)=>score(a)-score(b))[0];
        if (worst && score(worst)<score(item)) issue(s,{type:'leave',item:worst.id});
      }
      issue(s,{type:'pickUp',item:item.id});
      if (item.place.type==='floor') continue;
    }
    const change=changeIfWorn(s,item);
    if (change) {
      const d=change.delta;
      if (d.atk*3+d.def*2+d.sight+d.stamina/10>0) issue(s,{type:'wear',item:item.id});
    }
    if (item.def==='health' && item.place.type!=='pocket') issue(s,{type:'pocket',item:item.id});
  }
}

const dist = (s: GameState, to: number): number => route(s, s.hero.at, to)?.length ?? 999;

/** Rough guess at whether the hero wins a fight in this room at full health. */
function winnable(s: GameState, room: Room, level: number): boolean {
  const foeHp = (12 + 7 * level) * (room.memory.count > 1 ? 1.3 : 1) * 1.2;
  const rounds = Math.ceil(foeHp / heroAtk(s));
  const perRound = Math.max(1, 2 + 1.5 * level - heroDef(s)) * room.memory.count;
  return rounds * perRound * 0.8 < maxHp(s.hero.level) * 0.9;
}

export function chooseCareful(s: GameState, searchRooms = true): void {
  const h = s.hero;
  const here = s.rooms[h.at]!;
  const camps = s.rooms.filter((r) => r.camp);
  const nearestCamp = camps.sort((a, b) => dist(s, a.id) - dist(s, b.id))[0]!;
  const low = h.hp < maxHp(h.level) * 0.6 || h.stamina < 30;
  const full = h.hp >= maxHp(h.level) - 0.5 && h.stamina >= staminaLimit(s) - 0.5;
  if (here.camp && !full && (low || h.hp < maxHp(h.level) * 0.95 || h.stamina < staminaLimit(s) * 0.8)) return; // rest
  if (low) {
    if (!here.camp && h.supplies >= RULES.campSupplies && dist(s, nearestCamp.id) >= 4 && !check(s, { type: 'camp', room: here.id })) {
      issue(s, { type: 'camp', room: here.id });
      return;
    }
    if (!here.camp) issue(s, { type: 'go', room: nearestCamp.id });
    return;
  }
  // Push the camp forward when the frontier is far from any bed.
  if (!here.camp && h.supplies >= RULES.campSupplies && dist(s, nearestCamp.id) >= 5 && !check(s, { type: 'camp', room: here.id })) {
    issue(s, { type: 'camp', room: here.id });
    return;
  }
  // Search promising rooms while already there, keeping a reserve for the trip home.
  const draught = s.rooms.filter(r => r.draught && perception(s) >= RULES.passageNeeds[1] &&
    !check(s,{type:'search',room:r.id})).sort((a,b) => dist(s,a.id)-dist(s,b.id))[0];
  if (searchRooms && draught) {
    issue(s,{type:'search',room:draught.id});
    return;
  }
  if (searchRooms && !here.searched && here.mark === 'cluttered' && h.stamina >= RULES.searchCost + 30 && !check(s, {type: 'search', room: here.id})) {
    issue(s, {type: 'search', room: here.id});
    return;
  }
  // Spend limited uses at the nearest reachable wall.
  const sealed = s.rooms.filter((r) => r.sealed && r.wallKnown && !check(s, { type: 'dig', room: r.id }))
    .sort((a, b) => dist(s, neighbours(s, a.id, true)[0]!.room.id) - dist(s, neighbours(s, b.id, true)[0]!.room.id))[0];
  if (sealed) { issue(s, { type: 'dig', room: sealed.id }); return; }
  // A group may have entered a familiar room since Mara last passed through.
  const intruder = s.rooms.find(r => r.visible && r.knowledge === 'cleared' && r.memory.present && !r.memory.kind && !check(s,{type:'scout',room:r.id}));
  if (intruder) { issue(s,{type:'scout',room:intruder.id}); return; }
  const unscouted = s.rooms.filter((r) => r.knowledge === 'detected' && !r.sealed && !check(s, { type: 'scout', room: r.id }));
  if (unscouted.length) {
    unscouted.sort((a, b) => dist(s, a.id) - dist(s, b.id));
    issue(s, { type: 'scout', room: unscouted[0]!.id });
    return;
  }
  const targets = s.rooms.filter((r) => r.knowledge === 'scouted' && !check(s, { type: 'go', room: r.id }));
  if (!targets.length) return;
  targets.sort((a, b) => a.estHi - b.estHi || dist(s, a.id) - dist(s, b.id));
  const safe = targets.find((r) => r.memory.count === 0 || winnable(s, r, r.estHi));
  issue(s, { type: 'go', room: (safe ?? targets[0]!).id });
}

function chooseRush(s: GameState): void {
  const here = s.rooms[s.hero.at]!;
  if (here.camp && s.hero.hp < maxHp(s.hero.level) * 0.5) return;
  const targets = s.rooms.filter((r) => (r.knowledge === 'detected' || r.knowledge === 'scouted') && !r.sealed && !check(s, { type: 'go', room: r.id }));
  if (!targets.length) return;
  targets.sort((a, b) => b.col - a.col);
  issue(s, { type: 'go', room: targets[0]!.id });
}

export function play(seed: number, policy: Policy, maxMinutes = 240, searchRooms = true): Result {
  const s = createGame(seed);
  while (!s.won && s.time < maxMinutes * 60) {
    if (policy==='careful' && s.hero.hp<maxHp(s.hero.level)*0.4) {
      const drink=s.hero.items.find(i=>i.def==='health' && !check(s,{type:'drink',item:i.id}));
      if (drink) issue(s,{type:'drink',item:drink.id});
    }
    if (s.act.type === 'idle') {
      equipBest(s);
      if (policy === 'careful') chooseCareful(s,searchRooms);
      else chooseRush(s);
    }
    advance(s, 0.5);
  }
  return {
    seed, won: s.won, minutes: Math.round(s.time / 6) / 10, level: s.hero.level, knockouts: s.stats.knockouts,
    left: s.hero.items.filter(i=>i.place.type==='floor').length, drunk:s.stats.drunk, passages:s.passages.filter(p=>p.found).length,
    cleared: s.stats.cleared, rooms: s.rooms.length - 1, scouted: s.stats.scouted, camps: s.rooms.filter((r) => r.camp).length,
  };
}
