import { RULES, type GameState, type Item } from '../sim';
import { giftTiers } from '../sim/content';
import type { Crate } from '../sim/gifts';
import { giftText as T } from './strings';
import { icon, showItemCard, tierInk } from './itemCard';

import { tierLight } from './floorArt';
import { crateArt, createGiftAwards } from './giftAwards';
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
  const awards=createGiftAwards();
  let visible=new Set<number>();
  function reset(){layer.replaceChildren();nodes.clear();visible.clear();}
  function update(s:GameState,project:(id:number)=>{x:number;y:number},zoom:number) {
    const onScreen=new Set(s.rooms.filter(r=>{
      if (!r.visited && r.id!==s.hero.at) return false;
      const p=project(r.id);
      return p.x+115*zoom>0 && p.x-115*zoom<layer.clientWidth && p.y+75*zoom>0 && p.y-75*zoom<layer.clientHeight;
    }).map(r=>r.id));
    function position(c:Crate) {
      const p=project(c.room), anchor=crateX(s,c.id);
      return {x:p.x+(anchor.x-115)*zoom,y:p.y+(51-anchor.rise)*zoom};
    }
    awards.update(s,layer,position);
    for(const c of s.gifts.crates) {
      if(c.opened || c.pending || awards.hides(c.id)) {nodes.get(c.id)?.remove();nodes.delete(c.id);continue;}
      let el=nodes.get(c.id);
      if(!el) {
        el=document.createElement('button');
        el.className='map-crate'; el.dataset.crate=String(c.id);el.dataset.tier=c.tier;
        el.innerHTML=tierLight(el,c.tier)+crateArt+'<i>↗</i>';
        const cause=c.cause;
        el.title=T.tiers[c.tier]+' '+T.crate+(cause?' · '+(cause.mark===undefined?T.atViewers(cause.viewers):T.surgeMark(cause.mark)):'');
        el.setAttribute('aria-label',T.open+' · '+el.title); el.style.setProperty('--ink',tierInk[c.tier]);
        el.onclick=()=>open(c.id);
        layer.append(el);nodes.set(c.id,el);
        if (visible.has(c.room) && onScreen.has(c.room)) el.classList.add('arriving');
        if(awards.justLanded(c.id)) el.classList.add('delivered');
        el.onanimationend=()=>el!.classList.remove('arriving','delivered');
      }
      const p=position(c);
      el.style.setProperty('--ceiling',(141-crateX(s,c.id).rise)*zoom+'px');
      el.style.left=p.x+'px';el.style.top=p.y+'px';
      el.style.width=36*zoom+'px';el.style.height=32*zoom+'px';
      if (!onScreen.has(c.room)) el.classList.remove('arriving');
      el.disabled=c.room!==s.hero.at || s.act.type!=='idle';
    }
    visible=onScreen;
  }
  return {update,reset,prime:awards.prime,settled:awards.settled};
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
