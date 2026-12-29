import {fallCost,maxHp,isUpperHatch,atTop,readLevel,check,edgeBetween,edgeStep,type GameEvent,type GameState,type Order,type Refusal} from '../sim';
import {createCampControl} from './campControl';
import {dropChoice,roomLabel,failedLook,REFUSAL,roomThings as names} from './strings';

type Point={x:number;y:number};
export interface Thing extends Point {
  key:string; room:number; w:number; h:number; name:string; detail?:string; order?:Order; to?:number; labelTop?:number;
}
type Host={
  state:()=>GameState; order:(o:Order)=>Refusal|null;
  hero:()=>Point; roomBody:(p:Point)=>boolean;
  project:(p:Point)=>Point; floor:(p:Point)=>Order|null;
  pan:(dx:number,dy:number)=>void; zoom:()=>number;
};

export function doorwayChoices(s:GameState,from:number,to:number) {
  const choices:{label:string;symbol:string;order:Order}[]=[];
  const edge=s.edges.find(e=>e.a===from && e.b===to || e.a===to && e.b===from);
  if(!edge || edge.obstacle || edge.kind==='wall') return choices;
  if(edge.hole){
    const down=s.rooms[from].row<s.rooms[to].row;
    if(down){
      const {damage}=fallCost(s.rooms[to].height??2,maxHp(s.hero.level,s.catalog));
      choices.push({label:dropChoice(damage,s.hero.hp),symbol:'↓',order:{type:'edge',from,to,method:'drop'}});
    }
    choices.push({label:down?names.down:names.up,symbol:'≡',order:{type:'edge',from,to,method:'ladder'}});
    return choices;
  }
  if(edge.barricade) return [{label:names.remove,symbol:'×',order:{type:'edge',from,to,method:'remove'} as Order}];
  const toggle=(method:'open'|'close')=>({label:names[method],symbol:method==='open'?'↗':'↙',
    order:{type:'edge',from,to,method} as Order});
  const board={label:names.build,symbol:'≡',order:{type:'edge',from,to,method:'build'} as Order};
  if(edge.door?.state==='shut') return [toggle('open'),{label:names.peep,symbol:'◉',order:{type:'scout',from,room:to} as Order},board];
  if(s.rooms[to].knowledge==='unknown' && (edge.kind!=='ladder' || !!s.rooms[to].height)) choices.push({label:names.go,symbol:'→',
    order:{type:'go',through:from,room:to,step:edgeStep(s.rooms[to],s.rooms[from])}});
  if(s.rooms[to].memory.foes.some(f=>!readLevel(s,s.rooms[to],f))) choices.push({label:names.scout,symbol:'◉',order:{type:'scout',from,room:to}});
  if(edge.door?.state==='open') choices.push(toggle('close'));
  choices.push(board);
  return choices;
}

// A peep resolves immediately at the selected face. Contact moves Mara into the other room.
export function staysAtPeep(s:GameState,order:Order,refusal:Refusal|null) {
  return !refusal && order.type==='scout' && s.act.type==='idle' && s.hero.at===order.from &&
    edgeBetween(s,s.hero.at,order.room)?.door?.state==='shut';
}

export function createRoomInput(map:HTMLElement,host:Host) {
  // A viewport change can put her beyond the new edge before the usual
  // follow eases in. Move once at the new size, then resume normal follow.
  const inventory=document.querySelector<HTMLDialogElement>('#inventory')!;
  function frameHero(){
    const p=host.hero();
    host.pan(map.clientWidth/2-p.x,map.clientHeight/2+75*host.zoom()-p.y);
    document.getElementById('find')!.click();
  }
  inventory.addEventListener('reframe',frameHero);
  window.addEventListener('resize',()=>{if(inventory.open)frameHero();});
  const layer=document.createElement('div'), line=document.createElement('div');
  const menu=document.createElement('div'), count=document.createElement('div');
  layer.className='thing-layer';line.className='thing-name';menu.className='door-choices';count.className='work-count';
  count.setAttribute('role','progressbar');count.setAttribute('aria-label',names.progress);
  map.append(layer,line,menu,count);line.hidden=menu.hidden=count.hidden=true;
  const nodes=new Map<string,HTMLElement>();
  let things=new Map<string,Thing>(), door:Thing|undefined, selected='', refusal:Refusal|null=null;
  let drag:{id:number;start:Point;last:Point;moved:boolean;held:boolean;key:string}|undefined;
  let timer=0,menuKey='',mouse=true;
  let refusedFloor:Point|undefined;
  const coords=(e:PointerEvent)=>{const b=map.getBoundingClientRect();return {x:e.clientX-b.left,y:e.clientY-b.top};};
  function hit(el:EventTarget|null) {
    if(!(el instanceof Element)) return '';
    const node=el.closest<HTMLElement>('[data-thing],.ground-item,.map-crate');
    if(!node) return '';
    return node.dataset.thing ?? (node.dataset.item?'item-'+node.dataset.item:'gift-'+node.dataset.crate);
  }
  function get(key:string):Thing|undefined {
    const t=things.get(key);if(t) return t;
    const node=map.querySelector<HTMLElement>(key.startsWith('item-')?'.ground-item[data-item="'+Number(key.slice(5))+'"]':'.map-crate[data-crate="'+Number(key.slice(5))+'"]');
    if(!node || !key) return;
    const id=Number(key.slice(5)),s=host.state(),item=s.hero.items.find(i=>i.id===id),gift=key.startsWith('gift-');
    const room=gift?s.gifts.crates[id]?.room:item?.place.type==='floor'?item.place.room:undefined;
    if(room===undefined) return;
    return {key,name:node.getAttribute('aria-label') ?? '',room,x:0,y:0,w:0,h:0,order:gift?{type:'openCrate',crate:id}:{type:'pickUp',item:id}};
  }
  let floorPoint:Point|undefined;
  let message='',choiceName='';
  const fightingHere=(t:Thing)=>host.state().act.type==='fight' && host.state().hero.at===t.room &&
    t.to!==undefined && doorwayChoices(host.state(),t.room,t.to).some(c=>c.order.type==='edge' && !check(host.state(),c.order));
  function choose(t:Thing) {
    message='';choiceName='';
    refusedFloor=undefined;door=undefined;menu.hidden=true;selected=t.key;refusal=null;
    if(t.order) {refusal=host.order(t.order);if(!refusal) selected='';return;}
    if(t.to===undefined) return;
    const s=host.state(),step=edgeStep(s.rooms[t.room]!,s.rooms[t.to]!);
    const above=isUpperHatch(s,t.room,t.to);
    if(!fightingHere(t) && (above && !atTop(s,t.to) || s.hero.at!==t.room || s.hero.step!==step || (s.act.type!=='idle' && s.act.type!=='rest')))
      refusal=host.order({type:'go',room:t.room,step,hatch:above?t.to:undefined});
    if(!refusal) door=t;
  }
  function hide(){message='';choiceName='';refusedFloor=undefined;selected='';refusal=null;clearTimeout(timer);}
  const camp=createCampControl(menu,host.state,host.order);
  function offerCamp(){
    hide();door=undefined;menuKey='';floorPoint=undefined;
    camp.open();
  }
  window.addEventListener('keydown',e=>{
    if(e.key==='Escape'){camp.dismiss();return;}
    if(e.key.toLowerCase()!=='c'||e.repeat||e.ctrlKey||e.altKey||e.metaKey||
      document.querySelector('dialog[open],#win.on')) return;
    e.preventDefault();
    if(camp.update()) menu.querySelector<HTMLButtonElement>('#make-camp')!.click();
    else offerCamp();
  });
  document.addEventListener('pointerdown',e=>{
    if(!menu.contains(e.target as Node)) camp.dismiss();
  },true);
  map.addEventListener('pointerdown',e=>{
    if(e.button!==0 || (e.target as Element).closest('.door-choices')) return;
    const p=coords(e),key=hit(e.target);
    drag={id:e.pointerId,start:p,last:p,moved:false,held:false,key};
    mouse=e.pointerType!=='touch';map.setPointerCapture(e.pointerId);
    if(!mouse && key) timer=window.setTimeout(()=>{if(drag){drag.held=true;selected=key;refusal=null;}},450);
  });
  map.addEventListener('pointermove',e=>{
    if(!drag && (e.target as Element).closest('.door-choices')) return;
    const p=coords(e);
    if(!drag){if(e.pointerType!=='touch'){const k=hit(e.target);floorPoint=k?undefined:p;if(k!==selected || refusedFloor){hide();selected=k;}}return;}
    if(drag.id!==e.pointerId) return;
    if(Math.hypot(p.x-drag.start.x,p.y-drag.start.y)>6) {drag.moved=true;hide();door=undefined;}
    if(drag.moved) host.pan(p.x-drag.last.x,p.y-drag.last.y);
    drag.last=p;
  });
  map.addEventListener('pointerleave',()=>{if(!drag && mouse) {hide();floorPoint=undefined;}});
  map.addEventListener('pointercancel',()=>{drag=undefined;hide();});
  map.addEventListener('pointerup',e=>{
    if(!drag || drag.id!==e.pointerId) return;
    const d=drag;drag=undefined;clearTimeout(timer);
    if(d.moved || d.held) return;
    const t=get(d.key);
    if(t) choose(t);
    else {
      hide();door=undefined;
      const p=coords(e),o=host.floor(p);
      const h=host.state().hero;
      if(o?.type==='go' && o.room===h.at && (o.step===h.step || host.roomBody(p))) offerCamp();
      else if(o){refusal=host.order(o);if(refusal) refusedFloor=p;}
    }
    if(!mouse && !refusal) selected='';
  });
  map.addEventListener('contextmenu',e=>e.preventDefault());
  // Both kinds of choice share the same space between the floating controls.
  function placeMenu(x:number,bottom:number){
    const half=menu.offsetWidth/2+5;
    const left=Math.max(half,Math.min(map.clientWidth-half,x));
    const session=document.getElementById('session')!.getBoundingClientRect();
    const side=document.getElementById('side')!.getBoundingClientRect();
    const chip=document.getElementById('viewer-chip')!.getBoundingClientRect();
    const top=left-half<session.right?session.bottom:left+half>chip.left?chip.bottom:0;
    const limit=left+half>side.left?side.top:map.clientHeight;
    menu.style.left=left+'px';
    menu.style.top=Math.max(menu.offsetHeight+top+5,Math.min(limit-5,bottom))+'px';
  }
  function update(all:Thing[],job:{key:string;p:Point;progress:number}|null,events:GameEvent[]) {
    const s=host.state(),zoom=host.zoom();
    things=new Map(all.map(t=>[t.key,t]));
    for(const e of events) if(e.type==='lookFailed') {
      const key='edge-'+Math.min(s.hero.at,e.room)+'-'+Math.max(s.hero.at,e.room);
      selected=key;message=failedLook;
    } else if(e.type==='doorStop') {
      const key='edge-'+Math.min(s.hero.at,e.room)+'-'+Math.max(s.hero.at,e.room);
      camp.dismiss();door=things.get(key);selected=key;refusal=null;message='';choiceName='';
    }
    for(const t of all) {
      let el=nodes.get(t.key);
      if(!el){el=document.createElement('span');el.className='thing-hit';el.dataset.thing=t.key;layer.append(el);nodes.set(t.key,el);}
      const p=host.project(t);
      Object.assign(el.style,{left:p.x+'px',top:p.y+'px',width:t.w*zoom+'px',height:t.h*zoom+'px'});
      el.setAttribute('aria-label',t.name);
      el.classList.toggle('outlined',selected===t.key);
    }
    for(const [key,el] of nodes) if(!things.has(key)){el.remove();nodes.delete(key);}
    count.hidden=!job;
    if(job){const p=host.project(job.p);count.style.setProperty('--fill',(job.progress*360)+'deg');count.setAttribute('aria-valuenow',String(Math.round(job.progress*100)));count.style.left=p.x+'px';count.style.top=p.y+'px';}
    const t=selected?get(selected):undefined;line.hidden=!t;
    for(const el of map.querySelectorAll<HTMLElement>('.ground-item,.map-crate')) el.classList.toggle('outlined',!!selected && hit(el)===selected);
    if(t){
      const room=s.rooms[t.room]!,o=t.order;
      let step:number|undefined;
      if(o?.type==='edge'&&o.step!==undefined)step=o.step;
      else if(t.to!==undefined) step=edgeStep(room,s.rooms[t.to]);
      else if(o?.type==='search'&&room.containers.length) step=room.containerSteps[o.container ?? 0];
      else if(o?.type==='go') step=o.step;
      else if(o?.type==='rest') step=room.campStep;
      else if(o?.type==='pickUp') step=s.hero.items.find(i=>i.id===o.item)?.step;
      else if(o?.type==='openCrate') step=s.gifts.crates[o.crate]?.step;
      const known=room.scouted || (step!==undefined && (room.stoodAt & (1<<step))!==0) ||
        (t.to!==undefined && s.rooms[t.to].scouted);
      const why=refusal ?? (known && t.order && job?.key!==t.key?check(s,t.order):null);
      const reason=why==='noPickaxe'?names.needsPick:why?REFUSAL[why]:'';
      line.textContent=message || t.name+(t.detail?' · '+t.detail:'')+(reason?' · '+reason:'');
      const el=nodes.get(selected) ?? map.querySelector<HTMLElement>(selected.startsWith('item-')?'.ground-item[data-item="'+Number(selected.slice(5))+'"]':'.map-crate[data-crate="'+Number(selected.slice(5))+'"]');
      if(el){const b=el.getBoundingClientRect(),m=map.getBoundingClientRect();
        line.style.left=Math.max(3,Math.min(m.width-line.offsetWidth-3,b.left-m.left+b.width/2-line.offsetWidth/2))+'px';
        const artTop=t.labelTop===undefined?b.top:m.top+host.project({x:t.x,y:t.labelTop}).y;
        const top=Math.min(artTop,b.top,job?.key===t.key?count.getBoundingClientRect().top:Infinity);
        line.style.top=Math.max(2,top-m.top-line.offsetHeight-4)+'px';}
    }
    if(!t && floorPoint && !door && !drag && mouse) {
      const order=host.floor(floorPoint);
      if(order?.type==='go' && s.rooms[order.room].height && s.rooms[order.room].knowledge!=='unknown') {
        line.hidden=false;line.textContent=roomLabel(s.rooms[order.room],s.catalog);
        line.style.left=Math.max(3,Math.min(map.clientWidth-line.offsetWidth-3,floorPoint.x-line.offsetWidth/2))+'px';
        line.style.top=Math.max(2,floorPoint.y-line.offsetHeight-16)+'px';
      }
    }
    if(refusedFloor && refusal){
      line.hidden=false;line.textContent=REFUSAL[refusal];
      line.style.left=Math.max(3,Math.min(map.clientWidth-line.offsetWidth-3,refusedFloor.x-line.offsetWidth/2))+'px';
      line.style.top=Math.max(2,refusedFloor.y-line.offsetHeight-4)+'px';
    }
    if(camp.update()){
      const p=host.hero();
      line.hidden=true;
      placeMenu(p.x,p.y-62*zoom);
      return;
    }
    if(door) {
      const current=things.get(door.key);
      if(!current || s.act.type==='fight' && !fightingHere(door) || s.act.type==='ko') door=undefined;
    }
    const ready=door && (fightingHere(door) || (s.act.type==='idle' || s.act.type==='rest') && s.hero.at===door.room && (!isUpperHatch(s,door.room,door.to!) || atTop(s,door.to!)) && s.hero.step===edgeStep(s.rooms[door.room]!,s.rooms[door.to!]!));
    menu.hidden=!ready;
    if(ready && door){
      const d=door,from=d.room,to=d.to!,dest=s.rooms[to]!,p=host.project(d);
      const edge=s.edges.find(e=>e.a===from && e.b===to || e.a===to && e.b===from)!;
      const key=[from,to,edge.hole&&[s.hero.hp,s.hero.supplies,s.hero.level],!!edge.barricade,edge.door?.state,dest.knowledge,dest.memory.lo,dest.memory.kind,s.hero.scoutSkill].join('/');
      if(menuKey!==key){menuKey=key;menu.replaceChildren();
        const option=(label:string,symbol:string,o:Order)=>{
          const b=document.createElement('button');b.textContent=symbol;b.title=label;b.setAttribute('aria-label',label);b.tabIndex=-1;
          if(edge.hole){
            b.textContent=symbol+' '+label;
            const why=check(s,o);
            if(why){b.disabled=true;b.textContent+=' · '+REFUSAL[why];}
          }
          let held=false,press=0;
          b.onpointerenter=e=>{if(e.pointerType!=='touch') choiceName=label;};
          b.onpointerleave=e=>{clearTimeout(press);if(e.pointerType!=='touch' || !held) choiceName='';};
          b.onpointerdown=e=>{held=false;if(e.pointerType==='touch') press=window.setTimeout(()=>{held=true;choiceName=label;},450);};
          b.onpointercancel=()=>{clearTimeout(press);choiceName='';};
          b.onpointerup=()=>clearTimeout(press);
          b.oncontextmenu=e=>e.preventDefault();
          b.onclick=()=>{
            if(held){held=false;choiceName=label;return;}
            choiceName='';message='';refusal=host.order(o);selected=d.key;
            if(!staysAtPeep(host.state(),o,refusal)){door=undefined;menu.hidden=true;}
          };
          menu.append(b);
        };
        for(const choice of doorwayChoices(s,from,to)) option(choice.label,choice.symbol,choice.order);
      }
      menu.classList.toggle('hole-choices',!!edge.hole);
      placeMenu(p.x,p.y-d.h*zoom/2-4);
      if(!line.hidden && selected===d.key) {
        const top=menu.getBoundingClientRect().top-map.getBoundingClientRect().top;
        line.style.top=Math.max(2,top-line.offsetHeight-4)+'px';
      }
      if(edge.hole){
        line.hidden=true;
      }else if(choiceName) {
        line.hidden=false;line.textContent=choiceName;
        const b=menu.getBoundingClientRect(),m=map.getBoundingClientRect();
        line.style.left=Math.max(3,Math.min(m.width-line.offsetWidth-3,b.left+b.width/2-m.left-line.offsetWidth/2))+'px';
        line.style.top=Math.max(2,b.top-m.top-line.offsetHeight-4)+'px';
      }
    } else menuKey='';

  }
  return {update,selected:()=>selected,reset(){camp.dismiss();hide();door=undefined;menu.hidden=true;}};
}
