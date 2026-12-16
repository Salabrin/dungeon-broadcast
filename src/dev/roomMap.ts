import {roomById,roomName,type Catalog} from '../sim/catalog';
import {startFloor} from '../sim/game';
import {icon} from './icons';
import {left,width,top,bottom,way} from '../sim/geometry';
import {layoutView,picture} from './layoutEditor';
import {RULES} from '../sim/rules';
import type {Room,Edge} from '../sim/types';
import {itemName,foeName} from '../ui/strings';
import {disposition,findIcon,waySymbol,type Floor} from './diagram';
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
    return {to,vertical,symbol:waySymbol(r,to,'kind' in e?e:undefined),label:type+' → '+roomName(to.name,c)+' #'+(to.id+1),
      x:100*(x-left(r))/width(r),y:100*(y-top(r))/(bottom(r)-top(r))};
  });
}

export function roomMap(p:Place,f:Floor,c:Catalog,navigate:(patch:Partial<Place>)=>void,select:(id:number,step?:number)=>void,refresh:()=>void){
  const host=get('roomMap'),s=p.sheet!,type=roomById(s.key,c)!;
  const {room,steps:w,visible,free}=layoutView(p,f,type);
  const clamp=(n:number|undefined,[a,b]:number[])=>Math.min(b,Math.max(a,n??a));
  const storeys=(n:number)=>n+(n===1?' storey':' storeys');
  const h=room?bottom(room)-top(room):RULES.cell*clamp(s.height,type.height);
  const axis=(k:'width'|'height',unit:string,n:number)=>{
    const [a,b]=type[k];
    return `<label>${k} <select data-size="${k}">${Array.from({length:b-a+1},(_,i)=>
      `<option value="${i+a}" ${(i+a)*RULES.cell===n?'selected':''}>${k==='width'?(i+a)*RULES.cell+' '+unit:storeys((i+a)/2)}</option>`).join('')}</select></label>`;
  };
  const routes=room?openings(f,room,c):[];
  const dots:string[]=[],rows:string[]=[];
  for(const {spot,step,box} of visible){
    const holds=box?.holds;
    const name=spot.drawing+' · step '+step+(box?' · '+(!holds?'Empty':holds.kind==='supply'?'Supply crate':itemName(holds.item,c)):' · '+spot.chance+'%');
    dots.push(`<button class="boxMark" data-box="${spot.id}" title="${esc(name)}" aria-label="${esc(name)}"
      aria-pressed="${s.spot===spot.id}" style="left:${100*step/w}%;opacity:${spot.chance<100?.67:1}">${picture(spot)}</button>`);
    if(box)rows.push(`<button data-content="${spot.id}">${picture(spot)}${esc(name)}</button>`);
  }
  if(room){
    // Use the very same first-frame placement, on a detached floor.
    const state=startFloor(p.seed,{s:p.seed},structuredClone({rooms:f.rooms,edges:f.edges,groups:f.groups,passages:f.passages}),c);
    const spot=(step:number,kind:string,symbol:string,label:string)=>{
      dots.push(`<span class="${kind}" title="${esc(label)} · step ${step}" style="left:${100*step/w}%">${symbol}</span>`);
    };
    if(room.entrance||room.exit){
      const label=room.exit?'Gate':'Camp',n=room.exit?room.gateStep:room.campStep;
      const symbol=icon(room.exit?'gate hall':'start room');
      spot(n,'startMark',symbol,label);rows.push(symbol+label+' · step '+n);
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
    const loose=room.loot.map(id=>findIcon(f,room,id)+' '+disposition(f,room,id)+' · '+esc(itemName(id,c)));
    if(room.supplies)loose.push(room.supplies+(room.supplies===1?' supply':' supplies'));
    if(loose.length)rows.push('In this room · '+loose.join(' · '));
  }
  host.innerHTML=`<div class="wb-row"><button id="toFloor">← Floor</button>
    <strong>${esc(type.name)} ${room?'#'+(room.id+1):'· Sample'}</strong>
    <span>${w} steps × ${storeys(h/RULES.steps)}</span></div>
    ${room?'':`<div class="wb-row">${axis('width','steps',w)}${axis('height','storeys',h)}</div>`}
    <small>Drag along the floor · Select to edit · Faint containers roll a chance</small>
    <div class="roomStage"><div class="roomBox" style="--step:${100/w}%;width:min(100cqw,${100*w/h}cqh);aspect-ratio:${w}/${h};background-size:${100/w}% ${100*RULES.cell/h}%">
      ${dots.join('')}${routes.map((a,i)=>`<button data-way="${i}" class="${a.vertical?(a.y===100?'below':'above'):''}" title="${esc(a.label)}" aria-label="${esc(a.label)}" style="left:${a.x}%;top:${a.y}%"><svg viewBox="-1.2 -1.2 2.4 2.4">${a.symbol}</svg></button>`).join('')}
    </div></div>
    ${room?`<div class="wb-row">${routes.map((a,i)=>`<button data-way="${i}"><svg viewBox="-1.2 -1.2 2.4 2.4">${a.symbol}</svg> ${esc(a.label)}</button>`).join('')}</div>
    <div class="roomFacts">${rows.map(r=>'<span>'+r+'</span>').join('')||'Empty room'}</div>`:
    '<small>Sample only · Open a room on the floor to see its exits and contents.</small>'}`;
  host.querySelectorAll<HTMLButtonElement>('[data-content]').forEach(b=>b.onclick=()=>select(Number(b.dataset.content)));
  host.querySelectorAll<HTMLButtonElement>('[data-box]').forEach(b=>{
    const id=Number(b.dataset.box),from=visible.find(v=>v.spot.id===id)!.step;
    let target=from;
    b.onpointerdown=ev=>{
      if(ev.button!==0)return;
      b.setPointerCapture(ev.pointerId);
      const rect=b.parentElement!.getBoundingClientRect();
      b.onpointermove=e=>{
        const want=(e.clientX-rect.left)*w/rect.width;
        target=free.reduce((a,n)=>Math.abs(n-want)<Math.abs(a-want)?n:a,from);
        b.style.left=100*target/w+'%';
      };
      b.onpointercancel=()=>{b.onpointermove=null;target=from;b.style.left=100*from/w+'%';};
      b.onpointerup=()=>{b.onpointermove=null;if(target!==from)select(id,target);};
    };
    b.onclick=()=>select(id);
  });
  get('toFloor').onclick=()=>navigate({view:0,sheet:undefined});
  host.querySelectorAll<HTMLButtonElement>('[data-way]').forEach(el=>el.onclick=()=>{
    const {id,name}=routes[Number(el.dataset.way)].to;
    navigate({selected:{id,name},sheet:{category:1,key:name,level:1},view:0});
  });
  host.querySelectorAll<HTMLSelectElement>('[data-size]').forEach(el=>el.onchange=()=>{
    if(el.dataset.size==='width')s.width=Number(el.value);else s.height=Number(el.value);
    refresh();
  });
}
