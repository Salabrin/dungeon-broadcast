import {check,type GameState,type Order} from '../sim';
import {campControl as copy,REFUSAL} from './strings';

export function createCampControl(state:()=>GameState,order:(o:Order)=>void){
  const root=document.querySelector<HTMLElement>('#camp-control')!;
  const button=root.querySelector<HTMLButtonElement>('#camp-button')!;
  const question=document.querySelector<HTMLElement>('#camp-question')!;
  const reason=root.querySelector<HTMLElement>('#camp-reason')!;
  const make=question.querySelector<HTMLButtonElement>('#make-camp')!;
  const cancel=question.querySelector<HTMLButtonElement>('#cancel-camp')!;
  question.querySelector('strong')!.textContent=copy.question;
  make.textContent=copy.make;cancel.textContent=copy.cancel;
  let asked:{room:number;step:number}|undefined;
  function dismiss(){asked=undefined;question.hidden=true;button.setAttribute('aria-expanded','false');}
  function refresh(){
    const s=state(),building=s.act.type==='camp',why=check(s,building?{type:'stop'}:{type:'camp',room:s.hero.at});
    const text=building?copy.stop:copy.button;
    if(button.textContent!==text) button.textContent=text;
    button.disabled=!!why;root.tabIndex=why?0:-1;
    const message=why?REFUSAL[why]:'';
    if(reason.textContent!==message) reason.textContent=message;
    if(why) root.setAttribute('aria-describedby','camp-reason');else root.removeAttribute('aria-describedby');
    if(asked && (why || building || s.hero.at!==asked.room || s.hero.step!==asked.step)) dismiss();
  }
  function press(){
    refresh();if(button.disabled) return;
    const s=state();
    if(s.act.type==='camp') order({type:'stop'});
    else if(asked){dismiss();order({type:'camp',room:s.hero.at});}
    else {asked={room:s.hero.at,step:s.hero.step};question.hidden=false;
      button.setAttribute('aria-expanded','true');make.focus({preventScroll:true});}
    refresh();
  }
  button.onclick=()=>{if(!asked) press();};
  make.onclick=press;
  cancel.onclick=()=>{dismiss();button.focus();};
  document.querySelector('#map')!.addEventListener('pointerdown',dismiss,true);
  window.addEventListener('keydown',e=>{
    if(e.key==='Escape'){dismiss();return;}
    if(e.key.toLowerCase()!=='c' || e.repeat || e.ctrlKey || e.altKey || e.metaKey ||
        document.querySelector('dialog[open],#win.on')) return;
    e.preventDefault();press();
  });
  refresh();return {refresh,dismiss};
}
