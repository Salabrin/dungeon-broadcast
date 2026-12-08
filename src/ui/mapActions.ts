import type { GameState, Order } from '../sim';
import { actionPoints, type ActionPoint, type ActionChoice } from './actionPoints';
import { actionText as text, roomLabel, scoutRisk } from './strings';

type XY={x:number;y:number};
const paths={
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
  let points:ActionPoint[]=[], current:GameState, active='', mode:'hover'|'touch'|'choose'='hover';
  let signature='',keyboard=false, touched=false;
  const nodes=new Map<string,HTMLButtonElement>();
  const close=()=>{active='';card.hidden=true;signature='';mode='hover';};
  const open=(p:ActionPoint,m:typeof mode)=>{active=p.key;mode=m;renderCard(p);};
  function send(o:Order) { close(); issue(o); }
  function activate(p:ActionPoint) {
    if(p.state==='refused') {open(p,'hover');return;}
    if(p.state==='running') {
      if(p.interrupt) {
        send(p.interrupt.order);
      }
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
    b.append(label); b.onclick=fn;card.append(b);
  }
  function renderCard(p:ActionPoint) {
    const interrupt=p.interrupt;
    const label=(c:ActionChoice)=>c.label+('room' in c.order ? ' · '+roomLabel(current.rooms[c.order.room]!) : '')+' · '+c.line;
    const lines=[...p.lines];
    if(interrupt) lines.push(current.act.type==='walk' ? text.stopAfterStep : text.interrupt+' · '+label(interrupt));
    if(interrupt?.order.type==='scout') lines.push(scoutRisk(current.hero.scoutSkill));
    const key=JSON.stringify([p.key,p.state,lines,mode]);
    if(signature!==key) {
      signature=key;
      const title=document.createElement('strong');title.textContent=p.title;card.replaceChildren(title);
      for(const line of lines) {const div=document.createElement('div');div.textContent=line;card.append(div);}
      if(mode==='choose') for(const c of p.choices.filter(c=>!c.refusal)) {
        button(c.label,()=>send(c.order),'method' in c.order && c.order.method==='hands'?'hands':'wall');
      } else if(mode==='touch' && p.state!=='refused' && (p.state!=='running' || interrupt)) {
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
    const live=()=>points.find(x=>x.key===p.key)!;
    b.onpointerdown=e=>{touched=e.pointerType==='touch';};
    b.onpointerenter=e=>{if(e.pointerType!=='touch' && (mode==='hover' || active!==p.key)) open(live(),'hover');};
    b.onpointerleave=()=>{if(mode==='hover' && active===p.key && document.activeElement!==b) close();};
    b.onfocus=()=>{if(keyboard && !touched) open(live(),'hover');};
    b.onblur=e=>{if(active===p.key && !card.contains(e.relatedTarget as Node)) close();};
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
  function update(s:GameState,selected:number|null,project:(p:ActionPoint)=>XY) {
    current=s;
    if(lastTime!==s.time || lastState!==s || lastSelected!==selected || lastAct!==s.act) {
      points=actionPoints(s,selected);
      points.sort((a,b)=>{
        const u=project(a),v=project(b);
        return Number(a.room!==s.hero.at)-Number(b.room!==s.hero.at) || u.y-v.y || u.x-v.x;
      });
      lastTime=s.time;lastState=s;lastSelected=selected;lastAct=s.act;
      for(const [key,b] of nodes) if(!points.some(p=>p.key===key)) {b.remove();nodes.delete(key);if(active===key)close();}
    }
    const placed:XY[]=[];
    points.forEach((p,i)=>{
      const pos=project(p), b=nodes.get(p.key) ?? make(p);
      // At overview zoom keep fixed-size touch targets in distinct cells around the thing.
      const offsets=[[0,0],[0,-50],[45,0],[-45,0],[0,50],[45,-50],[-45,-50],[45,50],[-45,50]];
      const delta=offsets.find(([dx,dy])=>placed.every(q=>Math.abs(q.x-pos.x-dx)>=42 || Math.abs(q.y-pos.y-dy)>=55)) ?? offsets[0];
      const x=pos.x+delta[0],y=pos.y+delta[1];placed.push({x,y});
      b.style.left=x+'px';b.style.top=y+'px';
      const label=[p.title,...p.lines,p.interrupt ? text.interrupt+' '+p.interrupt.label+' '+p.interrupt.line : ''].filter(Boolean).join('. ');
      if(active===p.key) b.setAttribute('aria-describedby',card.id); else b.removeAttribute('aria-describedby');
      b.setAttribute('aria-label',label);b.setAttribute('aria-disabled',String(p.state==='refused' || (p.state==='running' && !p.interrupt)));
      b.dataset.state=p.state;
      const icon=p.state==='running' && p.interrupt ? 'cross' : p.kind;
      if(b.dataset.icon!==icon){b.dataset.icon=icon;b.children[0].innerHTML=glyph(icon);}
      b.style.setProperty('--progress',String((p.progress ?? 0)*360)+'deg');
      const times=p.choices.filter(c=>!c.refusal).map(c=>text.time(c.seconds));
      b.children[1].textContent=p.state==='running' ? text.time(Math.ceil(p.seconds)) : p.noRoute ? '—' : times.length>1 ? times.join(' / ') : text.time(p.seconds);
      b.children[2].textContent=String(i+1);
      if(layer.children[i]!==b) layer.insertBefore(b,layer.children[i] ?? null);
    });
    const p=points.find(p=>p.key===active);
    if(p) renderCard(p);
  }
  return {update, invalidate(){lastTime=-1;},close};
}
