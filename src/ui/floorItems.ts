import { containerX } from '../view/roomArt';
import type { GameEvent, GameState, Item, Refusal, Room } from '../sim';
import { icon, name, showItemCard } from './itemCard';
import { REFUSAL, senses } from './strings';

type Projection = (room:Room) => {x:number;y:number};

export function createFloorItems(collect:(id:number)=>Refusal|null) {
  const layer=document.createElement('div');
  layer.className='floor-layer';
  document.querySelector('#map')!.append(layer);
  const card=document.createElement('div');
  card.className='item-card'; card.hidden=true; card.setAttribute('role','tooltip');
  document.body.append(card);
  const items=new Map<number,HTMLButtonElement>();
  const rustles=new Map<number,HTMLElement>();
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
    items.set(i.id,node);
    return node;
  }
  function update(s:GameState,events:GameEvent[],project:Projection,zoom:number) {
    state=s;
    const piles=new Map<number,Item[]>();
    const active=new Set<number>();
    for(const i of s.hero.items) {
      if(i.place.type!=='floor' || s.rooms[i.place.room]!.knowledge==='unknown') continue;
      const pile=piles.get(i.place.room) ?? [];
      pile.push(i); piles.set(i.place.room,pile); active.add(i.id);
    }
    for(const [id,node] of items) if(!active.has(id)) {
      node.remove(); items.delete(id);
      if(hovered===id) {card.hidden=true;hovered=null;}
    }
    for(const [id,pile] of piles) {
      const room=s.rooms[id]!, center=project(room);
      const cols=Math.min(5,Math.max(3,Math.ceil(Math.sqrt(pile.length))));
      const size=Math.min(31,102/cols,77/Math.ceil(pile.length/cols))*zoom;
      pile.forEach((i,index)=>{
        const node=items.get(i.id) ?? makeItem(i);
        node.style.left=(center.x-8*zoom+(index%cols)*size)+'px';
        node.style.top=(center.y+65*zoom-(1+Math.floor(index/cols))*size)+'px';
        node.style.width=node.style.height=size+'px';
        node.classList.toggle('remembered',!room.visible);
      });
    }
    for(const e of events) {
      if(e.type==='loot' || e.type==='noRoom') {
        const node=items.get(e.type==='loot'?e.id:e.item);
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
      if(s.rooms[id]!.inSight) {mark.remove();rustles.delete(id);continue;}
      const p=project(s.rooms[id]!);
      mark.style.left=p.x+'px';mark.style.top=p.y+'px';
    }
  }
  function reset() {
    layer.replaceChildren();items.clear();rustles.clear();hovered=null;card.hidden=true;
  }
  return {update,reset};
}
