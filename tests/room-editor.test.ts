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
  book.create('Diners',{'mix.kitchen.weight':11});
  book.editThing(kitchen,{away:3,art:'cells'});
  book.rule('kitchen','closet',7);
  const copy=book.duplicate(kitchen,'Galley');
  const b=load();
  expect(b.problem).toBe('');
  expect(b.types.map(f=>useOf(f.changes,copy.key).weight)).toEqual([0,11]);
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
