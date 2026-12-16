import {upgrade,checkCatalog,gameCatalog,enemyById,type Catalog} from '../sim/catalog';
import {different,records,removed,record,changed,isMade} from './libraryContent';
import type {Sheet} from './navigation';

const path=(s:Sheet)=>s.category===2?'foes.'+s.key:s.category===3?'items.'+s.key:s.key;
export function contentLines(c:Catalog){
  checkCatalog(c);
  const lines:string[]=[];
  const add=(id:string,value:unknown)=>lines.push('catalog.'+id+' = '+JSON.stringify(value));
  for(const key of ['lootTables','enemyTables'] as const)
    if(different(c[key],gameCatalog[key]))add(key,c[key]);
  if(different(c.rooms,gameCatalog.rooms))add('rooms',c.rooms);
  if(different(c.pairs,gameCatalog.pairs))add('pairs',c.pairs);
  for(const s of removed(c))if(s.category!==1&&s.category<6)add(path(s),null);
  for(const s of records(c)){
    if(s.category===1||s.category>=6)continue;
    const r=record(c,s);
    if(isMade(s))add(path(s),r);
    else for(const k of changed(c,gameCatalog,s))add(path(s)+'.'+k,Reflect.get(r,k));
  }
  return lines;
}

// Only whole new records may supply a source drawing. No traversal of arbitrary JSON paths.
const itemFields=['slot','tier','atk','def','stamina','sight','shape','hands','uses','name'];
const enemyFields=['minLevel','maxLevel','behaviour','opensDoors','flies','dropsAnyway','reach','difficulty','hp','atk','name','drops'];
function read(c:Catalog,key:string,v:unknown){
  const [,group,id,field,...extra]=key.split('.');
  const bad=()=>Error('Unknown content value '+key);
  if(extra.length||!id)throw bad();
  if(group==='mara'||group==='enemy'){
    if(field!==undefined||!Object.hasOwn(c[group],id))throw bad();
    Reflect.set(c[group],id,v);return;
  }
  if(group!=='items'&&group!=='foes'||!/^([a-zA-Z][\w-]*)$/.test(id)||id in Object.prototype||['mara','enemy'].includes(id))throw bad();
  const gear=group==='items',allowed=gear?itemFields:enemyFields;
  const original=gear?gameCatalog.items[id]:enemyById(id);
  if(field!==undefined){
    const target=gear?c.items[id]:enemyById(id,c);
    if(!original||!target||!allowed.includes(field)||v===null)throw bad();
    Reflect.set(target,field,v);
  }else if(v===null){
    if(!original)throw bad();
    if(gear)delete c.items[id];
    else if(id===c.boss.kind)throw Error('The exit needs the gatekeeper');
    else c.foes=c.foes.filter(f=>f.kind!==id);
  }else{
    const identity=gear?'id':'kind';
    if(original||!v||typeof v!=='object'||Reflect.get(v,identity)!==id||
       Object.keys(v).some(k=>![...allowed,identity,'art'].includes(k)))throw bad();
    if(gear)c.items[id]=v as Catalog['items'][string];
    else c.foes.push(v as Catalog['boss']);
  }
}
export function importCatalog(lines:Map<string,unknown>,version='1'){
  const c=structuredClone(gameCatalog);
  for(const [key,value] of lines){
    if((version==='3'||version==='4')&&(key==='catalog.lootTables'||key==='catalog.enemyTables')){
      if(!Array.isArray(value)||value.some(t=>!t||Object.keys(t).some(k=>!['id','name','entries'].includes(k))))
        throw Error('Bad table');
      c[key==='catalog.lootTables'?'lootTables':'enemyTables']=value;
    }else if(version!=='1'&&key==='catalog.rooms'){
      const fields=[...Object.keys(gameCatalog.rooms[0]),'enemyTable'];
      if(!Array.isArray(value)||value.some(r=>!r||Object.keys(r).some(k=>!fields.includes(k))))
        throw Error('Bad room types');
      c.rooms=value;
    }else if(version!=='1'&&key==='catalog.pairs')c.pairs=value as Catalog['pairs'];
    else read(c,key,value);
  }
  const upgraded=version==='4'?c:upgrade({...c,version:version==='3'?3:2});
  checkCatalog(upgraded);
  return upgraded;
}
