import {roomById,type Catalog} from '../sim/catalog';
import {roomProtection} from '../sim/roomTypes';
import {kinds,pairs} from '../sim/plans';
import {mixId} from './mix';
import {useOf} from './roomUse';
import type {Book,FloorType} from './sets';
import type {Changes} from './tuning';

export const localRoom=(id:string)=>/^kinds\.\d+\.(width|height|deadEnd|away)|^pairs\./.test(id);
export const hasLocal=(f:FloorType)=>Object.keys({...f.changes,...f.draft}).some(localRoom);

// Give each old floor its own row next to the original draw slot. Mute the
// original on that floor only. The other floors have zero weight on the copy.
export function migrateRooms(before:Book){
  if(!before.types.some(hasLocal))return before;
  const saved=structuredClone(before.saved),draft=structuredClone(before.draft);
  let next=1;
  const types=before.types.map(f=>{
    if(!hasLocal(f))return f;
    const copies=new Map<string,string>(),stale=new Set(f.stale);
    const keys=Object.keys({...f.changes,...f.draft}).filter(localRoom);
    const endpoints=(key:string)=>{
      const [kind,i]=key.split('.');
      return kind==='pairs'?pairs[+i].slice(0,2) as string[]:[kinds[+i].name];
    };
    for(const key of keys){
      const ids=endpoints(key);
      if(ids.some(id=>roomProtection(id)||!roomById(id,saved)))continue;
      for(const id of ids){
        while(roomById('room'+next,saved)||[...copies.values()].includes('room'+next))next++;
        if(!copies.has(id))copies.set(id,'room'+next++);
      }
    }
    function convert(input:Changes,c:Catalog){
      const out={...input};
      for(const [id,copy] of copies){
        const room=roomById(id,c)!,name=room.name+' · '+f.name;
        c.rooms.splice(c.rooms.indexOf(room)+1,0,{...structuredClone(room),id:copy,name});
        const use=useOf(input,id);
        out[mixId(id)]=0;
        delete out[mixId(id,'max')];delete out[mixId(id,'min')];
        if(use.weight)out[mixId(copy)]=use.weight;
        if(use.lo)out[mixId(copy,'min')]=use.lo;
        if(use.hi<60)out[mixId(copy,'max')]=use.hi;
      }
      for(const [i,[a,b,v]] of pairs.entries()){
        if((copies.has(a)||copies.has(b))&&roomById(a,c)&&roomById(b,c))
          c.pairs.push([copies.get(a)??a,copies.get(b)??b,Number(input['pairs.'+i+'.2']??(v==='never'?0:v))||'never']);
      }
      for(const key of keys){
        delete out[key];
        if(!Object.hasOwn(input,key))continue;
        const ids=endpoints(key);
        if(ids.some(id=>!copies.has(id))){
          stale.add(ids.join(' + ')+' · '+key+' = '+input[key]);continue;
        }
        const [, ,field,end]=key.split('.');
        if(key.startsWith('pairs.'))continue;
        const r=roomById(copies.get(ids[0])!,c)!;
        if(field==='width'||field==='height')r[field][+end]=Number(input[key]);
        else Reflect.set(r,field,input[key]);
      }
      return out;
    }
    const changes=convert(f.changes,saved),live=convert(f.draft,draft);
    return {...f,changes,draft:live,stale:[...stale]};
  });
  return {...before,types,saved,draft};
}
