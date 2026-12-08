import { ITEMS, RULES, slots, carried, changeIfWorn, check, fits, footprint, headline, outfit, packWidth, pockets,
  reachable, statKeys, bonus, wornAt, type GameState, type Item, type ItemOrder, type Slot, type Refusal } from '../sim';
import { drawParts2d, heroParts } from '../view/looks';
import { ITEM, REFUSAL, ROOM, SLOT, packText as T } from './strings';

type PackHost = {state():GameState; order(o:ItemOrder): Refusal | null};
type Held = {id:number; turn:number; ax:number; ay:number; px:number; py:number};
const icons: Record<string,string> = {
  ladle:'M7 26 19 13 M18 13q-5-6 1-10 7-3 9 2 0 7-10 8z',
  cleaver:'M5 27l8-9 3 3-8 8z M12 17l9-12 8 6-11 12z',
  shovel:'M4 27l12-12 M16 15l-2-5 9-7q8 5 4 12l-8 3z',
  fireaxe:'M5 28 23 5 M15 8q6 3 9-1l5 7q-4 5-9 5l-1-5-7-1z',
  halberd:'M6 29 23 5 27 2 25 9 M16 13q6 1 9-4l2 8q-5 4-10 3',
  health:'M12 4h8m-6 0v8L7 23q-2 5 3 5h12q5 0 3-5l-7-11V4 M12 21h8m-4-4v8',
  tonic:'M12 4h8m-6 0v8L7 23q-2 5 3 5h12q5 0 3-5l-7-11V4 M17 16l-4 5h5l-4 5',
  weapon:'M6 27 24 8 27 5 M16 9 24 17 M6 27 9 21', head:'M5 21a11 11 0 0 1 22 0v3H5z M10 24v3m12-3v3',
  body:'m6 9 6-4 4 4 4-4 6 4-3 6-3-2v14H11V13l-3 2z', hands:'M8 26V14q2-4 4 0V9q2-4 4 0v4-6q3-3 4 1v6q4-4 4 1v11z',
  tool:'M6 28 22 8 M10 6q13-3 18 11', shield:'M6 6h20v11q-2 7-10 11Q6 21 6 17z', belt:'M3 12h26v8H3z M12 10h8v12h-8z',
  legs:'M8 5h15l2 23h-7l-2-14-2 14H7z', feet:'M9 5h9v13l8 4v5H8z',
  ring1:'M8 20a8 8 0 1 0 16 0 8 8 0 1 0-16 0 M12 10l4-5 4 5-4 4z',
  neck:'M5 5q8 24 11 17Q23 15 27 5 M13 24l3-5 4 5-4 5z', draught:'M12 5h8m-6 0v8L7 24q-1 4 3 4h12q4 0 3-4l-7-11V5',
};
const hues:Record<string,string> = {
  health:'#f1a39b',tonic:'#85d9cf',weapon:'#c4d6e8',fireaxe:'#eab080',halberd:'#ccbddb',
  shield:'#97b7c8',body:'#a1c4be',head:'#d0c3ad',hands:'#c7b298',belt:'#d6ad80',tool:'#dfbd86',
  feet:'#ccb39d',legs:'#a1b3c9',ring1:'#d9c390',neck:'#9fcaca',
};
const icon=(item:Item)=>`<svg style="color:${hues[item.def]??hues[ITEMS[item.def]!.slot]}" viewBox="0 0 32 32" aria-hidden="true"><path d="${icons[item.def]??icons[ITEMS[item.def]!.slot]}" /></svg>`;
const name=(i:Item)=>ITEM[i.def]+(i.level?' +'+i.level:'');
const cells=(i:Item)=>footprint(i.def,i.turn);
const tag=(i:Item)=>i.count>1?'×'+i.count:i.def==='pickaxe'?String(i.usesLeft):i.level?'+'+i.level:'';
const dimensions=(shape:readonly (readonly [number,number])[])=>[1+Math.max(...shape.map(c=>c[0])),1+Math.max(...shape.map(c=>c[1]))];
const keycap=(key:string,label:string)=>`<span><kbd>${key}</kbd> ${label}</span>`;
const bodyPositions: Record<Slot, number[]> = {
  head:[47,9,20,14],neck:[70,17,14,11],body:[47,34,24,23],belt:[47,51,23,10],legs:[47,68,22,19],feet:[47,88,21,12],
  weapon:[12,40,21,32],shield:[86,40,21,32],hands:[13,68,20,14],ring1:[28,53,12,10],ring2:[67,53,12,10],
};

export function createPack(host:PackHost) {
  const dialog=document.querySelector<HTMLDialogElement>('#inventory')!;
  const opener=document.querySelector<HTMLButtonElement>('#openPack')!;
  opener.textContent=T.open+' [I]';
  dialog.innerHTML=`<header class="pack-head"><h2 id="packTitle">${T.title}</h2><button class="ghost" id="closePack">${T.close} ×</button></header>
  <div class="pack-scroll"><div class="pack-columns"><section><h3>${T.worn}</h3><div id="bodyFigure"><canvas width="360" height="480"></canvas><div id="bodySlots"></div></div>
  <h3>${T.belt}</h3><div id="pockets"></div></section>
  <section><div class="pack-caption"><h3>${T.storage}</h3><span id="spaceLeft"></span></div><div id="rack"><div id="items"></div><div id="ghost"></div></div>
  <div class="pack-caption floor-caption"><h3>${T.floor}</h3><span id="floorName"></span></div><div id="floorStrip"></div></section></div>
  <div class="pack-foot"><span>${T.controlsHelp}</span><output id="packMsg" aria-live="polite"></output></div></div><div id="heldIcon"></div><div id="itemCard" role="tooltip" hidden></div>`;
  function el(id:string){return dialog.querySelector<HTMLElement>('#'+id)!;}
  const rack=el('rack'), card=el('itemCard');
  let grabbed={x:0,y:0}, changed=false;
  let held:Held|null=null, focusId:number|null=null, key='', pointer={x:0,y:0};
  const itemById=(id:number)=>host.state().hero.items.find(i=>i.id===id);
  const itemElement=(target:EventTarget|null)=>(target instanceof Element?target.closest<HTMLElement>('[data-item]'):null);
  const cellSize=()=>rack.getBoundingClientRect().width/(RULES.packWidth+RULES.pouchWidth);
  const place=(i:Item)=>`data-item="${i.id}" aria-label="${name(i)}"`;
  const badge=(i:Item)=>`<i class="pack-icon">${icon(i)}<small>${tag(i)}</small></i>`;
  function shapeHtml(i:Item,loose:boolean) {
    const shape=cells(i), [w,h]=dimensions(shape);
    const p=i.place;
    const anchor=shape[Math.floor((shape.length-1)/2)]!;
    const blocks=shape.map(([x,y])=>{
      const edge=[[0,-1],[1,0],[0,1],[-1,0]].map(([a,b])=>shape.some(([c,d])=>c===x+a!&&d===y+b!)?'0':'2px').join(' ');
      return `<button class="piece" ${place(i)} data-cx="${x}" data-cy="${y}" style="--x:${x};--y:${y};border-width:${edge}" tabindex="${x===anchor[0]&&y===anchor[1]?0:-1}">${x===anchor[0]&&y===anchor[1]?badge(i):''}</button>`;
    }).join('');
    return `<div class="shape ${loose?'loose':''}" style="--w:${w};--h:${h};--col:${p.type==='pack'?p.x:0};--row:${p.type==='pack'?p.y:0}">${blocks}</div>`;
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
    const onFloor=s.hero.items.filter(i=>i.place.type==='floor' && i.place.room===s.hero.at);
    el('floorStrip').innerHTML=onFloor.length?onFloor.map(i=>shapeHtml(i,true)).join(''):`<span>${T.floorHint}</span>`;
    el('floorName').textContent=ROOM[s.rooms[s.hero.at]!.name]!;
    el('bodySlots').innerHTML=slots.map(slot=>{
      const [left,top,w,h]=bodyPositions[slot], i=wornAt(s,slot);
      const blocked=slot==='shield' && ITEMS[wornAt(s,'weapon')?.def ?? '']?.hands===2;
      return `<button class="body-slot ${blocked?'hatched':''}" data-slot="${slot}" ${i?place(i):''} style="left:${left}%;top:${top}%;width:${w}%;height:${h}%">${i?badge(i):''}<span>${blocked?T.bothHands:SLOT[slot]}</span></button>`;
    }).join('');
    el('pockets').innerHTML=Array.from({length:RULES.beltPockets},(_,index)=>{
      const i=s.hero.items.find(i=>i.place.type==='pocket' && i.place.index===index);
      return `<button class="pocket ${index>=pockets(s)?'hatched':''}" data-pocket="${index}" ${i?place(i):''}>${i?badge(i):index>=pockets(s)?T.needsBelt:String(index+1)}</button>`;
    }).join('');
    const canvas=dialog.querySelector('canvas')!,ctx=canvas.getContext('2d')!;
    ctx.clearRect(0,0,canvas.width,canvas.height);drawParts2d(ctx,heroParts(outfit(s)),170,450,7.8);
    if(held) drawHeld(); else if(focusId!==null) showCard(focusId,pointer.x,pointer.y);
  }

  function showCard(id:number,x:number,y:number) {
    const s=host.state(),i=itemById(id);
    if(!i || !reachable(s,i) || held) {card.hidden=true;return;}
    const d=ITEMS[i.def]!, stat=headline(i), shape=cells(i), [w,h]=dimensions(shape);
    const big=stat?bonus(i,stat):d.restore==='hp'?RULES.healthDrink:d.restore==='stamina'?RULES.staminaDrink:i.usesLeft;
    const label=stat?T.stats[stat]:d.restore==='hp'?T.health:d.restore==='stamina'?T.tonic:T.uses;
    const extras=statKeys.filter(k=>k!==stat && bonus(i,k)).map(k=>T.stats[k]+' +'+bonus(i,k));
    if(d.slot==='belt') extras.push(T.pockets);
    if(i.level) extras.push(T.mergedBonus(i.level));
    const change=changeIfWorn(s,i);
    const comparison=change?statKeys.filter(k=>change.delta[k]).map(k=>`<div class="${change.delta[k]>0?'gain':'loss'}">${T.stats[k]} <b>${change.delta[k]>0?'+':''}${change.delta[k]}</b></div>`).join(''):'';
    const keys=[keycap('Drag',T.controls.drag),keycap('R',T.controls.turn)];
    if(i.place.type==='body'||i.place.type==='pocket') keys.push(keycap('RMB',T.controls.takeOff));
    else if(d.slot!=='tool') keys.push(keycap('RMB',d.slot==='draught'?T.controls.pocket:T.controls.wear));
    if(d.restore && i.place.type!=='floor') keys.push(keycap('D',T.controls.drink));
    if(i.place.type==='floor') keys.push(keycap('2×',T.controls.pickUp));
    const kind=[T.family[d.slot],d.hands===2?T.two:d.hands===1?T.one:'',d.restore?T.stack+' '+i.count+'/'+RULES.stackCap:''].filter(Boolean).join(' · ');
    card.innerHTML=`<strong>${name(i)}</strong><div class="kind">${kind}</div><div class="mini" style="width:${w*9}px;height:${h*9}px">${shape.map(([a,b])=>`<i style="left:${a*9}px;top:${b*9}px"></i>`).join('')}</div>
      <div class="headline"><b>${big}</b> ${label}</div>${extras.map(t=>'<div>'+t+'</div>').join('')}
      ${change?`<section><h4>${T.compare}</h4>${comparison||T.unchanged}${change.removed.length?`<small>${T.off} · ${change.removed.map(name).join(', ')}</small>`:''}</section>`:''}
      <footer>${keys.join('')}</footer>`;
    card.hidden=false;
    const bounds=card.getBoundingClientRect(), margin=10;
    const left=x+18+bounds.width<innerWidth ? x+18 : x-bounds.width-15;
    card.style.left=Math.max(margin,Math.min(left,innerWidth-bounds.width-margin))+'px';
    card.style.top=Math.max(margin,Math.min(y+12,innerHeight-bounds.height-margin))+'px';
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
    if(slot) return {type:'wear',item:i.id,slot};
    const pocket=e?.closest<HTMLElement>('[data-pocket]')?.dataset.pocket;
    if(pocket!==undefined) return {type:'pocket',item:i.id,index:Number(pocket)};
    if(e?.closest('#floorStrip')) return {type:'leave',item:i.id};
    const box=rack.getBoundingClientRect();
    if(held.px<box.left || held.px>=box.right || held.py<box.top || held.py>=box.bottom) return null;
    return {type:'move',item:i.id,x:Math.floor((held.px-box.left)/cellSize())-held.ax,y:Math.floor((held.py-box.top)/cellSize())-held.ay,turn:held.turn};
  }
  function drawHeld() {
    const ghost=el('ghost'), floating=el('heldIcon');
    ghost.innerHTML='';floating.innerHTML='';
    dialog.querySelectorAll('.drag-source,.drop-good,.drop-bad').forEach(e=>e.classList.remove('drag-source','drop-good','drop-bad'));
    if(!held) return;
    const i=itemById(held.id)!;
    dialog.querySelectorAll('[data-item="'+i.id+'"]').forEach(e=>e.classList.add('drag-source'));
    const o=target(), shape=footprint(i.def,held.turn);
    if(o?.type==='move') {
      const valid=fits(host.state(),i,o.x,o.y,o.turn) && !check(host.state(),o);
      ghost.innerHTML=shape.map(([x,y])=>`<i class="${valid?'fits':'blocked'}" style="--x:${x+o.x};--y:${y+o.y}"></i>`).join('');
    } else if(o) {
      document.elementFromPoint(held.px,held.py)?.closest('button,#floorStrip')?.classList.add(check(host.state(),o)?'drop-bad':'drop-good');
    }
    const unit=cellSize();
    floating.style.left=(held.px-(held.ax+.5)*unit)+'px';floating.style.top=(held.py-(held.ay+.5)*unit)+'px';
    floating.innerHTML=shape.map(([x,y])=>`<i style="left:${x*unit}px;top:${y*unit}px;width:${unit}px;height:${unit}px">${x===held!.ax&&y===held!.ay?icon(i):''}</i>`).join('');
  }
  function rotate(dir:number) {
    if(!held) return;
    const [w,h]=dimensions(footprint(itemById(held.id)!.def,held.turn));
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
    held=null;drawHeld();
    if(order) send(order);
  }
  function open() { dialog.showModal();key='';focusId=null;el('packMsg').textContent='';refresh(); }
  opener.onclick=open;el('closePack').onclick=()=>dialog.close();
  dialog.addEventListener('close',()=>{endDrag(false);card.hidden=true;focusId=null;opener.focus();});
  window.addEventListener('keydown',e=>{
    const k=e.key.toLowerCase();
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
    send({type:i.place.type==='body'||i.place.type==='pocket'?'takeOff':ITEMS[i.def]!.slot==='draught'?'pocket':'wear',item:i.id});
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
  window.addEventListener('mouseup',e=>{if(held && e.button===0){held.px=e.clientX;held.py=e.clientY;endDrag(true);}});
  dialog.addEventListener('pointercancel',()=>endDrag(false));
  window.addEventListener('blur',()=>{if(held) endDrag(false);});
  dialog.addEventListener('wheel',e=>{if(held){e.preventDefault();rotate(e.deltaY<0?-1:1);}}, {passive:false});
  dialog.addEventListener('focusin',e=>{const n=itemElement(e.target); if(n && !held){const b=n.getBoundingClientRect();focusId=Number(n.dataset.item);pointer={x:b.right,y:b.top};showCard(focusId,pointer.x,pointer.y);}});
  dialog.addEventListener('dblclick',e=>{const n=itemElement(e.target),i=n&&itemById(Number(n.dataset.item));if(i?.place.type==='floor') send({type:'pickUp',item:i.id});else if(i && ITEMS[i.def]!.restore) send({type:'drink',item:i.id});});
  return {refresh};
}

