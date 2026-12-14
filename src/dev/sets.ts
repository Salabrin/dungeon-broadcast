import {checkEdit} from './contentFields';
import {hasLocal,migrateRooms} from './roomMigration';
import {mixId} from './mix';
import {useOf,dropRoom,replaceUse} from './roomUse';
import {ref} from './libraryContent';
import {roomById} from '../sim/catalog';
import {beside,replaceRules,ruleChanges} from './neighbours';
import {replaceEnemy} from './enemyWeights';
import {checkCatalog,upgrade,gameCatalog,type Catalog} from '../sim/catalog';
import {different,removeRecord,changed,copyOf,records,record,replaceRecord,title} from './libraryContent';
import type {Sheet} from './navigation';
import {apply,original,type Changes} from './tuning';
import type {Setting} from './words';
import {ui,sets} from './words';
import type {Preset,Imported} from './exchange';

export interface FloorType extends Preset {id:number; draft:Changes;stale?:string[]}
export interface Book {types:FloorType[];active:number;saved:Catalog;draft:Catalog}
const standard=():FloorType=>({name:ui.defaults,id:0,changes:{},draft:{}});
const read=(s:Preset & {stale?:string[]},id:number,draft=s.changes,c=gameCatalog,live=c):FloorType=>({
  ...(s.stale?{stale:s.stale}:{}),id,name:id?String(s.name):ui.defaults,changes:apply(s.changes,c).changes,draft:apply(draft,live).changes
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
const key='floor-workbench-v4';
type StoragePort=Pick<Storage,'getItem'|'setItem'>;

// One atomic write. Only recovery contains unsaved edits. Earlier stores stay intact.
export function library(storage:StoragePort) {
  let book:Book={types:[standard()],active:0,saved:gameCatalog,draft:gameCatalog},problem='',next=1,nextId=1;
  try {
    const data=JSON.parse(storage.getItem(key)??storage.getItem('floor-workbench-v3')??storage.getItem('floor-workbench-v2')??'null');
    if(data) {
      const saved=upgrade(data.content??gameCatalog),draft=upgrade(data.contentRecovery??saved);
      checkCatalog(saved);
      const types:FloorType[]=data.saved.map((s:FloorType)=>read(s,s.id,s.changes,saved));
      if(types[0]?.id!==0 || types.some(f=>!Number.isSafeInteger(f.id)) ||
        new Set(types.map(f=>f.id)).size!==types.length) throw Error();

      nextId=Number.isSafeInteger(data.nextId)?data.nextId:1;
      book={types,saved,draft:saved,active:types.some(f=>f.id===data.active)?data.active:0};
      checkCatalog(draft);
      if(records(saved).map(s=>s.key).join()!==records(draft).map(s=>s.key).join())throw Error('Draft ids differ');
      const recovered=types.map(f=>read(f,f.id,data.recovery?.[f.id],saved,draft));
      for(const f of recovered){apply(f.changes,draft);apply(f.draft,saved);}
      book={...book,draft,types:recovered};
    } else {
      const old=JSON.parse(storage.getItem('floor-workbench-v1')??'null');
      if(old) {
        const types=[standard()];
        for(const s of old.sets)types.push(read({...s,name:uniqueName(types,String(s.name))},types.length));
        book={...book,types,active:types[old.index]?.id??0};
      }
    }
    const migrated=migrateRooms(book);
    if(migrated!==book){
      validate(migrated);book=migrated;
    }
  } catch(error) {problem=sets.bad+' '+(error as Error).message;}
  next=1+Math.max(...book.types.map(f=>f.id));
  function persist() {
    if(problem.startsWith(sets.bad)) return;
    try {
      storage.setItem(key,JSON.stringify({active:book.active,nextId,content:book.saved,
        contentRecovery:book.draft===book.saved?undefined:book.draft,
        saved:book.types.map(({id,name,changes,stale})=>({id,name,changes,stale})),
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
    const f=read({name,changes},next++,changes,book.saved,book.draft);
    const types=book.types.map(x=>restore&&x.id===book.active?{...x,draft:x.changes}:x);
    commit({...book,types:[...types,f],active:f.id});
  }
  function travel(from:Book[],to:Book[]) {
    const target=from.pop();if(!target) return;
    drag=undefined;to.push(book);book=target;persist();
  }
  function validate(after:Book){
    checkCatalog(after.saved);checkCatalog(after.draft);
    for(const f of after.types){
      apply(f.changes,after.saved);
      apply(f.draft,after.draft);
      apply(f.changes,after.draft);apply(f.draft,after.saved);
    }
  }
  function publish(after:Book,gesture?:object){
    validate(after);commit(after,gesture);
  }
  function finish(s:Sheet,save:boolean){
    const key=save?'saved':'draft',target=structuredClone(book[key]);
    replaceRecord(target,save?book.draft:book.saved,s);
    if(s.category===1)replaceRules(target,save?book.draft:book.saved,s.key);
    publish({...book,[key]:target});
  }
  function nameCheck(name:string,s?:Sheet){
    if(!name.trim()||records(book.draft).some(r=>r.key!==s?.key&&title(book.draft,r)===name))throw Error('Choose a unique name.');
  }
  return {
    get live(){return book.draft;},get content(){return book.saved;},
    get pending(){return records(book.draft).filter(s=>changed(book.draft,book.saved,s).length);},
    get pendingRules(){return ruleChanges(book.draft,book.saved);},
    get unsaved(){return this.pending.length+this.pendingRules.length;},
    rule(a:string,b:string,n?:number){
      const draft=structuredClone(book.draft);
      draft.pairs=draft.pairs.filter(p=>beside(p,a)!==b);
      if(n!==undefined)draft.pairs.push([a,b,n===0?'never':n]);
      if(ruleChanges(draft,book.draft).length)publish({...book,draft});
    },
    editThing(s:Sheet,patch:object,gesture?:object){
      checkEdit(book.draft,s,patch);
      if(s.category===1&&'name' in patch)nameCheck(String(patch.name),s);
      const draft=structuredClone(book.draft);
      Object.assign(record(draft,s),patch);
      if(changed(draft,book.draft,s).length)publish({...book,draft},gesture);
    },
    saveThing:(s:Sheet)=>finish(s,true),discardThing:(s:Sheet)=>finish(s,false),
    duplicate(s:Sheet,name:string,asNew=true){
      nameCheck(name);
      const saved=structuredClone(book.saved),draft=structuredClone(book.draft);
      let id:string;
      if(s.category===1){
        do{id='room'+nextId++;}while(records(draft).some(r=>r.key===id));
        const source=asNew?draft:saved;
        const room={...structuredClone(roomById(s.key,source)!),id,name};
        const rules=source.pairs.filter(p=>beside(p,s.key)).map(([a,b,v]):Catalog['pairs'][number]=>
          [a===s.key?id:a,b===s.key?id:b,v]);
        if(asNew){replaceRecord(draft,saved,s);replaceRules(draft,saved,s.key);}
        for(const c of [saved,draft]){
          c.rooms.push(structuredClone(room));c.pairs.push(...structuredClone(rules));
        }
        const f=current(),use=useOf(asNew?f.draft:f.changes,s.key);
        const link={[mixId(id)]:use.weight||1};
        const types=book.types.map(x=>x===f?{...x,changes:{...x.changes,...link},draft:{...x.draft,...link}}:x);
        publish({...book,saved,draft,types});
        return ref(1,id);
      }
      do{id='custom'+nextId++;}while(records(draft).some(r=>r.key===id));
      const copy=copyOf(asNew?draft:saved,s,id,name);
      const source=asNew?draft:saved,target=asNew?saved:draft;
      if(asNew)replaceRecord(draft,saved,s);
      if(s.category===2)target.foes.push(structuredClone(source.foes.at(-1)!));
      else target.items[id]=structuredClone(source.items[id]);
      for(const c of [saved,draft]){
        const table=s.category===2?c.enemyTables[0]:c.lootTables[0];
        table.entries[id]=1;
      }
      publish({...book,saved,draft});
      return copy;
    },
    renameThing(s:Sheet,name:string){
      nameCheck(name,s);
      const saved=structuredClone(book.saved),draft=structuredClone(book.draft);
      for(const c of [saved,draft]){
        const r=record(c,s);
        if(r&&!('name' in r)&&s.category!==2&&s.category!==3)throw Error('This sheet is unique.');
        if(s.category!==1&&record(gameCatalog,s)&&title(gameCatalog,s)===name)Reflect.deleteProperty(r,'name');
        else Object.assign(r,{name});
      }
      publish({...book,saved,draft});
    },
    deleteThing(s:Sheet,replacement?:string){
      const saved=structuredClone(book.saved),draft=structuredClone(book.draft);
      if(s.category===1){
        dropRoom(saved,s.key,replacement);dropRoom(draft,s.key,replacement);
        const types=book.types.map(f=>({...f,changes:replaceUse(f.changes,s.key,replacement),draft:replaceUse(f.draft,s.key,replacement)}));
        publish({...book,types,saved,draft});return;
      }
      removeRecord(saved,s,replacement);removeRecord(draft,s,replacement);
      const types=s.category===2?book.types.map(f=>({
        ...f,changes:replaceEnemy(f.changes,s.key,replacement!),draft:replaceEnemy(f.draft,s.key,replacement!)
      })):book.types;
      publish({...book,saved,draft,types});
    },
    current,get checkpoint(){return checkpoint;},get types(){return book.types;},get problem(){return problem;},
    use(id:number){if(book.active!==id&&book.types.some(x=>x.id===id)){book={...book,active:id};persist();}},
    edit(id:string,value:Setting,gesture?:object){
      const f=current(),draft=apply({...f.draft,[id]:value},book.draft).changes;
      apply(draft,book.saved);
      if((f.draft[id]??original(id))!==value) update({...f,draft},gesture);
    },
    save(f=current()){if(preview(f))update({...f,changes:f.draft});},
    discard(f=current()){if(preview(f))update({...f,draft:f.changes});},
    importType(name:string,preset:Imported){
      // V1 had no jurisdiction over room records or their pending edits.
      const c=preset.catalog;
      const content=(base:Catalog)=>!c?base:preset.legacyCatalog?{...c,rooms:base.rooms,pairs:base.pairs}:c;
      const saved=content(book.saved),same=!different(saved,book.saved);
      const draft=same?book.draft:content(book.draft);
      if(c&&!Object.keys(preset.changes).length){
        if(!same)publish({...book,saved,draft});
        return;
      }
      const f={name,id:next++,changes:preset.changes,draft:preset.changes};
      // Decode already resolved the old positional keys against their original
      // slots. Migrate before looking at this library's edited rule order.
      const type=hasLocal(f)?f:read(f,f.id,f.draft,saved,draft);
      publish(migrateRooms({...book,types:[...book.types,type],active:f.id,saved,draft}));
    },
    create,saveAs(name:string){create(name,current().draft,true);},
    rename(f:FloorType,name:string){if(f.id&&name!==f.name) update({...f,name});},
    remove(f:FloorType){if(f.id)commit({...book,types:book.types.filter(x=>x.id!==f.id),active:f.id===book.active?0:book.active});},
    undo:()=>travel(past,future),redo:()=>travel(future,past),
    get canUndo(){return !!past.length;},get canRedo(){return !!future.length;}
  };
}
export type Library=ReturnType<typeof library>;
