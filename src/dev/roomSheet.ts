import {originalRooms} from '../sim/roomTypes';
import {useOf} from './roomUse';
import {neighbours} from './neighbours';
import {roomById} from '../sim/catalog';
import type {RoomType} from '../sim/roomTypes';
import {layoutEditor} from './layoutEditor';
import type {Place,Sheet} from './navigation';
import type {Library} from './sets';
import type {Floor} from './diagram';
import type {Metrics} from './census';
import {icon} from './icons';
import {esc} from './frame';

function scale(r:RoomType){
  const w=r.width[1]*4,h=r.height[1]*4;
  return `<div class="sizes"><svg viewBox="-1 -1 ${w+2} ${h+2}" aria-label="Bounds to scale">
    <defs><pattern id="units" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M0 4V0H4" stroke="#607086" stroke-width=".1" fill="none"/></pattern></defs>
    <rect width="${w}" height="${h}" fill="url(#units)" stroke="#99caf9" stroke-width=".18"/>
    <rect width="${r.width[0]*4}" y="${h-r.height[0]*4}" height="${r.height[0]*4}" fill="#ffc35b33" stroke="#ffc35b" stroke-width=".18"/>
    </svg><div><b>Min · ${r.width[0]*4} × ${r.height[0]/2}</b><br>Max · ${w} × ${h/8}<br><small>steps × storeys</small></div></div>`;
}
function range(r:RoomType,k:'width'|'height'){
  const max=k==='width'?6:12;
  const input=(i:number,type:string)=>`<input type="${type}" min="1" max="${max}" value="${r[k][i]}" data-bound="${k}" data-end="${i}" aria-label="${i?'Maximum':'Minimum'} ${k}">`;
  return `<div class="roomRange"><label>${k==='width'?'Width · cells of 4 steps':'Height · half-storeys'}</label>
    ${input(0,'number')}<div class="levels">${input(0,'range')}${input(1,'range')}</div>${input(1,'number')}</div>`;
}
export function roomSheet(book:Library,host:HTMLElement,change:(fn:()=>void)=>void,select:(id:number)=>void,onFloor:(owner:number,id:string)=>void,open:(s:Sheet)=>void){
  let interact:(id:number,step?:number)=>void;
  let key='',error='';
  function metrics(m?:Metrics){
    const out=host.querySelector('output');
    const boxes=host.querySelector('#boxMean'),n=m?.budget.perRoom.get(key);
    if(boxes)boxes.textContent=!m?'Counting…':n?n.mean+' containers / room · '+n.lo+'–'+n.hi+' · 200 floors':'Absent on 200 floors';
    if(out)out.textContent=m?(m.appearances.get(key)??0)+' of 200 floors':'Counting…';
  }
  function render(place:Place,floor:Floor){
    const s=place.sheet!;
    if(key!==s.key)error='';
    key=s.key;
    const r=roomById(key,book.live)!;
    const rooms=floor.rooms.filter(x=>x.name===key);
    host.innerHTML=`<div class="thingHead"><div class="portrait">${icon(r.art)}</div><h2>${esc(r.name)}</h2><button data-close>Close</button></div>
      <div class="wb-row"><label>Name <input id="roomTitle" maxlength="100" value="${esc(r.name)}"></label>
      <label>Drawing <select id="drawing">${originalRooms.map(k=>`<option value="${k.id}" ${r.art===k.id?'selected':''}>${k.name}</option>`).join('')}</select></label></div>
      <div id="layout"></div>
      <h3>Size</h3>${scale(r)}${range(r,'width')}${range(r,'height')}
      <h3>Placement</h3>
      ${key==='shaft'?'<p>Placed in the shaft of the building.</p>':`<div class="wb-row">Only at a dead end <button id="deadEnd" role="switch" aria-checked="${r.deadEnd}">${r.deadEnd?'Yes':'No'}</button></div>
      ${key==='start room'?'':`<div class="wb-row">Rooms from the start, at least <span><button data-step="-1">−</button><input id="away" aria-label="Minimum distance" type="number" min="0" max="34" value="${r.away}"><button data-step="1">+</button></span></div>`}`}
      <div id="sheetError" role="alert">${esc(error)}</div>
      <div id="neighbours"></div>
      <h3>On floor types</h3>
      ${book.types.map(f=>`<button data-floor="${f.id}">${esc(f.name)} <small>${useOf(f.draft,key).text}</small></button>`).join('')}
      <h3>Where it turns up</h3><output></output>
      <div class="wb-row">This seed · ${rooms.map(x=>`<button data-where="${x.id}">${esc(r.name)} #${x.id+1}</button>`).join('')||'none'}</div>`;
    const one=<T extends HTMLElement>(sel:string)=>host.querySelector<T>(sel)!;
    function attempt(fn:()=>void){
      error='';
      try{change(fn);}catch(e){error='Refused · '+(e as Error).message;change(()=>{});one('#sheetError').scrollIntoView({block:'nearest'});}
    }
    interact=layoutEditor(one('#layout'),book,r,place,floor,attempt,open);
    neighbours(book,key,one('#neighbours'),attempt);
    const edit=(patch:Partial<RoomType>)=>attempt(()=>book.editThing(s,patch));
    host.querySelectorAll<HTMLButtonElement>('[data-floor]').forEach(b=>b.onclick=()=>onFloor(Number(b.dataset.floor),key));
    one('[data-close]').onclick=()=>select(-1);
    host.querySelectorAll<HTMLButtonElement>('[data-where]').forEach(b=>b.onclick=()=>select(Number(b.dataset.where)));
    host.querySelectorAll<HTMLInputElement>('[data-bound]').forEach(el=>el.onchange=()=>{
      const k=el.dataset.bound as 'width'|'height';
      const values=[...r[k]];values[Number(el.dataset.end)]=el.valueAsNumber;
      edit({[k]:values});
    });
    const name=one<HTMLInputElement>('#roomTitle');
    name.onchange=()=>edit({name:name.value.trim()});
    name.onkeydown=ev=>{if(ev.key==='Enter')name.blur();};
    const drawing=one<HTMLSelectElement>('#drawing');
    drawing.onchange=()=>edit({art:drawing.value});
    const toggle=one('#deadEnd'),away=one<HTMLInputElement>('#away');
    if(toggle)toggle.onclick=()=>edit({deadEnd:!r.deadEnd});
    if(away)away.onchange=()=>edit({away:away.valueAsNumber});
    host.querySelectorAll<HTMLButtonElement>('[data-step]').forEach(b=>b.onclick=()=>edit({away:r.away+Number(b.dataset.step)}));
    host.querySelectorAll<HTMLInputElement>('input[type=number]').forEach(el=>el.onkeydown=ev=>{if(ev.key==='Enter')el.blur();});
  }
  return {render,metrics,spot:(id:number,step?:number)=>interact(id,step)};
}
