import {slots} from '../sim/content';
import {statKeys} from '../sim/pack';
import type {Catalog} from '../sim/catalog';
import type {Sheet} from './navigation';
import {editor as t} from './words';

export interface Field {key:string;label:string;value:number|string|boolean;lo:number;hi:number;step:number;options?:string[]}
export function fields(c:Catalog,s:Sheet){
  const rows:Field[]=[];
  function add(key:string,label:string,value:Field['value'],lo=0,hi=10000,step=1,options?:string[]){
    rows.push({key,label,value,lo,hi,step,options});
  }
  const item=c.items[s.key];
  if(item.slot==='tool')add('uses',t.uses,item.uses!,1);
  else if(item.slot!=='draught'&&item.slot!=='pouch'){
    add('slot',t.slot,item.slot,0,0,1,[...slots]);
    if(!item.giftTier)add('tier',t.tier,item.tier,0,4);
    for(const key of statKeys)add(key,t[key],item[key]??0);
    if(item.slot==='weapon')add('hands',t.hands,item.hands!,1,2);
  }
  return rows;
}
