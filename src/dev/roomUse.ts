import {apply} from './tuning';
import type {Library} from './sets';
import {roomProtection} from '../sim/roomTypes';
import type {Catalog} from '../sim/catalog';
import {beside,ruleKey} from './neighbours';
import {defaults} from '../sim/floorData';
import {mixId,gameWeight,mix} from './mix';
import type {Changes} from './tuning';

export function useOf(changes:Changes,id:string){
  const i=defaults.kinds.findIndex(k=>k.name===id),base=defaults.kinds[i];
  const fixed=!!base&&base.weight===undefined;
  const weight=Number(changes[mixId(id)]??(mix.has(id)?gameWeight(id):0));
  const count=(k:'min'|'max',fallback:number)=>Number(changes[fixed?'kinds.'+i+'.'+k:mixId(id,k)]??base?.[k]??fallback);
  const lo=count('min',0),hi=count('max',base?Infinity:60);
  return {fixed,weight,lo,hi,used:fixed||weight>0||lo>0,
    text:base?.where==='shaft'?'Where packed':(fixed?'Always placed':'Weight '+weight)+' · At least '+lo+' · At most '+(hi===Infinity?'unlimited':hi)};
}
export function dropRoom(c:Catalog,id:string,to?:string){
  const reason=roomProtection(id);
  if(reason)throw Error(id+' · '+reason);
  if(to&&(id===to||!c.rooms.some(r=>r.id===to)||useOf({},to).fixed))throw Error('Choose another mix room');
  const affected=c.pairs.filter(p=>beside(p,id));
  if(affected.length&&!to)throw Error('Choose a replacement for the neighbour rules');
  c.rooms=c.rooms.filter(r=>r.id!==id);
  c.pairs=c.pairs.filter(p=>!beside(p,id));
  if(to)for(const [a,b,m] of affected){
    const pair:Catalog['pairs'][number]=[a===id?to:a,b===id?to:b,m];
    if(!c.pairs.some(p=>ruleKey(p)===ruleKey(pair)))c.pairs.push(pair);
  }
}
export function replaceUse(input:Changes,id:string,to?:string){
  const result={...input},use=useOf(input,id);
  if(use.used&&!to)throw Error('Choose a replacement on the floor types');
  for(const k of ['min','max','weight'])delete result[mixId(id,k)];
  if(to&&use.used&&!useOf(input,to).used){
    result[mixId(to)]=use.weight;
    if(to.startsWith('room')){
      if(use.lo)result[mixId(to,'min')]=use.lo;
      if(use.hi<60)result[mixId(to,'max')]=use.hi;
    }else if(useOf(input,to).hi===0)delete result[mixId(to,'max')];
  }
  return result;
}
const cache=new WeakMap<Changes,{c:Catalog,ids:string[]}>();
export function roomProblems(book:Library){
  const problems:{id:string,message:string}[]=[];
  for(const f of book.types){
    const c=book.live;
    let row=cache.get(f.draft);
    if(row?.c!==c){
      row={c,ids:apply(f.draft,c).noFit};
      cache.set(f.draft,row);
    }
    for(const id of row.ids)if(useOf(f.draft,id).used)
      problems.push({id,message:'Fits no box on '+f.name});
  }
  for(const {id} of book.live.rooms)if(!book.types.some(f=>useOf(f.draft,id).used))
    problems.push({id,message:'No floor type uses this room'});
  return problems;
}
