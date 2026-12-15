import {roomById,roomName,type Catalog} from '../sim/catalog';
import {startFloor} from '../sim/game';
import {left,width,top,bottom,way} from '../sim/geometry';
import {containerCount} from '../sim/positions';
import {RULES} from '../sim/rules';
import type {Room,Edge} from '../sim/types';
import {itemName,foeName} from '../ui/strings';
import {disposition,findIcon,finds,type Floor} from './diagram';
import {get,esc} from './frame';
import type {Place} from './navigation';

export function openings(f:Floor,r:Room,c:Catalog){
  const routes:(Edge|Floor['passages'][number])[]=[...f.edges,...f.passages];
  return routes.filter(e=>r.id===e.a||r.id===e.b).map(e=>{
    const to=f.rooms[r.id===e.a?e.b:e.a];
    const vertical=bottom(r)===top(to)||top(r)===bottom(to);
    const x=vertical?Math.max(left(r),left(to))+RULES.cell/2:Math.max(left(r),left(to));
    const y=vertical?Math.max(top(r),top(to)):Math.min(bottom(r),bottom(to))-RULES.cell/2;
    const type=!('kind' in e)?'hidden passage':e.kind==='wall'?'wall':e.obstacle?'rubble':
      (e.way??way(r,to))+(e.kind==='ladder'&&e.door?' · hatch':'')+(e.door?.state==='shut'?' shut':'');
    return {to,label:type+' → '+roomName(to.name,c)+' #'+(to.id+1),
      x:100*(x-left(r))/width(r),y:100*(y-top(r))/(bottom(r)-top(r))};
  });
}

export function roomMap(p:Place,f:Floor,c:Catalog,navigate:(patch:Partial<Place>)=>void){
  const host=get('roomMap'),s=p.sheet!,type=roomById(s.key,c)!;
  const room=p.selected&&p.selected.name===s.key?f.rooms[p.selected.id]:undefined;
  const clamp=(n:number|undefined,[a,b]:number[])=>Math.min(b,Math.max(a,n??a));
  const storeys=(n:number)=>n+(n===1?' storey':' storeys');
  const w=room?width(room):RULES.cell*clamp(s.width,type.width);
  const h=room?bottom(room)-top(room):RULES.cell*clamp(s.height,type.height);
  const axis=(k:'width'|'height',unit:string,n:number)=>{
    const [a,b]=type[k];
    return `<label>${k} <select data-size="${k}">${Array.from({length:b-a+1},(_,i)=>
      `<option value="${i+a}" ${(i+a)*RULES.cell===n?'selected':''}>${k==='width'?(i+a)*RULES.cell+' '+unit:storeys((i+a)/2)}</option>`).join('')}</select></label>`;
  };
  const routes=room?openings(f,room,c):[];
  const dots:string[]=[],rows:string[]=[];
  if(room){
    // Use the very same first-frame placement, on a detached floor.
    const state=startFloor(p.seed,{s:p.seed},structuredClone({rooms:f.rooms,edges:f.edges,groups:f.groups,passages:f.passages}),c);
    const spot=(step:number,kind:string,symbol:string,label:string)=>{
      dots.push(`<span class="${kind}" title="${esc(label)} · step ${step}" style="left:${100*step/w}%">${symbol}</span>`);
    };
    const steps=room.containerSteps.slice(0,containerCount(room));
    for(const step of steps)spot(step,'boxMark','▣','Container');
    if(steps.length)rows.push('▣ Container steps · '+steps.join(', '));
    if(room.entrance||room.exit){
      const label=room.exit?'Gate':'Camp',n=room.exit?room.gateStep:room.campStep;
      spot(n,'startMark','◆',label);rows.push('◆ '+label+' · step '+n);
    }
    const groups=new Map<number,string[]>();
    for(const g of state.groups.filter(g=>g.at===room.id))for(const e of g.foes){
      const name=foeName(e.kind,c)+' L'+e.level;
      groups.set(e.step!,[...groups.get(e.step!)??[],name]);
    }
    for(const [step,names] of groups){
      const name=names.join(' + ');
      spot(step,'enemyMark',names.length===1?'●':'●×'+names.length,name);
      rows.push('● '+esc(name)+' · step '+step);
    }
    const loose=finds(room).map(id=>findIcon(f,room,id)+' '+disposition(f,room,id)+' · '+esc(itemName(id,c)));
    if(room.supplies)loose.push(room.supplies+' supplies');
    if(loose.length)rows.push('In this room · '+loose.join(' · '));
  }
  host.innerHTML=`<div class="wb-row"><button id="toFloor">← Floor</button>
    <strong>${esc(type.name)} ${room?'#'+(room.id+1):'· Sample'}</strong>
    <span>${w} steps × ${storeys(h/RULES.steps)}</span></div>
    ${room?'':`<div class="wb-row">${axis('width','steps',w)}${axis('height','storeys',h)}</div>`}
    <div class="roomStage"><div class="roomBox" style="width:min(100cqw,${100*w/h}cqh);aspect-ratio:${w}/${h};background-size:${100/w}% ${100*RULES.cell/h}%">
      ${dots.join('')}${routes.map((a,i)=>`<button data-way="${i}" title="${esc(a.label)}" aria-label="${esc(a.label)}" style="left:${a.x}%;top:${a.y}%">${i+1}</button>`).join('')}
    </div></div>
    ${room?`<div class="wb-row">${routes.map((a,i)=>`<button data-way="${i}"><b>${i+1}</b> · ${esc(a.label)}</button>`).join('')}</div>
    <div class="roomFacts">${rows.map(r=>'<span>'+r+'</span>').join('')||'Empty room'}</div>`:
    '<small>Sample only · Open a room on the floor to see its exits and contents.</small>'}`;
  get('toFloor').onclick=()=>navigate({view:0,sheet:undefined});
  host.querySelectorAll<HTMLButtonElement>('[data-way]').forEach(el=>el.onclick=()=>{
    const {id,name}=routes[Number(el.dataset.way)].to;
    navigate({selected:{id,name},sheet:{category:1,key:name,level:1},view:0});
  });
  host.querySelectorAll<HTMLSelectElement>('[data-size]').forEach(el=>el.onchange=()=>{
    if(el.dataset.size==='width')s.width=Number(el.value);else s.height=Number(el.value);
    roomMap(p,f,c,navigate);
  });
}
