import {containerCount} from '../sim/positions';
import {ITEM} from '../ui/strings';
import {finds,foes,type Floor} from './diagram';
import {button,get,input,pressed} from './frame';
import type {Place} from './navigation';
import {editor as t,words} from './words';

const icons:Record<string,string>={
  'start room':'↦','gate hall':'♜','sealed room':'⊠','store room':'▤',shaft:'⇳','bunk room':'▥',closet:'▯',
  kitchen:'♨',workshop:'⚒','dining hall':'♧','great hall':'♛',pantry:'≣',cells:'▥','guard post':'♜',cistern:'◉',crawlspace:'▬'
};
export const icon=(name:string)=>icons[name]??'□';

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
    tree.querySelectorAll('button').forEach(b=>b.hidden=b.getAttribute('aria-pressed')!=='true'&&!b.textContent.toLowerCase().includes(q));
    get('sort').textContent=tree.querySelector('button:not([hidden])')?(place.total<0?t.nearest:t.totals[place.total]):t.noRoom;
  }
  function render(p:Place,f:Floor,name:string){
    place=p;
    query.value=p.query;
    const tab=button('floorType');
    tab.textContent='▤  '+name;pressed(tab,!p.selected&&p.total===-1);
    const counts=f.rooms.map(r=>[1,f.groups.filter(g=>g.home===r.id).length,finds(r).length,r.supplies,containerCount(r)]);
    totals.forEach((b,i)=>{
      b.querySelector('b')!.textContent=String(counts.reduce((n,c)=>n+c[i],0));
      pressed(b,i===p.total);
      if(i===2)b.title=t.findHint;
    });
    const matches:number[]=[];
    const active=tree.contains(document.activeElement);
    const old=tree.scrollTop;
    tree.innerHTML=f.rooms.slice().sort((a,b)=>a.depth-b.depth||a.id-b.id).map(r=>{
      if(p.total>=0){
        if(!counts[r.id][p.total])return '';
        matches.push(r.id);
      }
      const contents=[...foes(f,r.id),...finds(r).map(k=>ITEM[k]),
        r.supplies?r.supplies+' '+words.supplies:'',containerCount(r)?containerCount(r)+' '+words.containers:''].filter(Boolean).join(' · ')||t.empty;
      return `<button data-pick="${r.id}" aria-pressed="${p.selected?.id===r.id}"><span>${icon(r.name)}</span>
        <span>${r.name}<small>${contents}</small></span></button>`;
    }).join('');
    filter();tree.scrollTop=old;
    tree.querySelectorAll('button').forEach(b=>b.onclick=()=>select(Number(b.dataset.pick)));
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
