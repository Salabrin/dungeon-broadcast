import {catalogOf} from '../sim/catalog';
import { knownFloorItems, RULES, slots, carried, check, fits, footprint, headline, bonus, slotFor, packWidth, pockets,
  reachable, wornAt, type GameState, type Item, type ItemOrder, type Slot, type Refusal } from '../sim';
import { itemPicture, itemColor, icon, name, dimensions, showItemCard } from './itemCard';
import { giftEffect, markup, REFUSAL, shellText, SLOT, packText as T } from './strings';

// Slot origins in the approved 462 × 296 loadout, capacities in 34px units.
// FIX-2 puts Feet on the centre line with Head and Body.
const layout:Record<Slot,[number,number,number,number]>={
  head:[149,0,3,2],neck:[263,0,1,2],
  weapon:[28,76,2,4],body:[149,76,3,3],shield:[304,76,2,3],
  ring1:[103,186,1,1],belt:[149,186,3,1],ring2:[263,186,1,1],
  hands:[28,228,2,2],feet:[166,228,2,2],legs:[304,228,2,2],
};

type PackHost = {state():GameState; order(o:ItemOrder): Refusal | null};
type Held = {id:number; turn:number; ax:number; ay:number; px:number; py:number};
export function createPack(host:PackHost) {
  const catalog=()=>catalogOf(host.state());
  const tag=(i:Item)=>i.count>1?'×'+i.count:catalog().items[i.def]?.uses?String(i.usesLeft):i.level?'+'+i.level:'';
  const cells=(i:Item)=>footprint(i.def,i.turn,catalog());

  const dialog=document.querySelector<HTMLDialogElement>('#inventory')!;
  const opener=document.querySelector<HTMLButtonElement>('#openPack')!;
  opener.textContent=T.open+' [I]';
  dialog.innerHTML=`<header class="window-head">
    <h2 id="packTitle">${shellText.hero}</h2><span id="packLevel"></span>
    <nav id="packTabs">
      <button class="ghost" data-tab="gear">${T.gear}</button>
      <button class="ghost" data-tab="pack">${T.storage}</button>
      <button class="ghost" data-tab="worn">${T.worn}</button>
      <button class="ghost" data-tab="stats">${T.statsTab}</button>
    </nav>
    <button class="ghost close-mark" aria-label="${shellText.close}" id="closePack">×</button>
    <div id="vitals"></div>
  </header>
  <div class="pack-scroll">
    <div class="gear-pane">
      <section class="worn-pane">
        <div id="bodySlots"></div>
        <div class="pocket-column">${T.belt}<div id="pockets"></div></div>
      </section>
      <section class="pack-pane">
        <div class="pack-caption"><h3>${T.storage}</h3><span id="spaceLeft"></span></div>
        <div id="rack"><div id="items"></div><div id="ghost"></div></div>
        <div class="floor-row"><div class="pack-caption"><h3>${T.floor}</h3></div><div id="floorStrip" data-hint="${T.floorHint}"></div></div>
      </section>
      <div class="pack-help"><output id="packMsg" aria-live="polite"></output><span>${T.controlsHelp}</span><span>${T.touchHelp}</span></div>
    </div>
    <section class="stats-pane"><table id="stats" aria-label="${T.statsTab}"></table></section>
  </div>
  <div id="itemCard" class="item-card" hidden>
    <div id="cardPic"></div>
    <div><div id="itemInfo"></div><em>${T.select}</em><div id="itemActs"></div></div>
  </div><div id="heldIcon"></div>`;
  function el(id:string){return dialog.querySelector<HTMLElement>('#'+id)!;}
  const rack=el('rack'), card=el('itemCard');
  let grabbed={x:0,y:0}, changed=false;
  let held:Held|null=null, focusId:number|null=null, selected:number|null=null, key='';
  const tabs=el('packTabs');
  function tab(name:string) {
    if(dialog.dataset.page===name) return;
    dialog.dataset.page=name;
    details(null);
    el('packMsg').textContent='';
    for(const b of tabs.querySelectorAll('button')) b.setAttribute('aria-pressed',String(b.dataset.tab===name));
    dialog.querySelector('.pack-scroll')!.scrollTop=0;
  }
  for(const b of tabs.querySelectorAll('button')) b.onclick=()=>tab(b.dataset.tab!);
  const itemById=(id:number)=>host.state().hero.items.find(i=>i.id===id);
  const itemElement=(target:EventTarget|null)=>(target instanceof Element?target.closest<HTMLElement>('[data-item]'):null);
  const cellSize=()=>rack.getBoundingClientRect().width/(RULES.packWidth+RULES.pouchWidth);
  const place=(i:Item)=>`data-item="${i.id}" aria-label="${markup(name(i,catalog()))}${giftEffect[i.def]?' · '+giftEffect[i.def]:''}"`;
  // Only occupied pack cells receive pointer events. One continuous outer edge,
  // tint and picture are shared by the pack, sockets, pockets and floor.
  function tileHtml(i:Item,interactive=false,occupied?:Set<string>) {
    const {turn,def}=i,shape=cells(i),[w,h]=dimensions(shape);
    const focusCell=Math.floor((shape.length-1)/2);
    const blocks=shape.map(([x,y],n)=>{
      const edge=[[0,-1],[1,0],[0,1],[-1,0]].map(([a,b])=>shape.some(([c,d])=>c===x+a!&&d===y+b!)?'0':'2px').join(' ');
      const style=`--x:${x};--y:${y};border-width:${edge}`;
      return interactive ?
        `<button class="piece" ${place(i)} data-cx="${x}" data-cy="${y}" style="${style}" tabindex="${n===focusCell?0:-1}"></button>` :
        `<i style="${style}"></i>`;
    }).join('');
    const p=i.place;
    const marks=tag(i)+(i.place.type==='pack' && upgrade(i)?'<b class="upgrade" aria-label="'+T.upgrade+'">↑</b>':'')+(turn?T.turnMark:'');
    const [x,y]=shape.find(([x,y])=>!shape.some(([a,b])=>a>x&&b===y))!;
    const badge=marks?`<small class="item-marks" style="--x:${x};--y:${y}">${marks}</small>`:'';
    // A concave item's box can contain another item. Keep its ink off
    // occupied neighbours without shrinking either picture.
    const cutouts:string[]=[];
    if(occupied && p.type==='pack'){
      for(let y=0;y<h;y++)for(let x=0;x<w;x++){
        if(!shape.some(([a,b])=>a===x&&b===y) && occupied.has([p.x+x,p.y+y].join()))
          cutouts.push(`M${x} ${y}h1v1h-1z`);
      }
    }
    const mask=cutouts.length ? `<svg width="0" height="0"><clipPath id="cut-${i.id}" clipPathUnits="objectBoundingBox">
      <path clip-rule="evenodd" transform="scale(${1/w} ${1/h})" d="M0 0H${w}V${h}H0Z${cutouts.join('')}"/></clipPath></svg>` : '';
    return `<span class="${interactive?'shape':'socket'}" style="${mask?'--picture-clip:url(#cut-'+i.id+');':''}--item-color:${itemColor(def,catalog())};--w:${w};--h:${h};--col:${p.type==='pack'?p.x:0};--row:${p.type==='pack'?p.y:0}">
      ${blocks}${mask}${itemPicture(def,turn,shape,catalog())}${badge}</span>`;
  }
  function upgrade(i:Item) {
    const s=host.state(),slot=slotFor(s,i),stat=headline(i,catalog());
    if(!slot || !stat) return false;
    const worn=wornAt(s,slot);
    return bonus(i,stat,catalog())>(worn?bonus(worn,stat,catalog()):0);
  }
  function resize(){
    const scale=Math.min(innerHeight/900,(innerWidth-280)/508);
    document.body.style.setProperty('--pack-scale',String(scale));
    if(!dialog.open)return;
    if(phone.matches && dialog.dataset.page==='gear')tab('pack');
    if(!phone.matches && dialog.dataset.page!=='stats')tab('gear');
    positionCard();
  }
  window.addEventListener('resize',resize);
  new ResizeObserver(()=>positionCard()).observe(dialog);
  dialog.querySelector('.pack-scroll')!.addEventListener('scroll',()=>positionCard());
  function refresh(force=false) {
    if(!dialog.open) return;
    const s=host.state();
    const onFloor=knownFloorItems(s,s.hero.at);
    const current=JSON.stringify([s.hero.items,s.hero.at,s.hero.pouch,s.act.type,s.won,onFloor.length]);
    if(!force && current===key) return;
    key=current;
    if(held && (!itemById(held.id) || !reachable(s,itemById(held.id)!))) endDrag(false);
    const pack=carried(s), width=packWidth(s);
    const occupied=new Set<string>();
    for(const i of pack){
      const p=i.place;
      if(p.type==='pack') for(const [x,y] of cells(i)) occupied.add([p.x+x,p.y+y].join());
    }
    el('spaceLeft').textContent=T.free(width*RULES.packHeight-pack.reduce((v,i)=>v+cells(i).length,0));
    el('items').innerHTML=(!s.hero.pouch?`<div class="locked-cols"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10V7a5 5 0 0 1 10 0v3M5 10h14v11H5z M12 14v3"/></svg><span>${T.locked}</span></div>`:'')+
      pack.map(i=>tileHtml(i,true,occupied)).join('');
    el('floorStrip').innerHTML=onFloor.map(i=>
      `<button class="floor-tile piece shape" tabindex="0" ${place(i)}>${tileHtml(i)}</button>`).join('');
    el('bodySlots').innerHTML=slots.map(slot=>{
      const i=wornAt(s,slot),[x,y,w,h]=layout[slot];
      const blocked=slot==='shield' && catalog().items[wornAt(s,'weapon')?.def ?? '']?.hands===2;
      const hint=[SLOT[slot],i?markup(name(i,catalog())):blocked?T.bothHands:''].filter(Boolean).join(' · ');
      return `<button class="body-slot ${blocked?'hatched':''}" data-slot="${slot}" aria-label="${hint}" ${i?'data-item="'+i.id+'"':''}
        style="--x:${x};--y:${y};--cols:${w};--rows:${h}">${i?tileHtml(i):SLOT[slot]}</button>`;
    }).join('');
    el('pockets').innerHTML=Array.from({length:RULES.beltPockets},(_,index)=>{
      const i=s.hero.items.find(i=>i.place.type==='pocket' && i.place.index===index),locked=index>=pockets(s);
      return `<button class="pocket ${locked?'hatched':''}" data-pocket="${index}" ${i?place(i):'aria-label="'+(locked?T.needsBelt:T.pocketLabel(index+1))+'"'}>${i?tileHtml(i):locked?T.beltLock:''}</button>`;
    }).join('');
    details(selected);
    drawHeld();
  }

  let anchor:HTMLElement|null=null;
  function positionCard(){
    if(card.hidden || !anchor)return;
    const r=anchor.getBoundingClientRect(),panel=dialog.getBoundingClientRect();
    const w=card.offsetWidth,h=card.offsetHeight;
    if(phone.matches){
      // No lateral margin on a phone. Use the opposite end of the sheet.
      card.style.left=(innerWidth-w)/2+'px';
      const floor=anchor.closest('.floor-row');
      const top=floor?.getBoundingClientRect().top??r.top;
      const above=r.top-panel.top-h>80;
      const below=!floor && !above && r.bottom+h+12<=innerHeight;
      card.style.top=(below?r.bottom+4:Math.max(8,top-h-8))+'px';
    }else{
      const limit=document.getElementById('side')!.getBoundingClientRect().top-8;
      card.style.left=Math.max(4,panel.left-w-10)+'px';
      card.style.top=Math.max(8,Math.min(Math.max(60,r.top-8),limit-h))+'px';
    }
  }
  function details(id:number|null,preview=false) {
    const s=host.state(),i=id===null?undefined:itemById(id);
    const acts=el('itemActs');
    acts.replaceChildren();
    card.hidden=true;
    anchor=null;
    if(!preview){
      dialog.querySelectorAll('.selected,.compatible').forEach(e=>e.classList.remove('selected','compatible'));
      selected=null;
    }
    if(!i || !reachable(s,i))return;
    const tiles=dialog.querySelectorAll<HTMLElement>(`[data-item="${i.id}"]`);
    const first=tiles[0];
    if(!first || !first.offsetWidth || dialog.dataset.page==='stats')return;
    anchor=first.closest<HTMLElement>('.shape')??first;
    el('cardPic').innerHTML=tileHtml(i);
    const info=el('itemInfo');
    showItemCard(info,s,i,0,0,'inline');
    card.style.borderColor=info.style.borderColor;
    card.hidden=false;
    if(preview){positionCard();return;}
    selected=i.id;
    tiles.forEach(e=>e.classList.add('selected'));
    const d=catalog().items[i.def]!;
    function act(order:ItemOrder,label:keyof typeof T.actions){
      const button=document.createElement('button');
      button.className=acts.childElementCount?'ghost':'btn';
      button.dataset.act=order.type;
      button.textContent=T.actions[label];
      button.onclick=()=>send(order);
      acts.append(button);
    }
    const item=i.id;
    if(i.place.type==='floor'){
      act({type:'pickUp',item},'pickUp');
      positionCard();return;
    }
    if(i.place.type==='pack'){
      if(slotFor(s,i)){
        act({type:'wear',item},'wear');
        for(const slot of slots) if(slot===d.slot || slot==='ring2' && d.slot==='ring1')
          dialog.querySelector(`[data-slot="${slot}"]`)!.classList.add('compatible');
      }
      if(d.slot==='draught'){
        act({type:'pocket',item},'pocket');
        act({type:'drink',item},'drink');
        for(const pocket of el('pockets').querySelectorAll('.pocket:not(.hatched,[data-item])')) pocket.classList.add('compatible');
      }
    }else{
      act({type:'takeOff',item},i.place.type==='pocket'?'unpack':'takeOff');
      if(i.place.type==='pocket') act({type:'drink',item},'drink');
    }
    act({type:'leave',item},'leave');
    if(i.place.type==='pack'){
      const turn=(i.turn+1)%4,shape=cells(i);
      if(footprint(i.def,turn,catalog()).some(([x,y])=>!shape.some(([a,b])=>x===a&&y===b)))
        act({type:'turn',item,turn},'turn');
    }
    positionCard();
  }

  function target():ItemOrder|null {
    if(!held) return null;
    const i=itemById(held.id);
    if(!i) return null;
    const e=document.elementFromPoint(held.px,held.py);
    const under=dialog.contains(e) && itemElement(e);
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
    dialog.classList.toggle('dragging',!!held);
    if(!held) return;
    card.hidden=true;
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
    const slot=under?.closest<HTMLElement>('[data-slot]');
    const [cols,rows]=dimensions(shape);
    const rect=slot?.getBoundingClientRect();
    const unit=rect ? .92*Math.min(rect.width/cols,rect.height/rows) :
      under?.closest('#floorStrip')?44/Math.max(cols,rows):cellSize() || 42;
    let left=held.px-(held.ax+.5)*unit, top=held.py-(held.ay+.5)*unit;
    if(o?.type==='wear' && !check(host.state(),o)) {
      const button=under!.closest<HTMLElement>('[data-slot]')!;
      const [w,h]=dimensions(shape);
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
    if(changed && speed) {pane.scrollTop+=speed;drawHeld();}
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
    const pick=commit && !changed ? held?.id : undefined;
    cancelAnimationFrame(scrollFrame);
    held=null;drawHeld();
    if(order){details(null);send(order);}
    else if(pick===undefined) details(selected);
    if(pick!==undefined) {
      el('packMsg').textContent='';
      details(selected===pick?null:pick);
      dialog.querySelector('.selected')?.closest('.shape,.pocket,.body-slot')?.scrollIntoView({block:'nearest',inline:'nearest'});
    }
  }
  // The desk card stays on the visible map. The sheet borrows only the
  // activity line and meters, leaving Stop in its home on the map.
  const phone=matchMedia('(width < 700px)');
  const side=document.getElementById('side')!, activity=document.getElementById('activity')!;
  const line=document.getElementById('doing')!.parentElement!, bars=document.getElementById('bars')!;
  function placeVitals(){
    if(dialog.open && phone.matches) el('vitals').append(line,bars);
    else if(!side.contains(bars)){
      activity.prepend(line);
      activity.after(bars);
    }
  }
  phone.addEventListener('change',placeVitals);
  function open() {
    selected=focusId=null;
    el('packMsg').textContent='';
    dialog.show();
    placeVitals();
    tab(phone.matches?'pack':'gear');
    resize();
    dialog.querySelector('.pack-scroll')!.scrollTop=0;
    refresh(true);
    window.dispatchEvent(new Event('resize'));
  }
  function closed(){
    if(dialog.open) return;
    endDrag(false);
    placeVitals();
    selected=focusId=null;
    opener.focus({preventScroll:true});
    window.dispatchEvent(new Event('resize'));
    if(dialog.returnValue!=='breach') dialog.dispatchEvent(new Event('reframe'));
    dialog.returnValue='';
  }
  dialog.addEventListener('pointerover',e=>{
    if(e.pointerType!=='mouse'||held)return;
    const tile=itemElement(e.target);
    if(!tile || tile===itemElement(e.relatedTarget))return;
    const id=Number(tile.dataset.item);
    details(id,id!==selected);
  });
  dialog.addEventListener('pointerout',e=>{
    if(e.pointerType==='mouse' && !held && itemElement(e.target) && !itemElement(e.relatedTarget))
      details(selected);
  });
  document.addEventListener('pointerdown',e=>{
    if(!dialog.open || held || !(e.target instanceof Element))return;
    if(!e.target.closest('#itemCard,#inventory [data-item]')){
      details(null);
      el('packMsg').textContent='';
    }
  },true);
  opener.onclick=open;el('closePack').onclick=()=>dialog.close();
  dialog.addEventListener('close',closed);
  window.addEventListener('keydown',e=>{
    const k=e.key.toLowerCase();
    if(document.querySelector('dialog[open]:not(#inventory),#win.on')) return;
    if(dialog.open && k==='escape'){e.preventDefault();dialog.close();return;}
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
    const i=itemById(Number(node.dataset.item));
    if(!i) return;
    const anchor=cells(i)[0]!;
    grabbed={x:e.clientX,y:e.clientY};changed=false;
    held={id:i.id,turn:i.turn,ax:Number(node.dataset.cx??anchor[0]),ay:Number(node.dataset.cy??anchor[1]),px:e.clientX,py:e.clientY};
    focusId=i.id;drawHeld();
    if(e.pointerType==='touch') scrollFrame=requestAnimationFrame(scrollDrag);
  });
  // Additional mouse buttons during a primary drag produce mousedown, not another pointerdown.
  dialog.addEventListener('mousedown',e=>{
    if(held && e.buttons&1 && (e.button===1||e.button===2)){e.preventDefault();rotate(1);}
  });
  window.addEventListener('pointermove',e=>{
    if(!dialog.open) return;
    if(held) {
      if(Math.hypot(e.clientX-grabbed.x,e.clientY-grabbed.y)>2) changed=true;
      held.px=e.clientX;held.py=e.clientY;
      const over=document.elementFromPoint(held.px,held.py)?.closest<HTMLElement>('[data-tab]')?.dataset.tab;
      if(over && over!=='stats') tab(over);
      drawHeld();return;
    }
    const node=itemElement(e.target);
    focusId=node && dialog.contains(node)?Number(node.dataset.item):null;
  });
  window.addEventListener('pointerup',e=>{
    if(held && e.pointerType==='touch'){held.px=e.clientX;held.py=e.clientY;endDrag(true);}
  });
  window.addEventListener('mouseup',e=>{if(held && e.button===0){held.px=e.clientX;held.py=e.clientY;endDrag(true);}});
  dialog.addEventListener('pointercancel',()=>endDrag(false));
  window.addEventListener('blur',()=>{if(held) endDrag(false);});
  dialog.addEventListener('wheel',e=>{if(held){e.preventDefault();rotate(e.deltaY<0?-1:1);}}, {passive:false});
  dialog.addEventListener('focusin',e=>{const n=itemElement(e.target);if(n) focusId=Number(n.dataset.item);});
  dialog.addEventListener('click',e=>{
    const n=itemElement(e.target);
    if(n && !e.detail && !held) details(selected===Number(n.dataset.item)?null:Number(n.dataset.item));
  });
  dialog.addEventListener('dblclick',e=>{const n=itemElement(e.target),i=n&&itemById(Number(n.dataset.item));if(i?.place.type==='floor') send({type:'pickUp',item:i.id});else if(i && catalog().items[i.def]!.restore) send({type:'drink',item:i.id});});
  function showItem(id:number) {
    open();
    const tile=dialog.querySelector<HTMLElement>(`.piece[data-item="${id}"][tabindex="0"]`);
    if(!tile) return;
    details(id);
    tile.closest('.shape')!.scrollIntoView({block:'center',inline:'nearest'});
    tile.focus({preventScroll:true});
  }
  return {refresh,showItem};
}
