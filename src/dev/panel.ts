import {controls,reason,related,weightGroup,label} from './controls';
import {get,input,pressed,esc} from './frame';
import {original} from './tuning';
import type {Library} from './sets';
import {descriptions,editor as t,ui,type Setting} from './words';
import {inspect,type Floor} from './diagram';
import type {Trace} from '../sim/floorgen';
import type {Place,Sheet} from './navigation';
import type {Metrics} from './census';
import {sheet} from './sheets';

type Change=(action:()=>void,field?:boolean)=>void;
export function panel(book:Library,change:Change,errors:()=>Map<string,string>,
  open:(s:Sheet)=>void,select:(id:number)=>void){
  get('tuning').innerHTML=`<input id="filter" type="search" placeholder="${ui.search}" aria-label="${ui.search}">
    <div id="groups"><div id="inspection"></div><div id="sections">${controls()}</div><p id="none">${ui.none}</p></div>`;
  const filter=input('filter'),groups=get('groups'),info=get('inspection');
  let place:Place,fold:Record<string,boolean>={};
  const key='floor-editor-sections';
  try{fold=JSON.parse(localStorage.getItem(key)??'{}')??{};}catch{/* Use initial sections. */}
  const sections=[...get('sections').querySelectorAll('details')];
  const context=()=>place.selected?.name??'';
  const foldKey=(s:HTMLDetailsElement)=>(context()?'room/':'floor/')+s.dataset.group;
  for(const section of sections)section.ontoggle=()=>{
    if(place&&!place.filter&&!place.sheet&&!section.hidden){
      fold[foldKey(section)]=section.open;
      try{localStorage.setItem(key,JSON.stringify(fold));}catch{/* Keep in memory. */}
    }
  };
  const val=(id:string)=>book.current().draft[id]??original(id);
  const fields=descriptions.map(d=>{
    const field=groups.querySelector<HTMLElement>(`[data-id="${d.id}"]`)!;
    const row=field.closest<HTMLElement>('.setting')!;
    const number=field.querySelector<HTMLInputElement>('[type=number]');
    const slider=field.querySelector<HTMLInputElement>('[type=range]');
    const reset=field.querySelector<HTMLButtonElement>('.reset')!;
    const message=field.querySelector<HTMLElement>('[role=alert]')!;
    const choices=field.querySelectorAll<HTMLButtonElement>('[data-choice]');
    const toggle=field.querySelector<HTMLButtonElement>('[role=switch]');
    const note=field.querySelector('em')!;
    const share=field.querySelector<HTMLElement>('.share');
    const weight=weightGroup(d),base=original(d.id);
    const saved=()=>book.current().changes[d.id]??base;
    function refresh(totals:Map<string,number>){
      const value=val(d.id),changed=value!==base||value!==saved();
      const issue=errors().get(d.id);
      field.classList.toggle('dirty',changed);
      reset.hidden=!changed&&!issue;
      reset.title=t.reset;
      note.textContent=changed?'● '+(value!==saved()?t.savedValue+' '+saved():t.game+' '+base):'';
      message.textContent=issue?t.refused+' · '+issue:'';
      if(number&&number.value!==String(value))number.value=String(value);
      if(slider)slider.value=String(value);
      if(toggle){toggle.setAttribute('aria-checked',String(value));toggle.textContent=value?ui.yes:ui.no;}
      choices.forEach(b=>pressed(b,b.dataset.choice===value));
      if(share){
        const pct=Number(value)*100/(totals.get(weight)||1);
        share.textContent=Number(pct.toFixed(1))+'%';
        share.style.setProperty('--pct',pct+'%');
      }
    }
    function edit(v:Setting,gesture?:object){
      change(()=>{
        try{book.edit(d.id,v,gesture);errors().delete(d.id);}
        catch(error){errors().set(d.id,reason(d,error));}
      },true);
    }
    reset.onclick=()=>edit(base);
    if(number){
      number.onchange=()=>edit(number.valueAsNumber);
      number.onkeydown=ev=>{if(ev.key==='Enter')number.blur();if(ev.key==='Escape')number.value=String(val(d.id));};
    }
    if(slider){
      let gesture:object|undefined;
      slider.onpointerdown=()=>{gesture={};};
      slider.onlostpointercapture=slider.onpointerup=slider.onpointercancel=()=>{gesture=undefined;};
      slider.oninput=()=>edit(slider.valueAsNumber,gesture);
    }
    if(toggle)toggle.onclick=()=>edit(!val(d.id));
    choices.forEach(b=>b.onclick=()=>edit(b.dataset.choice!));
    field.querySelectorAll<HTMLButtonElement>('[data-delta]').forEach(b=>b.onclick=()=>edit(Number(val(d.id))+Number(b.dataset.delta)));
    return {d,field,row,weight,refresh,match:[label(d),d.help,d.group,d.unit,row.querySelector('.setting-title')!.textContent].join(' ').toLowerCase()};
  });
  // Both thumbs use the same scale. Number fields retain the original independent limits.
  groups.querySelectorAll<HTMLElement>('.dual').forEach(row=>{
    const [a,b]=row.querySelectorAll<HTMLInputElement>('[type=range]');
    const min=Math.min(+a.min,+b.min),max=Math.max(+a.max,+b.max);
    a.min=b.min=String(min);a.max=b.max=String(max);
  });
  function filterRows(){
    const q=place.filter.trim().toLowerCase(),room=context();
    const visible=new Set<HTMLElement>();
    for(const r of fields)if((!room||related(r.d,room))&&r.match.includes(q))visible.add(r.row);
    for(const f of fields)f.row.hidden=!visible.has(f.row);
    sections.forEach((s,i)=>{
      s.hidden=!s.querySelector('.setting:not([hidden])');
      s.open=!!q||(fold[foldKey(s)]??(!!room||i===0));
    });
    get('none').hidden=!!visible.size||!!place.sheet;
  }
  filter.oninput=()=>{place.filter=filter.value;filterRows();groups.scrollTop=0;};
  function metrics(current?:Metrics){
    for(const {row,d} of fields){
      const plan=/^plans\.(\d+)\.weight$/.exec(d.id);
      const kind=d.row&&d.id.endsWith('width.0')?d.row:undefined;
      if(!plan&&!kind)continue;
      const counts=kind&&current?.rooms[kind];
      row.querySelector('output')!.textContent=!current?'':plan?current.plans[+plan[1]]+' '+t.share:
        counts?counts[0]+' '+t.share+' · '+counts[1]+' '+t.per:'';
    }
  }
  function render(p:Place,{floor,trace}:{floor:Floor;trace:Trace},field:boolean){
    place=p;filter.value=p.filter;
    const room=p.selected;
    filter.hidden=get('sections').hidden=!!p.sheet;
    if(p.sheet){
      get('none').hidden=true;
      sheet(info,p.sheet,()=>select(room?.id??-1));return;
    }
    const expanded=info.querySelector('details')?.open;
    info.innerHTML=room?inspect(floor,trace,room.id)+`<h3>${room.name} ${t.on} ${esc(book.current().name)}</h3>`:'';
    if(room){
      if(expanded&&field)info.querySelector('details')!.open=true;
      info.querySelectorAll('button').forEach(b=>{
        const {foe,item,link}=b.dataset;
        b.onclick=()=>link!==undefined?select(+link):open({category:foe?2:3,key:foe??item!,level:floor.rooms[room.id].level});
      });
    }
    const totals=new Map<string,number>();
    for(const r of fields)if(r.weight)totals.set(r.weight,(totals.get(r.weight)??0)+Number(val(r.d.id)));
    for(const r of fields)r.refresh(totals);
    if(!field)filterRows();
    sections.forEach(s=>{
      const n=s.querySelectorAll('.setting:not([hidden]) .dirty').length;
      s.querySelector('small')!.textContent=n?' ● '+n:'';
    });
    groups.querySelectorAll<HTMLElement>('.dual').forEach(row=>{
      const [a,b]=row.querySelectorAll<HTMLInputElement>('[type=range]');
      for(const [key,v] of [['--lo',a],['--hi',b]] as const)
        row.style.setProperty(key,100*(+v.value- +v.min)/(+v.max- +v.min)+'%');
    });
  }
  return {render,metrics};
}
