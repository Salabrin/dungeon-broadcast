import {it,expect} from 'vitest';
import {library} from '../src/dev/sets';
import {ref} from '../src/dev/libraryContent';
import {fields} from '../src/dev/contentFields';
import {start} from '../src/dev/run';
import {createGame,issue,heroAtk,heroDef,perception,staminaLimit,slotFor,advance,grant,footprint} from '../src/sim';
import {apply} from '../src/dev/tuning';
import {generate} from '../src/sim/floorgen';

function setup(){
  const store=new Map<string,string>();
  const load=()=>library({getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)});
  return {book:load(),load};
}
const cleaver=ref(3,'cleaver');
it('edits one thing at a time, rejects split shapes and plays a made piece in draw order',()=>{
  const {book,load}=setup();
  book.editThing(cleaver,{atk:19});
  book.editThing(ref(3,'pot'),{def:8});
  expect(()=>book.editThing(cleaver,{shape:[[0,0],[1,1]]})).toThrow('connected');
  expect(book.live.items.cleaver.shape).toHaveLength(3);
  expect(load().live.items.cleaver.atk).toBe(19);
  expect(load().content.items.cleaver.atk).toBe(3);
  const copy=book.duplicate(cleaver,'Star');
  expect(book.live.items.cleaver.atk).toBe(3);
  expect(load().content.items[copy.key].atk).toBe(19);
  expect(book.pending.map(x=>x.key)).toEqual(['pot']);
  // Check a weighted draw as well as the guaranteed first find. The new deal
  // reserves the nearest three rooms before any random free finds.
  const data=apply({},book.live).data;
  expect(generate({s:3},data).deal.pieces.some(p=>!p.near&&p.piece===copy.key)).toBe(true);
  const s=createGame(121,{...data,budget:{...data.budget,near:[copy.key,'pot','vest']}});
  expect(issue(s,{type:'go',room:5},[])).toBeFalsy();
  advance(s,8);
  const item=s.hero.items.find(x=>x.def===copy.key)!;
  expect(issue(s,{type:'wear',item:item.id},[])).toBeFalsy();
  expect(heroAtk(s)).toBe(25);
  book.undo();expect(book.live.items[copy.key]).toBeUndefined();
  book.redo();expect(book.live.items[copy.key].art).toBe('cleaver');
});
it('observes every equipment field through the pack, the generator or a worn stat',()=>{
  const {book}=setup();
  const tier=ref(3,'shovel'),tool=ref(3,'pickaxe');
  const seen=new Set<string>();
  for(const key of Object.keys(book.live.items))for(const f of fields(book.live,ref(3,key)))seen.add(f.key);
  const check=(key:string)=>expect(seen.delete(key),key).toBe(true);
  const play=()=>start(12,{name:'A',changes:{},catalog:book.live,reveal:false});
  const seed=()=>JSON.stringify(generate({s:12},apply({},book.live).data));
  const before=seed();
  book.editThing(tier,{tier:4});expect(seed()).not.toBe(before);check('tier');
  book.editThing(tool,{uses:18});expect(grant(play(),'pickaxe').usesLeft).toBe(18);check('uses');
  book.editThing(cleaver,{slot:'head'});const test=play();
  expect(slotFor(test,grant(test,'cleaver'))).toBe('head');check('slot');
  book.editThing(cleaver,{slot:'weapon',hands:2,atk:12,def:13,stamina:14,sight:15,shape:[[0,0]]});
  const s=play();
  for(const def of ['shield','cleaver'])issue(s,{type:'wear',item:grant(s,def).id},[]);
  expect(s.hero.items.find(i=>i.def==='shield')?.place.type).toBe('pack');check('hands');
  expect(footprint('cleaver',0,s.catalog)).toEqual([[0,0]]);
  expect(heroAtk(s)).toBe(18);check('atk');
  expect(heroDef(s)).toBe(13);check('def');
  expect(staminaLimit(s)).toBe(114);check('stamina');
  expect(perception(s)).toBe(17);check('sight');
  expect([...seen]).toEqual([]);
});
import {edgeStep} from '../src/sim';
import {makeFoe} from '../src/sim/fill';
import {seesSteps} from '../src/sim/sight';
import {readLevel} from '../src/sim/living';
it('uses every enemy line in generation, reading and pursuit',()=>{
  const {book}=setup(),rat=ref(2,'rat');
  const edits={hp:1.25,atk:2,behaviour:'hunt',reach:31,difficulty:20,opensDoors:true,flies:true,dropsAnyway:false,minLevel:2,maxLevel:4};
  expect(fields(book.live,rat).map(f=>f.key).sort()).toEqual(Object.keys(edits).sort());
  book.editThing(rat,edits);
  const row=apply({},book.live).data.fill.enemy[0];
  expect([1,2,4,5].map(level=>row.when!({level,depth:0,name:''}))).toEqual([false,true,true,false]);
  expect(makeFoe(row.give,2,1,book.live)).toMatchObject({hp:33,atk:10});
  expect(seesSteps('rat',book.live)).toBe(31);
  for(let seed=1;seed<=200;seed++){
    const s=start(seed,{name:'Rat',changes:{},catalog:book.live,reveal:false});
    const g=s.groups.find(g=>g.foes[0].kind==='rat');
    if(!g)continue;
    expect(g.behaviour).toBe('hunt');
    const e=s.edges.find(e=>e.kind==='door'&&e.door)!;
    const a=s.rooms[e.a],b=s.rooms[e.b];
    expect(readLevel(s,b,g.foes[0])).toBeNull();
    s.edges=[e];s.groups=[g];a.camp=b.camp=false;
    s.hero.at=a.id;s.hero.step=edgeStep(a,b);e.door!.state='shut';
    Object.assign(g,{at:b.id,home:b.id,from:b.id,hunting:true,trail:a.id,due:0,stroll:undefined});
    g.foes.forEach(f=>f.step=edgeStep(b,a));
    advance(s,.1);expect(e.door!.state).toBe('open');return;
  }
  throw Error('No rat on 200 floors');
});

import {maxHp,maxStamina,xpNeed} from '../src/sim/rules';
it('measures the complete Mara and enemy base sheets at levels 1 and 3',()=>{
  const {book}=setup();
  const mara=ref(4,'mara'),enemy=ref(5,'enemy');
  const a={hp:43,hpStep:10,stamina:75,staminaStep:7,xp:15,xpStep:41,supplies:15,weapon:'cleaver'};
  const b={hp:20,hpStep:6,atk:4,atkStep:2.5,xp:25,xpStep:7,groupShare:.5};
  expect(fields(book.live,mara).map(f=>f.key)).toEqual(Object.keys(a));
  expect(fields(book.live,enemy).map(f=>f.key)).toEqual(Object.keys(b));
  book.editThing(mara,a);book.editThing(enemy,b);
  const c=book.live;
  expect([1,3].map(l=>[maxHp(l,c),maxStamina(l,c),xpNeed(l,c)])).toEqual([[53,75,56],[73,89,138]]);
  const s=start(1,{name:'Lines',changes:{},catalog:c,reveal:false});
  expect(s.hero.supplies).toBe(15);expect(heroAtk(s)).toBe(9);
  expect([1,3].map(l=>makeFoe(c.foes[1],l,c.enemy.groupShare,c))).toMatchObject([{hp:13,atk:6.5,xp:16},{hp:19,atk:11.5,xp:23}]);
  book.saveThing(mara);expect(book.pending.map(s=>s.key)).toEqual(['enemy']);
});
import {gameCatalog,protection} from '../src/sim/catalog';
import {records} from '../src/dev/libraryContent';
it('keeps protected ids and repairs Mara and all floor types together on delete',()=>{
  const {book,load}=setup();
  const fixed=['pouch','pickaxe','health','tonic','cleaver','pot','vest','gatekeeper',
    ...Object.values(gameCatalog.items).filter(i=>i.giftTier).map(i=>i.id)];
  for(const s of records(gameCatalog).filter(s=>fixed.includes(s.key))){
    expect(protection(s.key)).toBeTruthy();
    expect(()=>book.deleteThing(s)).toThrow(protection(s.key));
  }
  const ladle=ref(3,'ladle');
  expect(()=>book.deleteThing(ladle)).toThrow('weapon');
  book.deleteThing(ladle,'cleaver');expect(load().content.mara.weapon).toBe('cleaver');
  book.undo();expect(book.content.mara.weapon).toBe('ladle');
  book.create('Second',{});
  book.deleteThing(ref(2,'rat'),'squatter');
  const saved=load();
  expect(saved.types).toHaveLength(2);
  for(const f of saved.types)expect(apply(f.changes,saved.content).data.fill.enemy.map(e=>e.give.kind)).not.toContain('rat');
});
it('preserves order and every floor on rename and after deleting both copies',()=>{
  const {book}=setup(),rat=ref(2,'rat');
  function floors(){
    const d=apply({},book.live).data;
    return Array.from({length:200},(_,i)=>JSON.stringify(generate({s:i+1},d)));
  }
  const original=floors();
  book.renameThing(rat,'Plague rat');book.renameThing(cleaver,'Star');
  expect(floors()).toEqual(original);
  const weapon=book.duplicate(cleaver,'Moon',false),foe=book.duplicate(rat,'Tiny',false);
  book.renameThing(foe,'Tiny II');
  expect(book.content.foes.at(-1)).toMatchObject({kind:foe.key,art:'rat',name:'Tiny II'});
  expect(apply({},book.live).data.fill.enemy.at(-1)?.weight).toBe(1);
  book.deleteThing(weapon);book.deleteThing(foe,'rat');
  expect(floors()).toEqual(original);
},20000);
import {decode} from '../src/dev/exchange';
import {sets} from '../src/dev/words';
it('migrates positional weights and keeps overrides on surviving ids after deleting a neighbour',()=>{
  const {book,load}=setup();
  const f=book.duplicate(ref(2,'bat'),'Bat copy');
  book.edit('enemy.'+f.key+'.weight',15);book.save();
  book.edit('enemy.bat.weight',7);
  book.deleteThing(ref(2,'rat'),'squatter');
  const restored=load(),changes=restored.current().draft;
  expect(changes).toEqual({'enemy.bat.weight':7,['enemy.'+f.key+'.weight']:15});
  const rows=apply(changes,restored.live).data.fill.enemy;
  expect(rows.find(r=>r.give.kind==='bat')!.weight).toBe(7);
  expect(rows.at(-1)!.weight).toBe(15);
  expect(()=>apply({'enemy.rat.weight':2},restored.live)).toThrow('enemy.rat.weight');
});
it('reads P1.9–11 stores and positional text with identical draws on 200 seeds',()=>{
  const changes={'fill.enemy.1.weight':9};
  const text=decode(sets.format+' · old\n"old"\nfill.enemy.1.weight = 9');
  const original=apply({}).data;
  const old={...original,fill:{...original.fill,enemy:original.fill.enemy.map((e,i)=>i===1?{...e,weight:9}:e)}};
  const configs=[apply(text.changes).data];
  for(const v of [1,2,3]){
    const preset={name:'old',changes,id:0};
    const data=v===1?{sets:[preset],index:1}:{saved:[preset],active:0};
    const lib=library({getItem:k=>k==='floor-workbench-v'+v?JSON.stringify(data):null,setItem(){}});
    const id=lib.current().changes['budget.enemyTable'];
    expect(lib.current().changes).toEqual({'budget.enemyTable':id});
    const entries=lib.live.enemyTables.find(t=>t.id===id)!.entries;
    expect(Object.fromEntries(Object.entries(entries).filter(([,v])=>v!==1).map(([k,v])=>['enemy.'+k+'.weight',v]))).toEqual({'enemy.squatter.weight':9});
    configs.push(apply(lib.current().changes,lib.live).data);
  }
  for(let seed=1;seed<=200;seed++){
    const expected=JSON.stringify(generate({s:seed},old));
    for(const d of configs)expect(JSON.stringify(generate({s:seed},d))).toBe(expected);
  }
},30000);
it('refuses invalid recovery with the reason and keeps the saved library in use',()=>{
  const saved=structuredClone(gameCatalog);saved.items.ladle.atk=9;
  const draft=structuredClone(saved);draft.mara.weapon='missing';
  const data={saved:[{id:0,changes:{}}],content:saved,contentRecovery:draft};
  const lib=library({getItem:()=>JSON.stringify(data),setItem(){throw Error('Must retain the damaged record');}});
  expect(lib.problem).toContain('starting weapon');
  expect(lib.live.items.ladle.atk).toBe(9);
  expect(lib.live.mara.weapon).toBe('ladle');
  expect(lib.pending).toEqual([]);
});
it('refuses a single-record save that would invalidate another draft',()=>{
  const {book}=setup();
  book.editThing(ref(4,'mara'),{weapon:'cleaver'});
  const ladle=ref(3,'ladle');
  book.editThing(ladle,{slot:'head'});
  expect(()=>book.saveThing(ladle)).toThrow('weapon');
  expect(book.content.items.ladle.slot).toBe('weapon');
  book.saveThing(ref(4,'mara'));book.saveThing(ladle);
  expect(book.content.items.ladle.slot).toBe('head');
});
import {encode} from '../src/dev/exchange';
it('exchanges saved values by id, copies in full, deletions and draw order with CLI data',()=>{
  const {book}=setup();
  const foe=book.duplicate(ref(2,'rat'),'Tiny #1'),gear=book.duplicate(cleaver,'Moon');
  book.editThing(ref(4,'mara'),{weapon:gear.key});book.saveThing(ref(4,'mara'));
  book.deleteThing(ref(2,'squatter'),'rat');
  book.editThing(cleaver,{atk:19});book.saveThing(cleaver);book.editThing(cleaver,{atk:26});
  book.edit('enemy.'+foe.key+'.weight',15);book.save();
  const raw=encode(book.current(),'test',book.content);
  expect(raw).toContain('catalog.items.cleaver.atk = 19');
  expect(raw).toContain('catalog.foes.squatter = null');
  expect(raw).toContain('enemy.'+foe.key+'.weight = 15');
  const target=setup().book;
  target.importType('Imported',decode(raw));
  expect(target.content).toEqual(book.content);
  expect(target.content.items.cleaver.atk).toBe(19);
  const a=apply(book.current().changes,book.content).data,b=apply(target.current().changes,target.live).data;
  for(let seed=1;seed<=200;seed++)expect(JSON.stringify(generate({s:seed},b))).toBe(JSON.stringify(generate({s:seed},a)));
  for(const bad of [raw.replace('catalog v4','catalog v5'),raw+'\ncatalog.items.__proto__.atk = 9',
    raw+'\ncatalog.foes.rat.hp = 0',raw+'\ncatalog.items.missing.tier = 4',raw+'\ncatalog.items.cleaver.atk = 5']){
    expect(()=>target.importType('Bad',decode(bad))).toThrow();
    expect(target.content).toEqual(book.content);
  }
  target.undo();expect(target.content).toEqual(gameCatalog);
},20000);
import {table} from '../src/dev/contentTable';
it('sorts both tables at each column without touching the draw order',()=>{
  const c=structuredClone(gameCatalog);
  const data=apply({},c).data;
  const sample=()=>Array.from({length:200},(_,i)=>JSON.stringify(generate({s:i+1},data)));
  const original=sample(),source=JSON.stringify(c);
  for(const category of [2,3]){
    table(c,category,2).headings.forEach((_,index)=>{
      for(const sign of [1,-1])expect(table(c,category,2,index,sign).rows.length).toBe(category===2?9:35);
    });
  }
  expect(JSON.stringify(c)).toEqual(source);
  expect(sample()).toEqual(original);
},20000);
it('refuses values above the new field ranges or between steps without publishing a draft',()=>{
  const {book}=setup();
  for(const [s,patch] of [[cleaver,{atk:51}],[ref(2,'rat'),{hp:5.01}],[ref(2,'rat'),{atk:.125}],
    [ref(4,'mara'),{supplies:31}],[ref(5,'enemy'),{xpStep:101}]] as const){
    const live=book.live;
    expect(()=>book.editThing(s,patch)).toThrow('in steps of');
    expect(book.live).toBe(live);expect(book.unsaved).toBe(0);
  }
});

it('restores movement on old sheets and keeps explicit edits in saved text and tuned play',()=>{
  const old=structuredClone(gameCatalog);
  for(const f of old.foes){delete f.flies;delete f.dropsAnyway;}
  let raw=JSON.stringify({content:old,saved:[setup().book.current()],active:0});
  const load=()=>library({getItem:()=>raw,setItem:(_,v)=>{raw=v;}});
  const book=load(),bat=ref(2,'bat');
  expect(book.content.foes.filter(f=>f.flies).map(f=>f.kind)).toEqual(['bat']);
  expect(book.content.foes.filter(f=>f.dropsAnyway).map(f=>f.kind)).toEqual(['rat','hound']);
  expect(()=>book.editThing(bat,{flies:1})).toThrow();
  const rat=ref(2,'rat');
  book.editThing(rat,{flies:true});
  expect(book.pending).toEqual([rat]);
  book.editThing(rat,{flies:false});
  expect(book.pending).toEqual([]);
  expect(load().pending).toEqual([]);
  book.editThing(bat,{flies:false,dropsAnyway:true});
  expect(encode(book.current(),'test',book.content)).not.toContain('catalog.foes.bat.flies');
  book.saveThing(bat);
  const saved=load().content;
  expect(saved.foes.find(f=>f.kind==='bat')).toMatchObject({flies:false,dropsAnyway:true});
  const other=setup().book;
  other.importType('Landed',decode(encode(book.current(),'test',saved)));
  const tuned=start(6,{name:'Landed',changes:{},catalog:other.live,reveal:false});
  expect(tuned.catalog!.foes.find(f=>f.kind==='bat')).toMatchObject({flies:false,dropsAnyway:true});
});
