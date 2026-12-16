import {visible} from './visible';
import {it,expect,vi} from 'vitest';
import {createHash} from 'node:crypto';
import {deepStrictEqual} from 'node:assert';
import {gameCatalog,checkCatalog,upgrade} from '../src/sim/catalog';
import {generate} from '../src/sim/floorgen';
import {defaults,withCatalog} from '../src/sim/floorData';
import {groupRoom,availableTier} from '../src/sim/deal';
import {checkFloorData} from '../src/sim/checkFloorData';
import {createGame,issue,advance} from '../src/sim/game';
import {restore,store} from '../src/dev/run';

function config(patch:Partial<typeof defaults.budget>={},c=structuredClone(gameCatalog)){
  const data=withCatalog({...defaults,budget:{...defaults.budget,...patch}},c);
  checkFloorData(data);
  return data;
}
it('deals every requested group, item and crate or accounts for it on the kept floor, seeds 1–200',()=>{
  const data=config();
  for(let s=1;s<=200;s++){
    const a={s},b={s},f=generate(a,data);
    deepStrictEqual(generate(b,data),f);expect(a).toEqual(b);
    const rooms=f.rooms,sites=rooms.filter(groupRoom);
    const groups=f.groups.filter(g=>!rooms[g.home].exit);
    const {groups:g,finds,supplies,pieces,repeats}=f.deal;
    for(const [k,t] of [['groups',g],['finds',finds],['supplies',supplies],
      ['hiddenFinds',f.hidden.hiddenFinds],['hiddenSupplies',f.hidden.hiddenSupplies],['hiddenDraughts',f.hidden.hiddenDraughts]] as const){
      const [lo,hi]=data.budget[k];
      expect(t.asked>=lo&&t.asked<=hi).toBe(true);
      expect(!!t.cause).toBe(t.placed<t.asked);
    }
    expect(new Set(groups.map(g=>g.home)).size).toBe(groups.length);
    expect(groups.every(g=>sites.includes(rooms[g.home]))).toBe(true);
    expect(g.placed).toBe(groups.length);
    expect(g.placed).toBe(Math.min(sites.length,g.asked));
    if(g.placed<g.asked)expect(g.cause).toMatch(/Rooms/);
    expect(rooms.reduce((n,r)=>n+r.supplies,0)).toBe(supplies.asked);
    expect(supplies.placed).toBe(supplies.asked);
    expect(sites.every(r=>r.supplies<=2)).toBe(true);
    expect(pieces.length).toBe(finds.asked);
    expect(finds.placed).toBe(rooms.flatMap(r=>r.loot.filter(k=>gameCatalog.items[k].tier)).length);
    expect(new Set(pieces.map(p=>p.room)).size).toBe(pieces.length);
    expect(repeats).toBe(pieces.length-new Set(pieces.map(p=>p.piece)).size);
    expect(pieces.filter(p=>p.near).map(p=>p.piece)).toEqual(defaults.budget.near);
    for(const p of pieces){
      const r=rooms[p.room];
      expect(r.loot).toContain(p.piece);
      expect(p.place==='carried').toBe(groups.some(g=>g.home===p.room));
      if(p.near)expect(r.depth).toBeLessThanOrEqual(3);
    }
    const loose=pieces.filter(p=>!p.near&&p.place!=='sealed');
    const held=pieces.filter(p=>p.near&&p.place==='carried').length;
    const empty=rooms.filter(r=>(groupRoom(r)||r.name==='store room')&&!groups.some(g=>g.home===r.id)&&
      !pieces.some(p=>p.room===r.id&&p.near)).length;
    expect(loose.filter(p=>p.place==='carried').length).toBe(
      Math.max(loose.length-empty,Math.min(groups.length-held,Math.round(.75*loose.length))));
  }
},30000);
it('keeps the layout under extreme budgets and counts mandatory placements separately',()=>{
  const none=config({groups:[0,0],finds:[0,0],supplies:[0,0]});
  const huge=config({groups:[80,80],finds:[40,40],supplies:[120,120]});
  for(let s=1;s<=200;s++){
    const f=generate({s},none),h=generate({s},huge);
    expect(f.groups).toHaveLength(1);
    expect(f.deal.pieces.every(p=>p.near||p.place==='sealed')).toBe(true);
    expect(f.rooms.every(r=>!groupRoom(r)||!r.supplies)).toBe(true);
    const unrelated=(floor:typeof f)=>floor.rooms.map(r=>[r.containerSteps,r.containers!.map(({spot,drawing})=>[spot,drawing]),r.loot.filter(k=>!gameCatalog.items[k].tier)]);
    deepStrictEqual(unrelated(h),unrelated(f));
    expect(h.rejected).toEqual(f.rejected);
    expect(h.rooms.map(r=>r.name)).toEqual(f.rooms.map(r=>r.name));
    expect(h.deal.groups.placed).toBe(h.rooms.filter(groupRoom).length);
    expect(h.deal.finds.cause).toMatch(/free rooms/);
    expect(h.deal.supplies.cause).toMatch(/crates/);
    expect(h.deal.groups.cause).toMatch(/Rooms/);
  }
},20000);
it('gates enemies by level, takes the private table for a whole group and allows repeats',()=>{
  const c=structuredClone(gameCatalog);
  c.enemyTables[0].entries={rat:1,bat:0};
  c.lootTables[0].entries={belt:1,boots:0};
  c.lootTables.push({id:'special',name:'Special',entries:{plate:1}});
  c.foes[0].drops='special';
  const d=config({groups:[35,35],near:[],carried:100},c);
  for(let s=1;s<=200;s++){
    const f=generate({s},d);
    expect(f.emergency).toBe(false);
    expect(f.deal.groups.cause).toMatch(/level coverage/);
    expect(f.deal.missingLevels.every(l=>l>c.foes[0].maxLevel)).toBe(true);
    const normal=f.groups.filter(g=>!f.rooms[g.home].exit);
    expect(normal.every(g=>g.foes.every(x=>x.kind==='rat'))).toBe(true);
    expect(f.rooms.every(r=>r.containers!.every(c=>c.holds?.kind!=='find'||c.holds.item==='belt'))).toBe(true);
    expect(f.deal.repeats).toBeGreaterThan(0);
    expect(f.deal.pieces.every(p=>p.piece===(p.place==='carried'?'plate':'belt'))).toBe(true);
  }
},15000);
it('chooses the requested tier, nearest lower, then nearest higher, or reports nothing',()=>{
  const rows=[{tier:2},{tier:4}];
  expect([1,2,3,4].map(n=>availableTier(rows,n))).toEqual([2,2,2,4]);
  const c=structuredClone(gameCatalog);
  c.lootTables[0].entries={};c.enemyTables[0].entries={};
  const f=generate({s:121},config({near:[]},c));
  expect(f.deal.finds).toMatchObject({placed:0,cause:'Empty loot table'});
  expect(f.deal.groups.placed).toBe(0);
  expect(f.deal.rolls.every(x=>!x.used)).toBe(true);
  expect(f.emergency).toBe(false);
});
it('upgrades both catalog versions, validates references and snapshots tuned budgets',()=>{
  const {lootTables,enemyTables,...old}=gameCatalog;
  expect(Object.keys(lootTables[0].entries)).toHaveLength(20);
  expect(Object.keys(enemyTables[0].entries)).toHaveLength(8);
  for(const version of [1,2] as const)expect(upgrade({...old,version})).toEqual(gameCatalog);
  const c=structuredClone(gameCatalog),d=config({finds:[20,20]},c),s=createGame(2,d);
  d.budget.finds[0]=9;
  expect(s.budget!.finds).toEqual([20,20]);
  c.foes[0].drops='missing';expect(()=>checkCatalog(c)).toThrow('drop table');
  delete c.foes[0].drops;c.lootTables[0].entries.pickaxe=1;
  expect(()=>checkCatalog(c)).toThrow('ineligible');
  expect(()=>config({groups:[3,2]})).toThrow('budget');
  expect(()=>config({lootTable:'missing'})).toThrow('Missing');
  let removed='';
  vi.stubGlobal('sessionStorage',{getItem:()=>JSON.stringify({version:16,state:s,run:{}}),removeItem:(k:string)=>{removed=k;}});
  try{expect(restore()).toBeUndefined();expect(removed).toBe('dungeon-broadcast-tuned-v1');}
  finally{vi.unstubAllGlobals();}
});
it('drops a private find on the last kill and keeps it and the run on reload',()=>{
  const c=structuredClone(gameCatalog);
  c.lootTables.push({id:'private',name:'Private',entries:{plate:1}});
  c.lootTables[0].entries={belt:1};
  c.enemyTables[0].entries={rat:1};
  c.foes[0].drops='private';
  const s=createGame(121,config({near:[],carried:100},c));
  delete c.foes[0].drops;
  expect(s.rooms[5].loot).toEqual(['plate']);
  expect(issue(s,{type:'go',room:5},[])).toBeNull();
  const events=advance(s,20).map(e=>e.type);
  expect(events.indexOf('kill')).toBeGreaterThan(-1);
  expect(events.indexOf('fightWon')).toBeGreaterThan(events.indexOf('kill'));
  expect(events.indexOf('loot')).toBeGreaterThan(events.indexOf('fightWon'));
  expect(s.rooms[5].loot).toEqual([]);
  expect(s.hero.items.filter(i=>i.def==='plate')).toMatchObject([{source:{kind:'foe'}}]);
  let raw='';
  vi.stubGlobal('sessionStorage',{getItem:()=>raw,setItem:(_:string,v:string)=>{raw=v;}});
  try{
    store({name:'Private drop',changes:{},reveal:false,catalog:s.catalog},s);
    const loaded=restore()!.state;
    expect(loaded.catalog!.foes[0].drops).toBe('private');
    expect(loaded.budget).toEqual(s.budget);
    expect(loaded.hero.items).toEqual(s.hero.items);
    expect(loaded.rooms[5].loot).toEqual([]);
  }finally{vi.unstubAllGlobals();}
});

it('replays every visible part-one floor and deal and outgoing RNG exactly at divisor one',()=>{
  // SHA-256 of [visible floor, visible deal, outgoing RNG] with P1.17 patrols and the part-one divisor.
  const hash=createHash('sha256'),data=config({repeatDivisor:1});
  for(let s=1;s<=200;s++){
    const rng={s};
    const f=generate(rng,data);
    hash.update(JSON.stringify([visible(f),f.deal,rng]));
  }
  expect(hash.digest('hex')).toBe('71c48c66bef024b4accf1b6e39cf72acd6f191214bc0141cd9d13f2a9f0b1501');
},20000);

it('favours variety across the whole floor, including sealed and near pieces, without excluding repeats',()=>{
  const d=config(),huge=config({repeatDivisor:Number.MAX_SAFE_INTEGER});
  expect(d.budget.repeatDivisor).toBe(4);
  expect(()=>config({repeatDivisor:0})).toThrow('repeat divisor');
  const c=structuredClone(gameCatalog);
  c.lootTables[0].entries={belt:1};
  const single=config({repeatDivisor:Number.MAX_SAFE_INTEGER,near:[]},c);
  let copies=0;
  for(let s=1;s<=200;s++){
    copies+=generate({s},d).deal.repeats;
    const seen=new Set<string>();
    for(const p of generate({s},huge).deal.pieces){
      if(!p.near&&seen.has(p.piece)){
        const tier=gameCatalog.items[p.piece].tier;
        expect(Object.keys(gameCatalog.lootTables[0].entries)
          .filter(k=>gameCatalog.items[k].tier===tier).every(k=>seen.has(k))).toBe(true);
      }
      seen.add(p.piece);
    }
    const f=generate({s},single);
    expect(f.deal.pieces.map(p=>p.piece)).toEqual(Array(f.deal.finds.asked).fill('belt'));
  }
  expect(copies/200).toBeGreaterThan(1.5);
  expect(copies/200).toBeLessThan(2.3);
},30000);
