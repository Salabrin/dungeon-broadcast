import {gameCatalog} from '../sim/catalog';
import type {Changes} from './tuning';

const path=(key:string)=>'fill.enemy.'+gameCatalog.foes.findIndex(f=>f.kind===key)+'.weight';
export const enemyWeight=(changes:Changes,key:string)=>Number(changes[path(key)]??1);
export function replaceEnemy(changes:Changes,from:string,to:string){
  const result={...changes};
  const v=enemyWeight(result,from);
  delete result[path(from)];
  if(v>0&&enemyWeight(result,to)===0)delete result[path(to)];
  return result;
}
