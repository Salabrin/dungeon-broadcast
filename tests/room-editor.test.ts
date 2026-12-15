import {createGame} from '../src/sim/game';
import {it,expect} from 'vitest';
import {library} from '../src/dev/sets';
import {ref} from '../src/dev/libraryContent';
import {apply} from '../src/dev/tuning';
import {generate} from '../src/sim/floorgen';
import {roomById} from '../src/sim/catalog';

function setup(){
  const data=new Map<string,string>();
  const load=()=>library({getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)});
  return {book:load(),load};
}
const kitchen=ref(1,'kitchen');
const census=(d:ReturnType<typeof apply>['data'])=>Array.from({length:200},(_,i)=>generate({s:i+1},d));
it('measures each size and placement edit on the same 200 seeds and refuses an impossible size',()=>{
  const {book,load}=setup();
  const count=()=>census(apply({},book.live).data).map(f=>f.rooms.filter(r=>r.name==='kitchen').length);
  const before=count();
  for(const patch of [{width:[3,4]},{width:[2,3]},{height:[1,2]},{height:[2,3]},{deadEnd:true},{away:8}]){
    book.editThing(kitchen,patch);
    expect(count(),JSON.stringify(patch)).not.toEqual(before);
    book.discardThing(kitchen);
  }
  book.editThing(kitchen,{away:4});
  expect(()=>book.editThing(kitchen,{height:[11,12]})).toThrow('fits no box');
  expect(roomById('kitchen',load().live)?.away).toBe(4);
  expect(roomById('kitchen',load().content)?.away).toBe(0);
  book.saveThing(kitchen);expect(book.pending).toHaveLength(0);
  book.undo();expect(book.pending).toHaveLength(1);book.redo();expect(book.pending).toHaveLength(0);
},30000);
it('owns each undirected rule once across both sheets, reload and Save',()=>{
  const {book,load}=setup();
  const before=census(apply({},book.live).data);
  book.rule('kitchen','closet',0);
  expect(load().unsaved).toBe(1);
  const after=census(apply({},book.live).data);
  const joins=(a:typeof after)=>a.flatMap(f=>f.edges.filter(e=>[f.rooms[e.a].name,f.rooms[e.b].name].sort().join()==='closet,kitchen')).length;
  expect(joins(before)).toBeGreaterThan(0);expect(joins(after)).toBe(0);
  book.saveThing(ref(1,'closet'));expect(book.unsaved).toBe(0);
  book.rule('closet','kitchen',6);expect(book.unsaved).toBe(1);
  book.discardThing(kitchen);expect(book.unsaved).toBe(0);
  book.rule('closet','kitchen');book.saveThing(kitchen);
  expect(book.content.pairs).toHaveLength(9);
},15000);
import {useOf} from '../src/dev/roomUse';
it('keeps the placement shared while counts and weights stay local',()=>{
  const {book}=setup();
  book.create('Diners',{'mix.kitchen.weight':11,'kinds.2.max':4});
  book.editThing(kitchen,{away:4});book.saveThing(kitchen);
  expect(book.types.map(f=>useOf(f.changes,'kitchen').weight)).toEqual([4,11]);
  expect(book.types.map(f=>useOf(f.changes,'store room').hi)).toEqual([2,4]);
  for(const f of book.types)expect(apply(f.changes,book.live).data.kinds[10].away).toBe(4);
});
import {table} from '../src/dev/contentTable';
it('sorts the Browser without sorting the catalog or changing a draw',()=>{
  const {book}=setup(),source=JSON.stringify(book.live);
  const floors=()=>census(apply({},book.live).data).map(f=>JSON.stringify(f));
  const before=floors();
  for(let i=0;i<5;i++)for(const direction of [1,-1])
    expect(table(book.live,1,1,i,direction,book.types).rows).toHaveLength(17);
  expect(JSON.stringify(book.live)).toBe(source);
  expect(floors()).toEqual(before);
},15000);
it('saves a room copy, source rules and a single mix link atomically',()=>{
  const {book,load}=setup();
  book.create('Diners',{'mix.kitchen.weight':11,'mix.kitchen.max':3});
  book.editThing(kitchen,{away:3,art:'cells'});
  book.rule('kitchen','closet',7);
  const copy=book.duplicate(kitchen,'Galley');
  const b=load();
  expect(b.problem).toBe('');
  expect(b.types.map(f=>useOf(f.changes,copy.key).weight)).toEqual([0,11]);
  expect(useOf(b.types[1].changes,copy.key)).toMatchObject({lo:0,hi:3});
  b.edit('mix.'+copy.key+'.min',1);b.save();
  const other=b.duplicate(copy,'Dining car');
  expect(useOf(b.current().changes,other.key)).toMatchObject({weight:11,lo:1,hi:3});
  expect(roomById(copy.key,b.content)).toMatchObject({away:3,art:'cells',name:'Galley'});
  expect(b.content.pairs).toContainEqual([copy.key,'closet',7]);
  expect(b.content.pairs).toContainEqual([copy.key,copy.key,'never']);
  expect(book.unsaved).toBe(0);
  const sample=()=>census(apply(book.current().draft,book.live).data).map(f=>JSON.stringify(f));
  const made=sample();expect(made.some(f=>f.includes(copy.key))).toBe(true);
  book.renameThing(copy,'Canteen');expect(sample()).toEqual(made);
  book.undo();book.undo();expect(roomById(copy.key,book.live)).toBeUndefined();
},15000);
import {roomProtection} from '../src/sim/roomTypes';
it('protects the six roles and redirects dependencies in both histories without disturbing cast order',()=>{
  const {book}=setup();
  for(const id of ['start room','gate hall','sealed room','store room','plain room','shaft']){
    expect(roomProtection(id)).toBeTruthy();
    expect(()=>book.deleteThing(ref(1,id))).toThrow(roomProtection(id));
  }
  const sample=()=>census(apply(book.current().draft,book.live).data).map(f=>JSON.stringify(f));
  const before=sample(),copy=book.duplicate(kitchen,'Galley');
  book.deleteThing(copy,'kitchen');expect(sample()).toEqual(before);
  book.undo();book.create('Diners',{'mix.pantry.weight':0});
  book.deleteThing(kitchen,'pantry');
  for(const f of book.types){
    const data=apply(f.draft,book.live).data;
    expect(data.kinds.some(k=>k.name==='kitchen')).toBe(false);
    expect(useOf(f.draft,'pantry').weight).toBeGreaterThan(0);
    expect(data.pairs.some(([a,b])=>[a,b].includes('kitchen'))).toBe(false);
  }
},15000);
import {decode} from '../src/dev/exchange';
import {gameCatalog} from '../src/sim/catalog';
for(const [key,value] of [['kinds.10.width.0',3],['kinds.10.deadEnd',true],['pairs.0.2',11]] as const){
  it('keeps the 200 casts in old stores and pasted text for '+key,()=>{
    const changes={[key]:value};
    const saved=[{name:'Standard floor',id:0,changes:{}},{name:'Old words',id:1,changes}];
    const loaded=library({getItem:k=>k.endsWith('v4')?JSON.stringify({saved,active:1}):null,setItem(){}});
    const pasted=setup().book;
    pasted.importType('Old words',decode('Floor tuning · old\n"Old words"\n'+key+' = '+value));
    const old=census(apply(changes).data);
    for(const b of [loaded,pasted]){
      expect(b.problem).toBe('');
      expect(b.live.rooms.some(r=>r.name==='kitchen · Old words')).toBe(true);
      expect(b.live.rooms.find(r=>r.name==='kitchen · Old words')!.spots).toEqual(roomById('kitchen',gameCatalog)!.spots);
      const casts=census(apply(b.current().changes,b.live).data);
      const aliases=new Map(b.live.rooms.filter(r=>r.id.startsWith('room')).map(r=>[r.id,r.art]));
      casts.forEach((f,i)=>{
        for(const r of f.rooms)r.name=aliases.get(r.name)??r.name;
        expect(JSON.stringify(f)).toBe(JSON.stringify(old[i]));
      });
      expect(b.types[0].changes).toEqual({});
      expect(roomById('kitchen',b.live)).toEqual(roomById('kitchen',gameCatalog));
    }
  },20000);
}
it('accounts for settings on code-owned roles that cannot become ordinary copies',()=>{
  const {book,load}=setup();
  book.importType('Legacy',decode('Floor tuning · old\n"Legacy"\nkinds.3.deadEnd = false'));
  expect(load().current().stale).toEqual(['sealed room · kinds.3.deadEnd = false']);
});
import {roomProblems} from '../src/dev/roomUse';
it('lists unused types and distinguishes local layout conflicts from impossible catalog sizes',()=>{
  const {book}=setup(),made=book.duplicate(kitchen,'Wide');
  book.editThing(made,{width:[6,6]});
  for(let i=0;i<4;i++)book.edit('plans.'+i+'.give.widths.4.weight',0);
  expect(roomProblems(book)).toContainEqual({id:made.key,message:'Fits no box on Standard floor'});
  const data=apply(book.current().draft,book.live).data;
  expect(createGame(1,data).rooms.map(r=>r.name)).toEqual(generate({s:1},data).rooms.map(r=>r.name));
  book.edit('mix.'+made.key+'.weight',0);
  expect(roomProblems(book)).toEqual([{id:made.key,message:'No floor type uses this room'}]);
});
import {encode} from '../src/dev/exchange';
it('copies only saved room and rule values, including new ids, removed ids and draw order',()=>{
  const {book}=setup(),made=book.duplicate(kitchen,'Galley');
  book.deleteThing(ref(1,'closet'),'kitchen');
  book.rule(made.key,'pantry',13);book.saveThing(made);
  book.rule(made.key,'pantry',17);book.editThing(made,{name:'Draft'});
  const text=encode(book.current(),'test',book.content);
  expect(text).not.toContain('Draft');
  const b=setup().book;
  b.importType('Copied',decode(text));
  expect(b.content).toEqual(book.content);
  expect(census(apply(b.current().draft,b.live).data).map(f=>JSON.stringify(f)))
    .toEqual(census(apply(book.current().changes,book.content).data).map(f=>JSON.stringify(f)));
  expect(()=>decode(text+'\ncatalog.pairs = []')).toThrow();
  expect(()=>decode(text.replace('catalog v3','catalog v1'))).toThrow();
},15000);
it('pastes a content-only catalog without making or switching floors and can undo',()=>{
  const {book}=setup();
  book.editThing(kitchen,{away:6});book.saveThing(kitchen);
  const b=setup().book;
  b.importType('Ignore',decode(encode(book.current(),'test',book.content)));
  expect(b.types.length).toBe(1);expect(b.content).toEqual(book.content);
  b.undo();expect(b.content).toEqual(gameCatalog);
});
import {openings} from '../src/dev/roomMap';
it('puts each way and hidden passage on both bounding edges, with the correct target',()=>{
  for(const f of census(apply({}).data)){
    const ways=f.rooms.flatMap(r=>openings(f,r,gameCatalog));
    expect(ways.length).toBe(2*(f.edges.length+f.passages.length));
    expect(ways.every(a=>a.x>=0&&a.x<=100&&a.y>=0&&a.y<=100&&
      [a.x,a.y].some(n=>n===0||n===100)&&a.label.includes(a.to.name))).toBe(true);
  }
});
it('keeps made rooms and draft rules when v1 text only supplies enemies and floor weights',()=>{
  const {book}=setup(),copy=book.duplicate(kitchen,'Galley');
  book.rule(copy.key,'closet',4);
  const text='Floor tuning · old · catalog v1\n"Older"\ncatalog.foes.rat.hp = 1.25\nkinds.10.weight = 8';
  book.importType('Older',decode(text));
  expect(book.live.foes[0].hp).toBe(1.25);
  expect(roomById(copy.key,book.content)?.name).toBe('Galley');
  expect(book.live.pairs).toContainEqual([copy.key,'closet',4]);
  expect(book.types.map(f=>useOf(f.changes,copy.key).weight)).toEqual([4,0]);
});
it('resolves old neighbour indexes before consulting an edited rule list',()=>{
  const {book}=setup();
  book.rule('cells','dining hall');book.rule('great hall','dining hall');book.saveThing(ref(1,'dining hall'));
  book.importType('Old',decode('Floor tuning · old\n"Old"\npairs.8.2 = 5'));
  const ids=book.live.rooms.filter(r=>r.name.endsWith(' · Old')).map(r=>r.id);
  expect(book.live.pairs.some(([a,b,v])=>ids.includes(a)&&ids.includes(b)&&v===5)).toBe(true);
});
