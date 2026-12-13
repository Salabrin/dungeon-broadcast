import {kinds} from '../sim/plans';
import {icon} from './icons';
import {canCopy,title,ref} from './libraryContent';
import {preview,type Library,type FloorType} from './sets';
import type {Place,Sheet} from './navigation';
import {button,get,input,esc,pressed} from './frame';
import {editor as t,sets as w} from './words';

export function browser(book:Library,named:(action:string,f?:FloorType)=>void,
  navigate:(p:Partial<Place>)=>void,open:(s:Sheet)=>void,manage:(s:Sheet,action:string)=>void){
  let category=0;
  get('drawer').innerHTML=`<div class="wb-row"><h2>${t.browse}</h2>
    ${t.categories.map((c,i)=>`<button data-category="${i}">${c}</button>`).join('')}
    <span class="spacer"></span><button id="closeDrawer">${t.close}</button></div>
    <div class="wb-row"><input type="search" id="libraryQuery" placeholder="${t.filter}" aria-label="${t.browse}">
    <button id="newType" class="primary">+ ${t.new}</button></div><div id="cards"></div>`;
  const cards=get('cards'),tabs=get('drawer').querySelectorAll<HTMLButtonElement>('[data-category]'),q=input('libraryQuery');
  tabs.forEach((b,i)=>b.onclick=()=>{category=i;q.value='';render();});
  button('closeDrawer').onclick=()=>button('browser').click();
  button('newType').onclick=()=>named(t.new);
  q.oninput=render;
  function render(){
    button('newType').hidden=!!category;
    tabs.forEach((b,i)=>pressed(b,i===category));
    cards.replaceChildren();
    const match=(name:string)=>name.toLowerCase().includes(q.value.trim().toLowerCase());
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
      const keys=[[],kinds.map(k=>k.name),[...book.live.foes,book.live.boss].map(f=>f.kind),Object.keys(book.live.items),['mara'],['enemy']][category];
      for(const key of keys){
        const name=category>=2?title(book.live,ref(category,key)):key;
        if(!match(name))continue;
        const b=document.createElement('button');
        if(category===1)b.innerHTML=icon(key);
        b.append(name);
        const s=ref(category,key);
        b.dataset.open=key;b.onclick=()=>open(s);
        if(category===2||category===3){
          const card=document.createElement('div');card.className='typeCard';card.append(b);
          for(const a of [w.duplicate,w.rename,w.remove]){
            if(a===w.duplicate&&!canCopy(book.live,s))continue;
            const act=document.createElement('button');act.textContent=a;act.dataset.action=a;
            act.onclick=()=>manage(s,a);card.append(act);
          }
          cards.append(card);
        }else cards.append(b);
      }
    }
    if(!cards.children.length)cards.textContent=t.emptyList;
  }
  return {render};
}
