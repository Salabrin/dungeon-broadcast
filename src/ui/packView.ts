import {catalogOf} from '../sim/catalog';
import { knownFloorItems, RULES, slots, carried, check, fits, footprint, headline, bonus, slotFor, packWidth, pockets,
  reachable, wornAt, type GameState, type Item, type ItemOrder, type Slot, type Refusal } from '../sim';
import { drawParts2d, equipmentFigure } from '../view/looks';
import { giftInk, icon, name, dimensions, showItemCard } from './itemCard';
import { giftEffect, markup, shortName, REFUSAL, roomLabel, SLOT, packText as T } from './strings';

type PackHost = {state():GameState; order(o:ItemOrder): Refusal | null};
type Held = {id:number; turn:number; ax:number; ay:number; px:number; py:number};
export function createPack(host:PackHost) {
  const catalog=()=>catalogOf(host.state());
  const tag=(i:Item)=>i.count>1?'×'+i.count:catalog().items[i.def]?.uses?String(i.usesLeft):i.level?'+'+i.level:'';
  const cells=(i:Item)=>footprint(i.def,i.turn,catalog());

  const dialog=document.querySelector<HTMLDialogElement>('#inventory')!;
  const opener=document.querySelector<HTMLButtonElement>('#openPack')!;
  opener.textContent=T.open+' [I]';
  dialog.innerHTML=`<header class="pack-head"><h2 id="packTitle">${T.title}</h2><button class="ghost" id="closePack">${T.close} ×</button></header>
  <div class="pack-scroll"><div class="pack-columns"><section><h3>${T.worn} <output id="slotHint"></output></h3><div class="figure-scroll"><div id="bodyFigure"><canvas width="360" height="480"></canvas><div id="bodySlots"></div></div></div>
  <h3>${T.belt}</h3><div id="pockets"></div></section>
  <section><div class="pack-caption"><h3>${T.storage}</h3><span id="spaceLeft"></span></div><div id="rack"><div id="items"></div><div id="ghost"></div></div>
  <div class="pack-caption floor-caption"><h3>${T.floor}</h3><span id="floorName"></span></div><div id="floorStrip"></div></section></div>
  <div class="pack-foot"><span>${T.controlsHelp}</span><output id="packMsg" aria-live="polite"></output></div></div><div id="heldIcon"></div><div id="itemCard" class="item-card" role="tooltip" hidden></div>`;
  function el(id:string){return dialog.querySelector<HTMLElement>('#'+id)!;}
  const rack=el('rack'), card=el('itemCard');
  let grabbed={x:0,y:0}, changed=false;
  let held:Held|null=null, focusId:number|null=null, key='', pointer={x:0,y:0};
  const itemById=(id:number)=>host.state().hero.items.find(i=>i.id===id);
  const itemElement=(target:EventTarget|null)=>(target instanceof Element?target.closest<HTMLElement>('[data-item]'):null);
  const cellSize=()=>rack.getBoundingClientRect().width/(RULES.packWidth+RULES.pouchWidth);
  const place=(i:Item)=>`data-item="${i.id}" ${giftEffect[i.def]?'title="'+giftEffect[i.def]+'"':''} aria-label="${markup(name(i,catalog()))}${giftEffect[i.def]?' · '+giftEffect[i.def]:''}"`;
  const badge=(i:Item,label=tag(i))=>`<i class="pack-icon">${icon(i,catalog())}<small>${label}</small></i>`;
  function socket(slot:Slot,item:Item|undefined) {
    const family=slot==='ring2' ? 'ring1' : slot;
    const shape=item ? cells(item) : Object.values(catalog().items).find(d=>d.slot===family)?.shape??[[0,0]];
    const [w,h]=dimensions(shape), anchor=Math.floor((shape.length-1)/2);
    return `<span class="socket" style="--cols:${w};--rows:${h}" aria-hidden="true">${shape.map(([x,y],n)=>
      `<i style="grid-column:${x+1};grid-row:${y+1}">${item && n===anchor?icon(item,catalog()):''}</i>`).join('')}</span>`;
  }
  function upgrade(i:Item) {
    const s=host.state(),slot=slotFor(s,i),stat=headline(i,catalog());
    if(!slot || !stat) return false;
    const worn=wornAt(s,slot);
    return bonus(i,stat,catalog())>(worn?bonus(worn,stat,catalog()):0);
  }
  function shapeHtml(i:Item,loose:boolean) {
    const shape=cells(i), [w,h]=dimensions(shape);
    const p=i.place;
    const anchor=shape[Math.floor((shape.length-1)/2)]!;
    const blocks=shape.map(([x,y])=>{
      const edge=[[0,-1],[1,0],[0,1],[-1,0]].map(([a,b])=>shape.some(([c,d])=>c===x+a!&&d===y+b!)?'0':'2px').join(' ');
      return `<button class="piece" ${place(i)} data-cx="${x}" data-cy="${y}" style="--x:${x};--y:${y};border-width:${edge};border-color:${giftInk(i.def,catalog())??''}" tabindex="${x===anchor[0]&&y===anchor[1]?0:-1}">${x===anchor[0]&&y===anchor[1]?badge(i,!loose && tag(i).startsWith('+')?'':tag(i)):''}</button>`;
    }).join('');
    // Use the longest unbroken row so a label never covers another piece's cells.
    let label = {x:0,y:0,width:0};
    for (const [x,y] of shape) {
      let width = 1;
      while (shape.some(([a,b])=>a===x+width && b===y)) width++;
      if (width > label.width) label = {x,y,width};
    }
    const caption = loose ? '' : `<span class="piece-name" style="--x:${label.x};--y:${label.y};--span:${label.width}">${markup(shortName(i.def,catalog()))} ${i.level?'<b>+'+i.level+'</b>':''}${upgrade(i)?'<b class="upgrade" aria-label="'+T.upgrade+'">↑</b>':''}</span>`;
    return `<div class="shape ${loose?'loose':''}" style="--w:${w};--h:${h};--col:${p.type==='pack'?p.x:0};--row:${p.type==='pack'?p.y:0}">${blocks}${caption}</div>`;
  }
  new ResizeObserver(()=>dialog.style.setProperty('--unit',cellSize()+'px')).observe(rack);
  function refresh(force=false) {
    if(!dialog.open) return;
    const s=host.state();
    const current=JSON.stringify([s.hero.items,s.hero.at,s.hero.pouch,s.act.type,s.won]);
    if(!force && current===key) return;
    key=current;
    if(held && (!itemById(held.id) || !reachable(s,itemById(held.id)!))) held=null;
    const pack=carried(s), width=packWidth(s);
    el('spaceLeft').textContent=T.free(width*RULES.packHeight-pack.reduce((v,i)=>v+cells(i).length,0));
    el('items').innerHTML=(!s.hero.pouch?`<div class="locked-cols"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10V7a5 5 0 0 1 10 0v3M5 10h14v11H5z M12 14v3"/></svg><span>${T.locked}</span></div>`:'')+
      pack.map(i=>shapeHtml(i,false)).join('');
    const onFloor=knownFloorItems(s,s.hero.at);
    el('floorStrip').innerHTML=onFloor.length?onFloor.map(i=>shapeHtml(i,true)).join(''):`<span>${T.floorHint}</span>`;
    el('floorName').textContent=roomLabel(s.rooms[s.hero.at]!,s.catalog);
    el('bodySlots').innerHTML=slots.map(slot=>{
      const i=wornAt(s,slot);
      const blocked=slot==='shield' && catalog().items[wornAt(s,'weapon')?.def ?? '']?.hands===2;
      const hint=[SLOT[slot],i?markup(name(i,catalog())):blocked?T.bothHands:''].filter(Boolean).join(' · ');
      return `<button class="body-slot ${blocked?'hatched':''}" data-slot="${slot}" data-hint="${hint}" aria-label="${hint}" ${i?'data-item="'+i.id+'"':''} style="grid-area:${slot}">${socket(slot,i)}</button>`;
    }).join('');
    el('pockets').innerHTML=Array.from({length:RULES.beltPockets},(_,index)=>{
      const i=s.hero.items.find(i=>i.place.type==='pocket' && i.place.index===index);
      return `<button class="pocket ${index>=pockets(s)?'hatched':''}" data-pocket="${index}" ${i?place(i):''}>${i?badge(i):index>=pockets(s)?T.needsBelt:String(index+1)}</button>`;
    }).join('');
    const canvas=dialog.querySelector('canvas')!,ctx=canvas.getContext('2d')!;
    ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.save();ctx.scale(canvas.width/100,canvas.height/100);
    drawParts2d(ctx,equipmentFigure,0,0,1);ctx.restore();
    drawHeld(); if(!held && focusId!==null) showCard(focusId,pointer.x,pointer.y);
  }

  function showCard(id:number,x:number,y:number) {
    const s=host.state(),i=itemById(id);
    if(!i || !reachable(s,i) || held) {card.hidden=true;return;}
    showItemCard(card,s,i,x,y);
  }

  function target():ItemOrder|null {
    if(!held) return null;
    const i=itemById(held.id);
    if(!i) return null;
    const e=document.elementFromPoint(held.px,held.py);
    const under=itemElement(e);
    const other=under && itemById(Number(under.dataset.item));
    if(other && other.id!==i.id && other.def===i.def)
      return {type:'merge',item:i.id,target:other.id};
    const slot=e?.closest<HTMLElement>('[data-slot]')?.dataset.slot as Slot|undefined;
    if(slot) return {type:'wear',item:i.id,slot,turn:held.turn};
    const pocket=e?.closest<HTMLElement>('[data-pocket]')?.dataset.pocket;
    if(pocket!==undefined) return {type:'pocket',item:i.id,index:Number(pocket)};
    if(e?.closest('#floorStrip')) return {type:'leave',item:i.id};
    const box=rack.getBoundingClientRect();
    if(held.px<box.left || held.px>=box.right || held.py<box.top || held.py>=box.bottom) return null;
    return {type:'move',item:i.id,x:Math.floor((held.px-box.left)/cellSize())-held.ax,y:Math.floor((held.py-box.top)/cellSize())-held.ay,turn:held.turn};
  }
  function drawHeld() {
    const ghost=el('ghost'), floating=el('heldIcon');
    ghost.innerHTML='';floating.innerHTML='';floating.classList.remove('snapped');
    dialog.querySelectorAll('.drag-source,.drop-good,.drop-bad').forEach(e=>e.classList.remove('drag-source','drop-good','drop-bad'));
    const figureBox=el('bodyFigure');
    const equipped=host.state().hero.items.filter(item=>item.place.type==='body');
    const wide=equipped.some(item=>dimensions(cells(item))[0]>3) ||
      !!held && dimensions(footprint(itemById(held.id)!.def,held.turn,catalog()))[0]>3;
    figureBox.classList.toggle('wide-weapon',wide);
    if(!held) return;
    const i=itemById(held.id)!;
    dialog.querySelectorAll('[data-item="'+i.id+'"]').forEach(e=>e.classList.add('drag-source'));
    const o=target(), shape=footprint(i.def,held.turn,catalog());
    if(o?.type==='move') {
      const valid=fits(host.state(),i,o.x,o.y,o.turn) && !check(host.state(),o);
      ghost.innerHTML=shape.map(([x,y])=>`<i class="${valid?'fits':'blocked'}" style="--x:${x+o.x};--y:${y+o.y}"></i>`).join('');
    } else if(o) {
      document.elementFromPoint(held.px,held.py)?.closest('button,#floorStrip')?.classList.add(check(host.state(),o)?'drop-bad':'drop-good');
    }
    const under=document.elementFromPoint(held.px,held.py);
    const figure=under?.closest<HTMLElement>('#bodyFigure');
    const unit=figure ? parseFloat(getComputedStyle(figure).getPropertyValue('--cell')) :
      under?.closest('#floorStrip') ? 28 : cellSize();
    let left=held.px-(held.ax+.5)*unit, top=held.py-(held.ay+.5)*unit;
    if(o?.type==='wear' && !check(host.state(),o)) {
      const button=under!.closest<HTMLElement>('[data-slot]')!;
      const [w,h]=dimensions(shape);
      // Let the grid reserve the incoming footprint before measuring its center.
      button.style.setProperty('--preview-width',w*unit+'px');
      button.style.setProperty('--preview-height',h*unit+'px');
      const socket=button.getBoundingClientRect();
      left=socket.left+(socket.width-w*unit)/2;
      top=socket.top+(socket.height-h*unit)/2;
      floating.classList.add('snapped');
    } else if(o?.type==='move') {
      const box=rack.getBoundingClientRect();
      left=box.left+o.x*unit; top=box.top+o.y*unit;
    }
    floating.style.left=left+'px';floating.style.top=top+'px';
    floating.innerHTML=shape.map(([x,y])=>`<i style="left:${x*unit}px;top:${y*unit}px;width:${unit}px;height:${unit}px">${x===held!.ax&&y===held!.ay?icon(i,catalog()):''}</i>`).join('');
  }
  // Keep far-apart equipment and pack targets reachable during a touch drag.
  let scrollFrame=0;
  function scrollDrag() {
    if(!held) return;
    const pane=dialog.querySelector<HTMLElement>('.pack-scroll')!;
    const box=pane.getBoundingClientRect();
    const edge=48, y=held.py;
    const speed=y<box.top+edge ? -Math.min(12,(box.top+edge-y)/3) :
      y>box.bottom-edge ? Math.min(12,(y-box.bottom+edge)/3) : 0;
    if(speed) {pane.scrollTop+=speed;drawHeld();}
    scrollFrame=requestAnimationFrame(scrollDrag);
  }
  function rotate(dir:number) {
    if(!held) return;
    const [w,h]=dimensions(footprint(itemById(held.id)!.def,held.turn,catalog()));
    const {ax,ay}=held;
    held.ax=dir>0?h-1-ay:ay;held.ay=dir>0?ax:w-1-ax;
    changed=true; held.turn=(held.turn+dir+4)%4;drawHeld();
  }
  function send(o:ItemOrder) {
    const why=host.order(o);
    el('packMsg').textContent=why?REFUSAL[why]:o.type==='merge'?T.merged:'';
    refresh(true);
  }
  function endDrag(commit:boolean) {
    const order=commit && changed?target():null;
    cancelAnimationFrame(scrollFrame);
    held=null;drawHeld();
    if(order) send(order);
  }
  function open() { dialog.showModal();key='';focusId=null;el('packMsg').textContent='';refresh(); }
  const slotHint=(target:EventTarget|null)=>{
    el('slotHint').textContent=target instanceof Element ? target.closest<HTMLElement>('[data-slot]')?.dataset.hint ?? '' : '';
  };
  dialog.addEventListener('pointerover',e=>slotHint(e.target));
  dialog.addEventListener('pointerout',e=>slotHint(e.relatedTarget));
  dialog.addEventListener('focusin',e=>slotHint(e.target));
  dialog.addEventListener('focusout',e=>slotHint(e.relatedTarget));
  opener.onclick=open;el('closePack').onclick=()=>dialog.close();
  dialog.addEventListener('close',()=>{endDrag(false);card.hidden=true;focusId=null;opener.focus();});
  window.addEventListener('keydown',e=>{
    const k=e.key.toLowerCase();
    if(!dialog.open && document.querySelector('dialog[open],#win.on')) return;
    if(k==='i'&&!e.repeat && !e.ctrlKey&&!e.metaKey&&!e.altKey){e.preventDefault();dialog.open?dialog.close():open();return;}
    if(!dialog.open) return;
    if(held && ['r','e',' ','q'].includes(k)){e.preventDefault();if(!e.repeat) rotate(k==='q'?-1:1);}
    if(k==='d' && focusId!==null && !e.repeat && !held) send({type:'drink',item:focusId});
  });
  dialog.addEventListener('contextmenu',e=>{
    e.preventDefault();
    if(held) return;
    const node=itemElement(e.target), i=node && itemById(Number(node.dataset.item));
    if(!i) return;
    send({type:i.place.type==='body'||i.place.type==='pocket'?'takeOff':catalog().items[i.def]!.slot==='draught'?'pocket':'wear',item:i.id});
  });
  dialog.addEventListener('pointerdown',e=>{
    if(held && (e.button===1||e.button===2)) {e.preventDefault();rotate(1);return;}
    const node=itemElement(e.target);
    if(e.button!==0 || !node || held) return;
    const i=itemById(Number(node.dataset.item))!;
    const anchor=cells(i)[0]!;
    grabbed={x:e.clientX,y:e.clientY};changed=false;
    held={id:i.id,turn:i.turn,ax:Number(node.dataset.cx??anchor[0]),ay:Number(node.dataset.cy??anchor[1]),px:e.clientX,py:e.clientY};
    focusId=null;card.hidden=true;drawHeld();
    if(e.pointerType==='touch') scrollFrame=requestAnimationFrame(scrollDrag);
  });
  // Additional mouse buttons during a primary drag produce mousedown, not another pointerdown.
  dialog.addEventListener('mousedown',e=>{
    if(held && e.buttons&1 && (e.button===1||e.button===2)){e.preventDefault();rotate(1);}
  });
  window.addEventListener('pointermove',e=>{
    if(!dialog.open) return;
    pointer={x:e.clientX,y:e.clientY};
    if(held) {if(Math.hypot(e.clientX-grabbed.x,e.clientY-grabbed.y)>2) changed=true;held.px=e.clientX;held.py=e.clientY;drawHeld();return;}
    const node=itemElement(e.target);
    focusId=node?Number(node.dataset.item):null;
    if(focusId!==null) showCard(focusId,e.clientX,e.clientY);else card.hidden=true;
  });
  window.addEventListener('pointerup',e=>{
    if(held && e.pointerType==='touch'){held.px=e.clientX;held.py=e.clientY;endDrag(true);}
  });
  window.addEventListener('mouseup',e=>{if(held && e.button===0){held.px=e.clientX;held.py=e.clientY;endDrag(true);}});
  dialog.addEventListener('pointercancel',()=>endDrag(false));
  window.addEventListener('blur',()=>{if(held) endDrag(false);});
  dialog.addEventListener('wheel',e=>{if(held){e.preventDefault();rotate(e.deltaY<0?-1:1);}}, {passive:false});
  dialog.addEventListener('focusin',e=>{const n=itemElement(e.target); if(n && !held){const b=n.getBoundingClientRect();focusId=Number(n.dataset.item);pointer={x:b.right,y:b.top};showCard(focusId,pointer.x,pointer.y);}});
  dialog.addEventListener('dblclick',e=>{const n=itemElement(e.target),i=n&&itemById(Number(n.dataset.item));if(i?.place.type==='floor') send({type:'pickUp',item:i.id});else if(i && catalog().items[i.def]!.restore) send({type:'drink',item:i.id});});
  function showItem(id:number) {
    open();
    const tile=dialog.querySelector<HTMLElement>(`.piece[data-item="${id}"][tabindex="0"]`);
    if(!tile) return;
    // Size the freshly opened rack before measuring it (ResizeObserver runs later).
    dialog.style.setProperty('--unit',cellSize()+'px');
    const shape=tile.closest<HTMLElement>('.shape')!;
    shape.scrollIntoView({block:'center',inline:'nearest'});
    tile.focus({preventScroll:true});
    const box=shape.getBoundingClientRect();
    const right=box.right+18+card.offsetWidth<innerWidth;
    const left=box.left>card.offsetWidth+24;
    pointer={x:right?box.right:box.left,y:box.top};
    if(!right && !left) pointer.y=box.top>card.offsetHeight+24?box.top-card.offsetHeight-24:box.bottom;
    showCard(id,pointer.x,pointer.y);
  }
  return {refresh,showItem};
}
