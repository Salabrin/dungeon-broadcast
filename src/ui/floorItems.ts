import { floorIcon, tierLight } from './floorArt';
import { crateX } from './gifts';
import { stepX,roomWidth,roomHeight } from '../view/roomScale';
import {catalogOf} from '../sim/catalog';
import { knowsContents, type GameEvent, type GameState, type Item, type Room } from '../sim';
import { name } from './itemCard';
import { senses } from './strings';

type Rest = {id:number; room:number; x:number; row:number; size:number; pile?:number};
export type MapBox = {left:number;right:number;top:number;bottom:number};
type Projection = (room:Room) => {x:number;y:number};

// Only the picture travels. Inventory and the floor already reflect the order.
function flyToPack(s:GameState,item:Item,source:HTMLButtonElement) {
  const pack=document.querySelector<HTMLElement>('#openPack')!;
  const a=source.getBoundingClientRect(), b=pack.getBoundingClientRect();
  const flight=document.createElement('span');
  flight.className='pickup-flight'; flight.setAttribute('aria-hidden','true');
  flight.innerHTML=floorIcon(item,s.catalog);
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

export function createFloorItems() {
  const layer=document.createElement('div');
  layer.className='floor-layer';
  document.querySelector('#map')!.append(layer);
  const items=new Map<number,HTMLButtonElement>();
  const rustles=new Map<number,HTMLElement>();
  const previous=new Map<number,{item:Item;room:number;count:number;node:HTMLButtonElement}>();
  const rests=new Map<number,Rest>();
  let onScreen=new Set<number>();


  function feedback(node:HTMLButtonElement, label='') {
    node.classList.remove('hop');
    node.dataset.feedback=label;
    // Restart one arc even for a second tap during its descent.
    void node.offsetWidth;
    node.classList.add('hop');
  }
  function makeItem(s:GameState,i:Item) {
    const node=document.createElement('button');
    node.className='ground-item'; node.dataset.item=String(i.id);
    node.setAttribute('aria-label',name(i,s.catalog));
    const tier=catalogOf(s).items[i.def]!.giftTier;
    node.innerHTML=(tier ? tierLight(node,tier) : '') + floorIcon(i,s.catalog);
    node.tabIndex=-1;
    node.onanimationend=e=>{if(e.target===node){node.classList.remove('hop');delete node.dataset.feedback;}};
    layer.append(node);
    items.set(i.id,node);
    return node;
  }
  function update(s:GameState,events:GameEvent[],project:Projection,zoom:number) {

    for(const e of events) if(e.type==='floorDrop') rests.delete(e.id);
    const collectedRooms=new Set(events.flatMap(e=>e.type==='pickedUp' ? [e.room] : []));
    if(collectedRooms.size) for(const [id,from] of previous) {
      if(!collectedRooms.has(from.room)) continue;
      const now=s.hero.items.find(i=>i.id===id);
      if(now?.place.type!=='floor' || now.count<from.count) flyToPack(s,from.item,from.node);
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
      const rows=new Map<number,Map<string,number>>();
      for(const i of pile) {
        const x=stepX(i.step ?? 4,room);
        const types=rows.get(x) ?? new Map<string,number>(), key=catalogOf(s).items[i.def]!.slot==='draught'?i.def+'/'+i.level:String(i.id);
        let row=types.get(key);
        if(row===undefined) {
          const taken=new Set<number>();
          for(const [near,occupied] of rows) if(Math.abs(near-x)<24)
            for(const used of occupied.values()) taken.add(used);
          row=0;while(taken.has(row)) row++;
        }
        types.set(key,row);rows.set(x,types);
        rests.set(i.id,{id:i.id,room:id,x,row,size:24});
      }
      const grouped=new Map<string,Item[]>();
      for(const i of pile) {
        const r=rests.get(i.id)!;
        const key=r.x+'/'+r.row;
        const stack=grouped.get(key)??[]; stack.push(i);grouped.set(key,stack);
      }
      for(const stack of grouped.values()) {
        const i=stack[0]!, rest=rests.get(i.id)!, size=rest.size;
        const node=items.get(i.id) ?? makeItem(s,i);
        const count=stack.reduce((total,item)=>total+item.count,0);
        for(const item of stack) {
          representative.set(item.id,i.id);
          previous.set(item.id,{item,room:id,count:item.count,node});
        }
        if(stack.length>1) node.dataset.members=stack.map(item=>item.id).join(' ');
        else delete node.dataset.members;
        node.dataset.count=count>1 ? String(count) : '';
        node.setAttribute('aria-label',count>1 ? senses.stack(name(i,s.catalog),count) : name(i,s.catalog));
        active.add(i.id);
        const left=center.x+(rest.x-size/2-roomWidth(room)/2)*zoom, bottom=center.y+(roomHeight(room)/2-8-rest.row*(size+2))*zoom, width=size*zoom;
        bounds.push({left,right:left+width,top:bottom-width,bottom});
        node.style.setProperty('--ceiling',(bottom-center.y+(roomHeight(room)/2-1)*zoom)+'px');
        node.style.left=left+'px';
        node.style.top=(bottom-width)+'px';
        node.style.width=node.style.height=width+'px';
        node.classList.toggle('remembered',!room.visible);
      }
    }
    for(const [id] of rests) if(!s.hero.items.some(i=>i.id===id && i.place.type==='floor')) rests.delete(id);
    for(const [id,node] of items) if(!active.has(id)) {
      node.remove(); items.delete(id);

    }
    const screen=new Set(s.rooms.filter(r=>{
      if (!knowsContents(r)) return false;
      const p=project(r);
      return p.x+roomWidth(r)/2*zoom>0 && p.y+roomHeight(r)/2*zoom>0 && p.x-roomWidth(r)/2*zoom<layer.clientWidth && p.y-roomHeight(r)/2*zoom<layer.clientHeight;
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
            const room=s.rooms[item.place.room],p=project(room);
            const height=item.source.kind==='crate' ? 16+crateX(s,item.source.index).rise : item.source.kind==='foe' ? 27 : 16;
            dy=p.y+(roomHeight(room)/2-8-height)*zoom-parseFloat(node.style.top)-parseFloat(node.style.height)/2;
            dx=p.x+(stepX(item.step ?? 4,room)-roomWidth(room)/2)*zoom-parseFloat(node.style.left)-parseFloat(node.style.width)/2;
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
    layer.replaceChildren();items.clear();rustles.clear();
  }
  return {update,reset};
}
