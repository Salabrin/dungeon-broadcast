import type {Library} from './sets';
import type {Sheet} from './navigation';
import {collection,uses} from './tables';
import {ref} from './libraryContent';
import {esc} from './frame';
import {addMenu,pieceIcon,portrait} from './addMenu';
import {foeName,itemName} from '../ui/strings';
import {enemyById} from '../sim/catalog';
import type {Metrics} from './census';

export function tableSheet(book:Library,host:HTMLElement,change:(fn:()=>void)=>void,open:(s:Sheet)=>void,close:()=>void,onFloor:(id:number)=>void){
  let current:Sheet,problem='',saved=book.content,draft=book.live;
  function metrics(m?:Metrics){
    const out=host.querySelector('#drawn');
    if(!out||!current)return;
    const enemy=current.category===7;
    const n=m?.budget.drawn.get(current.key);
    const groups=m?.budget.enemies.get(current.key);
    out.textContent=!m?'Counting…':enemy?((groups??0)/200).toFixed(2)+' groups per floor':
      (n?.floors??0)+' of 200 floors · '+((n?.count??0)/200).toFixed(2)+' pieces per floor · '+((n?.held??0)/200).toFixed(2)+' carried';
  }
  function render(s:Sheet){
    if(current!==s||saved!==book.content||draft!==book.live)problem='';
    saved=book.content;draft=book.live;
    current=s;
    const c=book.live,enemy=s.category===7,table=collection(c,s.category).find(t=>t.id===s.key)!;
    const entries=table.entries,keys=Object.keys(entries),used=uses(c,book.types,s.category,s.key);
    const before=collection(book.content,s.category).find(t=>t.id===s.key)!.entries;
    const allowed=(id:string)=>{
      const f=enemyById(id,c)!;
      return s.level>=f.minLevel&&s.level<=f.maxLevel;
    };
    function share(id:string){
      const total=keys.reduce((a,k)=>a+((enemy?allowed(k):c.items[k].tier===c.items[id].tier)?entries[k]:0),0);
      return (enemy&&!allowed(id))?'Outside':total?Number((100*entries[id]/total).toFixed(1))+'%':'–';
    }
    const weight=(id:string)=>entries[id];
    s.level=Math.max(1,s.level);
    host.innerHTML=`<div class="thingHead"><h2>${esc(table.name)}</h2><button data-close>Close</button></div>
      <div class="wb-row"><button id="addEntries">+ Add ${enemy?'enemies':'equipment'}…</button>
        ${enemy?'<label>Share at level <select>'+Array.from({length:8},(_,i)=>'<option>'+(i+1)+'</option>').join('')+'</select></label>':''}</div>
      <h3>Where it turns up · ${esc(book.current().name)}</h3><output id="drawn"></output>
      <h3>Used by</h3><div id="usedBy" class="wb-row"></div>
      <h3>Weight · ${enemy?'share at this level':'share within tier before repeats'}</h3>
      <div id="sheetError" role="alert">${esc(problem)}</div><div id="entries"></div>`;
    const choice=host.querySelector('select');
    if(choice){choice.value=String(s.level);choice.onchange=()=>{s.level=+choice.value;change(()=>{});};}
    host.querySelector<HTMLButtonElement>('[data-close]')!.onclick=close;
    const deps=host.querySelector('#usedBy')!;
    for(const f of used.floors){
      const b=document.createElement('button');b.textContent=f.name;b.onclick=()=>onFloor(f.id);deps.append(b);
    }
    for(const r of used.rooms){
      const b=document.createElement('button');b.textContent=r.name;b.onclick=()=>open(ref(1,r.id));deps.append(b);
    }
    for(const f of used.foes){
      const b=document.createElement('button');b.textContent=foeName(f.kind,c);b.onclick=()=>open(ref(2,f.kind));deps.append(b);
    }
    if(!deps.childElementCount)deps.textContent='Nothing yet';
    function edit(next:Record<string,number>){
      try{problem='';change(()=>book.editThing(s,{entries:next}));}
      catch{problem='Refused · weight must be between 0 and 100.';change(()=>{});}
    }
    host.querySelector<HTMLButtonElement>('#addEntries')!.onclick=()=>addMenu(c,enemy,keys,ids=>{
      edit({...entries,...Object.fromEntries(ids.map(id=>[id,1]))});
      host.querySelector('.entry:last-child')?.scrollIntoView({block:'nearest'});
    });
    const list=host.querySelector('#entries')!;
    if(!keys.length)list.textContent='Empty table · no draws';
    for(const id of keys){
      const row=document.createElement('div'),f=enemyById(id,c),i=c.items[id];
      const name=esc(enemy?foeName(id,c):itemName(id,c));
      row.className='entry';row.dataset.entry=id;
      row.innerHTML=`${enemy?'<canvas></canvas>':pieceIcon(id,c)}
        <button class="itemLink">${name}<small>${enemy?'Levels '+f!.minLevel+'–'+f!.maxLevel:i.slot+' · tier '+i.tier}</small></button>
        <input aria-label="${name} weight" type="number" min="0" max="100" step="any" value="${weight(id)}">
        <output>${share(id)}</output><button class="removeEntry" aria-label="Remove ${name}">×</button>`;
      list.append(row);
      if(enemy)portrait(row.querySelector('canvas')!,id,c);
      row.querySelector<HTMLButtonElement>('.itemLink')!.onclick=()=>open(ref(enemy?2:3,id));
      const input=row.querySelector('input')!;
      input.classList.toggle('changedWeight',before[id]!==entries[id]);
      input.onchange=()=>edit({...entries,[id]:input.valueAsNumber});
      input.onkeydown=e=>{if(e.key==='Enter')input.blur();};
      row.querySelector<HTMLButtonElement>('.removeEntry')!.onclick=()=>{
        const next={...entries};delete next[id];edit(next);
      };
    }
  }
  return {render,metrics};
}
