import {defaults,type FloorData} from '../sim/floorData';
import {checkFloorData} from '../sim/checkFloorData';
import {generate} from '../sim/floorgen';
import {descriptions,invalid,noFloor,unknown,type Setting} from './words';

export type Changes=Record<string,Setting>;
export const byId=new Map(descriptions.map(d=>[d.id,d]));
export function original(id:string):Setting {
  const v=id.split('.').reduce((o,k)=>o[k],defaults as any);
  return v==='never' && id.startsWith('pairs.')?0:v;
}
// Copy only the path being changed. Tables keep their predicates and references
// to content, including the enemy definitions checked by the data validator.
function replace(o:any,[key,...rest]:string[],v:Setting):any {
  const copy=Array.isArray(o)?o.slice():{...o};
  copy[key]=rest.length?replace(o[key],rest,v):v;
  return copy;
}
export function valid(d:typeof descriptions[number],v:Setting) {
  return d.choices?d.choices.includes(v):typeof v==='number' && Number.isFinite(v) && v>=d.min && v<=d.max &&
    Math.abs(v/d.step-Math.round(v/d.step))<=1e-6;
}
export function apply(input:Changes) {
  const changes:Changes={};
  let data:FloorData=defaults;
  for(const [id,v] of Object.entries(input)) {
    const d=byId.get(id);
    if(!d) throw Error(unknown+' '+id);
    if(!valid(d,v)) throw Error(id+' · '+invalid);
    if(v===original(id)) continue;
    changes[id]=v;
    data=replace(data,id.split('.'),v);
  }
  if(data!==defaults) {
    checkFloorData(data);
    const sample=generate({s:1},data);
    if(sample.emergency) throw Error(noFloor+' · '+sample.rejected.at(-1));
  }
  return {changes,data};
}
