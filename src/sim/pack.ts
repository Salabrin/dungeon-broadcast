import {catalogOf,gameCatalog} from './catalog';
import { slots, type Cell, type Slot } from './content';
import { RULES, maxHp, maxStamina } from './rules';
import type { GameState, Item, ItemOrder, Refusal, GameEvent } from './types';

export const carried = (s: GameState) => s.hero.items.filter(i => i.place.type === 'pack');
export const toolsInPack = (s: GameState) => carried(s).filter(i => catalogOf(s).items[i.def]?.slot === 'tool');
export const usablePickaxe = (s: GameState) => {
  const tools = toolsInPack(s).filter(i=>i.usesLeft > 0);
  return tools.find(i=>i.def === 'gildedPick') ?? tools.find(i=>i.def === 'pickaxe');
};
export const packWidth = (s: GameState) => RULES.packWidth + (s.hero.pouch ? RULES.pouchWidth : 0);
export const wornAt = (s: GameState, slot: Slot) => s.hero.items.find(i => i.place.type === 'body' && i.place.slot === slot);
export const outfit = (s: GameState) => Object.fromEntries(slots.map(slot => [slot,wornAt(s,slot)?.def ?? null])) as Record<Slot,string|null>;
export const pockets = (s: GameState) => wornAt(s,'belt') ? RULES.beltPockets : 1;
export const reachable = (s: GameState, i: Item) => i.place.type !== 'floor' || i.place.room === s.hero.at;

export function footprint(def: string, turn: number,c=gameCatalog): Cell[] {
  let cells = c.items[def]!.shape;
  for (let n = 0; n < turn; n++) {
    const bottom = Math.max(...cells.map(c => c[1]));
    cells = cells.map(([x,y]) => [bottom-y,x]);
  }
  return cells;
}

const validTurn = (n: number) => Number.isInteger(n) && n >= 0 && n < 4;
export function fits(s: GameState, item: Item, x: number, y: number, turn: number) {
  if (!validTurn(turn) || !Number.isInteger(x) || !Number.isInteger(y)) return false;
  const cells = footprint(item.def,turn,s.catalog);
  if (cells.some(([a,b])=>x+a<0 || x+a>=packWidth(s) || y+b<0 || y+b>=RULES.packHeight)) return false;
  return !s.hero.items.some(other => {
    const p = other.place;
    return other.id !== item.id && p.type === 'pack' && footprint(other.def,other.turn,s.catalog).some(([a,b]) =>
      cells.some(([c,d]) => p.x+a === x+c && p.y+b === y+d));
  });
}

export function firstFit(s: GameState, item: Item) {
  for (let rotation=0; rotation<4; rotation++) {
    const turn=(rotation+item.turn)%4;
    for (let y=0; y<RULES.packHeight; y++) for (let x=0; x<packWidth(s); x++) {
      if (fits(s,item,x,y,turn)) return {x,y,turn};
    }
  }
  return null;
}

function stow(s: GameState, item: Item, events: GameEvent[]) {
  const fit=firstFit(s,item);
  if (fit) {
    item.turn=fit.turn;
    item.place={type:'pack',x:fit.x,y:fit.y};
  } else {
    item.step=s.hero.step; item.place={type:'floor',room:s.hero.at};
    item.source={kind:'feet'};
    events.push({type:'floorDrop',id:item.id});
    events.push({type:'left',item:item.def});
  }
}

export function grant(s: GameState, def: string, events: GameEvent[] = []) {
  const item: Item={id:s.hero.nextItem++,step:s.hero.step,def,level:0,turn:0,count:1,usesLeft:catalogOf(s).items[def]?.uses ?? 0,place:{type:'floor',room:s.hero.at}};
  s.hero.items.push(item);
  events.push({type:'loot',item:def,id:item.id});
  return item;
}

export const statKeys=['atk','def','sight','stamina'] as const;
export type GearStat=typeof statKeys[number];
export const headline = (item: Item,c=gameCatalog) => statKeys.find(key=>!!c.items[item.def]![key]) ??
  (item.def==='ribbon' && item.level>0 ? 'stamina' : undefined);
export function bonus(item: Item, stat: GearStat,c=gameCatalog) {
  return (c.items[item.def]![stat] ?? 0) + (headline(item,c) === stat ? item.level : 0);
}
export const gearStat = (s: GameState, stat: GearStat) => s.hero.items.reduce((sum,i)=>sum+(i.place.type==='body'?bonus(i,stat,s.catalog):0),0);
export const staminaLimit = (s: GameState) => maxStamina(s.hero.level,s.catalog)+gearStat(s,'stamina');

export function slotFor(s: GameState, item: Item): Slot | null {
  const slot=catalogOf(s).items[item.def]!.slot;
  if (slot==='draught' || slot==='tool' || slot==='pouch') return null;
  if (slot==='ring1' && wornAt(s,'ring1') && !wornAt(s,'ring2')) return 'ring2';
  return slot;
}
function displaced(s: GameState, item: Item, slot: Slot) {
  const fromSlots=[slot];
  if (slot==='weapon' && catalogOf(s).items[item.def]!.hands===2) fromSlots.push('shield');
  const weapon=wornAt(s,'weapon');
  if (slot==='shield' && weapon && catalogOf(s).items[weapon.def]!.hands===2) fromSlots.push('weapon');
  return fromSlots.map(k=>wornAt(s,k)).filter((i):i is Item=>!!i && i.id!==item.id)
    .sort((a,b)=>catalogOf(s).items[b.def]!.shape.length-catalogOf(s).items[a.def]!.shape.length);
}
export function changeIfWorn(s: GameState, item: Item, slot=slotFor(s,item)) {
  if (!slot || item.place.type==='body') return null;
  const removed=displaced(s,item,slot);
  const delta=Object.fromEntries(statKeys.map(k=>[k,bonus(item,k,s.catalog)-removed.reduce((v,i)=>v+bonus(i,k,s.catalog),0)])) as Record<GearStat,number>;
  return {delta,removed};
}

function freePocket(s: GameState) {
  return Array.from({length:pockets(s)},(_,i)=>i).find(index=>!s.hero.items.some(i=>i.place.type==='pocket' && i.place.index===index));
}
export function checkItem(s: GameState, order: ItemOrder): Refusal | null {
  const i=s.hero.items.find(i=>i.id===order.item);
  if (!i || !reachable(s,i)) return 'outOfReach';
  const p=i.place, kind=catalogOf(s).items[i.def]!.slot;
  if (order.type==='drink') {
    if (kind!=='draught' || (p.type!=='pack' && p.type!=='pocket')) return 'notDraught';
    return s.act.type==='fight' && p.type!=='pocket' ? 'packInFight' : null;
  }
  if (s.act.type==='fight') return 'busyFighting';
  const workingTool = s.act.type==='work' && s.act.order.method==='pickaxe' ? s.act.toolId??usablePickaxe(s)?.id
    : s.act.type==='dig' ? usablePickaxe(s)?.id : undefined;
  if (i.id===workingTool && (order.type==='leave' || order.type==='merge')) return 'toolBusy';
  switch (order.type) {
    case 'move': return fits(s,i,order.x,order.y,order.turn) ? null : 'noFit';
    case 'turn': return p.type==='pack' && fits(s,i,p.x,p.y,order.turn) ? null : 'noFit';
    case 'pickUp': return p.type!=='floor' ? 'outOfReach' : firstFit(s,i) ? null : 'noFit';
    case 'leave': return p.type==='floor' ? 'outOfReach' : null;
    case 'takeOff': return p.type==='body' || p.type==='pocket' ? null : 'wrongSlot';
    case 'wear': {
      if (order.turn !== undefined && !validTurn(order.turn)) return 'noFit';
      const slot=order.slot ?? slotFor(s,i);
      return slot && (slot===kind || slot==='ring2' && kind==='ring1') ? null : 'wrongSlot';
    }
    case 'pocket': {
      const index=order.index ?? freePocket(s);
      return kind==='draught' && index!==undefined && Number.isInteger(index) && index>=0 && index<pockets(s) &&
        !s.hero.items.some(o=>o.id!==i.id && o.place.type==='pocket' && o.place.index===index) ? null : 'wrongSlot';
    }
    case 'merge': {
      const target=s.hero.items.find(o=>o.id===order.target);
      if (!target || target.id===i.id || target.def!==i.def || !reachable(s,target)) return 'notTwins';
      return (kind==='draught' ? target.count>=RULES.stackCap : target.level>=RULES.mergeCap) ? 'atCap' : null;
    }
  }
}

export function applyItem(s: GameState, order: ItemOrder, events: GameEvent[]) {
  const items=s.hero.items, i=items.find(i=>i.id===order.item)!;
  const remove=()=>items.splice(items.indexOf(i),1);
  switch(order.type) {
    case 'wear': {
      const slot=order.slot ?? slotFor(s,i)!;
      const out=displaced(s,i,slot);
      i.place={type:'body',slot};
      i.turn=order.turn ?? i.turn;
      for (const old of out) stow(s,old,events);
      break;
    }
    case 'move': i.place={type:'pack',x:order.x,y:order.y}; i.turn=order.turn; break;
    case 'turn': i.turn=order.turn; break;
    case 'pocket': i.place={type:'pocket',index:order.index ?? freePocket(s)!}; break;
    case 'leave':
      i.step=s.hero.step; i.source={kind:'feet'}; i.place={type:'floor',room:s.hero.at};
      events.push({type:'floorDrop',id:i.id});break;
    case 'pickUp': {
      const stack = catalogOf(s).items[i.def]!.slot === 'draught' && items.find(other =>
        other.def === i.def && other.place.type === 'pack' && other.count + i.count <= RULES.stackCap);
      if (stack) { stack.count += i.count; remove(); }
      else stow(s,i,events);
      break;
    }
    case 'takeOff': stow(s,i,events); break;
    case 'merge': {
      const other=items.find(o=>o.id===order.target)!;
      if (catalogOf(s).items[i.def]!.slot==='draught') {
        const n=Math.min(RULES.stackCap-other.count,i.count);
        other.count+=n; i.count-=n;
        if (!i.count) remove();
      } else {
        const level=Math.min(RULES.mergeCap,other.level+i.level+1);
        if (catalogOf(s).items[other.def]?.uses) other.usesLeft+=level-other.level;
        other.level=level; remove();
      }
      break;
    }
    case 'drink':
      if (catalogOf(s).items[i.def]!.restore==='hp') s.hero.hp=Math.min(maxHp(s.hero.level,s.catalog),s.hero.hp+RULES.healthDrink);
      else s.hero.stamina=Math.min(staminaLimit(s),s.hero.stamina+RULES.staminaDrink);
      if (!--i.count) remove();
      s.stats.drunk++;
      events.push({type:'drank',item:i.def});
      break;
  }
  if (i.def === 'pouch' && i.place.type === 'pack') {
    s.hero.pouch = true;
    remove();
    events.push({type:'pouch'});
  }
  for (const old of items) if (old.place.type==='pocket' && old.place.index>=pockets(s)) stow(s,old,events);
  s.hero.stamina=Math.min(s.hero.stamina,staminaLimit(s));
}
