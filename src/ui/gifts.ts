import { type GameState, type Item } from '../sim';
import type { GiftTier } from '../sim/content';
import type { Crate } from '../sim/gifts';
import { giftText as T, viewerReason } from './strings';
import { icon, showItemCard, tierInk } from './itemCard';

import { stepX,roomWidth,roomHeight } from '../view/roomScale';
import { tierLight } from './floorArt';
import { crateArt, createGiftAwards } from './giftAwards';
export const crateX=(s:GameState,id:number)=>{
  const c=s.gifts.crates[id]!;
  const index=s.gifts.crates.slice(0,id).filter(other=>other.room===c.room && other.step===c.step && !other.opened && !other.pending).length;
  return {x:stepX(c.step ?? 4,s.rooms[c.room]), rise:index*26};
};
export function createCrateLayer(arrived:()=>void) {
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
      return p.x+roomWidth(r)/2*zoom>0 && p.x-roomWidth(r)/2*zoom<layer.clientWidth && p.y+roomHeight(r)/2*zoom>0 && p.y-roomHeight(r)/2*zoom<layer.clientHeight;
    }).map(r=>r.id));
    function position(c:Crate) {
      const p=project(c.room), anchor=crateX(s,c.id);
      return {x:p.x+(anchor.x-roomWidth(s.rooms[c.room])/2)*zoom,y:p.y+(roomHeight(s.rooms[c.room])/2-24-anchor.rise)*zoom};
    }
    awards.update(s,layer,position);
    for(const c of s.gifts.crates) {
      if(c.opened || c.pending || awards.hides(c.id)) {nodes.get(c.id)?.remove();nodes.delete(c.id);continue;}
      let el=nodes.get(c.id);
      if(!el) {
        el=document.createElement('button');
        el.className='map-crate'; el.dataset.crate=String(c.id);el.dataset.tier=c.tier;
        el.innerHTML=tierLight(el,c.tier)+crateArt;
        el.setAttribute('aria-label',T.tiers[c.tier]+' '+T.crate);
        el.style.setProperty('--ink',tierInk[c.tier]); el.tabIndex=-1;
        layer.append(el);nodes.set(c.id,el);
        if (visible.has(c.room) && onScreen.has(c.room)) el.classList.add('arriving');
        if(awards.justLanded(c.id)){el.classList.add('delivered');arrived();}
        el.onanimationend=()=>el!.classList.remove('arriving','delivered');
      }
      const p=position(c);
      el.style.setProperty('--ceiling',(roomHeight(s.rooms[c.room])-9-crateX(s,c.id).rise)*zoom+'px');
      el.style.left=p.x+'px';el.style.top=p.y+'px';
      el.style.width=36*zoom+'px';el.style.height=32*zoom+'px';
      if (!onScreen.has(c.room)) el.classList.remove('arriving');

    }
    visible=onScreen;
  }
  return {update,reset,prime:awards.prime,settled:awards.settled};
}

// The shown tier sets the lock. The real tier sets the length of the breath and the payout effects.
const beats = {
  common:    {presses:1, ms:200,  dim:.34, rays:0,   flash:0,   shake:0,   sparks:10,  rain:0,  glow:0,  lift:0,  shine:false},
  uncommon:  {presses:1, ms:400,  dim:.49, rays:0,   flash:0,   shake:0,   sparks:20,  rain:0,  glow:0,  lift:0,  shine:false},
  rare:      {presses:2, ms:700,  dim:.68, rays:.10, flash:.22, shake:0,   sparks:45,  rain:0,  glow:22, lift:0,  shine:false},
  epic:      {presses:3, ms:1000, dim:.85, rays:.21, flash:.55, shake:290, sparks:90,  rain:22, glow:40, lift:0,  shine:false},
  legendary: {presses:3, ms:1700, dim:1,   rays:.38, flash:1,   shake:510, sparks:200, rain:80, glow:64, lift:36, shine:true},
};

// Split the familiar map silhouette at its seam so the lid can take each hit.
const chest=`<svg viewBox="0 0 64 54" aria-hidden="true">
  <path class="box" d="M4 23 33 33 60 22v22L33 51 4 40Z"/>
  <path d="M33 33v18M14 33l8 3M42 36l9-4"/>
  <path class="seam" d="M4 23 33 33 60 22 32 12Z"/>
  <g class="lid"><path class="box" d="M4 16 31 5 60 15v7L33 33 4 23Z"/>
    <path d="M4 16 33 26 60 15M33 26v7"/><path fill="currentColor" d="m16 11 29 10v9l-7 2v-8L10 14Z"/>
  </g></svg>`;

function scatter(field:HTMLElement,tier:GiftTier) {
  const {sparks,rain}=beats[tier];
  for(let i=0;i<sparks;i++){
    const drop=i<rain, angle=Math.random()*2*Math.PI;
    const radius=(.25+Math.random()*.75)*Math.min(70,16+sparks*.5);
    const x=drop?Math.random()*100-50:0;
    const particle=document.createElement('i');
    field.append(particle);
    const from=`translate(${x}vw,${drop?'-52vh':'0px'})`;
    const to=drop?`translate(${x+4}vw,54vh)`:`translate(${radius*Math.cos(angle)}vmin,${radius*Math.sin(angle)}vmin)`;
    particle.animate([{transform:from,opacity:1},{transform:to,opacity:0}],{
      delay:drop?Math.random()*700:0,duration:(drop?1400:420)+Math.random()*620,
      easing:drop?'ease-in':'cubic-bezier(.15,.6,.4,1)',fill:'backwards',
    }).onfinish=()=>particle.remove();
  }
}

export function createOpening(showItem:(id:number)=>void) {
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const dialog=document.createElement('dialog');
  dialog.className='gift-opening';
  dialog.setAttribute('aria-label',T.contents);
  dialog.oncancel=e=>e.preventDefault();
  document.body.append(dialog);
  function open(s:GameState,c:Crate,item:Item) {
    const shown=beats[c.tier], real=beats[c.realTier];
    dialog.dataset.phase='wait';
    dialog.innerHTML=`<div class="gift-rays"></div><div class="gift-sparks"></div>
      <div class="gift-stage">
        <header><strong aria-live="polite"></strong><div></div></header>
        <div class="gift-theatre"><button class="big-crate">${chest}</button>
          <span aria-live="polite"></span><button class="gift-skip ghost" hidden>${T.skip}</button></div>
        <article class="gift-card" hidden>
          <div class="prize-glyph">${icon(item,s.catalog)}</div><div class="item-card"></div>
          <p>${item.place.type==='floor'?T.floor:T.pack}</p>
          <div class="gift-actions"><button class="ghost gift-show">${T.show}</button>
            <button class="gift-continue">${T.close}</button></div>
        </article>
      </div><div class="gift-flash"></div>`;
    const el=(selector:string)=>dialog.querySelector<HTMLElement>(selector)!;
    const crate=el('.big-crate'), skip=el('.gift-skip'), next=el('.gift-continue');
    if(c.cause){
      const change=s.viewers.changes[c.cause.change-1];
      el('header div').textContent=T.why(c.cause.viewers,change?.total===c.cause.viewers?
        viewerReason({...change,reasons:change.reasons.slice(0,1)},s.catalog):undefined);
    }
    function light(tier:GiftTier){
      const b=beats[tier];
      dialog.dataset.tier=tier;
      dialog.style.setProperty('--ink',tierInk[tier]);
      dialog.style.setProperty('--dim',String(b.dim));
      dialog.style.setProperty('--rays',String(b.rays));
      dialog.style.setProperty('--glow',b.glow+'px');
      el('header strong').textContent=T.tiers[tier]+' · '+T.contents;
    }
    let presses=0, turn=0, burst=0;
    function prompt(){
      const text=T.press[presses]!;
      crate.setAttribute('aria-label',text);
      el('.gift-theatre span').textContent=text;
    }
    function hit(){
      if(!motion.matches) crate.animate([{scale:'1'},{scale:'.86'},{scale:'1.09'},{scale:'1'}],{duration:180});
    }
    function reveal(){
      clearTimeout(turn);clearTimeout(burst);
      if(dialog.dataset.tier!==c.realTier) light(c.realTier);
      dialog.dataset.phase='card';
      el('.gift-theatre').hidden=true;
      el('.gift-card').hidden=false;
      el('.gift-card').classList.toggle('shine',real.shine);
      el('.gift-show').hidden=!real.glow;
      const card=el('.item-card');
      showItemCard(card,s,item,0,0);
      card.querySelector('footer')?.remove();
      next.focus({preventScroll:true});
    }
    function explode(){
      reveal();
      if(motion.matches) return;
      scatter(el('.gift-sparks'),c.realTier);
      if(real.flash) el('.gift-flash').animate([{opacity:real.flash},{opacity:0}],{duration:350,easing:'ease-out'});
      if(real.shake){
        const shake=['0','-8px 4px','6px -5px','-5px 3px','3px -1px','-2px','0'];
        for(const target of [el('.gift-stage'),document.querySelector('.app')!])
          target.animate({translate:shake},real.shake);
        document.querySelector('#viewer-chip')!.animate([{scale:'1'},{scale:'1.12',translate:'-8px 7px',filter:'brightness(3)',color:tierInk[c.realTier]},{scale:'1'}],
          {duration:460,delay:170});
      }
    }
    function press(){
      if(dialog.dataset.phase!=='wait') return;
      presses++;
      hit();
      crate.style.setProperty('--crack',String(presses));
      if(presses<shown.presses) return prompt();
      dialog.dataset.phase='breath';
      crate.setAttribute('aria-disabled','true');
      el('.gift-theatre span').hidden=true;
      skip.hidden=real.ms<=500;
      function lift(duration:number){
        if(real.lift && !motion.matches) crate.animate([{translate:'0'},{translate:'0 -'+real.lift+'px'}],
          {duration,easing:'ease-out',fill:'forwards'});
      }
      if(c.tier!==c.realTier) {
        const delay=real.ms*.45;
        turn=window.setTimeout(()=>{light(c.realTier);hit();lift(real.ms-delay);},delay);
      } else lift(real.ms);
      burst=window.setTimeout(explode,real.ms);
    }
    crate.onclick=press;
    skip.onclick=reveal;
    next.onclick=()=>dialog.close();
    el('.gift-show').onclick=()=>{dialog.close();showItem(item.id);};
    dialog.onkeydown=e=>{
      e.stopPropagation();
      if(e.key!==' ' && e.key!=='Enter') return;
      if(e.repeat || e.target===crate){
        e.preventDefault();
        if(!e.repeat) press();
      }
    };
    light(c.tier);
    prompt();
    dialog.showModal();
    dialog.scrollTop=0;
    crate.focus({preventScroll:true});
  }
  return {open,active:()=>dialog.open};
}
