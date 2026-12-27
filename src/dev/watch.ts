import type {FloorScene} from '../view/FloorScene';
import {watchText as text} from './words';

export function watchFloor(scene:FloorScene) {
  const normal={fog:true,free:false};
  let current=normal;
  const bar=document.createElement('div');
  bar.className='watch';
  document.querySelector('.app>header')!.append(bar);

  const shortcuts=new Map<string,HTMLButtonElement>();
  function button(id:string,label:string,key:string,action:()=>void) {
    const b=document.createElement('button');
    b.type='button';b.className='ghost';b.id=id;b.textContent=label;
    b.title=label+' ('+key+')';
    b.setAttribute('aria-keyshortcuts',key);
    b.onclick=action;
    shortcuts.set(key.toLowerCase(),b);
    bar.append(b);
    return b;
  }
  function toggle(id:'fog'|'free',key:string) {
    const b=button(id,text[id],key,()=>{
      current[id]=!current[id];
      if(id==='free')scene.fitCamera();
      refresh();
    });
    const value=document.createElement('span');
    b.append(value);
    return ()=>{
      b.setAttribute('aria-pressed',String(current[id]));
      value.textContent=current[id]?text.on:text.off;
    };
  }
  const fog=toggle('fog','F'),free=toggle('free','V');
  button('whole',text.whole,'Home',()=>scene.fitCamera('whole'));
  function refresh(){fog();free();}
  refresh();

  const held=new Set<string>();
  const blocked=()=>document.querySelector('dialog[open],#win.on');
  window.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey||blocked()||e.defaultPrevented)return;
    const key=e.key.toLowerCase();
    const action=shortcuts.get(key);
    if(!action&&!['arrowup','arrowdown','arrowleft','arrowright','w','a','s','d'].includes(key))return;
    e.preventDefault();
    if(e.repeat)return;
    if(action)action.click();else held.add(key);
  });
  window.addEventListener('keyup',e=>held.delete(e.key.toLowerCase()),true);
  window.addEventListener('blur',()=>held.clear());
  const down=(key:string,arrow:string)=>Number(held.has(key)||held.has('arrow'+arrow));
  return {
    get fog(){return current.fog;},
    get free(){return current.free;},
    begin(reveal:boolean){current={fog:!reveal,free:reveal};refresh();},
    leave(){current=normal;refresh();},
    frame(seconds:number){
      if(!held.size)return;
      if(blocked()){held.clear();return;}
      const dx=down('a','left')-down('d','right'),dy=down('w','up')-down('s','down');
      if(!dx&&!dy)return;
      const distance=scene.cameras.main.width*seconds/(1.5*Math.hypot(dx,dy));
      scene.pan(dx*distance,dy*distance);
    },
  };
}
