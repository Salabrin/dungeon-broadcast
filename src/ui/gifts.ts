import { RULES, type GameState, type Item } from '../sim';
import { giftTiers } from '../sim/content';
import type { Crate } from '../sim/gifts';
import { giftText as T } from './strings';
import { icon, showItemCard, tierInk } from './itemCard';

const crateArt='<svg viewBox="0 0 64 54" aria-hidden="true"><path class="box" d="M4 16 31 5 60 15v29L33 51 4 40Z"/><path d="m4 16 29 10 27-11M33 26v25M4 23l29 10 27-11M16 12l29 10v8l-7 2v-8L11 14M14 33l8 3"/></svg>';
export const crateX=(s:GameState,id:number)=>{
  const c=s.gifts.crates[id]!;
  const index=s.gifts.crates.slice(0,id).filter(other=>other.room===c.room).length;
  return {x:178-index%4*40, rise:Math.floor(index/4)*32};
};
export function createCrateLayer(open:(id:number)=>void) {
  const layer=document.createElement('div');
  layer.className='crate-layer';
  document.querySelector('#map')!.append(layer);
  const nodes=new Map<number,HTMLButtonElement>();
  let visible=new Set<number>();
  function reset(){layer.replaceChildren();nodes.clear();visible.clear();}
  function update(s:GameState,project:(id:number)=>{x:number;y:number},zoom:number) {
    const onScreen=new Set(s.rooms.filter(r=>{
      if (!r.visited && r.id!==s.hero.at) return false;
      const p=project(r.id);
      return p.x+115*zoom>0 && p.x-115*zoom<layer.clientWidth && p.y+75*zoom>0 && p.y-75*zoom<layer.clientHeight;
    }).map(r=>r.id));
    for(const c of s.gifts.crates) {
      if(c.opened || c.pending) {nodes.get(c.id)?.remove();nodes.delete(c.id);continue;}
      let el=nodes.get(c.id);
      if(!el) {
        el=document.createElement('button');
        el.className='map-crate'; el.dataset.crate=String(c.id);el.dataset.tier=c.tier;
        el.innerHTML=crateArt+'<i>↗</i>';
        el.title=T.open+' · '+T.tiers[c.tier]+' '+T.crate;
        el.setAttribute('aria-label',el.title); el.style.setProperty('--ink',tierInk[c.tier]);
        el.onclick=()=>open(c.id);
        layer.append(el);nodes.set(c.id,el);
        if (visible.has(c.room) && onScreen.has(c.room)) el.classList.add('arriving');
        el.onanimationend=()=>el!.classList.remove('arriving');
      }
      const p=project(c.room), anchor=crateX(s,c.id);
      el.style.left=p.x+(anchor.x-115)*zoom+'px';el.style.top=p.y+(39-anchor.rise)*zoom+'px';
      el.style.width=36*zoom+'px';el.style.height=32*zoom+'px';
      if (!onScreen.has(c.room)) el.classList.remove('arriving');
      el.disabled=c.room!==s.hero.at || s.act.type!=='idle';
    }
    visible=onScreen;
  }
  return {update,reset};
}

export function createOpening() {
  const dialog=document.createElement('dialog');
  dialog.className='gift-opening'; dialog.setAttribute('aria-label',T.contents);document.body.append(dialog);
  let timers:number[]=[];
  function clear(){timers.forEach(clearTimeout);timers=[];}
  function open(s:GameState,c:Crate,item:Item) {
    clear();
    dialog.style.setProperty('--ink',tierInk[c.tier]);
    dialog.scrollTop=0;
    dialog.dataset.phase='dim';
    dialog.innerHTML=`<div class="gift-stage"><header>${T.tiers[c.tier]} · ${T.contents}</header>
      <div class="gift-theatre"><div class="gift-rays"></div><div class="big-crate">${crateArt}</div>
      <div class="card-back" aria-hidden="true">✦</div></div>
      <article class="gift-card"><div class="prize-glyph">${icon(item)}</div><div class="item-card"></div>
      <p>${item.place.type==='floor'?T.floor:T.pack}</p></article>
      <button type="button"></button></div>`;
    const card=dialog.querySelector<HTMLElement>('.item-card')!;
    showItemCard(card,s,item,0,0);
    card.querySelector('footer')?.remove();card.style.removeProperty('top');card.style.removeProperty('left');
    const button=dialog.querySelector('button')!;
    button.textContent=T.skip;
    const duration=1000*RULES.gifts.revealSeconds[giftTiers.indexOf(c.tier)]!;
    function phase(name:string){dialog.dataset.phase=name;}
    timers.push(window.setTimeout(()=>phase('leak'),duration*.2),
      window.setTimeout(()=>{phase('back');button.textContent=T.flip;},duration));
    const act=()=>{
      clear();
      if(dialog.dataset.phase==='reveal') dialog.close();
      else {phase('reveal');button.textContent=T.close;button.focus();}
    };
    dialog.onclick=act;
    dialog.onkeydown=e=>{
      e.preventDefault();e.stopPropagation();if(!e.repeat) act();
    };
    dialog.oncancel=e=>e.preventDefault();
    dialog.showModal();button.focus();
  }
  return {open,active:()=>dialog.open};
}
