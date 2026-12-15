import {table} from './contentTable';
import {drawEnemy} from './portraits';
import {enemyById} from '../sim/catalog';
import {floorIcon} from '../ui/floorArt';
import {RULES} from '../sim/rules';
import {roomById} from '../sim/catalog';
import {ruleChanges} from './neighbours';
import {icon} from './icons';
import {canCopy,title,ref,changed} from './libraryContent';
import {preview,type Library,type FloorType} from './sets';
import type {Place,Sheet} from './navigation';
import {button,get,input,esc,pressed} from './frame';
import {editor as t,sets as w} from './words';

export function browser(book:Library,named:(action:string,f?:FloorType)=>void,
  navigate:(p:Partial<Place>)=>void,open:(s:Sheet)=>void,manage:(s:Sheet,action:string)=>void){
  let category=0,column=-1,direction=1,level=1;
  const enemy=()=>category===2;
  get('drawer').innerHTML=`<div class="wb-row"><h2>${t.browse}</h2>
    ${t.categories.map((c,i)=>`<button data-category="${i}">${c}</button>`).join('')}
    <span class="spacer"></span><button id="closeDrawer">${t.close}</button></div>
    <div class="wb-row"><input type="search" id="libraryQuery" placeholder="${t.filter}" aria-label="${t.browse}">
    <label id="compareLevel"></label>
    <button id="newType" class="primary">+ ${t.new}</button></div><div id="cards"></div>`;
  const cards=get('cards'),tabs=get('drawer').querySelectorAll<HTMLButtonElement>('[data-category]'),q=input('libraryQuery');
  tabs.forEach((b,i)=>b.onclick=()=>{category=i;column=-1;direction=1;level=enemy()?1:0;q.value='';render();});
  button('closeDrawer').onclick=()=>button('browser').click();
  button('newType').onclick=()=>named(t.new);
  q.oninput=render;
  function showTable(match:(name:string)=>boolean){
    const choice=get('compareLevel'),min=enemy()?1:0,max=enemy()?RULES.maxLevel:RULES.mergeCap;
    if(category===2||category===3){
    choice.innerHTML=(enemy()?'Level ':'Merge level ')+`<select aria-label="Table level">
      ${Array.from({length:max-min+1},(_,i)=>`<option ${i+min===level?'selected':''}>${i+min}</option>`).join('')}</select>`+
      (enemy()?'<small> Alone · grey rows outside range</small>':'');
    const select=choice.querySelector('select')!;
    select.onchange=()=>{level=Number(select.value);render();choice.querySelector('select')!.focus({preventScroll:true});};
    }
    const {headings,rows}=table(book.live,category,level,column,direction,book.types);
    const grid=document.createElement('table');grid.className='catalog';
    grid.innerHTML='<thead><tr>'+headings.map((h,i)=>
      `<th aria-sort="${column!==i?'none':direction===1?'ascending':'descending'}"><button data-sort="${i}">${h}${column===i?direction===1?' ↑':' ↓':''}</button></th>`
    ).join('')+'<th>Actions</th></tr></thead>';
    const body=grid.createTBody();
    for(const {cells,sheet,mark,outside} of rows){
      const key=sheet.key,name=String(cells[0]);
      if(!match(name))continue;
      const row=body.insertRow();row.classList.toggle('outside',outside);
      const art=category>=6?'':category===1?icon(roomById(key,book.live)!.art):enemy()?'<canvas></canvas>':floorIcon({id:0,def:key,level,count:1,turn:0,usesLeft:0,place:{type:'pack',x:0,y:0}},book.live);
      const notes=[mark,changed(book.live,book.content,sheet).length||category===1&&ruleChanges(book.live,book.content,key).some(pair=>pair.split('|')[0]===key)?'Draft':''].filter(Boolean).join(' · ');
      row.insertCell().innerHTML=`<button data-open="${key}">${art}<span>${esc(name)}<small>${notes}</small></span></button>`;
      if(enemy())drawEnemy(row.querySelector('canvas')!,enemyById(key,book.live)!.art??key);
      row.querySelector('button')!.onclick=()=>open({...sheet});
      for(const value of cells.slice(1))row.insertCell().textContent=String(value);
      const actions=row.insertCell();
      for(const a of [w.duplicate,w.rename,w.remove]){
        if(a===w.duplicate&&!canCopy(book.live,sheet))continue;
        const act=document.createElement('button');act.textContent=a;act.dataset.action=a;
        act.onclick=()=>manage(sheet,a);actions.append(act);
      }
    }
    grid.querySelectorAll<HTMLButtonElement>('[data-sort]').forEach((b,i)=>b.onclick=()=>{
      direction=column===i?-direction:1;column=i;
      render();cards.querySelector<HTMLButtonElement>('[data-sort="'+i+'"]')!.focus({preventScroll:true});
    });
    cards.append(grid);
    if(!body.rows.length)cards.append(t.emptyList);
  }
  function render(){
    button('newType').hidden=!!category;
    tabs.forEach((b,i)=>pressed(b,i===category));
    cards.replaceChildren();
    const match=(name:string)=>name.toLowerCase().includes(q.value.trim().toLowerCase());
    const tabular=category>=1&&category<=3||category>=6;
    get('compareLevel').hidden=!tabular||category===1||category>=6;
    cards.classList.toggle('tabular',tabular);
    if(tabular)return showTable(match);
    if(!category){
      for(const f of book.types.filter(f=>match(f.name))){
        const card=document.createElement('div');card.className='typeCard';
        card.classList.toggle('active',book.current()===f);
        card.innerHTML=`<b>${esc(f.name)}</b><small>${preview(f)?t.draft:book.problem||t.saved}${Object.keys(f.draft).length?' · '+t.different:''}</small>`;
        for(const action of [t.use,w.duplicate,w.rename,w.remove]){
          const b=document.createElement('button');b.textContent=action;
          b.disabled=!f.id&&(action===w.rename||action===w.remove);
          b.onclick=()=>action===t.use?navigate({owner:f.id,sheet:undefined,filter:'',total:-1,query:'',camera:undefined}):named(action,f);
          card.append(b);
        }
        cards.append(card);
      }
    }else{
      const keys=[category===4?'mara':'enemy'];
      for(const key of keys){
        const name=category>=2?title(book.live,ref(category,key)):key;
        if(!match(name))continue;
        const b=document.createElement('button');
        b.append(name);
        const s=ref(category,key);
        b.dataset.open=key;b.onclick=()=>open(s);
        cards.append(b);
      }
    }
    if(!cards.children.length)cards.textContent=t.emptyList;
  }
  return {render};
}
