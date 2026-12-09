import { floorIcon, tierLight } from './floorArt';
import { crateX } from './gifts';
import { containerX } from '../view/roomArt';
import { ITEMS, knowsContents, type DropSource, type GameEvent, type GameState, type Item, type Refusal, type Room } from '../sim';
import { name, showItemCard } from './itemCard';
import { REFUSAL, senses } from './strings';

type Rest = {id:number; room:number; x:number; row:number; size:number; pile?:number};
export type FloorLayout = Rest[];
export type MapBox = {left:number;right:number;top:number;bottom:number};
type Projection = (room:Room) => {x:number;y:number};

function sourceX(s:GameState,source:DropSource | undefined) {
  switch(source?.kind) {
    case 'container': return containerX(source.index);
    case 'crate': return crateX(s,source.index).x;
    case 'foe': return 230*.56+46*source.index;
    case 'feet': return 230*.3;
    default: return 216;
  }
}

// Only the picture travels. Inventory and the floor already reflect the order.
function flyToPack(item:Item,source:HTMLButtonElement) {
  const pack=document.querySelector<HTMLElement>('#openPack')!;
  const a=source.getBoundingClientRect(), b=pack.getBoundingClientRect();
  const flight=document.createElement('span');
  flight.className='pickup-flight'; flight.setAttribute('aria-hidden','true');
  flight.innerHTML=floorIcon(item);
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
  const rests=new Map<number,Rest>();
  let onScreen=new Set<number>();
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
    const tier=ITEMS[i.def]!.giftTier;
    node.innerHTML=(tier ? tierLight(node,tier) : '') + floorIcon(i);
    node.onpointerenter=e=>{
      if (e.pointerType==='touch') return;
      hovered=i.id;
      showItemCard(card,state,i,e.clientX,e.clientY,true);
    };
    node.onpointerleave=()=>{hovered=null;card.hidden=true;};
    node.onanimationend=e=>{if(e.target!==node) return;node.classList.remove('hop');delete node.dataset.feedback;};
    node.onclick=()=>{
      card.hidden=true;
      const why=collect(i.id);
      if (why) {node.style.removeProperty('--from-x');node.style.removeProperty('--from-y');feedback(node,why==='noFit'?senses.noRoom:REFUSAL[why]);}
    };
    layer.append(node);
    items.set(i.id,node);
    return node;
  }
  function update(s:GameState,events:GameEvent[],project:Projection,zoom:number, occupied:(r:Room,actorsOnly:boolean)=>number[][]) {
    state=s;
    for(const e of events) if(e.type==='floorDrop') rests.delete(e.id);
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
      const reserved=[...rests.values()].filter(r=>r.room===id && pile.some(i=>i.id===r.id));
      for (const i of pile) {
        if(reserved.some(r=>r.id===i.id)) continue;
        const source=i.source, size=24;
        const preferred=sourceX(s,source);
        const candidates=Array.from({length:205},(_,n)=>n+13).sort((a,b)=>Math.abs(a-preferred)-Math.abs(b-preferred));
        const blocked=source ? [] : occupied(room,false);
        // The camp and bare search controls share the ground line with loot.
        if (!room.camp) blocked.push([99,131]);
        if (room.mark==='bare') blocked.push([6,38]);
        for(const c of s.gifts.crates) {
          if(c.room!==id || c.opened || c.pending) continue;
          const spot=crateX(s,c.id);
          if(spot.rise===0) blocked.push([spot.x-18,spot.x+18]);
        }
        // Door controls on either side sit at ankle height.
        blocked.push([-16,7],[223,246]);
        let row=0;
        const free=(x:number)=>!reserved.some(r=>r.row===row && Math.abs(x-r.x)<(size+r.size)/2+2);
        let x=candidates.find(x=>free(x) && !blocked.some(([a,b])=>x+size/2>a! && x-size/2<b!));
        if (x===undefined && !source && reserved.length) {
          const last=reserved[reserved.length-1]!;
          const rest={...last,id:i.id,pile:last.pile??last.id};rests.set(i.id,rest);reserved.push(rest);continue;
        }
        while(x===undefined) {
          row++;
          x=candidates.find(x=>free(x) && !(room.mark!=='bare' && row===1 && x<44) &&
            !(x>93 && x<137 && row===1));
        }
        const rest={id:i.id,room:id,x,row,size};rests.set(i.id,rest);reserved.push(rest);
      }
      const grouped=new Map<string,Item[]>();
      for(const i of pile) {
        const r=rests.get(i.id)!;
        const key=r.x+'/'+r.row;
        const stack=grouped.get(key)??[]; stack.push(i);grouped.set(key,stack);
      }
      for(const stack of grouped.values()) {
        const i=stack[0]!, rest=rests.get(i.id)!, size=rest.size;
        const node=items.get(i.id) ?? makeItem(i);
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
        const left=center.x+(rest.x-size/2-115)*zoom, bottom=center.y+(67-rest.row*(size+2))*zoom, width=size*zoom;
        bounds.push({left,right:left+width,top:bottom-width,bottom});
        node.style.setProperty('--ceiling',(bottom-center.y+74*zoom)+'px');
        node.style.left=left+'px';
        node.style.top=(bottom-width)+'px';
        node.style.width=node.style.height=width+'px';
        node.classList.toggle('remembered',!room.visible);
      }
    }
    for(const [id] of rests) if(!s.hero.items.some(i=>i.id===id && i.place.type==='floor')) rests.delete(id);
    for(const [id,node] of items) if(!active.has(id)) {
      node.remove(); items.delete(id);
      if(hovered===id) {card.hidden=true;hovered=null;}
    }
    const screen=new Set(s.rooms.filter(r=>{
      if (!knowsContents(r)) return false;
      const p=project(r);
      return p.x+115*zoom>0 && p.y+75*zoom>0 && p.x-115*zoom<layer.clientWidth && p.y-75*zoom<layer.clientHeight;
    }).map(r=>r.id));
    for(const [itemId,node] of items) {
      const room=rests.get(itemId)?.room;
      if(room!==undefined && !screen.has(room)) node.classList.remove('hop');
    }
    for(const e of events) {
      if(e.type==='loot' || e.type==='floorDrop' || e.type==='noRoom') {
        const node=items.get(representative.get(e.type==='noRoom'?e.item:e.id)!);
        if(node) {
          const item=s.hero.items.find(i=>i.id===Number(node.dataset.item));
          if (e.type!=='noRoom' && (!item || item.place.type!=='floor' || !onScreen.has(item.place.room) || !screen.has(item.place.room))) continue;
          let dx=0, dy=0;
          if(e.type!=='noRoom' && item?.source && item.place.type==='floor') {
            const p=project(s.rooms[item.place.room]!);
            const height=item.source.kind==='crate' ? 16+crateX(s,item.source.index).rise : item.source.kind==='foe' ? 27 : 16;
            dy=p.y+(67-height)*zoom-parseFloat(node.style.top)-parseFloat(node.style.height)/2;
            dx=p.x+(sourceX(s,item.source)-115)*zoom-parseFloat(node.style.left)-parseFloat(node.style.width)/2;
          }
          node.style.setProperty('--from-y',dy+'px');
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
    onScreen=screen;
    return bounds;
  }
  function reset() {
    previous.clear();rests.clear();onScreen.clear();
    layer.replaceChildren();items.clear();rustles.clear();hovered=null;card.hidden=true;
  }
  return {update,reset,layout:()=>[...rests.values()],restore:(saved:FloorLayout)=>saved.forEach(r=>rests.set(r.id,r))};
}
