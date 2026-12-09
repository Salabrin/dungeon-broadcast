import { BOSS } from './content';
import { foesAt } from './living';
import { maxHp, RULES } from './rules';
import type { GameEvent, GameState } from './types';

const V = RULES.viewers;
export type ViewerReason = 'win' | 'gatekeeper' | 'easyWin' | 'blind' | 'above' | 'farAbove' |
  'lowWin' | 'criticalWin' | 'streak' | 'firstKind' | 'levelUp' | 'passage' | 'firstWall' |
  'laterWall' | 'attack' | 'spotted' | 'search' | 'ko' | 'retreat' | 'lowRetreat' | 'quiet';
export interface ViewerChange {
  time: number;
  room: number;
  amount: number;
  total: number;
  reasons: ViewerReason[];
  big: boolean;
  kind?: string;
}
export interface Viewers {
  count: number;
  peak: number;
  changes: ViewerChange[];
  kinds: string[];
  wallOpened: boolean;
  streak: number;
  fight: { gap: number; boss: boolean; blind: boolean } | null;
  quietSteps: number;
  quietLost: number;
}
export function createViewers(): Viewers {
  return {count:V.entry, peak:V.entry, changes:[], kinds:[], wallOpened:false,
    streak:0, fight:null, quietSteps:0, quietLost:0};
}

function change(s: GameState, events: GameEvent[], room: number, percent: number,
                reasons: ViewerReason[], kind?: string, maxLoss = Infinity) {
  const v = s.viewers;
  const rounded = Math.max(1, Math.round(v.count * Math.abs(percent) / 100));
  const amount = percent > 0 ? rounded : -Math.min(rounded, v.count - V.entry, maxLoss);
  if (!amount) return 0;
  const total = v.count + amount;
  const entry: ViewerChange = {time:s.time, room, amount, total, reasons,
    big: Math.abs(amount) * 100 >= V.bigPercent * v.count, ...(kind ? {kind} : {})};
  v.count = total;
  v.peak = Math.max(v.peak, total);
  v.changes.push(entry);
  events.push({type:'viewers', ...entry});
  return amount;
}

export function resetQuiet(s: GameState) {
  s.viewers.quietSteps = 0;
  s.viewers.quietLost = 0;
}
function breakStreak(s: GameState) {
  s.viewers.fight = null;
  s.viewers.streak = 0;
}
export function onRetreat(s: GameState, events: GameEvent[]) {
  const reason = s.hero.hp < V.lowHp * maxHp(s.hero.level) ? 'lowRetreat' : 'retreat';
  change(s, events, s.hero.at, V[reason], [reason]);
  breakStreak(s);
  resetQuiet(s);
}

function startFight(s: GameState, events: GameEvent[], room: number, blind: boolean) {
  const foes = foesAt(s, room).filter(f => f.hp > 0);
  if (!foes.length) return;
  s.viewers.fight = {gap:Math.max(...foes.map(f => f.level)) - s.hero.level,
    boss:foes.some(f => f.kind === BOSS.kind), blind};
  for (const {kind} of foes) {
    if (s.viewers.kinds.includes(kind)) continue;
    s.viewers.kinds.push(kind);
    change(s, events, room, V.firstKind, ['firstKind'], kind);
  }
}
function wonFight(s: GameState, events: GameEvent[], room: number) {
  const v = s.viewers, fight = v.fight;
  if (!fight) return;
  v.fight = null;
  v.streak++;
  if (fight.gap <= -V.levelGap) {
    change(s, events, room, V.easyWin, ['easyWin']);
    return;
  }
  const parts: (keyof Pick<typeof V, 'gatekeeper'|'win'|'blind'|'farAbove'|'above'|'criticalWin'|'lowWin'|'streak'>)[] =
    [fight.boss ? 'gatekeeper' : 'win'];
  if (fight.blind) parts.push('blind');
  if (fight.gap >= V.levelGap) parts.push('farAbove');
  else if (fight.gap > 0) parts.push('above');
  const health = s.hero.hp / maxHp(s.hero.level);
  if (health < V.criticalHp) parts.push('criticalWin');
  else if (health < V.lowHp) parts.push('lowWin');
  if (v.streak >= V.streakStarts) parts.push('streak');
  change(s, events, room, parts.reduce((sum, part) => sum + V[part], 0), parts);
}

const quietStart = Math.round(V.quietDelay / RULES.step);
const interval = Math.round(V.quietInterval / RULES.step);
function quietBudget(v: Viewers) {
  return Math.floor((v.count + v.quietLost) * V.quietCap / 100) - v.quietLost;
}
export function leaking(v: Viewers) {
  return v.quietSteps >= quietStart && v.count > V.entry && quietBudget(v) > 0;
}

/** Consume only this fixed step's game events, including fights on already-cleared ground. */
export function updateViewers(s: GameState, events: GameEvent[], first: number, inFight: boolean) {
  const v = s.viewers;
  let active = inFight || s.act.type === 'fight';
  if (s.act.type === 'idle' && s.rooms[s.hero.at]!.camp) v.streak = 0;
  for (let i = first, end = events.length; i < end; i++) {
    const e = events[i]!;
    switch (e.type) {
      case 'enter': case 'noticed': case 'walkIn':
        startFight(s, events, e.room, e.type === 'enter' && e.blind);
        if (e.type === 'noticed') change(s, events, e.room, V.spotted, ['spotted']);
        break;
      case 'fightWon': wonFight(s, events, e.room); break;
      case 'ko':
        change(s, events, s.hero.at, V.ko, ['ko']);
        breakStreak(s);
        break;
      case 'campBuilt': v.streak = 0; break;
      case 'levelup': change(s, events, s.hero.at, V.levelUp, ['levelUp']); break;
      case 'passage': change(s, events, e.room, V.passage, ['passage']); break;
      case 'edgeOpened':
        if (e.wall) {
          const reason = v.wallOpened ? 'laterWall' : 'firstWall';
          change(s, events, e.room, V[reason], [reason]);
          v.wallOpened = true;
        }
        break;
      case 'attackStart': change(s, events, e.room, V.attack, ['attack']); break;
      case 'searched': if (e.found) change(s, events, e.room, V.search, ['search']); break;
      case 'pickedUp': case 'scouted': case 'clear': break;
      default: continue;
    }
    active = true;
  }
  if (active) { resetQuiet(s); return; }
  v.quietSteps++;
  if (leaking(v) && (v.quietSteps - quietStart) % interval === 0)
    v.quietLost -= change(s, events, s.hero.at, V.quietLoss, ['quiet'], undefined, quietBudget(v));
}

export function biggestChanges(v: Viewers) {
  return [...v.changes].sort((a,b) => Math.abs(b.amount) - Math.abs(a.amount)).slice(0,V.highlights);
}
