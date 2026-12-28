import {openDoorFloor} from '../../tests/open-doors';
import { expect, it } from 'vitest';
import {breakSteps} from './holes';
import {edgeStep} from './positions';
import { solidWall } from './obstacles';
import { bonus, usablePickaxe } from './pack';
import { advance, issue } from './game';
import { giveDevGift, rewardGain, threshold, tickSurge, tierAt } from './gifts';
import { grant } from './pack';
import { updateViewers } from './viewers';
import { giftTiers, ITEMS } from './content';
import { next } from './rng';
import { maxHp, RULES } from './rules';
import type { GameEvent, GameState } from './types';

const reload=(s:GameState):GameState=>JSON.parse(JSON.stringify(s));
function wear(s:GameState,def:string) {
  const item=grant(s,def);
  expect(issue(s,{type:'wear',item:item.id})).toBeNull();
  return item;
}
function pulse(s:GameState,e:GameEvent) {
  const events=[e];
  updateViewers(s,events,0,false);
  return events.filter(e=>e.type==='viewers');
}
it.each([[149,'common'],[150,'uncommon'],[249,'uncommon'],[250,'rare'],[499,'rare'],[500,'epic'],
  [999,'epic'],[1000,'legendary']] as const)('base tier at %i', (n,tier)=>expect(tierAt(n)).toBe(tier));
it.each([[89.9,'uncommon'],[90,'common'],[90.1,'common']] as const)('exact threshold and quick boundary at %f',(time,tier)=>{
  const s=openDoorFloor(3); s.time=time; s.viewers.count=128;
  pulse(s,{type:'levelup',level:2});
  expect(s.gifts.crates).toEqual([]);
  pulse(s,{type:'levelup',level:3});
  expect(s.gifts.crates).toMatchObject([{tier}]); expect(s.gifts.base).toBe(130);
  expect(tierAt(1000,2)).toBe('legendary');
});
it.each(['retreat','ko'] as const)('keeps the same pending reward through %s, return, replay and reload',outcome=>{
  function run() {
    const s=openDoorFloor(7);
    const group=s.groups[0]!; group.at=1; group.behaviour='sit'; group.estimate=null;
    group.foes=[{...group.foes[0]!,hp:999,maxHp:999,atk:999}]; s.groups=[group]; s.viewers.count=129;
    expect(issue(s,{type:'go',room:1})).toBeNull(); advance(s,3);
    expect(s.gifts.crates).toHaveLength(1);
    const order={type:'openCrate',crate:0} as const;
    expect(s.gifts.crates[0]).toMatchObject({pending:true,room:1}); expect(issue(s,order)).toBeTruthy();
    if (outcome==='retreat') { expect(issue(s,{type:'go',room:0})).toBeNull(); advance(s,3); }
    else {advance(s,2); expect(s.act.type).toBe('ko'); advance(s,13);}
    expect(s.gifts.crates[0]!.opened).toBe(false);
    const saved=reload(s); saved.groups=[];
    expect(issue(saved,order)).toBeNull();advance(saved,4);
    const again=reload(saved);
    expect(issue(again,order)).toBeTruthy(); expect(again.gifts.crates).toHaveLength(1);
    const result=again.hero.items.filter(i=>i.def===again.gifts.crates[0]!.def);
    expect(result).toHaveLength(1); expect(result[0]!.place.type).toBe('pack');
    return result;
  }
  expect(run()).toEqual(run());
});
it('pays each surge mark separately, keeps the ordinary bar, extends and cools down from expiry',()=>{
  const s=openDoorFloor(1);
  function gain(time:number,count:number,big=true) {s.time=time; s.viewers.count=count;rewardGain(s,big);}
  gain(1,105);gain(61,111);gain(65,117);expect(s.gifts.surge).toBeNull();
  gain(70,124);expect(s.gifts.surge).toEqual({base:124,ends:130,paid:0});
  gain(71,137); expect(s.gifts.crates).toHaveLength(2);
  expect(s.gifts.surge).toEqual({base:124,ends:150,paid:1});
  gain(72,155);expect(s.gifts.base).toBe(137);
  gain(73,151,false);gain(74,155,false);
  expect(s.gifts.crates).toHaveLength(3);
  gain(75,186);expect(s.gifts.crates.slice(-1)[0]?.tier).toBe('epic');
  expect(s.gifts.surge).toEqual({base:124,ends:190,paid:3});
  expect(reload(s).gifts).toEqual(s.gifts);
  s.time=190;tickSurge(s);expect(s.viewers.count).toBe(186);expect(s.gifts.surge).toBeNull();
  gain(488,196);gain(489,207);gain(490,218);expect(s.gifts.surge).toBeNull();
  gain(491,229);gain(492,241);expect(s.gifts.surges).toBe(2);
});
function fight(s:GameState, gap:number, blind:boolean, hp:number, streak=0) {
  s.rooms[s.hero.at]!.camp=false; s.viewers.count=200; s.viewers.fight={gap,blind,boss:false};s.viewers.streak=streak;
  s.hero.hp=maxHp(s.hero.level)*hp;
  return pulse(s,{type:'fightWon',room:0})[0]!;
}
it.each([
  ['showGloves',0,false,1,2,3],['sequinVest',0,true,1,0,11],['crowdCleaver',1,false,1,0,11],
  ['dareBuckle',0,false,.24,0,17],['dareBuckle',0,false,.09,0,33],
] as const)('%s modifies only its win row',(def,gap,blind,hp,streak,amount)=>{
  const s=openDoorFloor(1); wear(s,def);
  expect(fight(s,gap,blind,hp,streak)).toMatchObject({amount,marks:[def]});
  expect(fight(s,0,false,1)).toMatchObject({amount:1,reasons:['win']});
});
it('adds two different effects once each even after merging',()=>{
  const s=openDoorFloor(1); const vest=wear(s,'sequinVest'); wear(s,'crowdCleaver');
  expect(issue(s,{type:'merge',item:grant(s,'sequinVest').id,target:vest.id})).toBeNull();
  expect(vest.level).toBe(1); expect(fight(s,1,true,1)).toMatchObject({amount:21,marks:['sequinVest','crowdCleaver']});
  issue(s,{type:'takeOff',item:vest.id});
  expect(fight(s,1,true,1)).toMatchObject({amount:17,marks:['crowdCleaver']});
});
it('doubles first-kind only and amplifies qualifying gains and losses with the halberd',()=>{
  const s=openDoorFloor(3);s.viewers.count=200; wear(s,'paintedPot');wear(s,'headlineHalberd');
  const room=s.groups[0]!.at;
  const first=pulse(s,{type:'enter',room,foes:1,kind:'rat',blind:false});
  expect(first[0]).toMatchObject({amount:4,marks:['paintedPot']});
  expect(pulse(s,{type:'enter',room,foes:1,kind:'rat',blind:false})).toHaveLength(0);
  expect(fight(s,2,false,1)).toMatchObject({amount:20,marks:['headlineHalberd']});
  s.viewers.count=200;expect(pulse(s,{type:'ko'})[0]).toMatchObject({amount:-30,marks:['headlineHalberd']});
});
it('protects only the first floor KO and only while wearing the ring',()=>{
  const s=openDoorFloor(2);s.stats.knockouts=1;s.viewers.count=200;wear(s,'encoreRing');
  expect(pulse(s,{type:'ko'})[0]).toMatchObject({amount:0,total:200,marks:['encoreRing']});s.stats.knockouts++;
  expect(pulse(s,{type:'ko'})[0]?.amount).toBe(-20);
});
it('defers quiet to 20 seconds with the ribbon and excludes walking with boots',()=>{
  const s=openDoorFloor(1);s.groups=[];s.viewers.count=200;
  wear(s,'ribbon');wear(s,'bellBoots');issue(s,{type:'go',room:1});advance(s,3);
  expect(s.viewers.quietSteps).toBe(0);
  advance(s,19.9);expect(s.viewers.count).toBe(200);advance(s,.1);expect(s.viewers.count).toBe(199);
});
function wall(gap:number) {
  const s=openDoorFloor(7), edge=s.edges.find(e=>e.kind==='wall')!;
  const from=s.rooms[edge.a]!.sealed?edge.b:edge.a,to=from===edge.a?edge.b:edge.a;
  s.hero.at=from;s.hero.step=edgeStep(s.rooms[from],s.rooms[to]);s.hero.level=4; s.viewers.count=200;
  const group=s.groups[0]!;group.at=to;group.behaviour='sit';
  group.foes=[{...group.foes[0]!,level:1},{...group.foes[0]!,level:4+gap}];
  s.groups=[group];s.rooms[to]!.memory.present=false;
  issue(s,{type:'pickUp',item:grant(s,'gildedPick').id});
  return {s,order:{type:'edge',from,to,method:'pickaxe'} as const};
}
it.each([[-2,2],[-1,4],[0,4],[1,8],[2,12]])('hidden strongest gap %i pays once', (gap,amount)=>{
  function run() {
    const {s,order}=wall(gap!); const events:GameEvent[]=[];
    expect(issue(s,order,events)).toBeNull();
    expect(events.filter(e=>e.type==='viewers')).toMatchObject([{amount,reasons:['wallSpike']}]);
    issue(s,{type:'stop'}); const copy=reload(s); const later:GameEvent[]=[];
    expect(issue(copy,order,later)).toBeNull(); expect(later.filter(e=>e.type==='viewers')).toHaveLength(0);
    const win=advance(copy,10).filter(e=>e.type==='viewers' && e.reasons.includes('firstWall'));
    expect(win).toMatchObject([{amount:Math.round((200+amount!)*.05),marks:['gildedPick']}]);
    return copy;
  }
  expect(run()).toEqual(run());
});
it.each(['remembered','empty'])('no wall spike for %s',why=>{
  const {s,order}=wall(2);
  if (why==='empty') s.groups=[]; else s.rooms[order.to]!.memory.present=true;
  issue(s,order);expect(s.gifts.wallSpikes).toEqual([]);
});
it('fires when work on a solid wall starts, never for a remembered question plate',()=>{
  const s=openDoorFloor(3),from=s.rooms.find(a=>s.rooms.some(b=>solidWall(s,a.id,b.id)))!.id;
  const to=s.rooms.find(r=>solidWall(s,from,r.id))!.id,step=breakSteps(s,s.rooms[from],s.rooms[to])[0];
  const order={type:'edge',from,to,step,method:'pickaxe'} as const;
  s.hero.at=from;s.hero.step=step??edgeStep(s.rooms[from],s.rooms[to]);const g=s.groups[0]!;s.groups=[g];g.at=to;g.behaviour='sit';
  issue(s,{type:'pickUp',item:grant(s,'pickaxe').id});
  const known=reload(s);Object.assign(known.rooms[to]!.memory,{present:true,foes:g.foes,lo:0,hi:0});
  expect(issue(known,order)).toBeNull();expect(known.viewers.changes).toHaveLength(0);
  s.rooms[to]!.memory.present=false;
  expect(issue(s,order)).toBeNull();expect(s.viewers.changes[0]!.reasons).toEqual(['wallSpike']);
  expect(s.time).toBe(0);
});
it('keeps the working pick on a mid-job pickup and pays five percent even on its last use',()=>{
  const {s,order}=wall(0),gold=usablePickaxe(s)!;issue(s,{type:'leave',item:gold.id});
  const normal=grant(s,'pickaxe');issue(s,{type:'pickUp',item:normal.id});issue(s,order);
  issue(s,{type:'pickUp',item:gold.id});expect(issue(s,{type:'leave',item:normal.id})).toBe('toolBusy');
  expect(advance(s,10).filter(e=>e.type==='viewers' && e.marks?.includes('gildedPick'))).toHaveLength(0);
  expect(gold.usesLeft).toBe(6);expect(normal.usesLeft).toBe(2);
  const other=wall(0);usablePickaxe(other.s)!.usesLeft=1;issue(other.s,other.order);
  expect(advance(other.s,10)).toContainEqual(expect.objectContaining({type:'viewers',marks:['gildedPick'],amount:10}));
  expect(usablePickaxe(other.s)).toBeUndefined();
});
it('merging a ribbon improves its stat once and leaves the quiet delay at twenty seconds',()=>{
  const s=openDoorFloor(6);s.groups=[];s.viewers.count=200;
  const ribbon=wear(s,'ribbon');expect(bonus(ribbon,'stamina')).toBe(0);
  issue(s,{type:'merge',item:grant(s,'ribbon').id,target:ribbon.id});expect(bonus(ribbon,'stamina')).toBe(1);
  advance(s,19.9);expect(s.viewers.count).toBe(200);advance(s,.1);expect(s.viewers.count).toBe(199);
});
it('rounds fractional thresholds up and leaves overflow by its own crate',()=>{
  expect(threshold(131,30)).toBe(171);
  const s=openDoorFloor(3);
  for(let i=0;i<36;i++) {const ring=grant(s,'ring'); issue(s,{type:'pickUp',item:ring.id});}
  s.viewers.count=130; rewardGain(s,false);
  expect(issue(s,{type:'openCrate',crate:0})).toBeNull();
  expect(s.hero.items.at(-1)).toMatchObject({place:{type:'floor',room:0},source:{kind:'crate',index:0}});
});

it('opens an existing version 11 crate without display provenance and preserves its seeded item',()=>{
  const s=openDoorFloor(17);s.viewers.count=131;rewardGain(s,false);
  const old=reload(s);delete old.gifts.crates[0]!.cause;
  const loaded=reload(old);
  for(const game of [s,loaded]) expect(issue(game,{type:'openCrate',crate:0})).toBeNull();
  expect(loaded.hero).toEqual(s.hero);
  expect(loaded.gifts.rng).toEqual(s.gifts.rng);
});
it('records the cause and viewer history position for both payouts on one gain',()=>{
  const s=openDoorFloor(7);
  s.gifts.surge={base:118,paid:0,ends:60};
  s.viewers.count=129;
  pulse(s,{type:'levelup',level:2});
  expect(s.gifts.crates.map(c=>c.cause)).toEqual([
    {base:100,viewers:130,change:1},{base:118,viewers:130,change:1,mark:10}
  ]);
});

it.each([[130,'common','uncommon'],[150,'uncommon','rare'],[250,'rare','epic'],
  [500,'epic','legendary'],[1000,'legendary','legendary']] as const)(
  'rolls once at award, saves both tiers and grants the real %s-viewer reward once', (count,tier,realTier)=>{
    const s=openDoorFloor(21); // First upgrade roll is below .12, even for a capped legendary.
    s.time=95; s.viewers.count=count;
    const upgrades={...s.gifts.upgradeRng}, items={...s.gifts.rng}, world={...s.rng};
    expect(next(upgrades)).toBeLessThan(RULES.gifts.upgradeChance);
    next(items);
    rewardGain(s,false);
    expect(s.gifts.upgradeRng).toEqual(upgrades);
    expect(s.gifts.rng).toEqual(items);
    expect(s.rng).toEqual(world);
    const saved=reload(s), crate=saved.gifts.crates[0]!;
    expect(crate).toMatchObject({tier,realTier,opened:false});
    expect(ITEMS[crate.def]!.giftTier).toBe(realTier);
    const order={type:'openCrate',crate:0} as const;
    const before=saved.hero.items.length;
    expect(issue(saved,order)).toBeNull();
    const again=reload(saved);
    expect(issue(again,order)).toBeTruthy();
    expect(again.hero.items.slice(before).map(i=>i.def)).toEqual([crate.def]);
    expect(again.gifts.upgradeRng).toEqual(upgrades);
    expect(again.gifts.rng).toEqual(items);
  });

it('matches every seed 4 award on main (96f93e4) with upgrades disabled',()=>{
  const s=openDoorFloor(4);
  const counts=[130,169,250,325,500,650,1000,1300];
  const chance=RULES.gifts.upgradeChance;
  try {
    Object.assign(RULES.gifts,{upgradeChance:0});
    for(const count of counts){s.time+=95;s.viewers.count=count;rewardGain(s,false);}
  } finally {Object.assign(RULES.gifts,{upgradeChance:chance});}
  const tiers=['common','uncommon','rare','rare','epic','epic','legendary','legendary'];
  const defs=['paintedPot','showGloves','sequinVest','sequinVest','dareBuckle','encoreRing','headlineHalberd','gildedPick'];
  expect(s.gifts.crates).toEqual(counts.map((viewers,id)=>({
    id,room:0,step:4,cause:{base:counts[id-1]??100,viewers,change:0},tier:tiers[id],realTier:tiers[id],
    def:defs[id],pending:false,opened:false,
  })));
});

it.each(giftTiers)('gives a real %s desk crate with an explicit upgrade and one payout across reloads',tier=>{
  for(const better of [false,true]){
    const s=openDoorFloor(21); // A normal first award on this seed would upgrade.
    const before=reload(s);
    const realTier=better ? giftTiers[giftTiers.indexOf(tier)+1]??tier : tier;
    giveDevGift(s,tier,better);
    const saved=reload(s);
    const [crate]=saved.gifts.crates;
    expect(crate).toMatchObject({id:0,room:s.hero.at,step:s.hero.step,tier,realTier,opened:false,pending:false});
    expect(crate!.cause).toBeUndefined();
    expect(ITEMS[crate!.def]!.giftTier).toBe(realTier);
    expect({...saved,gifts:{...saved.gifts,crates:[]}}).toEqual(before);
    const order={type:'openCrate',crate:0} as const;
    expect(issue(saved,order)).toBeNull();
    const again=reload(saved);
    expect(issue(again,order)).toBeTruthy();
    expect(again.hero.items.slice(before.hero.items.length).map(i=>i.def)).toEqual([crate!.def]);
  }
});

it('leaves the surge, viewers, meters, streams and subsequent awards intact between desk gifts',()=>{
  function run(withGifts:boolean){
    const s=openDoorFloor(21);
    s.gifts.surge={base:118,paid:0,ends:60};
    for(const viewers of [130,150,180,250,500,1000]){
      if(withGifts){
        const before=reload(s);
        giveDevGift(s,'epic',true);
        giveDevGift(s,'common',false);
        const after=reload(s);
        after.gifts.crates.splice(before.gifts.crates.length);
        expect(after).toEqual(before);
      }
      s.viewers.count=viewers;
      rewardGain(s,false);
    }
    // Only the array indices of the natural awards shift.
    return s.gifts.crates.filter(c=>c.cause).map(({id,...award})=>award);
  }
  const natural=run(false);
  expect(natural.length).toBeGreaterThan(5);
  expect(run(true)).toEqual(natural);
});

it('holds a desk gift through a fight, then releases it on the original step',()=>{
  const s=openDoorFloor(7), group=s.groups[0]!;
  group.at=1;group.behaviour='sit';group.estimate=null;
  group.foes=[{...group.foes[0]!,hp:1,maxHp:1,atk:1}];s.groups=[group];
  expect(issue(s,{type:'go',room:1})).toBeNull();advance(s,3);
  expect(s.act.type).toBe('fight');
  const step=s.hero.step;
  giveDevGift(s,'rare',true);
  const order={type:'openCrate',crate:0} as const;
  expect(s.gifts.crates[0]).toMatchObject({pending:true,room:1,step,realTier:'epic'});
  expect(issue(s,order)).toBeTruthy();
  advance(s,4);
  expect(s.gifts.crates[0]).toMatchObject({pending:false,opened:false,room:1,step});
  expect(issue(s,order)).toBeNull();advance(s,4);
  expect(s.gifts.crates[0]!.opened).toBe(true);
  expect(issue(s,order)).toBeTruthy();
});
