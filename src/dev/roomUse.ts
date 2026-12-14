import {defaults} from '../sim/floorData';
import {mixId,gameWeight,mix} from './mix';
import type {Changes} from './tuning';

export function useOf(changes:Changes,id:string){
  const i=defaults.kinds.findIndex(k=>k.name===id),base=defaults.kinds[i];
  const fixed=!!base&&base.weight===undefined;
  const weight=Number(changes[mixId(id)]??(mix.has(id)?gameWeight(id):0));
  const count=(k:'min'|'max',fallback:number)=>Number(changes[fixed?'kinds.'+i+'.'+k:mixId(id,k)]??base?.[k]??fallback);
  const lo=count('min',0),hi=count('max',base?Infinity:34);
  return {fixed,weight,lo,hi,used:fixed||weight>0||lo>0,
    text:base?.where==='shaft'?'Where packed':(fixed?'Always placed':'Weight '+weight)+' · At least '+lo+' · At most '+hi};
}
