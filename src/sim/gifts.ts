import {catalogOf} from './catalog';
import { giftTiers } from './content';
import type { GiftTier } from './content';
import { firstFit, grant } from './pack';
import { chance, pick, type Rng } from './rng';
import { RULES } from './rules';
import type { GameEvent, GameState } from './types';

const G = RULES.gifts;
// Display provenance. Version 11 saves written before fix round 1 omit this field.
export interface GiftCause { base:number; viewers:number; change:number; mark?:number }
export interface Crate {
  step?:number;
  cause?:GiftCause;
  id:number; room:number; tier:GiftTier; realTier:GiftTier; def:string; pending:boolean; opened:boolean;
}
export interface Gifts {
  base:number; last:number; rng:Rng; upgradeRng:Rng; crates:Crate[]; wallSpikes:string[];
  surge:{base:number; ends:number; paid:number} | null;
  surges:number; restUntil:number; gains:number[];
}
export function createGifts(seed:number):Gifts {
  // Salt the new stream with "GIFT". Keep the original item stream exactly as seeded.
  return {base:RULES.viewers.entry,last:0,rng:{s:seed},upgradeRng:{s:seed^0x47494654},crates:[],wallSpikes:[],
    surge:null,surges:0,restUntil:0,gains:[]};
}
export const threshold = (base:number, percent:number) => Math.ceil(base*(100+percent)/100);
export function tierAt(count:number, steps=0) {
  return giftTiers[Math.min(giftTiers.length-1,G.tierBounds.filter(n=>count>=n).length+steps)]!;
}
function itemsFor(s:GameState,tier:GiftTier) {
  return Object.values(catalogOf(s).items).filter(i=>i.giftTier===tier);
}
function placeCrate(s:GameState,tier:GiftTier,realTier:GiftTier,def:string,cause?:GiftCause) {
  const crates=s.gifts.crates;
  crates.push({id:crates.length,room:s.hero.at,step:s.hero.step,tier,realTier,def,
    ...(cause?{cause}:{}),pending:s.act.type==='fight',opened:false});
}

// Desk only. Cycle through each real tier without using any of the game's streams.
// No viewer cause means no meter fill, history entry or invented reason.
export function giveDevGift(s:GameState,tier:GiftTier,better:boolean) {
  const realTier=better ? giftTiers[giftTiers.indexOf(tier)+1]??tier : tier;
  const choices=itemsFor(s,realTier);
  const given=s.gifts.crates.filter(c=>!c.cause && c.realTier===realTier).length;
  placeCrate(s,tier,realTier,choices[given%choices.length]!.id);
}

function earn(s:GameState,steps:number,base:number,mark?:number) {
  const g=s.gifts, tier=tierAt(s.viewers.count,steps);
  const upgrade=chance(g.upgradeRng,G.upgradeChance);
  const realTier=upgrade ? tierAt(s.viewers.count,steps+1) : tier;
  const def=pick(g.rng,itemsFor(s,realTier)).id;
  const cause:GiftCause={base,viewers:s.viewers.count,change:s.viewers.changes.length,...(mark===undefined?{}:{mark})};
  placeCrate(s,tier,realTier,def,cause);
}
export function releaseCrates(s:GameState) {
  for (const crate of s.gifts.crates) crate.pending=false;
}
export function openCrate(s:GameState,id:number,events:GameEvent[]) {
  const crate=s.gifts.crates[id]!;
  crate.opened=true;
  const item=grant(s,crate.def);
  const fit=firstFit(s,item);
  if (fit) {
    item.place={type:'pack',x:fit.x,y:fit.y};
    item.turn=fit.turn;
  } else {
    item.step=crate.step ?? s.hero.step;
    item.source={kind:'crate',index:id};
    events.push({type:'loot',item:item.def,id:item.id});
  }
  events.push({type:'crateOpened',crate:id,item:item.id});
}
export function tickSurge(s:GameState) {
  const g=s.gifts;
  if (g.surge && s.time+1e-8>=g.surge.ends) {
    g.restUntil=g.surge.ends+G.surgeRest;
    g.surge=null;
    g.gains=[];
  }
}
export function rewardGain(s:GameState,big:boolean) {
  const g=s.gifts, count=s.viewers.count;
  if (count>=threshold(g.base,G.threshold)) {
    earn(s,Number(s.time-g.last<G.quick-1e-8),g.base);
    g.base=count; g.last=s.time;
  }
  if (g.surge) {
    while (g.surge.paid<G.marks.length && count>=threshold(g.surge.base,G.marks[g.surge.paid]!)) {
      const step=g.surge.paid++;
      earn(s,step,g.surge.base,G.marks[step]);
      g.surge.ends+=G.surgeExtension;
    }
  } else if (big && s.time+1e-8>=g.restUntil) {
    g.gains=g.gains.filter(t=>s.time-t<G.surgeWindow-1e-8);
    g.gains.push(s.time);
    if (g.gains.length===G.surgeGains) {
      g.surge={base:count,ends:s.time+G.surgeDuration,paid:0};
      g.surges++; g.gains=[];
    }
  }
}
