import type {Changes} from './tuning';

export const path=(key:string)=>'enemy.'+key+'.weight';
export const enemyKey=(id:string)=>/^enemy\.([\w-]+)\.weight$/.exec(id)?.[1];
export const enemyWeight=(changes:Changes,key:string)=>Number(changes[path(key)]??1);
export function replaceEnemy(changes:Changes,from:string,to:string){
  const result={...changes};
  const v=enemyWeight(result,from);
  delete result[path(from)];
  if(v>0&&enemyWeight(result,to)===0)delete result[path(to)];
  return result;
}
