import {catalogOf} from './catalog';
import { rewardGain, tickSurge } from './gifts';
import { foesAt } from './living';
import { maxHp, RULES } from './rules';
import type { GameEvent, GameState } from './types';

const V = RULES.viewers, G = RULES.gifts;
const worn = (s:GameState, def:string) => s.hero.items.some(i=>i.def===def && i.place.type==='body');
export type ViewerReason = 'win' | 'gatekeeper' | 'easyWin' | 'blind' | 'above' | 'farAbove' |
  'lowWin' | 'criticalWin' | 'streak' | 'firstKind' | 'levelUp' | 'passage' | 'firstWall' |
  'laterWall' | 'attack' | 'spotted' | 'search' | 'ko' | 'retreat' | 'lowRetreat' | 'quiet' | 'wallSpike';
export interface ViewerChange {
  time: number;
  room: number;
  amount: number;
  total: number;
  marks?: string[];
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
                reasons: ViewerReason[], kind?: string, maxLoss = Infinity, marks:string[] = []) {
  const v = s.viewers;
  const roundedAmount = (rate:number) => {
    if (!rate) return 0;
    const magnitude=Math.max(1,Math.round(v.count*Math.abs(rate)/100));
    return rate>0 ? magnitude : -Math.min(magnitude,v.count-V.entry,maxLoss);
  };
  let amount=roundedAmount(percent);
  if (Math.abs(amount)*100>=V.bigPercent*v.count && worn(s,'headlineHalberd')) {
    const larger=roundedAmount(percent*G.halberdMultiplier);
    if (larger!==amount) marks.push('headlineHalberd');
    amount=larger;
  }
  if (!amount && !marks.includes('encoreRing')) return 0;
  const total = v.count + amount;
  const entry: ViewerChange = {time:s.time, room, amount, total, reasons,
    ...(marks.length ? {marks} : {}),
    big: Math.abs(amount) * 100 >= V.bigPercent * v.count, ...(kind ? {kind} : {})};
  v.count = total;
  v.peak = Math.max(v.peak, total);
  v.changes.push(entry);
  events.push({type:'viewers', ...entry});
  if (amount>0) rewardGain(s,entry.big);
  return amount;
}

export function wallSpike(s:GameState, events:GameEvent[], from:number, to:number) {
  const key=[Math.min(from,to),Math.max(from,to)].join('/');
  const room=s.rooms[to]!;
  if (room.memory.present || s.gifts.wallSpikes.includes(key)) return;
  const living=foesAt(s,to).filter(f=>f.hp>0);
  if (!living.length) return;
  const gap=Math.max(...living.map(f=>f.level))-s.hero.level;
  const percent=G.spike[gap<=-V.levelGap ? 0 : gap<=0 ? 1 : gap<V.levelGap ? 2 : 3];
  s.gifts.wallSpikes.push(key);
  change(s,events,from,percent,['wallSpike']);
  resetQuiet(s);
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
  const reason = s.hero.hp < V.lowHp * maxHp(s.hero.level,s.catalog) ? 'lowRetreat' : 'retreat';
  change(s, events, s.hero.at, V[reason], [reason]);
  breakStreak(s);
  resetQuiet(s);
}

function startFight(s: GameState, events: GameEvent[], room: number, blind: boolean) {
  const participants=s.groups.filter(g=>g.engaged);
  const foes = (participants.length ? participants.flatMap(g=>g.foes) : foesAt(s,room)).filter(f=>f.hp>0);
  if (!foes.length) return;
  s.viewers.fight = participants[0]?.payout ?? {gap:Math.max(...foes.map(f => f.level)) - s.hero.level,
    boss:foes.some(f => f.kind === catalogOf(s).boss.kind), blind};
  for (const {kind} of foes) {
    if (s.viewers.kinds.includes(kind)) continue;
    s.viewers.kinds.push(kind);
    const painted=worn(s,'paintedPot');
    change(s,events,room,V.firstKind+(painted?G.potBonus:0),['firstKind'],kind,Infinity,painted?['paintedPot']:[]);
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
  const health = s.hero.hp / maxHp(s.hero.level,s.catalog);
  if (health < V.criticalHp) parts.push('criticalWin');
  else if (health < V.lowHp) parts.push('lowWin');
  if (v.streak >= V.streakStarts) parts.push('streak');
  let percent=parts.reduce((sum,part)=>sum+V[part],0);
  const marks:string[]=[];
  function add(def:string,extra:number) {
    if (worn(s,def)) { percent+=extra; marks.push(def); }
  }
  if (parts.includes('blind')) add('sequinVest',G.vestBonus);
  if (parts.includes('streak')) add('showGloves',G.gloveBonus);
  if (fight.gap>0) add('crowdCleaver',G.cleaverBonus);
  for (const close of ['criticalWin','lowWin'] as const)
    if (parts.includes(close)) add('dareBuckle',V[close]*(G.buckleMultiplier-1));
  change(s,events,room,percent,parts,undefined,Infinity,marks);
}

const quietStart = (s:GameState) => Math.round((worn(s,'ribbon') ? G.ribbonDelay : V.quietDelay) / RULES.step);
const interval = Math.round(V.quietInterval / RULES.step);
function quietBudget(v: Viewers) {
  return Math.floor((v.count + v.quietLost) * V.quietCap / 100) - v.quietLost;
}
export function leaking(s: GameState) {
  const v=s.viewers;
  return !(s.act.type==='walk' && worn(s,'bellBoots')) && v.quietSteps >= quietStart(s) && v.count > V.entry && quietBudget(v) > 0;
}

/** Consume only this fixed step's game events, including fights on already-cleared ground. */
export function updateViewers(s: GameState, events: GameEvent[], first: number, inFight: boolean, walking = s.act.type === 'walk', clock = true) {
  const v = s.viewers;
  if (clock) tickSurge(s);
  let active = inFight || s.act.type === 'fight';
  if (s.act.type === 'rest') v.streak = 0;
  for (let i = first, end = events.length; i < end; i++) {
    const e = events[i]!;
    switch (e.type) {
      case 'noticed':
        change(s, events, e.room, V.spotted, ['spotted']);
        break;
      case 'enter': case 'walkIn': case 'joined':
        startFight(s, events, e.room, e.type === 'enter' && e.blind);
        break;
      case 'fightWon':
        if(e.payout) v.fight=e.payout;
        wonFight(s,events,e.room);
        v.fight=s.groups.find(g=>g.engaged)?.payout ?? null;
        break;
      case 'ko':
        if (s.stats.knockouts===1 && worn(s,'encoreRing') && v.count>V.entry)
          change(s,events,s.hero.at,0,['ko'],undefined,Infinity,['encoreRing']);
        else change(s,events,s.hero.at,V.ko,['ko']);
        breakStreak(s);
        break;
      case 'campBuilt': v.streak = 0; break;
      case 'levelup': change(s, events, s.hero.at, V.levelUp, ['levelUp']); break;
      case 'passage': change(s, events, e.room, V.passage, ['passage']); break;
      case 'edgeOpened':
        if (e.wall) {
          const reason = v.wallOpened ? 'laterWall' : 'firstWall';
          change(s,events,e.room,e.gilded?G.gildedWall:V[reason],[reason],undefined,Infinity,e.gilded?['gildedPick']:[]);
          v.wallOpened = true;
        }
        break;
      case 'attackStart': if(!e.face) change(s, events, e.room, V.attack, ['attack']); break;
      case 'searched': if (e.found) change(s, events, e.room, V.search, ['search']); break;
      case 'pickedUp': case 'scouted': case 'clear': break;
      default: continue;
    }
    active = true;
  }
  if (active) { resetQuiet(s); return; }
  if (!clock || walking && worn(s,'bellBoots')) return;
  v.quietSteps++;
  if (leaking(s) && (v.quietSteps - quietStart(s)) % interval === 0)
    v.quietLost -= change(s, events, s.hero.at, V.quietLoss, ['quiet'], undefined, quietBudget(v));
}

export function biggestChanges(v: Viewers) {
  return [...v.changes].sort((a,b) => Math.abs(b.amount) - Math.abs(a.amount)).slice(0,V.highlights);
}
