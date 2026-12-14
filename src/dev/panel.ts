import {roomById} from '../sim/catalog';
import {defaults} from '../sim/floorData';
import {mix,mixId,gameWeight} from './mix';
import {icon} from './icons';
import {mixRow,floorField,field as fieldMarkup,controls,reason,related,weightGroup,label} from './controls';
import {get,input,button,esc} from './frame';
import {description,original} from './tuning';
import type {Library} from './sets';
import {descriptions,mixGroup,editor as t,ui,type Setting} from './words';
import {inspect,type Floor} from './diagram';
import type {Trace} from '../sim/floorgen';
import type {Place,Sheet} from './navigation';
import {percent,type Metrics} from './census';
import {roomSheet} from './roomSheet';
import {contentSheet} from './contentSheet';

type Change=(action:()=>void,field?:boolean)=>void;
export function panel(book:Library,change:Change,errors:()=>Map<string,string>,
  open:(s:Sheet,instance?:boolean)=>void,select:(id:number)=>void,onFloor:(owner:number,id:string)=>void){
  get('tuning').innerHTML=`<input id="filter" type="search" placeholder="${ui.search}" aria-label="${ui.search}">
    <div id="groups"><div id="inspection"></div><div id="sections">${controls()}</div><div id="typeSummary"></div><p id="none">${ui.none}</p></div>`;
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
  function bind(d:typeof descriptions[number]){
    const field=groups.querySelector<HTMLElement>(`[data-id="${d.id}"]`)!;
    const row=field.closest<HTMLElement>('.setting')!;
    const number=field.querySelector<HTMLInputElement>('[type=number]');
    const slider=field.querySelector<HTMLInputElement>('[type=range]');
    const reset=field.querySelector<HTMLButtonElement>('.reset')!;
    const message=field.querySelector<HTMLElement>('[role=alert]')!;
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
      if(weight==='mix'){
        row.classList.toggle('off',value===0);
        row.querySelector<HTMLButtonElement>('.takeOut')!.hidden=value===0;
      }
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
    if(weight==='mix')row.querySelector<HTMLButtonElement>('.takeOut')!.onclick=()=>edit(0);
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
    field.querySelectorAll<HTMLButtonElement>('[data-delta]').forEach(b=>b.onclick=()=>edit(Number(val(d.id))+Number(b.dataset.delta)));
    return {d,field,row,weight,refresh,match:[label(d),d.help,d.group,d.unit,row.querySelector('.setting-title')!.textContent].join(' ').toLowerCase()};
  }
  const anchor=document.createComment('Group enemy');
  const slots=descriptions.filter(d=>d.id.startsWith('enemy.'));
  const rows=slots.map(d=>groups.querySelector(`[data-id="${d.id}"]`)!.closest('.setting')!);
  rows[0].before(anchor);rows.forEach(r=>r.remove());
  const fixed=descriptions.filter(d=>floorField(d)&&d.group!==mixGroup&&!slots.includes(d)).map(bind);
  let fields=fixed,signature='';
  function catalogRows(){
    const next=JSON.stringify([book.live.foes.map(f=>[f.kind,f.name]),book.live.rooms.map(r=>[r.id,r.name,r.art])]);
    if(next===signature)return;
    signature=next;
    fields.slice(fixed.length).forEach(r=>r.row.remove());
    const mixFields=book.live.rooms.flatMap(r=>{
      const ds=mix.has(r.id)?descriptions.filter(d=>d.row===r.id&&d.group===mixGroup):
        ['weight','min','max'].map(k=>description(mixId(r.id,k),book.live)).filter(d=>!!d);
      if(!ds.length)return [];
      get('offTitle').insertAdjacentHTML('beforebegin',mixRow(ds,esc(r.name),r.art));
      return ds.map(bind);
    });
    fields=fixed.concat(mixFields,book.live.foes.map(f=>{
      const d=description('enemy.'+f.kind+'.weight',book.live)!;
      const row=document.createElement('div');
      row.className='setting';row.title=d.help;
      row.innerHTML='<div class="setting-title">'+esc(d.label)+' <small>'+d.unit+'</small></div>'+
        fieldMarkup({...d,label:esc(d.label)})+'<output class="observed"></output>';
      anchor.before(row);
      return bind(d);
    }));
  }
  // Both thumbs use the same scale. Number fields retain the original independent limits.
  groups.querySelectorAll<HTMLElement>('.dual').forEach(row=>{
    const [a,b]=row.querySelectorAll<HTMLInputElement>('[type=range]');
    const min=Math.min(+a.min,+b.min),max=Math.max(+a.max,+b.max);
    a.min=b.min=String(min);a.max=b.max=String(max);
  });
  const add=get<HTMLDialogElement>('addDialog'),search=input('roomSearch');
  button('addRoom').onclick=()=>{search.value='';options();add.showModal();search.focus();};
  button('cancelAdd').onclick=()=>add.close();
  search.oninput=options;
  function options(){
    const list=get('roomOptions');
    list.replaceChildren();
    for(const {id:name,art,name:label} of book.live.rooms){
      if(!mix.has(name)&&!name.startsWith('room'))continue;
      const weight=mix.has(name)?gameWeight(name):1;
      const id=mixId(name);
      if(val(id)!==0||!label.toLowerCase().includes(search.value.trim().toLowerCase()))continue;
      const b=document.createElement('button');
      b.innerHTML=`${icon(art)}${esc(label)} · ${weight}`;
      b.onclick=()=>{
        add.close();
        place.filter='';
        change(()=>{book.edit(id,weight);errors().delete(id);});
        const row=fields.find(x=>x.d.id===id)!.row;
        row.closest('details')!.open=true;
        row.scrollIntoView({block:'center'});
        row.querySelector('input')!.focus({preventScroll:true});
      };
      list.append(b);
    }
    if(!list.childElementCount)list.textContent=t.emptyList;
  }
  const fixedRooms=groups.querySelectorAll<HTMLElement>('[data-fixed]');
  function always(floor:Floor){
    for(const row of fixedRooms){
      const id=row.dataset.fixed!,k=defaults.kinds.find(k=>k.name===id)!;
      const r=roomById(id,book.live)!;
      row.querySelector('.setting-title')!.innerHTML=icon(r.art)+esc(r.name);
      const count=floor.rooms.filter(r=>r.name===id).length;
      const label=k.where==='shaft'?t.shaft+' · ':k.min===1?'Exactly 1 · ':'';
      row.querySelector('output')!.textContent=label+count+' '+t.onMap;
    }
  }
  function filterRows(){
    const q=place.filter.trim().toLowerCase(),room=context();
    const visible=new Set<HTMLElement>();
    for(const r of fields)if((!room||related(r.d,room))&&r.match.includes(q))visible.add(r.row);
    for(const f of fields)f.row.hidden=!visible.has(f.row);
    for(const row of fixedRooms){
      const name=row.dataset.fixed!;
      if((!room||room===name)&&('room mix '+roomById(name,book.live)!.name.toLowerCase()).includes(q))visible.add(row);
      row.hidden=!visible.has(row);
    }
    sections.forEach(s=>{
      s.hidden=!s.querySelector('.setting:not([hidden])');
      s.open=!!q||(fold[foldKey(s)]??(!!room||s.dataset.group===mixGroup));
    });
    get('mixTools').hidden=!!room;
    get('always').hidden=![...fixedRooms].some(row=>visible.has(row));
    get('offTitle').hidden=!get('mixList').querySelector('.off:not([hidden])');
    get('none').hidden=!!visible.size||!!place.sheet;
  }
  filter.oninput=()=>{place.filter=filter.value;filterRows();groups.scrollTop=0;};
  const content=contentSheet(book,info,change,select);
  const rooms=roomSheet(book,info,change,select,onFloor);
  function metrics(current?:Metrics){
    if(place.sheet?.category===1)rooms.metrics(current);else content.metrics(current);
    for(const {row,d} of fields){
      const plan=/^plans\.(\d+)\.weight$/.exec(d.id);
      const kind=d.group===mixGroup&&d.id.endsWith('.weight')?d.row:
        d.row&&!mix.has(d.row)&&d.id.endsWith('width.0')?d.row:undefined;
      if(!plan&&!kind)continue;
      const counts=kind&&current?.rooms[kind];
      const absent=kind&&counts&&parseFloat(String(counts[0]))===0&&Number(val(d.id))>0&&d.group===mixGroup;
      row.classList.toggle('absent',!!absent);
      row.querySelector('output')!.textContent=!current?(kind?t.recount+'…':''):plan?current.plans[+plan[1]]+' '+t.share:
        counts?percent(counts[0])+' '+t.share+' · '+counts[1]+' '+t.per:'';
    }
  }
  function render(p:Place,{floor,trace}:{floor:Floor;trace:Trace},field:boolean){
    catalogRows();
    place=p;filter.value=p.filter;
    const room=p.selected;
    const summary=get('typeSummary');summary.replaceChildren();
    filter.hidden=get('sections').hidden=!!p.sheet;
    if(p.sheet){
      get('none').hidden=true;
      if(p.sheet.category===1)rooms.render(p.sheet,floor);
      else content.render(p.sheet,floor);
      return;
    }
    const expanded=info.querySelector('details')?.open;
    info.innerHTML=room?inspect(floor,trace,room.id,book.live)+`<h3>${esc(roomById(room.name,book.live)!.name)} ${t.on} ${esc(book.current().name)}</h3>`:'';
    if(room){
      const r=roomById(room.name,book.live)!;
      summary.innerHTML=`<h3>Room type · ${esc(r.name)}</h3>
        <p>${r.width.join('–')} cells × ${r.height.join('–')} half-storeys · ${r.deadEnd?'dead ends only':'any end'} · ≥ ${r.away} rooms from start</p>
        <button id="openRoom">Open room type</button>`;
      button('openRoom').onclick=()=>open({category:1,key:r.id,level:1},true);
      if(expanded&&field)info.querySelector('details')!.open=true;
      info.querySelectorAll('button').forEach(b=>{
        const {foe,item,link}=b.dataset;
        b.onclick=()=>link!==undefined?select(+link):open({category:foe?2:3,key:foe??item!,level:floor.rooms[room.id].level});
      });
    }
    const totals=new Map<string,number>();
    for(const r of fields)if(r.weight)totals.set(r.weight,(totals.get(r.weight)??0)+Number(val(r.d.id)));
    for(const r of fields)r.refresh(totals);
    always(floor);
    if(!field)filterRows();
    get('offTitle').hidden=!get('mixList').querySelector('.off:not([hidden])');
    button('addRoom').disabled=!get('mixList').querySelector('.off');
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
