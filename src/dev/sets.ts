import {apply,original,type Changes} from './tuning';
import type {Setting} from './words';
import {ui,sets} from './words';
import type {Preset} from './exchange';

export interface FloorType extends Preset {id:number; draft:Changes}
export interface Book {types:FloorType[];active:number}
const standard=():FloorType=>({name:ui.defaults,id:0,changes:{},draft:{}});
const read=(s:Preset,id:number,draft=s.changes):FloorType=>({
  id,name:id?String(s.name):ui.defaults,changes:apply(s.changes).changes,draft:apply(draft).changes
});
export const differences=(f:FloorType)=>[...new Set([...Object.keys(f.changes),...Object.keys(f.draft)])]
  .filter(k=>f.changes[k]!==f.draft[k]);
export const preview=(f:FloorType)=>differences(f).length>0;
export const saved=(f:FloorType):Preset=>({name:f.name,changes:{...f.changes}});
export function uniqueName(types:FloorType[],name:string){
  let value=name,i=2;
  while(types.some(f=>f.name===value))value=name+' '+i++;
  return value;
}
const key='floor-workbench-v3';
type StoragePort=Pick<Storage,'getItem'|'setItem'>;

// One atomic write. Only recovery contains unsaved edits. Earlier stores stay intact.
export function library(storage:StoragePort) {
  let book:Book={types:[standard()],active:0},problem='',next=1;
  try {
    const data=JSON.parse(storage.getItem(key)??storage.getItem('floor-workbench-v2')??'null');
    if(data) {
      const types:FloorType[]=data.saved.map((s:FloorType)=>read(s,s.id,data.recovery?.[s.id]));
      if(types[0]?.id!==0 || types.some(f=>!Number.isSafeInteger(f.id)) ||
        new Set(types.map(f=>f.id)).size!==types.length) throw Error();
      book={types,active:types.some(f=>f.id===data.active)?data.active:0};
    } else {
      const old=JSON.parse(storage.getItem('floor-workbench-v1')??'null');
      if(old) {
        const types=[standard()];
        for(const s of old.sets)types.push(read({...s,name:uniqueName(types,String(s.name))},types.length));
        book={types,active:types[old.index]?.id??0};
      }
    }
    next=1+Math.max(...book.types.map(f=>f.id));
  } catch {problem=sets.bad;}
  function persist() {
    if(problem===sets.bad) return;
    try {
      storage.setItem(key,JSON.stringify({active:book.active,
        saved:book.types.map(({id,name,changes})=>({id,name,changes})),
        recovery:Object.fromEntries(book.types.filter(preview).map(f=>[f.id,f.draft]))}));
      problem='';
    } catch {problem=sets.storage;}
  }
  const past:Book[]=[],future:Book[]=[];
  const current=()=>book.types.find(f=>f.id===book.active)!;
  // A pointer drag may preview many values, but Undo should reverse the gesture.
  let checkpoint=0,drag:object|undefined;
  function commit(after:Book,gesture?:object) {
    if(!gesture||gesture!==drag){
      checkpoint++;
      past.push(book);if(past.length>100) past.shift();
    }
    drag=gesture;
    future.length=0;book=after;persist();
  }
  function update(f:FloorType,gesture?:object) {
    commit({...book,types:book.types.map(x=>x.id===f.id?f:x)},gesture);
  }
  function create(name:string,changes:Changes,restore=false) {
    const f=read({name,changes},next++);
    const types=book.types.map(x=>restore&&x.id===book.active?{...x,draft:x.changes}:x);
    commit({types:[...types,f],active:f.id});
  }
  function travel(from:Book[],to:Book[]) {
    const target=from.pop();if(!target) return;
    drag=undefined;to.push(book);book=target;persist();
  }
  return {
    current,get checkpoint(){return checkpoint;},get types(){return book.types;},get problem(){return problem;},
    use(id:number){if(book.active!==id&&book.types.some(x=>x.id===id)){book={...book,active:id};persist();}},
    edit(id:string,value:Setting,gesture?:object){
      const f=current(),draft=apply({...f.draft,[id]:value}).changes;
      if((f.draft[id]??original(id))!==value) update({...f,draft},gesture);
    },
    save(f=current()){if(preview(f))update({...f,changes:f.draft});},
    discard(f=current()){if(preview(f))update({...f,draft:f.changes});},
    create,saveAs(name:string){create(name,current().draft,true);},
    rename(f:FloorType,name:string){if(f.id&&name!==f.name) update({...f,name});},
    remove(f:FloorType){if(f.id)commit({types:book.types.filter(x=>x.id!==f.id),active:f.id===book.active?0:book.active});},
    undo:()=>travel(past,future),redo:()=>travel(future,past),
    get canUndo(){return !!past.length;},get canRedo(){return !!future.length;}
  };
}
export type Library=ReturnType<typeof library>;
