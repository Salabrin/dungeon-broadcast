import {containerCount} from '../sim/positions';
import {itemName,markup} from '../ui/strings';
import {gameCatalog,roomName,roomById} from '../sim/catalog';
import {findIcon,finds,hiddenCrates,foes,type Floor} from './diagram';
import {button,get,input,pressed} from './frame';
import type {Place} from './navigation';
import {editor as t,words} from './words';

import {icon} from './icons';

export function outline(select:(id:number)=>void,navigate:(p:Partial<Place>)=>void){
  get('outline').innerHTML=`<button id="floorType"></button>
    <div class="eyebrow">${t.onSeed}</div>
    <div id="totals">${t.totals.map((v,i)=>`<button data-total="${i}"><b></b>${v}</button>`).join('')}</div>
    <input id="query" type="search" placeholder="${t.filter}   /" aria-label="${t.filter}">
    <div class="eyebrow" id="sort"></div><div id="tree"></div>`;
  const tree=get('tree'),query=input('query');
  const totals=get('totals').querySelectorAll('button');
  let place:Place;
  button('floorType').onclick=()=>select(-1);
  totals.forEach((b,i)=>b.onclick=()=>navigate({total:place.total===i?-1:i,selected:undefined,sheet:undefined,query:'',view:0,pass:3,camera:undefined}));
  query.oninput=()=>{
    place.query=query.value;filter();
  };
  function filter(){
    const q=place.query.toLowerCase().trim();
    tree.querySelectorAll('button').forEach(b=>b.hidden=b.getAttribute('aria-pressed')!=='true'&&!b.parentElement!.textContent!.toLowerCase().includes(q));
    get('sort').textContent=tree.querySelector('button:not([hidden])')?(place.total<0?t.nearest:t.totals[place.total]):t.noRoom;
  }
  function render(p:Place,f:Floor,name:string,nearest:Floor['rooms'],catalog=gameCatalog){
    place=p;
    query.value=p.query;
    const tab=button('floorType');
    tab.textContent='▤  '+name;pressed(tab,!p.selected&&p.total===-1);
    const counts=f.rooms.map(r=>[1,f.groups.filter(g=>g.home===r.id&&!r.exit).length,f.deal.pieces.filter(p=>p.room===r.id).length,r.supplies,containerCount(r)]);
    totals.forEach((b,i)=>{
      const budget=[null,f.deal.groups,f.deal.finds,f.deal.supplies][i];
      b.querySelector('b')!.textContent=budget?budget.placed+' of '+budget.asked:String(counts.reduce((n,c)=>n+c[i],0));
      const hidden=i===2?f.hidden.hiddenFinds:i===3?f.hidden.hiddenSupplies:undefined;
      if(hidden)b.querySelector('b')!.textContent+=' · 🔍 '+hidden.placed+' of '+hidden.asked;
      pressed(b,i===p.total);
      if(i===2)b.title=t.findHint;
    });
    const matches:number[]=[];
    const active=tree.contains(document.activeElement);
    const old=tree.scrollTop;
    tree.innerHTML=nearest.map(r=>{
      if(p.total>=0){
        if(!counts[r.id][p.total]&&!(p.total===2&&finds(r).length)&&!(p.total===3&&hiddenCrates(r)))return '';
        matches.push(r.id);
      }
      const contents=[...foes(f,r.id,catalog,true),...finds(r).map((k,i)=>`<a href="#item" data-equipment="${k}">${findIcon(f,r,k,i)} ${markup(itemName(k,catalog))}</a>`),
        hiddenCrates(r)?'🔍 '+hiddenCrates(r)+' hidden crates':'',r.supplies?r.supplies+' '+words.supplies:'',containerCount(r)?containerCount(r)+' '+words.containers:''].filter(Boolean).join(' · ')||t.empty;
      return `<div><button data-pick="${r.id}" aria-pressed="${p.selected?.id===r.id}"><span>${icon(roomById(r.name,catalog)!.art)}</span>
        <span>${markup(roomName(r.name,catalog))}</span></button><small>${contents}</small></div>`;
    }).join('');
    filter();tree.scrollTop=old;
    tree.querySelectorAll('button').forEach(b=>b.onclick=()=>select(Number(b.dataset.pick)));
    tree.querySelectorAll<HTMLAnchorElement>('[data-equipment],[data-enemy]').forEach(a=>a.onclick=ev=>{
      ev.preventDefault();ev.stopPropagation();
      const id=Number(a.parentElement!.parentElement!.querySelector('button')!.dataset.pick);
      navigate({selected:{id,name:f.rooms[id].name},sheet:{category:a.dataset.enemy?2:3,key:a.dataset.enemy??a.dataset.equipment!,level:Number(a.dataset.level??0)},view:0});
    });
    const chosen=tree.querySelector<HTMLButtonElement>('[aria-pressed=true]');
    if(chosen){
      if(active)chosen.focus({preventScroll:true});
      const a=chosen.getBoundingClientRect(),b=tree.getBoundingClientRect();
      if(a.top<b.top||a.bottom>b.bottom)tree.scrollTop+=a.top-b.top;
    }
    return matches;
  }
  return {render};
}
