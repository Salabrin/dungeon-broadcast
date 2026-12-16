import {it,expect} from 'vitest';
import {createHash} from 'node:crypto';
import {deepStrictEqual} from 'node:assert';
import {visible} from './visible';
import {gameCatalog,checkCatalog} from '../src/sim/catalog';
import {defaults,withCatalog} from '../src/sim/floorData';
import {generate} from '../src/sim/floorgen';
import {resolveSpots} from '../src/sim/layout';
import {createGame,advance,issue,searchPrice} from '../src/sim/game';
import {next} from '../src/sim/rng';
import {width} from '../src/sim/geometry';

it('preserves visible floors with P1.17 rounds and isolates spot chances from play and the visible deal',()=>{
  const c=structuredClone(gameCatalog);
  for(const r of c.rooms)for(const spot of r.spots)spot.chance=0;
  const empty=withCatalog(defaults,c);
  const lines:string[]=[];
  for(let s=1;s<=200;s++){
    const a={s},b={s},f=generate(a,defaults),none=generate(b,empty);
    const line=visible(f);
    lines.push(line);
    expect(visible(none)===line,'seed '+s).toBe(true);
    deepStrictEqual(a,b);
    deepStrictEqual(f.deal,none.deal);
    expect(none.rooms.every(r=>r.containers!.length===0)).toBe(true);
    for(const k of ['hiddenFinds','hiddenSupplies','hiddenDraughts','pouch','sparePickaxe'] as const){
      const t=none.hidden[k];
      expect(t.placed).toBe(0);
      if(t.asked)expect(t.cause).toMatch(/Free containers/);
    }
  }
  expect(createHash('sha256').update(lines.join('\n')).digest('hex'))
    .toBe('8f4e583e93e8644c4a7e0f645accd782e02295d65aa616a37802edad8bb7a904');
},20000);

it('resolves every width, including collisions at a wall, and rejects impossible layouts',()=>{
  const c=structuredClone(gameCatalog);
  for(const type of c.rooms){
    const density=type.spots.filter(x=>x.minWidth<=2).length;
    for(let w=1;w<=6;w++){
      const sample=resolveSpots(type.spots,w*4);
      expect(sample.length).toBe(Math.min(10,Math.floor(density*w/2)));
      expect(new Set(sample.map(x=>x.step)).size).toBe(sample.length);
    }
  }
  const type=c.rooms.find(r=>r.id==='plain room')!;
  type.spots=Array.from({length:3},(_,i)=>({...type.spots[0],place:0,id:i+1,minWidth:1,chance:100}));
  expect(resolveSpots(type.spots,4,23).map(x=>x.step)).toEqual([1,2,3]);
  type.spots.push({...type.spots[0],id:4});
  expect(()=>checkCatalog(c)).toThrow(/too many containers/);
});

it('accounts for every hidden item once, with a far spare, outside the gate hall, on seeds 1–200',()=>{
  for(let s=1;s<=200;s++){
    const f=generate({s},defaults),half=Math.max(...f.rooms.map(r=>r.depth))/2;
    const boxes=f.rooms.flatMap(r=>r.containers!);
    expect(boxes.length).toBe(new Set(boxes).size);
    for(const r of f.rooms){
      const steps=r.containerSteps;
      if(new Set(steps).size!==r.containers!.length||steps.some(x=>!Number.isInteger(x)||x<=0||x>=width(r)))
        throw Error('Bad steps on seed '+s+' room '+r.id);
      if(r.exit)expect(r.containers!.some(c=>c.holds)).toBe(false);
      if(r.containers!.some(c=>c.holds?.kind==='pickaxe'))expect(r.depth).toBeGreaterThan(half);
    }
    for(const [key,kind] of [['hiddenFinds','find'],['hiddenSupplies','supply'],['hiddenDraughts','draught'],
      ['pouch','pouch'],['sparePickaxe','pickaxe']] as const){
      const t=f.hidden[key];
      expect(boxes.filter(x=>x.holds?.kind===kind).length).toBe(t.placed);
      expect(t.placed).toBe(t.asked);
      expect(t.cause).toBe('');
    }
  }
},15000);

it('reserves always spots first, draws from their table and respects group and crate overrides',()=>{
  const c=structuredClone(gameCatalog);
  c.lootTables.push({id:'private',name:'Private',entries:{belt:1}});
  const type=c.rooms.find(t=>t.id==='plain room')!;
  type.canGroup=false;type.crates=3;
  for(const spot of type.spots){spot.always=true;spot.lootTable='private';}
  const d=withCatalog(defaults,c);
  let count=0;
  for(let s=1;s<=200;s++){
    const f=generate({s},d);
    let reserved=0;
    for(const r of f.rooms.filter(r=>r.name===type.id)){
      expect(f.groups.some(g=>g.home===r.id)).toBe(false);
      expect(r.supplies).toBe(3);
      for(const box of r.containers!){
        if(box.holds?.kind!=='find'||box.holds.item!=='belt'||box.holds.table!=='private')
          throw Error('Missing reserved piece on seed '+s);
        reserved++;
      }
    }
    expect(f.hidden.hiddenFinds.placed).toBe(Math.max(reserved,f.hidden.hiddenFinds.asked));
    count+=reserved;
  }
  expect(count).toBeGreaterThan(200);
},15000);

it.each([0,4,5,9,10])('charges one room and upgrades only on the same table at Searching %i',level=>{
  const c=structuredClone(gameCatalog);
  c.lootTables.push({id:'private',name:'Private',entries:{belt:1,apron:1}});
  const template=createGame(1,withCatalog(defaults,c));
  template.groups=[];delete template.hunchBatch;
  const h=template.hero,r=template.rooms[h.at];
  h.searchSkill=level;h.searchUses=10*level+9;
  r.containerSteps=[h.step];
  r.containers=[{spot:1,drawing:'crate',holds:{kind:'find',table:'private',item:'belt',tier:1}}];
  const chance=level===10?.30:level>=5?.15:0;
  const price=searchPrice(template);
  expect(price.cost).toBeCloseTo(8*(1-level*.03));
  expect(price.time).toBeCloseTo(6*(1-level*.03));
  let upgrades=0;
  for(let seed=1;seed<=50;seed++){
    const s=structuredClone(template);
    s.rng.s=seed;
    expect(issue(s,{type:'search',room:r.id})).toBeNull();
    expect(advance(s,price.time-.1).some(e=>e.type==='searched')).toBe(false);
    const events=advance(s,.2);
    const win=next({s:seed})<chance;
    if(win)upgrades++;
    expect(events.filter(e=>e.type==='loot').map(e=>e.item)).toEqual([win?'apron':'belt']);
    expect(s.hero.stamina).toBeCloseTo(h.stamina-price.cost);
    expect(s.hero.searchSkill).toBe(Math.min(level+1,10));
    expect(s.hero.searchUses).toBe(h.searchUses+1);
    expect(s.rooms[r.id].containers![0].holds).toBeUndefined();
  }
  if(chance)expect(upgrades).toBeGreaterThan(0);
});

it('searches a room with no containers at Mara’s feet, without granting items or practice',()=>{
  const s=createGame(2),h=s.hero,r=s.rooms[h.at];
  s.groups=[];delete s.hunchBatch;r.containers=[];r.containerSteps=[];h.step=1;
  const edge=s.edges.find(e=>e.a===r.id||e.b===r.id)!;
  const other=s.rooms[edge.a===r.id?edge.b:edge.a];s.passages=[{a:r.id,b:other.id,need:0,found:false}];
  expect(issue(s,{type:'search',room:r.id})).toBeNull();
  const events=advance(s,6);
  expect(events.some(e=>e.type==='passage')).toBe(true);
  expect(events.some(e=>e.type==='supplies'||e.type==='loot')).toBe(false);
  expect([h.step,h.searchUses]).toEqual([1,0]);
});
