import type {GameState} from '../sim';
import { roomLabel, walls } from './strings';

export function createMapEdges(center:(a:number,b:number)=>void) {
  const map = document.getElementById('map')!;
  const warnings=document.getElementById('breaches')!;
  let warningKey='';
  warnings.onclick=event=>{
    const button=(event.target as HTMLElement).closest('button');
    if (!button) return;
    const pack=document.querySelector<HTMLDialogElement>('#inventory')!;
    if (pack.open) pack.close();
    center(Number(button.dataset.a),Number(button.dataset.b));
    map.scrollIntoView({block:'nearest'});
  };
  function update(s:GameState) {
    const attacks:string[]=[];
    for(const e of s.edges){
      const attack=e.barricade?.attack ?? e.door?.attack;
      if(!attack) continue;
      const name=roomLabel(s.rooms[attack.from]!,s.catalog);
      const face=e.barricade?undefined:e.kind==='ladder'?'hatch':'door';
      attacks.push(`<button title="${walls.attack(name,face)}" data-a="${e.a}" data-b="${e.b}"><strong>${walls.warning(face)}</strong><span>${walls.remaining(attack.remaining)} · ${walls.locate} ↗</span></button>`);
    }
    const html=attacks.join('');
    const pack=document.querySelector<HTMLDialogElement>('#inventory')!;
    const parent=pack.open?pack:document.querySelector('.app')!;
    if(warnings.parentElement!==parent) parent.prepend(warnings);
    if (html!==warningKey) {warnings.innerHTML=html;warningKey=html;}
    warnings.hidden=!html;
  }
  return {update};
}
