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
function earn(s:GameState,steps:number,base:number,mark?:number) {
  const g=s.gifts, tier=tierAt(s.viewers.count,steps);
  const upgrade=chance(g.upgradeRng,G.upgradeChance);
  const realTier=upgrade ? tierAt(s.viewers.count,steps+1) : tier;
  const def=pick(g.rng,Object.values(catalogOf(s).items).filter(i=>i.giftTier===realTier)).id;
  const cause:GiftCause={base,viewers:s.viewers.count,change:s.viewers.changes.length,...(mark===undefined?{}:{mark})};
  g.crates.push({step:s.hero.step,cause,id:g.crates.length,room:s.hero.at,tier,realTier,def,pending:s.act.type==='fight',opened:false});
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
