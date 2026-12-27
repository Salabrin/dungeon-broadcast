import {expect,it} from 'vitest';
import {deepStrictEqual} from 'node:assert';
import {defaults,type FloorData} from '../src/sim/floorData';
import {generate} from '../src/sim/floorgen';
import {library,preview,saved} from '../src/dev/sets';
import {apply,type Changes} from '../src/dev/tuning';
import {decode,encode} from '../src/dev/exchange';
import {gameWeight,mix,mixId,resolveMix} from '../src/dev/mix';

function sameFloors(before:FloorData,after:FloorData){
  for(let s=1;s<=200;s++)deepStrictEqual(generate({s},after),generate({s},before),'seed '+s);
}
function load(changes:Changes,v=2){
  const f={name:'Saved',id:1,changes};
  const raw=v===1?{sets:[f],index:1}:{saved:[{name:'Standard floor',id:0,changes:{}},f],active:1,recovery:{}};
  const map=new Map([['floor-workbench-v'+v,JSON.stringify(raw)]]);
  return library({getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)});
}
// Independent A1 input fixtures use the simulation's own word lookup.
const withWord=(name:string,weight:keyof typeof defaults.weights)=>
  defaults.kinds.map(k=>k.name===name?{...k,weight}:k);
const cases:[string,Changes,FloorData][]=[
  ['game',{},defaults],
  ['word value',{'weights.common':5},{...defaults,weights:Object.assign({},defaults.weights,{common:5})}],
  ['room word',{'kinds.10.weight':'common'},{...defaults,kinds:withWord('kitchen','common')}],
  ['never',{'kinds.7.weight':'never'},{...defaults,kinds:withWord('bunk room','never')}],
  ['room and table',{'kinds.10.weight':'very rare','weights.very rare':1.3},
    {...defaults,kinds:withWord('kitchen','very rare'),weights:Object.assign({},defaults.weights,{'very rare':1.3})}]
];
for(const [name,changes,old] of cases)it('keeps every generated floor on seeds 1–200 for '+name,()=>{
  const f=load(changes).current();
  expect(load(changes,1).current().changes).toEqual(f.changes);
  expect(preview(f)).toBe(false);
  const values=resolveMix(f.changes);
  const data=apply(f.changes).data;
  const kinds=data.kinds.map(k=>k.weight===undefined?k:{...k,weight:Number(values[mixId(k.name)])});
  expect(kinds.filter(k=>typeof k.weight==='number')).toHaveLength(mix.size);
  sameFloors(old,{...data,kinds});
});
it('keeps a recovered A1 draft separate from saved, and writes only numeric wire weights',()=>{
  const f={name:'Kitchen',changes:{'kinds.10.weight':'common','weights.common':6},id:0};
  const book=library({getItem:k=>k.endsWith('v2')?JSON.stringify({saved:[f],active:0,recovery:{0:{'kinds.10.weight':'never'}}}):null,setItem:()=>{}});
  expect(book.current().draft[mixId('kitchen')]).toBe(0);
  const text=encode(saved(book.current()),'test');
  expect(text).toContain('kinds.10.weight = 6  # kitchen');
  expect(text).not.toMatch(/weights\.|mix\.|common/);
  expect(decode(text)).toEqual(saved(book.current()));
  expect(decode('Floor tuning · old\n"Kitchen"\nkinds.10.weight = "common"\nweights.common = 6').changes).toEqual(book.current().changes);
});
it('takes out and restores the game weight, including undo and identical 200 floors',()=>{
  const book=load({}),key=mixId('kitchen');
  book.edit(key,6);book.edit(key,0);
  expect(book.current().draft[key]).toBe(0);
  book.undo();expect(book.current().draft[key]).toBe(6);book.redo();
  book.edit(key,gameWeight('kitchen'));
  expect(book.current().draft).toEqual({});
  sameFloors(defaults,apply(book.current().draft).data);
  book.undo();expect(book.current().draft[key]).toBe(0);
});
it('validates mix limits and lets explicit numbers override old words',()=>{
  const id=mixId('kitchen');
  for(const v of [-.1,50.1,1.25,NaN,'unlisted'])expect(()=>apply({[id]:v})).toThrow();
  expect(apply({'weights.uncommon':6,'kinds.10.weight':.1}).changes[id]).toBe(.1);
  expect(apply({'weights.never':2,'kinds.10.weight':'never'}).changes[id]).toBe(2);
});
