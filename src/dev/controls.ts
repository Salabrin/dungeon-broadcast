import {defaults} from '../sim/floorData';
import {icon} from './icons';
import {mix} from './mix';
import {descriptions,mixGroup,kindsGroup,pairsGroup,editor as t,ui,invalid,noFloor,type Description} from './words';

export function label(d:Description){return [d.row||d.group,d.label].join(' · ');}
const pairs=[
  ...['groups','finds','supplies','hiddenFinds','hiddenSupplies','hiddenDraughts'].map((key,i)=>['budget.'+key+'.0','budget.'+key+'.1',['Enemy groups','Finds','Supplies','🔍 Hidden finds','🔍 Hidden crates','🔍 Hidden draughts'][i]]),
  ['floor.minRooms','floor.maxRooms',t.count],['floor.minWidth','floor.maxWidth',t.width],
  ['floor.minDepth','floor.maxDepth',t.depth]
];
function pair(d:Description){
  if(!d.row||d.group!==kindsGroup)return pairs.find(([lo])=>d.id===lo);
  if(d.id.endsWith('.0'))return [d.id,d.id.slice(0,-1)+'1',d.id.includes('width')?t.width:t.height];
  if(d.id.endsWith('.min'))return [d.id,d.id.slice(0,-3)+'max',t.count];
}
export function weightGroup(d:Description){
  if(d.group===mixGroup)return d.id.endsWith('.weight')?'mix':'';
  if(!d.id.endsWith('.weight')||d.choices)return '';
  return d.id.split('.').slice(0,-2).join('.');
}
export function sections(){
  const used=new Set<string>();
  const groups=new Map<string,{title:string;fields:Description[]}[]>();
  for(const d of descriptions){
    if(used.has(d.id))continue;
    const group=d.group;
    if(!groups.has(group))groups.set(group,[]);
    const range=pair(d);
    const other=range&&descriptions.find(x=>x.id===range[1]);
    const fields=group===mixGroup?descriptions.filter(x=>x.group===group&&x.row===d.row):other?[d,other]:[d];
    const title=other?range![2]:d.label;
    groups.get(group)!.push({title,fields});
    fields.forEach(f=>used.add(f.id));
  }
  return groups;
}
export function reason(d:Description,error:unknown){
  const s=(error as Error).message;
  if(s.includes(invalid)&&d.group==='Budgets')return 'Enter a whole number from '+d.min+' to '+d.max;
  if(s.includes(invalid))return invalid+' · '+d.min+' to '+d.max+' in steps of '+d.step;
  if(s.includes(noFloor))return s;
  if(s.includes('exceeds'))return t.range;
  if(s.includes('fits no box'))return t.fit;
  if(s.includes('empty at level'))return t.weight+' · '+s.slice(s.indexOf('level'));
  if(s.includes('requires exactly'))return d.row+' · '+s.slice(s.indexOf('requires exactly'));
  if(s.includes('cannot place'))return s.slice(s.indexOf('cannot place'));
  return t.limit;
}
function numeric(d:Description,type:string){
  return `<input type="${type}" aria-label="${label(d)}" min="${d.min}" max="${d.max}" step="${d.step}">`;
}
function control(d:Description,dual=false){
  const choices=d.choices;
  if(choices){
    if(typeof choices[0]==='boolean')return `<button type="button" role="switch" aria-label="${label(d)}"></button>`;
  }
  const weight=weightGroup(d);
  if(weight||d.step<1||dual)return `${numeric(d,'range')}${numeric(d,'number')}${weight?`<span class="share" title="${t.raw}"></span>`:''}`;
  return `<button data-delta="-1" aria-label="− ${label(d)}">−</button>${numeric(d,'number')}<button data-delta="1" aria-label="+ ${label(d)}">+</button>`;
}
export function field(d:Description,dual=false){
  return `<div class="field" data-id="${d.id}"><div class="controls">${control(d,dual)}</div>
    <div class="field-info"><em></em><button class="reset" hidden>↶ ${ui.resetOne}</button><span role="alert"></span></div>
  </div>`;
}
export function mixRow([d,...limits]:Description[],label=d.row!,drawing=d.row!){
  const name=d.row!;
  return `<div class="setting mixRow" data-mix="${name}">
    <div class="setting-title">${icon(drawing)}${label}</div><output class="observed"></output>
    <button class="takeOut" title="${t.removeRoom}" aria-label="${t.removeRoom} · ${label}">×</button>
    ${mix.get(name)?.fallback?`<small class="mixNote">${t.fallback}</small>`:''}
    ${field({...d,row:label})}
    ${limits.map(x=>`<div class="mixLimit"><small>${x.label}</small>${field({...x,row:label})}</div>`).join('')}
  </div>`;
}
export const floorField=(d:Description)=>!d.id.startsWith('enemy.')&&d.group!==pairsGroup&&(d.group!==kindsGroup||/^kinds\.[23]\.(min|max)$/.test(d.id));
function fixedRows(){
  return defaults.kinds.filter(k=>k.weight===undefined).map(k=>{
    const limits=descriptions.filter(d=>d.row===k.name&&floorField(d));
    return `<div class="setting mixRow" data-fixed="${k.name}">
      <div class="setting-title">${icon(k.name)}${k.name}</div><output></output>
      ${limits.map(d=>`<div class="mixLimit"><small>${d.label}</small>${field(d)}</div>`).join('')}</div>`;
  }).join('');
}
export function controls(){
  return [...sections()].sort(([a],[b])=>Number(b==='Budgets')-Number(a==='Budgets')).filter(([name,rows])=>name!==pairsGroup&&name!==kindsGroup&&rows.some(r=>r.fields.some(floorField))).map(([name,rows])=>{
    const start=`<details data-group="${name}"><summary>${name}<small></small></summary>`;
    if(name===mixGroup)return start+`<div id="mixList">
      <div id="mixTools" class="wb-row"><small>${t.mixHelp}</small><span class="spacer"></span><button id="addRoom">+ ${t.addRoom}</button></div>
      <h3 id="offTitle">${t.off}</h3>
      <div id="always"><h3>${t.always}</h3>${fixedRows()}</div>
    </div></details>`;
    return start+rows.filter(r=>floorField(r.fields[0])).map(({title,fields})=>{
      const d=fields[0],dual=fields.length>1;
      const titleText=(d.row?d.row+' · ':'')+title;
      return `<div class="setting${dual?' dual':''}" title="${d.help}">
        <div class="setting-title">${titleText} <small>${d.unit}</small></div>
        ${fields.map(x=>field(x,dual)).join('')}<output class="observed"></output></div>`;
    }).join('')+(name==='Budgets'?'<output id="boxTotal"></output><div id="budgetLinks"></div>':'')+'</details>';
  }).join('');
}
export function related(d:Description,name:string){
  return d.group===kindsGroup||d.group===mixGroup?d.row===name:d.group===pairsGroup&&d.row!.split(' + ').includes(name);
}
