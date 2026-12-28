import {check,type GameState,type Order,type Refusal} from '../sim';
import {campControl as copy,REFUSAL} from './strings';

// Borrow the doorway menu until the player moves or presses another thing.
export function createCampControl(menu:HTMLElement,state:()=>GameState,order:(o:Order)=>Refusal|null){
  let asked:{room:number;step:number}|undefined;
  function dismiss(){
    if(!asked) return;
    asked=undefined;
    menu.hidden=true;
    menu.classList.remove('camp-choices');
    menu.replaceChildren();
  }
  function choice(id:string,label:string,type:'rest'|'camp'){
    const button=document.createElement('button'),reason=document.createElement('small');
    button.id=id;button.textContent=label;button.append(reason);
    reason.id=type+'-reason';
    menu.append(button);
    const action={type,room:state().hero.at};
    button.onclick=()=>{
      const why=order(action);
      if(!why) dismiss();
      else reason.textContent=REFUSAL[why];
    };
    return ()=>{
      const why=check(state(),action);
      button.disabled=!!why;
      const text=why==='noRoute'&&type==='rest'?copy.noCamp:why?REFUSAL[why]:'';
      if(reason.textContent!==text) reason.textContent=text;
    };
  }
  let refresh=()=>{};
  function open(){
    const s=state();
    asked={room:s.hero.at,step:s.hero.step};
    menu.replaceChildren();
    menu.className='door-choices camp-choices';
    const rest=choice('rest',copy.rest,'rest'),make=choice('make-camp',copy.make,'camp');
    const cancel=document.createElement('button');
    cancel.id='cancel-camp';cancel.textContent=copy.cancel;cancel.onclick=dismiss;
    menu.append(cancel);
    refresh=()=>{rest();make();};
    refresh();menu.hidden=false;
  }
  function update(){
    const h=state().hero;
    if(!asked) return false;
    if(h.at!==asked.room || h.step!==asked.step){dismiss();return false;}
    refresh();
    return true;
  }
  return {open,update,dismiss};
}
