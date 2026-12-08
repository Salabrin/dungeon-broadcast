import type { MapBox } from './floorItems';
import type { GameState, Order } from '../sim';
import { actionPoints, type ActionPoint } from './actionPoints';
import { actionText as text } from './strings';

type XY={x:number;y:number};
const paths={
  through:'M3 12h17m-7-7 7 7-7 7',
  search:'M15 15l6 6 M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0',
  scout:'M2 12q10-14 20 0-10 14-20 0z M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  camp:'M2 20l10-16 10 16z M8 20l4-7 4 7',
  go:'M3 12h17m-7-7 7 7-7 7', retreat:'M21 12H4m7-7-7 7 7 7',
  rubble:'M2 19l4-7 5 1 4-7 7 13z M7 8l2-4 4 3',
  wall:'M4 21L16 6 M7 4q12-1 14 13', cracked:'M4 21L16 6 M7 4q12-1 14 13',
  build:'M5 3v18M19 3v18M3 7h18M3 16h18',remove:'M3 7h15M5 4v16M4 20L21 3',
  hands:'M4 11l4 3V6q1-3 3 0v5-7q2-2 3 0v7-6q2-2 3 0v7-4q2-2 3 0v8q-1 6-6 6h-2q-4-1-8-10z',
  cross:'M6 6l12 12M18 6L6 18'
};
const glyph=(kind:keyof typeof paths)=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[kind]}"/></svg>`;

export function createMapActions(issue:(o:Order)=>void) {
  const map=document.querySelector<HTMLElement>('#map')!;
  const layer=document.createElement('div'), card=document.createElement('div');
  layer.className='action-layer'; card.className='action-card';card.id='action-cost';card.hidden=true;
  map.append(layer,card);
  let points:ActionPoint[]=[], active='', mode:'hover'|'touch'|'choose'='hover';
  let signature='',keyboard=false, touched=false;
  const nodes=new Map<string,HTMLButtonElement>();
  let leaveTimer=0;
  const cancelLeave=()=>{window.clearTimeout(leaveTimer);leaveTimer=0;};
  function leave() {
    cancelLeave();
    if(mode==='hover') leaveTimer=window.setTimeout(()=>{
      leaveTimer=0;
      if(!layer.querySelector('button:hover,button:focus-visible') && !card.matches(':hover,:focus-within')) close();
    },140);
  }
  card.onpointerenter=cancelLeave;card.onpointerleave=leave;
  const close=()=>{active='';card.hidden=true;signature='';mode='hover';};
  const open=(p:ActionPoint,m:typeof mode)=>{cancelLeave();active=p.key;mode=m;renderCard(p);};
  function send(o:Order) { close(); issue(o); }
  function activate(p:ActionPoint) {
    if(p.state==='refused') {open(p,'hover');return;}
    if(p.state==='running') {
      if(p.canStop) send(p.order);
      return;
    }
    if(p.choices.filter(c=>!c.refusal).length>1) {
      open(p,'choose');
      if(keyboard && !touched) card.querySelector('button')?.focus();
    } else send(p.order);
  }
  function button(label:string,fn:()=>void,icon?:keyof typeof paths) {
    const b=document.createElement('button');b.type='button';
    if(icon) b.innerHTML=glyph(icon);
    b.append(label); b.onclick=fn;card.append(b);return b;
  }
  function renderCard(p:ActionPoint) {
    const lines=p.lines;
    const key=JSON.stringify([p.key,p.state,lines,p.secondary?.lines,mode]);
    if(signature!==key) {
      signature=key;
      const title=document.createElement('strong');title.textContent=p.title;card.replaceChildren(title);
      for(const line of lines) {const div=document.createElement('div');div.textContent=line;card.append(div);}
      if(mode==='choose') for(const c of p.choices.filter(c=>!c.refusal)) {
        button(c.label,()=>send(c.order),'method' in c.order && c.order.method==='hands'?'hands':'wall');
      } else if(mode==='touch' && p.secondary) {
        const door=p.secondary;
        const go=button(p.title,()=>send(p.order),'through');
        go.disabled=p.state==='refused';
        const build=button(door.title,()=>send(door.order),'build');
        build.disabled=door.state==='refused';
        const detail=document.createElement('div');detail.textContent=door.lines.join(' · ');card.append(detail);
      } else if(mode==='touch' && p.state!=='refused' && (p.state!=='running' || p.canStop)) {
        if(p.choices.filter(c=>!c.refusal).length>1 && p.state!=='running') {
          for(const c of p.choices.filter(c=>!c.refusal)) button(c.label,()=>send(c.order),'method' in c.order && c.order.method==='hands'?'hands':'wall');
        } else button(text.confirm,()=>activate(p));
      }
    }
    card.hidden=false;
    const node=nodes.get(p.key)!;
    const x=parseFloat(node.style.left),y=parseFloat(node.style.top);
    const width=card.offsetWidth,height=card.offsetHeight;
    const left=x-width/2;
    card.style.left=Math.max(4,Math.min(map.clientWidth-width-4,left))+'px';
    card.style.top=Math.max(4,Math.min(map.clientHeight-height-4,y-height-25>4 ? y-height-25 : y+36))+'px';
  }
  function make(p:ActionPoint) {
    const b=document.createElement('button');b.type='button';b.className='map-action';
    b.innerHTML='<i></i><small></small><kbd></kbd>';b.dataset.action=p.kind;b.dataset.room=String(p.room);
    if(p.to!==undefined) b.dataset.to=String(p.to);
    const live=()=>points.flatMap(x=>x.secondary ? [x,x.secondary] : [x]).find(x=>x.key===p.key)!;
    b.onpointerdown=e=>{touched=e.pointerType==='touch';};
    b.onpointerenter=e=>{if(e.pointerType!=='touch' && (mode==='hover' || active!==p.key)) open(live(),'hover');};
    b.onpointerleave=leave;
    b.onfocus=()=>{if(!touched) open(live(),'hover');};
    b.onblur=e=>{if(active===p.key && !card.contains(e.relatedTarget as Node) && !layer.contains(e.relatedTarget as Node)) close();};
    b.onclick=()=>{const v=live();if(touched && !(active===v.key && mode==='touch')) open(v,'touch');else activate(v);};
    layer.append(b);nodes.set(p.key,b);return b;
  }
  map.addEventListener('pointerdown',e=>{if(!layer.contains(e.target as Node) && !card.contains(e.target as Node)) close();});
  document.addEventListener('keydown',e=>{
    keyboard=true;touched=false;layer.classList.add('numbered');
    if(e.key==='Escape') {close();return;}
    if(e.repeat || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open],#win.on')) return;
    if(/^[1-9]$/.test(e.key)) {
      const p=points[Number(e.key)-1]; if(p){e.preventDefault();nodes.get(p.key)?.focus();activate(p);}
    }
  });
  let lastTime=-1,lastState:GameState,lastSelected:number|null,lastAct:GameState['act'];
  function update(s:GameState,selected:number|null,project:(p:ActionPoint)=>XY, occupied:MapBox[]) {
    if(lastTime!==s.time || lastState!==s || lastSelected!==selected || lastAct!==s.act) {
      points=actionPoints(s,selected);
      points.sort((a,b)=>{
        const u=project(a),v=project(b);
        return Number(a.room!==s.hero.at)-Number(b.room!==s.hero.at) || u.y-v.y || u.x-v.x;
      });
      lastTime=s.time;lastState=s;lastSelected=selected;lastAct=s.act;
      for(const [key,b] of nodes) if(!points.some(p=>p.key===key || p.secondary?.key===key)) {b.remove();nodes.delete(key);if(active===key)close();}
    }
    const shown=points.flatMap(p=>p.secondary && mode!=='touch' &&
      (active===p.key || active===p.secondary.key) ? [p,p.secondary] : [p]);
    for(const [key,b] of nodes) b.hidden=!shown.some(p=>p.key===key);
    const placed=[...occupied];
    const overlaps=(a:MapBox,b:MapBox)=>a.left<b.right && a.right>b.left && a.top<b.bottom && a.bottom>b.top;
    const box=(pos:XY,half=21,below=34):MapBox=>({left:pos.x-half,right:pos.x+half,top:pos.y-20,bottom:pos.y+below});
    // Openings are fixed anchors. Reserve them before placing any movable marker.
    for(const p of points) if(p.to!==undefined) placed.push(box(project(p)));
    function nearby(origin:XY,half:number,below:number) {
      for(let radius=0;;radius+=10) {
        const count=Math.max(1,Math.ceil(radius*.4));
        for(let n=0;n<count;n++) {
          const angle=n/count*Math.PI*2-Math.PI/2;
          const pos={x:origin.x+radius*Math.cos(angle),y:origin.y+radius*Math.sin(angle)};
          const bounds=box(pos,half,below);
          if(!placed.some(b=>overlaps(bounds,b))) {placed.push(bounds);return pos;}
        }
      }
    }
    shown.forEach((p,i)=>{
      const pos=project(p), b=nodes.get(p.key) ?? make(p);
      const secondary=points.some(parent=>parent.secondary?.key===p.key);
      const {x,y}=secondary ? nearby({x:pos.x+34,y:pos.y},14,14) :
        p.to===undefined ? nearby(pos,21,34) : pos;
      // A walking sprite can briefly occupy the fixed opening itself. Let it
      // pass in front of that control; the running walk marker stays visible.
      const face=p.to!==undefined && !secondary && p.state!=='running';
      const radius=active===p.key ? 16 : p.state==='refused' ? 6 : 8;
      b.hidden=face && occupied.some(area=>overlaps(area,{left:x-radius,right:x+radius,top:y-radius,bottom:y+radius}));
      if(b.hidden && active===p.key) close();
      b.classList.toggle('secondary',secondary);
      b.classList.toggle('popped',active===p.key || active===p.secondary?.key);
      b.style.left=x+'px';b.style.top=y+'px';
      const label=[p.title,...p.lines].join('. ');
      if(active===p.key) b.setAttribute('aria-describedby',card.id); else b.removeAttribute('aria-describedby');
      b.setAttribute('aria-label',label);b.setAttribute('aria-disabled',String(p.state==='refused' || (p.state==='running' && !p.canStop)));
      b.dataset.state=p.state;
      const icon=p.state==='running' && p.canStop ? 'cross' : p.kind;
      if(b.dataset.icon!==icon){b.dataset.icon=icon;b.children[0].innerHTML=glyph(icon);}
      if(p.kind==='through') {
        const from=s.rooms[p.room]!,to=s.rooms[p.to!]!;
        b.style.setProperty('--direction',Math.atan2(to.row-from.row,to.col-from.col)+'rad');
      }
      b.style.setProperty('--progress',String((p.progress ?? 0)*360)+'deg');
      const times=p.choices.flatMap(c=>c.seconds===null ? [] : [text.time(c.seconds)]);
      b.children[1].textContent=p.state==='running' ? text.time(Math.ceil(p.seconds!)) : active===p.key && p.state!=='refused' ? times.join(' / ') : '';
      b.children[2].textContent=secondary || points.indexOf(p)>=9 ? '' : String(points.indexOf(p)+1);
      if(layer.children[i]!==b) layer.insertBefore(b,layer.children[i] ?? null);
    });
    const p=shown.find(p=>p.key===active);
    if(p && !nodes.get(p.key)?.hidden) renderCard(p);
  }
  function hoverThing(room:number,kind:'search'|'camp'|null) {
    if(mode!=='hover' || touched || !map.querySelector('canvas:hover')) return;
    const p=points.find(v=>v.room===room && v.kind===kind);
    if(p && nodes.has(p.key)) open(p,'hover');
    else if(active && !leaveTimer && !layer.matches(':focus-within')) leave();
  }
  return {update,hoverThing, invalidate(){lastTime=-1;},close};
}
