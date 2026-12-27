import {floorIcon} from '../ui/floorArt';
import {itemName,foeName} from '../ui/strings';
import {equipment,enemyById,type Catalog} from '../sim/catalog';
import {drawEnemy} from './portraits';
import {esc,get} from './frame';

export const pieceIcon=(key:string,c:Catalog)=>floorIcon({id:0,def:key,level:0,count:1,turn:0,usesLeft:0,place:{type:'pack',x:0,y:0}},c);
export function portrait(canvas:HTMLCanvasElement,key:string,c:Catalog){
  drawEnemy(canvas,enemyById(key,c)!.art??key);
}
export function addMenu(c:Catalog,enemy:boolean,existing:string[],add:(keys:string[])=>void){
  const box=document.createElement('dialog');
  box.id='pickEntries';
  const items=Object.values(c.items).filter(equipment);
  const options=(xs:(number|string)[])=>xs.map(x=>'<option>'+esc(String(x))+'</option>').join('');
  box.innerHTML=`<h2>Add ${enemy?'enemies':'equipment'}</h2><div class="wb-row"><input type="search" placeholder="Search by name" aria-label="Search by name">
    ${enemy?'':`<select aria-label="Slot"><option value="">All slots</option>${options([...new Set(items.map(i=>i.slot))])}</select>
      <select aria-label="Tier"><option value="">All tiers</option>${options([1,2,3,4])}</select>`}</div>
    <div class="pickList"></div><div class="wb-row"><button>Cancel</button><span class="spacer"></span><button disabled>Add selected</button></div>`;
  get('workbench').append(box);
  const q=box.querySelector('input')!,[slot,tier]=box.querySelectorAll('select'),list=box.querySelector('.pickList')!;
  const [cancel,ok]=box.querySelectorAll('button'),picked=new Set<string>();
  function count(){ok.textContent='Add selected ('+picked.size+')';ok.disabled=!picked.size;}
  function show(){
    list.replaceChildren();
    for(const id of enemy?c.foes.map(f=>f.kind):items.map(i=>i.id)){
      const i=c.items[id],f=enemyById(id,c),name=enemy?foeName(id,c):itemName(id,c);
      if(!name.toLowerCase().includes(q.value.trim().toLowerCase())||!enemy&&(slot.value&&i.slot!==slot.value||tier.value&&i.tier!==+tier.value))continue;
      const row=document.createElement('label'),used=existing.includes(id);
      row.innerHTML=`<input type="checkbox">${enemy?'<canvas></canvas>':pieceIcon(id,c)}
        <span>${esc(name)}</span><small>${enemy?'Levels '+f!.minLevel+'–'+f!.maxLevel:i.slot+' · tier '+i.tier}</small>${used?'Already added':''}`;
      const check=row.querySelector('input')!;
      check.checked=used||picked.has(id);check.disabled=used;
      check.onchange=()=>{if(check.checked)picked.add(id);else picked.delete(id);count();};
      list.append(row);
      if(enemy)portrait(row.querySelector('canvas')!,id,c);
    }
    if(!list.childElementCount)list.textContent='No matches';
  }
  box.onclose=()=>box.remove();cancel.onclick=()=>box.close();
  ok.onclick=()=>{box.close();add([...picked]);};
  q.oninput=show;if(!enemy)slot.onchange=tier.onchange=show;
  show();box.showModal();q.focus();
}
