import {foeName} from '../ui/strings';
import type {Library} from './sets';
import {useOf} from './roomUse';
import {defaults,type FloorData} from '../sim/floorData';
import {generate} from '../sim/floorgen';
import {measure} from './measure';
import {measures as t,editor as e} from './words';

import {apply,type Changes} from './tuning';
import {get} from './frame';
import {itemName,markup} from '../ui/strings';
import {roomName,type Catalog} from '../sim/catalog';
import {finds} from './diagram';

export const percent=(v:string|number)=>String(v).endsWith('%')?Number(parseFloat(String(v)).toFixed(1))+'%':v;

type Figures=ReturnType<typeof measure>;
type Value=string|number;
function line(label:string,a:Value,b:Value,bar=false) {
  if(bar){a=percent(a);b=percent(b);}
  const diff=Number((parseFloat(String(b))-parseFloat(String(a))).toFixed(2));
  const delta=Number.isNaN(diff)?a===b?'–':'≠':(diff>0?'+':'')+diff+(String(b).endsWith('%')?'%':'');
  return `<div class="metric"><span>${label}${bar?`<i style="--now:${b};--base:${a}"></i>`:''}</span>
    <span>${a}</span><span>${b}</span><span class="${diff?'diff':''}">${delta}</span></div>`;
}
function comparison(base:Figures,current:Figures,stat:number,c:Catalog) {
  let html='<h3>'+t.overview+'</h3>';
  Object.keys(base.summary).forEach((k,i)=>html+=line(t.summary[i],base.summary[k],current.summary[k]));
  for(const k of Object.keys({...base.reasons,...current.reasons})) html+=line(k,base.reasons[k]??0,current.reasons[k]??0);
  const kinds=base.sections[2];
  html+='<h3>'+t.kinds+'</h3><small>'+t.bars+'</small>';
  for(const k of Object.keys({...kinds.rows,...current.sections[2].rows}))
    html+=line(markup(roomName(k,c)),kinds.rows[k]?.[0]??'0%',current.sections[2].rows[k]?.[0]??'0%',true);
  base.sections.forEach(({title,rows},i)=>{
    html+='<h3>'+title+' · '+t.stats[stat]+'</h3>';
    const other=current.sections[i].rows;
    for(const name of Object.keys({...rows,...other})) html+=line(markup(i===2?roomName(name,c):i===3?name.replace(/^(.+) \+ (.+) (\(.+\))$/,(_,a,b,v)=>roomName(a,c)+' + '+roomName(b,c)+' '+v):i===5?foeName(name,c):i===7?name:itemName(name.replace(' (never)',' (×0)'),c)),percent(rows[name]?.[stat]??0),percent(other[name]?.[stat]??0));
  });
  html+='<h3>'+t.first+'</h3>';
  current.first.forEach((row,i)=>{
    html+='<details><summary>#'+(i+1)+' · '+row[0]+'</summary>';
    row.forEach((v,j)=>html+=line(t.sample[j],base.first[i][j],v));
    html+='</details>';
  });
  return html;
}

export type Metrics={budget:Figures['budget'];appearances:Map<string,number>;plans:string[];rooms:Figures['sections'][number]['rows']};
export function census(book:Library,notify:()=>void){
  let missed=new WeakMap<Changes,string[]>();
  const warnings=new WeakMap<Changes,Pick<Figures['budget'],'warnings'|'notes'>>();
  function record(draft:Changes,figures:Figures){
    const missing=book.live.rooms.map(r=>r.id).filter(name=>figures.sections[2].rows[name]&&
      useOf(draft,name).weight>0&&figures.sections[2].rows[name][4]===0);
    missed.set(draft,missing);
    warnings.set(draft,{warnings:figures.budget.warnings,notes:figures.budget.notes});
    notify();
  }
  const host=get('census'),status=get('progress');
  host.innerHTML=`<div class="wb-row"><select id="compare" aria-label="${t.title}">${e.compare.map(v=>`<option>${v}</option>`).join('')}</select>
    <select id="stat" aria-label="${t.stats[1]}">${t.stats.map(v=>`<option>${v}</option>`).join('')}</select></div>
    <div class="metric"><b>${t.title}</b><b id="baseLabel"></b><b>${t.current}</b><b>${t.delta}</b></div><div id="report"></div>`;
  const compare=get<HTMLSelectElement>('compare'),stat=get<HTMLSelectElement>('stat'),body=get('report');
  stat.selectedIndex=1;
  let timer=0,last:FloorData|undefined,saved:Changes={},metrics:(m?:Metrics)=>void;
  let current:Figures|undefined,base:Figures|undefined,values:Metrics|undefined;
  let savedCatalog=book.content,appearances=new Map<string,number>();
  const cache=new Map<string,Figures>();
  function render(){
    if(current&&base)body.innerHTML=comparison(base,current,stat.selectedIndex,book.live);
  }
  function start(){
    clearTimeout(timer);
    current=base=values=undefined;body.replaceChildren();metrics();
    const config=last!,against=compare.selectedIndex?saved:{};
    const key=JSON.stringify([against,compare.selectedIndex?book.content:null]);
    get('baseLabel').textContent=compare.selectedIndex?e.savedValue:e.game;
    function count(data:FloorData,done:(f:Figures)=>void,background=false){
      const floors:ReturnType<typeof generate>[]=[];
      function batch(){
        const end=performance.now()+8;
        do {floors.push(generate({s:floors.length+1},data));}while(floors.length<200&&performance.now()<end);
        if(!background)status.textContent=(base?t.current:get('baseLabel').textContent)+' · '+floors.length+'/200';
        if(floors.length<200)timer=window.setTimeout(batch,0);
        else{
          if(data===config){
            appearances=new Map();
            for(const f of floors){
              const ids=new Set([...f.rooms.map(r=>r.name),...f.rooms.flatMap(finds),...f.groups.flatMap(g=>g.foes.map(x=>x.kind))]);
              for(const id of ids)appearances.set(id,(appearances.get(id)??0)+1);
            }
          }
          done(measure(floors,data.catalog,data.budget.enemyTable));
        }
      }
      if(!background)status.textContent=e.recount+' · 0/200';
      timer=window.setTimeout(batch,90);
    }
    // Keep the global status count accurate for other saved or recovered drafts.
    // A new active recount cancels the background queue via the same timer.
    function remaining(){
      const next=book.types.find(f=>!missed.has(f.draft));
      if(next)count(apply(next.draft,book.live).data,figures=>{record(next.draft,figures);remaining();},true);
    }
    function ready(figures:Figures){
      current=figures;status.textContent='200/200';
      values={budget:figures.budget,appearances,rooms:figures.sections[2].rows,plans:defaults.plans.map(({give})=>{
        const n=figures.plans[give.name]??0;
        return n/2+'%';
      })};
      metrics(values);render();record(book.current().draft,figures);remaining();
    }
    function compareTo(figures:Figures){
      base=figures;
      if(cache.size>=5)cache.clear();
      cache.set(key,figures);
      count(config,ready);
    }
    const cached=cache.get(key);
    if(cached)compareTo(cached);else count(apply(against,compare.selectedIndex?book.content:undefined).data,compareTo);
  }
  compare.onchange=start;stat.onchange=render;
  return {warnings:(draft:Changes)=>missed.has(draft)?warnings.get(draft):undefined,missing:(draft:Changes)=>missed.get(draft)??[],update(data:FloorData,changes:Changes,show:(m?:Metrics)=>void){
    metrics=show;
    if(data.catalog!==last?.catalog)missed=new WeakMap();
    const recount=data!==last||!!compare.selectedIndex&&(saved!==changes||savedCatalog!==book.content);
    savedCatalog=book.content;
    last=data;saved=changes;
    if(recount)start();
    else{
      show(values);
      if(current&&!missed.has(book.current().draft))record(book.current().draft,current);
    }
  }};
}
