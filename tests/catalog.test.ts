import {expect,it,vi} from 'vitest';
import {checkCatalog,emptyTiers,gameCatalog,protection,snapshot,type Catalog} from '../src/sim/catalog';
import {defaults,withCatalog} from '../src/sim/floorData';
import {checkFloorData} from '../src/sim/checkFloorData';
import {generate} from '../src/sim/floorgen';
import {createGame,heroAtk} from '../src/sim/game';
import {seesSteps} from '../src/sim/sight';
import {restore,start,store} from '../src/dev/run';
import {deepStrictEqual} from 'node:assert';

const fresh=()=>structuredClone(gameCatalog);
const invalid:[string,(c:Catalog)=>void,RegExp][]=[
  ['version',c=>Object.assign(c,{version:0}),/version/],
  ['weapon',c=>c.mara.weapon='pot',/weapon/],
  ['missing weapon',c=>delete c.items.ladle,/weapon/],
  ['draught',c=>c.items.tonic.restore='hp',/draught/],
  ['slot',c=>Object.assign(c.items.vest,{slot:'tail'}),/slot/],
  ['empty shape',c=>c.items.vest.shape=[],/empty/],
  ['split shape',c=>c.items.vest.shape=[[0,0],[1,1]],/connected/],
  ['large shape',c=>c.items.vest.shape=[[6,0]],/pack/],
  ['repeated cell',c=>c.items.vest.shape=[[0,0],[0,0]],/Repeated/],
  ['duplicate id',c=>c.foes.push(c.foes[0]),/Duplicate/],
  ['enemy coverage',c=>c.foes=[],/level 1/],
  ['experience',c=>c.mara.xpStep=0,/experience/],
  ['non-finite',c=>c.enemy.atk=NaN,/attack|atk/]
];
for(const [name,edit,message] of invalid)it('refuses '+name+' without replacing the last valid catalog',()=>{
  let active=snapshot(gameCatalog);
  const last=active,bad=fresh();
  edit(bad);
  expect(()=>{active=snapshot(bad);}).toThrow(message);
  expect(active).toBe(last);
});
for(const id of [...Object.keys(gameCatalog.items),'gatekeeper'].filter(protection))
  it('protects '+id+' with a reason',()=>{
    const bad=fresh();
    if(id==='gatekeeper')bad.boss.kind='fake';else delete bad.items[id];
    expect(()=>checkCatalog(bad)).toThrow(protection(id));
  });
it('checks ids rather than object identity and rebuilds level predicates',()=>{
  const c=fresh();
  c.foes[0].maxLevel=1;
  const data=withCatalog(defaults,c);
  expect(data.fill.enemy[0].when({level:2,depth:1,name:'cells'})).toBe(false);
  checkFloorData(data);
  data.fill.enemy[0].give={...c.foes[0],kind:'retired'};
  expect(()=>checkFloorData(data)).toThrow('enemy retired');
  const bad={...data,fill:{...data.fill,enemy:defaults.fill.enemy,draught:[{give:'pot',weight:1}]}};
  expect(()=>checkFloorData(bad as unknown as typeof defaults)).toThrow('draught pot');
});
it('reports empty gear tiers without rejecting the fallback',()=>{
  const c=fresh();
  for(const d of Object.values(c.items))if(d.tier===4)d.tier=3;
  checkCatalog(c);
  expect(emptyTiers(c)).toEqual([4]);
  expect(generate({s:1},withCatalog(defaults,c)).emergency).toBeFalsy();
});
it('retains complete floors, rejection history and random state in draw order',()=>{
  const data=withCatalog(defaults,snapshot(gameCatalog));
  for(let s=1;s<=200;s++){
    const a={s},b={s};
    deepStrictEqual(generate(a,data),generate(b,defaults),'seed '+s);
    expect(a).toEqual(b);
  }
});
it('isolates normal saves and re-freezes the running catalog across edits and reload',()=>{
  const catalog=fresh();
  catalog.foes[0].reach=29;catalog.items.ladle.atk=22;
  const run={name:'A',changes:{},reveal:false,catalog};
  const s=start(12,run);
  catalog.items.ladle.atk=99;catalog.foes[0].reach=1;
  const normal=createGame(12);
  expect(normal).not.toHaveProperty('catalog');
  expect(heroAtk(normal)).toBe(7);
  expect(seesSteps('rat')).toBe(8);
  let raw='';
  vi.stubGlobal('sessionStorage',{getItem:()=>raw,setItem:(_:string,v:string)=>{raw=v;}});
  try{
    store(run,s);
    const saved=restore()!;
    expect(saved.state).toEqual(s);
    for(const t of [s,saved.state,start(13,saved.run)]){
      expect(Object.isFrozen(t.catalog!.items.ladle)).toBe(true);
      expect(heroAtk(t)).toBe(28);
      expect(seesSteps('rat',t.catalog)).toBe(29);
    }
  }finally{vi.unstubAllGlobals();}
});
it('keeps the authored catalog in an emergency building',()=>{
  const c=fresh();
  c.foes=c.foes.filter(f=>f.kind!=='rat');
  for(const id of Object.keys(c.items))if(!protection(id)&&id!==c.mara.weapon)delete c.items[id];
  for(const t of c.lootTables)for(const id of Object.keys(t.entries))if(!c.items[id])delete t.entries[id];
  delete c.enemyTables[0].entries.rat;
  const data=withCatalog(defaults,c);
  const impossible={...data,floor:{...data.floor}};
  Object.assign(impossible.floor,{minRooms:100});
  const floor=generate({s:12},impossible);
  expect(floor.emergency).toBe(true);
  for(const r of floor.rooms)for(const id of r.loot)expect(c.items[id]).toBeDefined();
  expect(floor.groups.some(g=>g.foes.some(f=>f.kind==='rat'))).toBe(false);
});
