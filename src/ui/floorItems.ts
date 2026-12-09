import { containerX } from '../view/roomArt';
import { knowsContents, type GameEvent, type GameState, type Item, type Refusal, type Room } from '../sim';
import { icon, name, showItemCard } from './itemCard';
import { REFUSAL, senses } from './strings';

export type MapBox = {left:number;right:number;top:number;bottom:number};
type Projection = (room:Room) => {x:number;y:number};

// Only the picture travels. Inventory and the floor already reflect the order.
function flyToPack(item:Item,source:HTMLButtonElement) {
  const pack=document.querySelector<HTMLElement>('#openPack')!;
  const a=source.getBoundingClientRect(), b=pack.getBoundingClientRect();
  const flight=document.createElement('span');
  flight.className='pickup-flight'; flight.setAttribute('aria-hidden','true');
  flight.innerHTML=icon(item);
  if(Number(source.dataset.item)===item.id)
    flight.firstElementChild!.setAttribute('viewBox',source.firstElementChild!.getAttribute('viewBox')!);
  Object.assign(flight.style,{left:a.left+'px',top:a.top+'px',width:a.width+'px',height:a.height+'px'});
  // A modal Pack is in the browser's top layer. Its backdrop would cover a body child.
  (document.querySelector('#inventory[open]') ?? document.body).append(flight);
  const dx=b.left+b.width/2-a.left-a.width/2, dy=b.top+b.height/2-a.top-a.height/2;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lift=Math.min(120,Math.hypot(dx,dy)*.25);
  const arc=Array.from({length:13},(_,i)=>{
    const t=i/12;
    return {transform:`translate(${dx*t}px,${dy*t-4*lift*t*(1-t)}px)`};
  });
  const animation=flight.animate(reduced ? [{opacity:1},{opacity:0}] : arc,reduced ? 150 : 400);
  animation.onfinish=()=>{
    flight.remove();
    const pulse=reduced ? {filter:'brightness(1.35)'} : {transform:'scale(1.09)',filter:'brightness(1.35)'};
    pack.animate([{},pulse,{}],220);
  };
}

export function createFloorItems(collect:(id:number)=>Refusal|null) {
  const layer=document.createElement('div');
  layer.className='floor-layer';
  document.querySelector('#map')!.append(layer);
  const card=document.createElement('div');
  card.className='item-card'; card.hidden=true; card.setAttribute('role','tooltip');
  document.body.append(card);
  const items=new Map<number,HTMLButtonElement>();
  const rustles=new Map<number,HTMLElement>();
  const previous=new Map<number,{item:Item;room:number;count:number;node:HTMLButtonElement}>();
  let state:GameState;
  let hovered:number|null=null;

  function feedback(node:HTMLButtonElement, label='') {
    node.classList.remove('hop');
    node.dataset.feedback=label;
    // Restart one arc even for a second tap during its descent.
    void node.offsetWidth;
    node.classList.add('hop');
  }
  function makeItem(i:Item) {
    const node=document.createElement('button');
    node.className='ground-item'; node.dataset.item=String(i.id);
    node.setAttribute('aria-label',name(i));
    node.innerHTML=icon(i);
    node.onpointerenter=e=>{
      if (e.pointerType==='touch') return;
      hovered=i.id;
      showItemCard(card,state,i,e.clientX,e.clientY,true);
    };
    node.onpointerleave=()=>{hovered=null;card.hidden=true;};
    node.onanimationend=()=>{node.classList.remove('hop');delete node.dataset.feedback;};
    node.onclick=()=>{
      card.hidden=true;
      const why=collect(i.id);
      if (why) {node.style.removeProperty('--from-x');feedback(node,why==='noFit'?senses.noRoom:REFUSAL[why]);}
    };
    layer.append(node);
    const picture=node.querySelector('svg')!, shape=picture.querySelector('path')!.getBBox();
    picture.setAttribute('viewBox',`0 ${shape.y+shape.height+1-32} 32 32`);
    items.set(i.id,node);
    return node;
  }
  function update(s:GameState,events:GameEvent[],project:Projection,zoom:number, occupied:(r:Room,actorsOnly:boolean)=>number[][]) {
    state=s;
    const collectedRooms=new Set(events.flatMap(e=>e.type==='pickedUp' ? [e.room] : []));
    if(collectedRooms.size) for(const [id,from] of previous) {
      if(!collectedRooms.has(from.room)) continue;
      const now=s.hero.items.find(i=>i.id===id);
      if(now?.place.type!=='floor' || now.count<from.count) flyToPack(from.item,from.node);
    }
    previous.clear();
    const bounds:MapBox[]=[];
    const piles=new Map<number,Item[]>();
    const active=new Set<number>();
    const representative=new Map<number,number>();
    for(const i of s.hero.items) {
      if(i.place.type!=='floor' || !knowsContents(s.rooms[i.place.room]!)) continue;
      const pile=piles.get(i.place.room) ?? [];
      pile.push(i); piles.set(i.place.room,pile);
    }
    for(const [id,pile] of piles) {
      const room=s.rooms[id]!, center=project(room);
      let size=24;
      function floorSlots(blocked:number[][]) {
        const slots:number[]=[];
        for(let x=228-size;x>=2 && slots.length<pile.length;x--) {
          if(blocked.some(([left,right])=>x+size+2>left! && x-2<right!)) continue;
          slots.push(x);
          x-=size+2;
        }
        return slots;
      }
      let slots=floorSlots(occupied(room,false));
      // Keep one counted pile on the floor even when every prop is occupied.
      const actors=occupied(room,true);
      while(!slots.length && size>=8) {
        slots=floorSlots(actors);
        if(!slots.length) size-=2;
      }
      slots.forEach((x,index)=>{
        const i=pile[index]!, node=items.get(i.id) ?? makeItem(i);
        const stack=index===slots.length-1 ? pile.slice(index) : [i];
        const count=stack.reduce((total,item)=>total+item.count,0);
        for(const item of stack) {
          representative.set(item.id,i.id);
          previous.set(item.id,{item,room:id,count:item.count,node});
        }
        if(stack.length>1) node.dataset.members=stack.map(item=>item.id).join(' ');
        else delete node.dataset.members;
        node.dataset.count=count>1 ? String(count) : '';
        node.setAttribute('aria-label',count>1 ? senses.stack(name(i),count) : name(i));
        active.add(i.id);
        const left=center.x+(x-115)*zoom, bottom=center.y+67*zoom, width=size*zoom;
        bounds.push({left,right:left+width,top:bottom-width,bottom});
        node.style.left=left+'px';
        node.style.top=(bottom-width)+'px';
        node.style.width=node.style.height=width+'px';
        node.classList.toggle('remembered',!room.visible);
      });
    }
    for(const [id,node] of items) if(!active.has(id)) {
      node.remove(); items.delete(id);
      if(hovered===id) {card.hidden=true;hovered=null;}
    }
    for(const e of events) {
      if(e.type==='loot' || e.type==='noRoom') {
        const node=items.get(representative.get(e.type==='loot'?e.id:e.item)!);
        if(node) {
          const item=s.hero.items.find(i=>i.id===Number(node.dataset.item));
          let dx=0;
          if(e.type==='loot' && e.container!==undefined && item?.place.type==='floor') {
            const p=project(s.rooms[item.place.room]!);
            dx=p.x+(containerX(e.container)-115)*zoom-parseFloat(node.style.left)-parseFloat(node.style.width)/2;
          }
          node.style.setProperty('--from-x',dx+'px');
          feedback(node,e.type==='noRoom'?senses.noRoom:'');
        }
      }
      if(e.type==='rustle') {
        rustles.get(e.room)?.remove();
        const mark=document.createElement('span');
        mark.className='rustle'; mark.dataset.room=String(e.room);
        mark.setAttribute('aria-label',senses.rustle);
        layer.append(mark); rustles.set(e.room,mark);
        mark.onanimationend=()=>{mark.remove();rustles.delete(e.room);};
      }
    }
    for(const [id,mark] of rustles) {
      if(id===s.hero.at) {mark.remove();rustles.delete(id);continue;}
      const p=project(s.rooms[id]!);
      mark.style.left=p.x+'px';mark.style.top=p.y+'px';
    }
    return bounds;
  }
  function reset() {
    previous.clear();
    layer.replaceChildren();items.clear();rustles.clear();hovered=null;card.hidden=true;
  }
  return {update,reset};
}
