import {enemyKey} from './enemyWeights';
import type {Book} from './sets';
import type {Changes} from './tuning';

const retired:Record<string,string>={
  containerLimit:'Container limit',campSupplies:'Store room supplies',
  'containers.bare':'Bare containers','containers.ordinary':'Ordinary containers','containers.cluttered':'Cluttered containers',
  'fill.mark.0.weight':'Bare chance','fill.mark.1.weight':'Ordinary chance','fill.mark.2.weight':'Cluttered chance',
  'fill.search.0.weight':'Hidden draught · yes','fill.search.1.weight':'Hidden draught · no',
  'fill.start.0.weight':'Room starts with a find','fill.start.1.weight':'Room starts with supplies',
  'fill.start.2.weight':'Room starts with enemies','fill.bonusFind.0.weight':'Bonus find · yes',
  'fill.bonusFind.1.weight':'Bonus find · no','fill.bonusSupplies.0.weight':'Bonus supplies · yes',
  'fill.bonusSupplies.1.weight':'Bonus supplies · no'
};
export const gone=(id:string)=>Object.hasOwn(retired,id);
export function splitOld(input:Changes,stale:Set<string>,prefix=''){
  const out:Changes={};
  for(const [key,value] of Object.entries(input)){
    if(gone(key)){
      if(typeof value!=='number'||!Number.isFinite(value))throw Error('Invalid retired roll');
      stale.add(prefix+retired[key]+' = '+value);
    }else out[key]=value;
  }
  return out;
}

// One personal table per old floor. Recover preview weights on its draft
// alone, so Copy changes cannot accidentally export those values.
export function migrateTables(before:Book){
  if(!before.types.some(f=>Object.keys({...f.changes,...f.draft}).some(enemyKey)))return before;
  const saved=structuredClone(before.saved),draft=structuredClone(before.draft);
  let serial=0;
  const used=(id:string)=>saved.enemyTables.some(t=>t.id===id)||saved.lootTables.some(t=>t.id===id)||
    !!saved.items[id]||saved.foes.some(f=>f.kind===id)||saved.rooms.some(r=>r.id===id);
  const types=before.types.map(f=>{
    function convert(input:Changes){
      const changes={...input},entries=Object.fromEntries(saved.foes.map(x=>[x.kind,1]));
      for(const key of Object.keys(input).filter(enemyKey)){
        entries[enemyKey(key)!]=Number(input[key]);
        delete changes[key];
      }
      return {changes,entries};
    }
    const a=convert(f.changes),b=convert(f.draft);
    if([a,b].some(x=>Object.values(x.entries).some(v=>v!==1))){
      let id:string;
      do{id='legacy'+(++serial);}while(used(id));
      const name=f.name.slice(0,75)+' · enemies';
      saved.enemyTables.push({id,name,entries:a.entries});
      draft.enemyTables.push({id,name,entries:b.entries});
      a.changes['budget.enemyTable']=b.changes['budget.enemyTable']=id;
    }
    return {...f,changes:a.changes,draft:b.changes};
  });
  return {...before,types,saved,draft};
}
