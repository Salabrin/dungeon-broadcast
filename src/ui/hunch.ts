import {hunchResult, RULES, type Room} from '../sim';
import {hunchVerdict} from './strings';

type Checks=NonNullable<Room['containerChecks']>;

// Keep the die and text at screen size even at floor fit. The room stores
// the entry step so walking on cannot reorder a ripple already in progress.
export function rippleOrder(room:Room,checks:Checks) {
  const distance=(index:number)=>Math.abs(room.containerSteps[index]-checks.step);
  return checks.containers.filter(c=>checks.face>=c.need)
    .sort((a,b)=>distance(a.index)-distance(b.index)).map(c=>c.index);
}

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
  let previous:Checks|undefined,plateWidth=0;
  return (room:Room,age:number,reduced:boolean,x:number,top:number,feet:number)=>{
    const checks=room.containerChecks;
    const tumble=reduced?0:RULES.dieTumble;
    if(!checks || age<0 || age>=tumble+RULES.dieVerdict-1e-8 || x<0 || x>map.clientWidth) {
      root.hidden=true;
      return;
    }
    root.hidden=false;
    if(previous!==checks) {
      previous=checks;
      const {read,total}=hunchResult(room);
      label.textContent=hunchVerdict(read,total);
      sign.setAttribute('d',read?'M2 9L7 14 16 4':'M3 3L15 15M15 3L3 15');
      plateWidth=plate.offsetWidth;
    }
    const air=age<tumble-1e-8;
    const phase=air?age/tumble:1;
    root.dataset.state=air?'air':checks.containers.some(c=>checks.face>=c.need)?'pass':'fail';
    face.textContent=String(air?1+(checks.face+Math.floor(phase*10)*7)%RULES.dieSides:checks.face);
    die.style.transform='rotate('+((phase-1)*540)+'deg)';
    const w=map.clientWidth,h=map.clientHeight;
    const left=w-x<plateWidth+38 && x>w/2;
    const reach=plateWidth+38;
    const cx=Math.max(left?reach:32,Math.min(w-(left?32:reach),x));
    const lift=air?18*Math.sin(phase*Math.PI):0;
    const y=top>=62?Math.max(32,top-34-lift):feet+36+lift;
    root.classList.toggle('to-left',left);
    root.style.left=cx+'px';
    root.style.top=Math.min(h-32,y)+'px';
  };
}
