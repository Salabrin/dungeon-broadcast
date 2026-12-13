import {slots} from '../sim/content';
import {statKeys} from '../sim/pack';
import {enemyById,type Catalog} from '../sim/catalog';
import type {Sheet} from './navigation';
import {editor as t} from './words';

export interface Field {key:string;label:string;value:number|string|boolean;lo:number;hi:number;step:number;options?:string[]}
export function fields(c:Catalog,s:Sheet){
  const rows:Field[]=[];
  function add(key:string,label:string,value:Field['value'],lo=0,hi=10000,step=1,options?:string[]){
    rows.push({key,label,value,lo,hi,step,options});
  }
  if(s.category===2){
    const f=enemyById(s.key,c)!;
    add('hp',t.hp+' ×',f.hp,.01,100,.01);
    add('atk',t.atk+' ×',f.atk,0,100,.01);
    add('minLevel','From',f.minLevel,1,8);
    add('maxLevel','Through',f.maxLevel,1,f===c.boss?99:8);
    add('behaviour',t.behaviour,f.behaviour,0,0,1,['sit','patrol','hunt']);
    add('reach','Reach · steps',f.reach);
    add('opensDoors',t.doors,f.opensDoors);
    add('difficulty',t.difficulty,f.difficulty);
    return rows;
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
