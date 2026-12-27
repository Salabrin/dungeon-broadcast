import { RULES, type HunchBatch } from '../sim';
import {hunchVerdict} from './strings';

export function createHunch(map:HTMLElement) {
  const root=document.createElement('div');
  root.className='hunch-roll';
  root.hidden=true;
  root.setAttribute('aria-hidden','true'); // the log carries the same result
  root.innerHTML=`<svg viewBox="0 0 48 48">
    <path d="M24 2 43 13V35L24 46 5 35V13Z" fill="var(--surface)" stroke="currentColor" stroke-width="2.5"/>
    <path d="M5 13L24 10 43 13 34 32 24 46 14 32ZM14 32H34M24 2V10" fill="none" stroke="currentColor" opacity=".42"/>
    <text x="24" y="30" text-anchor="middle"></text>
  </svg><span><svg viewBox="0 0 18 18"><path fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg><b></b></span>`;
  const die=root.querySelector('svg')!,face=die.querySelector('text')!;
  const plate=root.querySelector('span')!,sign=plate.querySelector('path')!,label=plate.querySelector('b')!;
  map.append(root);
  let previous:HunchBatch['result'],plateWidth=0;
  return (batch:HunchBatch|undefined,now:number,reduced:boolean,x:number,top:number,feet:number)=>{
    // With reduced motion wait for the full batch, then reveal everything at once.
    if(!batch || (!batch.result && reduced) || x<0 || x>map.clientWidth) {
      root.hidden=true;
      return;
    }
    root.hidden=false;
    const {result}=batch;
    if(result && previous!==result) {
      previous=result;
      label.textContent=hunchVerdict(result.read,result.total);
      sign.setAttribute('d',result.read?'M2 9L7 14 16 4':'M3 3L15 15M15 3L3 15');
      plateWidth=plate.offsetWidth;
    }
    const phase=result?1:Math.min(1,(now-batch.at)/RULES.hunchWindow);
    root.dataset.state=!result?'air':result.read?'pass':'fail';
    face.textContent=String(result?.face ?? 1+Math.floor(phase*18)*7%RULES.dieSides);
    die.style.transform='rotate('+((phase-1)*540)+'deg)';
    const w=map.clientWidth,h=map.clientHeight;
    const left=!!result && w-x<plateWidth+38 && x>w/2;
    const reach=result?plateWidth+38:32;
    const cx=Math.max(left?reach:32,Math.min(w-(left?32:reach),x));
    const lift=!result?18*Math.sin(phase*Math.PI):0;
    const y=top>=62?Math.max(32,top-34-lift):feet+36+lift;
    root.classList.toggle('to-left',left);
    root.style.left=cx+'px';
    root.style.top=Math.min(h-32,y)+'px';
  };
}
