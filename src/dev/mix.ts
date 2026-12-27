import {defaults} from '../sim/floorData';
import type {Setting} from './words';

// Name is the durable identity. Only simulation data and exchange text use indices.
export const mix=new Map(defaults.kinds.filter(k=>k.weight!==undefined).map(k=>[k.name,k]));
export const mixId=(name:string,field='weight')=>'mix.'+name+'.'+field;
const paths=new Map<string,string>();
defaults.kinds.forEach((kind,i)=>{
  if(!mix.has(kind.name))return;
  for(const key of ['weight','min','max'] as const)if(kind[key]!==undefined)
    paths.set(mixId(kind.name,key),'kinds.'+i+'.'+key);
});
defaults.fill.enemy.forEach(({give},i)=>paths.set('enemy.'+give.kind+'.weight','fill.enemy.'+i+'.weight'));
const ids=new Map([...paths].map(([k,v])=>[v,k]));
export const wireId=(id:string)=>paths.get(id)??id;
export const editorId=(id:string)=>ids.get(id)??id;
export const word=(v:unknown):v is keyof typeof defaults.weights=>
  typeof v==='string'&&Object.hasOwn(defaults.weights,v);
export const gameWeight=(name:string)=>{
  const weight=mix.get(name)!.weight!;
  return typeof weight==='number'?weight:defaults.weights[weight];
};

// Resolve the complete old table first, even when its lines follow the room words.
// Explicit numbers bypass it. A changed word can affect several untouched kinds.
export function resolveMix(input:Record<string,Setting>){
  const result:Record<string,Setting>={};
  for(const [key,v] of Object.entries(input)){
    if(!key.startsWith('weights.'))result[editorId(key)]=v;
  }
  for(const [name,k] of mix){
    const id=mixId(name),v=result[id]??k.weight!;
    result[id]=word(v)?input['weights.'+v]??defaults.weights[v]:v;
  }
  return result;
}
