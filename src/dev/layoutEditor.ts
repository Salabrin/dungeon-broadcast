import {drawings,fixedGroup,roomProtection,type RoomType,type Spot} from '../sim/roomTypes';
import {width} from '../sim/geometry';
import {resolveSpots} from '../sim/layout';
import {closedContainer} from '../view/roomArt';
import {esc} from './frame';
import {ref} from './libraryContent';
import {selectedTable,collection} from './tables';
import type {Library} from './sets';
import type {Place,Sheet} from './navigation';
import type {Floor} from './diagram';

export function layoutView(p:Place,f:Floor,type:RoomType){
  const room=p.selected?.name===type.id?f.rooms[p.selected.id]:undefined;
  const [lo,hi]=type.width;
  const steps=room?width(room):4*Math.min(hi,Math.max(lo,p.sheet?.width??lo));
  const all=resolveSpots(type.spots,steps);
  const visible=room?room.containers.map((c,i)=>({
    spot:type.spots.find(x=>x.id===c.spot)!,step:room.containerSteps[i],box:c
  })):all.map(x=>({...x,box:undefined}));
  const free=Array.from({length:steps-1},(_,i)=>i+1).filter(n=>!all.some(x=>x.step===n)&&!visible.some(x=>x.step===n));
  return {room,steps,visible,free};
}

export function picture(s:Spot){
  return `<svg aria-hidden="true" viewBox="0 0 30 30">${closedContainer(s.drawing).map(([d,fill,stroke,w=2])=>
    `<path d="${d}" fill="${fill||'none'}" stroke="${stroke||'none'}" stroke-width="${w}"/>`).join('')}</svg>`;
}

export function layoutEditor(host:HTMLElement,book:Library,r:RoomType,p:Place,f:Floor,
    attempt:(fn:()=>void)=>void,open:(s:Sheet)=>void){
  const s=p.sheet!,{steps,visible,free}=layoutView(p,f,r);
  const chosen=r.spots.find(x=>x.id===s.spot);
  const one=<T extends HTMLElement>(sel:string)=>host.querySelector<T>(sel)!;
  function patch(fields:Partial<RoomType>,focus=s.spot){
    attempt(()=>{book.editThing(s,fields);s.spot=focus;});
  }
  function select(id:number,step?:number){
    if(step===undefined)attempt(()=>{s.spot=id;});
    else patch({spots:r.spots.map(x=>x.id===id?{...x,place:step/steps}:x)},id);
    document.getElementById('spotFields')?.scrollIntoView({block:'nearest'});
  }
  const table=(category:number,key?:string)=>{
    const label=category===6?'loot':'enemy';
    return `<div class="wb-row"><label>${category===6?'Loot':'Enemy'} table
      <select data-local="${category}"><option value="">Floor's ${label} table</option>${collection(book.live,category).map(t=>
        `<option value="${t.id}" ${key===t.id?'selected':''}>${esc(t.name)}</option>`).join('')}</select></label><button data-table-open="${category}">Open</button></div>`;
  };
  const num=(id:string,label:string,n:number,min:number,max:number,step='1')=>
    `<label>${label} <input type="number" id="${id}" min="${min}" max="${max}" step="${step}" value="${n}"></label>`;
  const fixed=fixedGroup(r.id);
  host.innerHTML=`<h3>Layout <small id="boxMean"></small></h3>
    <div class="spotList">${r.spots.map(x=>{
      const at=visible.find(v=>v.spot===x);
      return `<button data-spot="${x.id}" aria-pressed="${chosen===x}">${picture(x)}<span>${x.drawing} · ${at?'step '+at.step:x.minWidth*4>steps?'needs '+x.minWidth*4+' steps':'missed'}<small>${x.chance}%${x.always?' · always a find':''}</small></span></button>`;
    }).join('')}</div>
    <div class="wb-row"><button id="addSpot" ${free.length?'':'disabled'}>+ Add container</button>
      ${chosen?'<button id="removeSpot">Remove</button>':''}${free.length?'':'No free step'}</div>
    ${chosen?`<div id="spotFields"><div class="wb-row"><label>Drawing <select id="boxDrawing">${drawings.map(d=>
      `<option ${d===chosen.drawing?'selected':''}>${d}</option>`).join('')}</select></label>
      ${num('boxPlace','Place %',Number((chosen.place*100).toFixed(3)),0,100,'any')}</div>
      <div class="wb-row">${num('boxWidth','Least width · cells',chosen.minWidth,1,6)}${num('boxChance','Chance %',chosen.chance,0,100)}</div>
      ${table(6,chosen.lootTable)}
      <label><input id="boxAlways" type="checkbox" ${chosen.always?'checked':''}> Always holds a find</label></div>`:''}
    <div class="wb-row"><label><input type="checkbox" id="canGroup" ${fixed?'disabled':''} ${r.canGroup?'checked':''}> Can hold an enemy group</label>
      ${fixed?`<small>Fixed · ${esc(roomProtection(r.id))}</small>`:''}</div>
    ${r.canGroup?table(7,r.enemyTable):''}
    ${num('crates','Crates that always lie here',r.crates,0,120)}`;
  host.querySelectorAll<HTMLButtonElement>('[data-spot]').forEach(b=>b.onclick=()=>select(Number(b.dataset.spot)));
  one('#addSpot').onclick=()=>{
    const id=1+Math.max(0,...r.spots.map(x=>x.id));
    patch({spots:[...r.spots,{id,drawing:'crate',place:free[0]/steps,minWidth:steps/4,chance:100,always:false}]},id);
    document.getElementById('spotFields')?.scrollIntoView({block:'nearest'});
  };
  function update(fields:Partial<Spot>){
    const next={...chosen!,...fields};
    if(!next.lootTable)delete next.lootTable;
    patch({spots:r.spots.map(x=>x===chosen?next:x)});
  }
  const field=(id:string)=>one<HTMLInputElement>('#'+id);
  if(chosen){
    one('#removeSpot').onclick=()=>patch({spots:r.spots.filter(x=>x!==chosen)},0);
    const drawing=one<HTMLSelectElement>('#boxDrawing');
    drawing.onchange=()=>update({drawing:drawing.value as Spot['drawing']});
    field('boxPlace').onchange=()=>update({place:field('boxPlace').valueAsNumber/100});
    field('boxWidth').onchange=()=>update({minWidth:field('boxWidth').valueAsNumber});
    field('boxChance').onchange=()=>update({chance:field('boxChance').valueAsNumber});
    field('boxAlways').onchange=()=>update({always:field('boxAlways').checked});
  }
  field('canGroup').onchange=()=>patch({canGroup:!r.canGroup});
  field('crates').onchange=()=>patch({crates:field('crates').valueAsNumber});
  host.querySelectorAll<HTMLSelectElement>('[data-local]').forEach(el=>{
    const cat=Number(el.dataset.local);
    el.onchange=()=>cat===6?update({lootTable:el.value||undefined}):patch({enemyTable:el.value||undefined});
    one('[data-table-open="'+cat+'"]').onclick=()=>open(ref(cat,el.value||selectedTable(book.live,book.current().draft,cat).id));
  });
  return select;
}
