import type { GameState } from '../sim';
import { RULES } from '../sim/rules';
import { threshold, type Crate } from '../sim/gifts';
import { tierInk } from './itemCard';
import { giftText as T, surgeSeconds } from './strings';

export const crateArt='<svg viewBox="0 0 64 54" aria-hidden="true"><path class="box" d="M4 16 31 5 60 15v29L33 51 4 40Z"/><path d="m4 16 29 10 27-11M33 26v25M4 23l29 10 27-11M16 12l29 10v8l-7 2v-8L11 14M14 33l8 3"/></svg>';
type Point={x:number;y:number};
interface Award {
  crate:Crate; from:number; speed:number; began:number; released?:number; arrived?:boolean;
}

export function createGiftAwards() {
  const bars=document.createElement('div');
  bars.className='gift-bars';
  bars.innerHTML=`<div class="next-gift"><label><span></span><b></b><progress></progress></label></div>
    <section class="surge-bar" hidden><header><strong>${T.surge}</strong><time></time></header><span></span>
    <progress></progress><div>${RULES.gifts.marks.map(n=>`<b data-mark="${n}" style="left:${n*100/RULES.gifts.marks[2]}%">${n}%</b>`).join('')}</div></section>`;
  document.getElementById('viewer-chip')!.after(bars);
  const ordinary=bars.querySelector<HTMLElement>('.next-gift')!, surge=bars.querySelector<HTMLElement>('.surge-bar')!;
  const label=ordinary.querySelector('span')!, counts=ordinary.querySelector('b')!;
  const meter=ordinary.querySelector('progress')!, surgeMeter=surge.querySelector('progress')!;
  const marks=[...surge.querySelectorAll<HTMLElement>('[data-mark]')];
  const timer=surge.querySelector('time')!, gained=surge.querySelector('span')!;
  const badge=document.createElement('span'), flight=document.createElement('span');
  badge.className='award-crate';flight.className='award-flight';
  badge.innerHTML=flight.innerHTML=crateArt;
  flight.hidden=true; document.body.append(flight);
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const queue:Award[]=[];
  let observed=0, lastCount=0, landed=-1;
  function prime(s:GameState) {
    queue.length=0; observed=s.gifts.crates.length; lastCount=s.viewers.count; landed=-1;
    flight.hidden=true; badge.remove();
  }
  function settled(s:GameState){return !queue.length && observed===s.gifts.crates.length;}
  function display(el:Element,str:string){if(el.textContent!==str) el.textContent=str;}
  function update(s:GameState,layer:HTMLElement,position:(crate:Crate)=>Point) {
    const now=performance.now();
    for(;observed<s.gifts.crates.length;observed++) {
      const crate=s.gifts.crates[observed]!;
      if(!crate.cause) continue;
      const change=s.viewers.changes[crate.cause.change-1];
      let from=queue.length && change ? change.total-change.amount : lastCount;
      // Several marks can belong to one change. Start the next fill where the last one ended.
      const previous=queue.at(-1)?.crate.cause;
      if(previous?.mark!==undefined && crate.cause.mark!==undefined && previous.change===crate.cause.change)
        from=Math.max(from,threshold(previous.base,previous.mark));
      queue.push({crate,from,speed:queue.length?2:1,began:now});
    }
    lastCount=s.viewers.count;
    landed=-1;
    if(queue[0]?.arrived) {
      landed=queue.shift()!.crate.id; flight.hidden=true;
      if(queue[0]) queue[0].began=now;
    }
    const a=queue[0], cause=a?.crate.cause, reduced=motion.matches;
    const elapsed=a?(now-a.began)*(reduced?1:a.speed):0;
    let phase='idle', fill=0, t=0;
    if(a) {
      fill=reduced?1:Math.min(1,elapsed/400);
      if(elapsed>=(reduced?1000:900) && !a.crate.pending) {
        a.released??=now;
        t=reduced?1:Math.min(1,(now-a.released)*a.speed/600);
        phase=reduced?'hold':'flight';
        if(t===1) a.arrived=true;
      } else phase=fill<1?'fill':'hold';
    }
    // Keep the ordinary threshold visible even when its award is waiting behind a surge.
    const next=queue.find(q=>q.crate.cause?.mark===undefined);
    const base=next?.crate.cause?.base??s.gifts.base, target=threshold(base,RULES.gifts.threshold);
    const ordinaryActive=!!a && a===next;
    const count=ordinaryActive?target:next?next.from:s.viewers.count;
    const drawn=ordinaryActive?next.from+(target-next.from)*fill:count;
    display(label,ordinaryActive && phase!=='fill'?T.earned:T.next);
    display(counts,count+' / '+target);
    meter.max=target-base; meter.value=Math.max(0,drawn-base);

    const activeMark=cause?.mark, surgeBase=activeMark!==undefined?cause!.base:s.gifts.surge?.base;
    if(surgeBase===undefined) surge.remove();
    else {
      if(!surge.isConnected) bars.append(surge);
      surge.hidden=false;
      const live=s.gifts.surge?.base===surgeBase?s.gifts.surge:null;
      const gain=s.viewers.count-surgeBase;
      display(timer,surgeSeconds(Math.max(0,Math.ceil((live?.ends??s.time)-s.time))));
      display(gained,activeMark!==undefined && phase!=='fill'?T.earned:(gain>=0?'+':'−')+Math.abs(gain)+' '+T.gained);
      surgeMeter.max=threshold(surgeBase,RULES.gifts.marks[2])-surgeBase;
      const nextMark=queue.find(q=>q.crate.cause?.mark!==undefined && q.crate.cause.base===surgeBase);
      const surgeCount=activeMark!==undefined?a!.from+(threshold(surgeBase,activeMark)-a!.from)*fill:
        nextMark?.from??s.viewers.count;
      surgeMeter.value=Math.max(0,surgeCount-surgeBase);
      for(const [i,mark] of marks.entries()) {
        const n=Number(mark.dataset.mark);
        const waiting=queue.some(q=>q.crate.cause?.base===surgeBase && q.crate.cause.mark===n);
        mark.classList.toggle('paid',i<(live?.paid??0) && !waiting || activeMark===n && fill===1);
        mark.classList.toggle('paying',activeMark===n && fill===1);
      }
    }
    bars.dataset.phase=phase;
    ordinary.classList.toggle('earned',ordinaryActive && fill===1);
    if(!a) {badge.remove();flight.hidden=true;return;}
    const ink=tierInk[a.crate.tier];
    bars.style.setProperty('--ink',ink);
    const anchor=activeMark===undefined?ordinary:marks.find(m=>Number(m.dataset.mark)===activeMark)!;
    if(badge.parentElement!==anchor) anchor.append(badge);
    badge.title=a.crate.pending?T.waiting:T.earned;
    badge.style.visibility=phase==='hold'?'visible':'hidden';
    if(phase!=='flight') {flight.hidden=true;return;}

    const start=badge.getBoundingClientRect(), map=layer.getBoundingClientRect(), p=position(a.crate);
    const dx=p.x-map.width/2, dy=p.y-map.height/2;
    const offscreen=p.x<0 || p.x>map.width || p.y<0 || p.y>map.height;
    const scale=offscreen?Math.min((map.width/2-8)/Math.max(.01,Math.abs(dx)),(map.height/2-8)/Math.max(.01,Math.abs(dy))):1;
    const end={x:map.left+map.width/2+dx*scale,y:map.top+map.height/2+dy*scale};
    const x=start.left+start.width/2,y=start.top+start.height/2;
    const arc=Math.min(70,Math.hypot(end.x-x,end.y-y)*.17);
    flight.hidden=false;flight.style.setProperty('--ink',ink);
    flight.style.left=(x+(end.x-x)*t)+'px';
    flight.style.top=(y+(end.y-y)*t-4*arc*t*(1-t))+'px';
    flight.style.opacity=String(offscreen?Math.min(1,(1-t)*4):1);
  }
  return {update,prime,settled,hides:(id:number)=>queue.some(q=>q.crate.id===id),justLanded:(id:number)=>id===landed};
}
