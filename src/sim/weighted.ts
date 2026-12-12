import {next, type Rng} from './rng';
import {RULES} from './rules';

export type Weight = number | keyof typeof RULES.weights;
export interface Context {level:number; depth:number; name:string}
export type Table<T> = readonly ({
  weight: Weight; when?: (room:Context)=>boolean
} & ({give:T} | {table:Table<T>}))[];

export const value = (w:Weight) => typeof w==='number' ? w : RULES.weights[w];
export const even = <T>(items:readonly T[]):Table<T> => items.map(give=>({give,weight:1}));
export function draw<T>(rng:Rng, table:Table<T>, room?:Context):T {
  const eligible=table.filter(e=>value(e.weight)>0 && (!e.when || room && e.when(room)));
  const total=eligible.reduce((sum,e)=>sum+value(e.weight),0);
  if(!total) throw Error('No eligible entry');
  let ticket=next(rng)*total;
  for(const e of eligible) {
    ticket-=value(e.weight);
    if(ticket<0) return 'table' in e ? draw(rng,e.table,room) : e.give;
  }
  throw Error('Invalid total weight');
}

export function rolls<T>(rng:Rng, table:Table<T>, count:number, room?:Context) {
  return Array.from({length:count},()=>draw(rng,table,room));
}
export const choose = <T>(rng:Rng, items:readonly T[]) => draw(rng,even(items));
