import type {GameState} from '../sim';
import {roomLabel, walls, shellText} from './strings';

function newAlert(text:string,urgent:boolean) {
  const row=document.createElement('div'), words=document.createElement('span');
  row.className=urgent?'alert bad':'alert';
  words.textContent=text;
  const close=document.createElement('button');
  close.className='ghost dismiss';
  close.title=shellText.dismiss;
  close.setAttribute('aria-label',shellText.dismiss);
  close.textContent='×';
  close.onclick=()=>row.remove();
  row.append(words,close);
  document.getElementById('alerts')!.prepend(row);
  return row;
}

export function alertLine(text:string,urgent:boolean) {
  const alerts=document.getElementById('alerts')!;
  const existing=Array.from(alerts.children).find(row=>row.firstElementChild?.textContent===text);
  const row=existing ?? newAlert(text,urgent);
  if(existing) alerts.prepend(row);
  if(!urgent){
    // A repeat resets both the hold and the fade, even mid-animation.
    for(const animation of row.getAnimations()) animation.cancel();
    row.animate([{opacity:1},{opacity:0}],{delay:8700,duration:350}).onfinish=()=>row.remove();
  }
  return row;
}

// Live attacks also exist when loading a save. Track the attack object so
// dismissing one keeps it dismissed as the remaining seconds change.
export function createMapEdges(center:(a:number,b:number)=>void) {
  const alerts=document.getElementById('alerts')!;
  const pack=document.querySelector<HTMLDialogElement>('#inventory')!;
  const active=new Map<object,HTMLElement>();
  function update(s:GameState) {
    const seen=new Set<object>();
    for(const e of s.edges){
      const attack=e.barricade?.attack ?? e.door?.attack;
      if(!attack) continue;
      seen.add(attack);
      const name=roomLabel(s.rooms[attack.from]!,s.catalog);
      const face=e.barricade?undefined:e.kind==='ladder'?'hatch':'door';
      let row=active.get(attack);
      if(!row){
        row=newAlert('',true);
        row.classList.add('breach');
        const show=document.createElement('button');
        show.className='ghost show';
        show.textContent=shellText.show;
        show.onclick=()=>{
          if(pack.open) {
            pack.close('breach');
            // Center on the full map, before the asynchronous close event.
            window.dispatchEvent(new Event('resize'));
          }
          center(e.a,e.b);
        };
        row.firstElementChild!.after(show);
        active.set(attack,row);
      }
      if(!row.isConnected) continue;
      const parent=pack.open?pack:alerts;
      if(row.parentElement!==parent) parent.prepend(row);
      const text=walls.attack(name,face)+' · '+walls.remaining(attack.remaining);
      if(row.firstElementChild!.textContent!==text) row.firstElementChild!.textContent=text;
    }
    for(const [attack,row] of active) if(!seen.has(attack)){
      row.remove();
      active.delete(attack);
    }
  }
  return {update};
}
