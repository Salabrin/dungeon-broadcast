import assert from 'node:assert/strict';
import {library,preview,saved} from '../src/dev/sets';
import {decode,encode} from '../src/dev/exchange';

import {it} from 'vitest';
import {resolveRoom} from '../src/dev/navigation';
import {sections} from '../src/dev/controls';
import {descriptions} from '../src/dev/words';

const id='plans.1.weight',old={name:'Deep',changes:{[id]:2}};
it('migrates, recovers, saves, discards and undoes floor type edits and library changes',()=>{
  const data=new Map([['floor-workbench-v1',JSON.stringify({sets:[old],index:1})]]);
  const storage={getItem:(k:string)=>data.get(k)??null,setItem:(k:string,v:string)=>data.set(k,v)};
  let book=library(storage);
  assert.deepEqual(saved(book.current()),old);
  book.edit(id,3);
  assert.deepEqual(JSON.parse(data.get('floor-workbench-v4')!).saved[1].changes,old.changes);
  book=library(storage);
  assert.equal(preview(book.current()),true);
  assert.equal(book.current().draft[id],3);
  assert.deepEqual(decode(encode(saved(book.current()),'test')),old);
  assert.deepEqual(decode('Floor tuning · old\n"Deep"\nplans.1.weight = 2'),old);
  book.discard();
  assert.deepEqual(book.current().draft,old.changes);
  book.undo();book.saveAs('Third');
  assert.equal(book.current().changes[id],3);
  assert.equal(preview(book.types[1]),false);
  book.undo();assert.equal(book.current().draft[id],3);
  book.redo();book.rename(book.current(),'Renamed');book.undo();
  assert.equal(book.current().name,'Third');
  book.remove(book.current());assert.equal(book.current().id,0);
  book.undo();assert.equal(book.current().name,'Third');
  book.redo();book.rename(book.current(),'Forbidden');book.remove(book.current());
  assert.equal(book.current().name,'Standard floor');
  assert.throws(()=>book.edit('floor.minRooms',50));
  assert.deepEqual(book.current().draft,{});
  book.edit(id,2);book.save();
  assert.deepEqual(library(storage).current().changes,old.changes);
  book.edit(id,1);assert.equal(preview(book.current()),true);
  book.undo();assert.equal(preview(book.current()),false);
  const drag={};
  book.edit(id,4,drag);book.edit(id,6,drag);book.edit(id,8,drag);
  book.undo();assert.equal(book.current().draft[id],2);
  book.redo();assert.equal(book.current().draft[id],8);
});

it('keeps or moves the selected type and explains a cleared selection',()=>{
  const a={name:'kitchen',id:1},b={name:'kitchen',id:2},c={name:'pantry',id:1};
  assert.deepEqual(resolveRoom([a,b],a),{selected:a,message:''});
  assert.deepEqual(resolveRoom([c,b],a).selected,b);
  assert.ok(resolveRoom([c,b],a).message);
  assert.equal(resolveRoom([c],a).selected,undefined);
  assert.ok(resolveRoom([c],a).message);
});

it('places every setting in exactly one section',()=>{
  const ids=[...sections().values()].flatMap(rows=>rows.flatMap(r=>r.fields.map(x=>x.id)));
  assert.equal(ids.filter(id=>id!=='budget.repeatDivisor').length,333);
  assert.equal(ids.filter(id=>id==='budget.repeatDivisor').length,1);
  assert.equal(ids.length,334);
  assert.deepEqual(ids.sort(),descriptions.map(d=>d.id).sort());
});

it('keeps duplicate imported names distinct without losing values',()=>{
  const repeated=library({getItem:k=>k==='floor-workbench-v1'?JSON.stringify({
    sets:[{...old,name:'Standard floor'},old,old],index:3
  }):null,setItem:()=>{}});
  assert.equal(new Set(repeated.types.map(t=>t.name)).size,4);
  assert.deepEqual(repeated.current().changes,old.changes);
});
