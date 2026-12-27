import {selectedTable,linkKey} from './tables';
import {foeName} from '../ui/strings';
import {localRoom} from './roomMigration';
import {enemyKey} from './enemyWeights';
import {gameCatalog,type Catalog} from '../sim/catalog';
import {withCatalog} from '../sim/floorData';
import {editorId,wireId,word,resolveMix} from './mix';
import {defaults,type FloorData} from '../sim/floorData';
import {checkFloorData} from '../sim/checkFloorData';
import {generate} from '../sim/floorgen';
import {descriptions,invalid,noFloor,unknown,type Setting} from './words';

export type Changes=Record<string,Setting>;
export const byId=new Map(descriptions.map(d=>[d.id,d]));
const madeMix=(id:string)=>/^mix\.(room\d+)\.(weight|min|max)$/.exec(id);
const links:Record<string,string>={'budget.near':'Always near the start','budget.lootTable':'Loot table','budget.enemyTable':'Enemy table'};
export const nearIds=(value:Setting)=>value?String(value).split(','):[];
export function description(id:string,c=gameCatalog){
  if(Object.hasOwn(links,id))return {...byId.get('budget.carried')!,id,label:links[id]};
  if(/^kinds\.\d+\.(deadEnd|away)$/.test(id)&&!byId.has(id)){
    const [,index,field]=id.split('.'),k=defaults.kinds[+index];
    if(k)return {...byId.get(field==='deadEnd'?'kinds.3.deadEnd':'kinds.3.away')!,id,row:k.name};
  }
  const room=madeMix(id);
  if(room){
    const [,key,field]=room;
    if(!c.rooms.some(r=>r.id===key))return;
    const template=byId.get('mix.kitchen.'+(field==='min'?'max':field))!;
    return {...template,id,row:key,max:field==='max'?60:template.max,...(field==='min'?{label:'At least',help:'Minimum per floor.'}:{})};
  }
  const key=enemyKey(id);
  if(!key){
    const d=byId.get(id);
    if(d&&id.startsWith('mix.')&&!c.rooms.some(r=>r.id===d.row))return;
    return d;
  }
  const f=c.foes.find(f=>f.kind===key);
  if(f)return {...byId.get('enemy.rat.weight')!,id,label:'Group enemy · '+foeName(key,c)};
}
export function original(id:string):Setting {
  if(id==='budget.near')return defaults.budget.near.join(',');
  if(madeMix(id))return id.endsWith('.max')?60:0;
  if(enemyKey(id))return 1;
  const v=wireId(id).split('.').reduce((o,k)=>o[k],defaults as any);
  if(editorId(id).startsWith('mix.')&&word(v))return defaults.weights[v];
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
// Word entries are import-only and never become controls or saved overrides.
export function accepts(id:string,v:Setting,c=gameCatalog){
  if(Object.hasOwn(links,id))return typeof v==='string';
  if(id.startsWith('weights.')&&word(id.slice(8)))
    return typeof v==='number'&&v>=0&&v<=50&&Math.abs(v*10-Math.round(v*10))<=1e-6;
  const d=description(editorId(id),c);
  return !!d&&(valid(d,v)||(d.id.startsWith('mix.')&&d.id.endsWith('.weight')&&word(v)));
}
export function apply(input:Changes,catalog?:Catalog) {
  for(const [id,v] of Object.entries(input)){
    if(!accepts(id,v,catalog)){
      if(!byId.has(editorId(id))&&!id.startsWith('weights.'))throw Error(unknown+' '+id);
      throw Error(id+' · '+invalid);
    }
  }
  const changes:Changes={};
  let data:FloorData=defaults;
  for(const [id,v] of Object.entries(resolveMix(input))) {
    if(v===original(id)) continue;
    changes[id]=v;
    if(enemyKey(id)||madeMix(id))continue;
    if(id==='budget.near'){data={...data,budget:{...data.budget,near:nearIds(v)}};continue;}
    data=replace(data,wireId(id).split('.'),v);
  }
  if(catalog){
    for(const category of [6,7]){
      const key=linkKey(category);
      if(!Object.hasOwn(input,key)){
        const field=category===6?'lootTable':'enemyTable';
        data={...data,budget:{...data.budget,[field]:selectedTable(catalog,{},category).id}};
      }
    }
    // P1.12 per-floor placement overrides are positional. Preserve those exact
    // settings when resuming a previous run, including on its next floor.
    const local=Object.keys(changes).filter(localRoom);
    if(local.length){
      catalog=structuredClone(catalog);
      for(const key of local){
        const [table,i,field]=key.split('.');
        if(table==='pairs')catalog.pairs[+i][2]=Number(changes[key]);
        else{
          const k=data.kinds[+i],r=catalog.rooms.find(x=>x.id===k.name)!;
          Reflect.set(r,field,Reflect.get(k,field));
        }
      }
    }
    // Carry legacy overrides through the run's frozen catalog too. Updating
    // only the compiled rows would lose them when createGame rebuilds them.
    const weights=Object.keys(changes).filter(id=>enemyKey(id));
    if(weights.length){
      catalog=structuredClone(catalog);
      const table=catalog.enemyTables.find(t=>t.id===data.budget.enemyTable)!;
      for(const id of weights)table.entries[enemyKey(id)!]=Number(changes[id]);
    }
    data=withCatalog(data,catalog);
  }
  for(const [id,v] of Object.entries(changes)){
    const room=madeMix(id);
    if(room){
      const i=data.kinds.findIndex(k=>k.name===room[1]);
      data=replace(data,['kinds',String(i),room[2]],v);
    }
    const key=enemyKey(id);
    if(key&&!catalog){
      const index=data.fill.enemy.findIndex(e=>e.give.kind===key);
      data=replace(data,['fill','enemy',String(index),'weight'],v);
    }
  }
  const noFit:string[]=[];
  if(data!==defaults) {
    checkFloorData(data,{},catalog&&!Object.keys(changes).some(localRoom)?noFit:undefined);
    const sample=generate({s:1},data);
    if(sample.emergency) throw Error(noFloor+' · '+sample.rejected.at(-1));
  }
  return {changes,data,noFit};
}
