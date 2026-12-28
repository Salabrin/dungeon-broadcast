import {advance,createGame,issue,sample} from '../sim/proving';
import {exit,spaces,type Point} from '../sim/provingFloor';
import {patch} from '../sim/provingSight';
import {RULES} from '../sim/rules';
import {painter} from '../view/proving';
import {provingText as t,shellText} from '../ui/strings';
import {watchText} from './words';

declare const __BUILD__:string;
const clamp=(n:number,min:number,max:number)=>Math.max(min,Math.min(max,n));

export function mountProving(pause:(on:boolean)=>void){
  const button=document.createElement('button');
  button.id='proving';button.className='ghost';button.textContent=t.title;
  document.querySelector('#dev')!.before(button);
  let leave:(()=>void)|undefined;
  function open(){
    if(leave)return;
    pause(true);
    const dialog=document.createElement('dialog');
    dialog.id='proving-floor';
    dialog.innerHTML=`<header><h1>${t.title}</h1><span class="stat"></span>
      <div class="speed" aria-label="${shellText.speed}"></div>
      <button class="ghost find">${shellText.find}</button>
      <div class="sight"></div>
      <div class="watch"><button class="ghost fog" aria-keyshortcuts="F"></button>
      <button class="ghost free" aria-keyshortcuts="V"></button>
      <button class="ghost whole" aria-keyshortcuts="Home">${watchText.whole}</button></div>
      <button class="ghost leave">${t.leave}</button></header>
      <canvas aria-label="${t.help}"></canvas><footer><strong></strong> ${t.help}<br>${t.stamp(__BUILD__)}</footer>`;
    document.body.append(dialog);
    dialog.showModal();
    const canvas=dialog.querySelector('canvas')!,paint=painter(canvas);
    const state=createGame(13),held=new Set<string>();
    const width=exit+12,mid={x:width/2,y:-6.45};
    let camera={...mid},z=0,follow=true,free=false,rate=1,blocked=false;
    let previous=performance.now(),animation=0,hover:Point|undefined;
    const screen=(p:Point)=>({x:(p.x-camera.x)*z+canvas.width/2,y:(p.y-camera.y)*z+canvas.height/2});
    const world=(p:Point)=>({x:(p.x-canvas.width/2)/z+camera.x,y:(p.y-canvas.height/2)/z+camera.y});
    const fit=()=>Math.min(canvas.width/(width+4),canvas.height/24);
    const hero=()=>sample(state.hero,state.carry/RULES.step);
    function find(){
      const p=hero();
      camera={x:p.x,y:p.y-1.45};follow=!free;
    }
    function resize(){
      const whole=z===fit();
      canvas.width=canvas.clientWidth;canvas.height=canvas.clientHeight;
      if(!z){z=Math.min(30.75,canvas.height/21);find();}
      else z=whole?fit():Math.max(fit(),z);
    }
    function bounds(){
      const dx=free?width/2:Math.max(0,width/2+2-canvas.width/(2*z));
      const dy=free?10:Math.max(0,12-canvas.height/(2*z));
      camera.x=clamp(camera.x,mid.x-dx,mid.x+dx);
      camera.y=clamp(camera.y,mid.y-dy,mid.y+dy);
    }
    const whole=()=>{follow=false;z=fit();camera={...mid};};
    const toggle=dialog.querySelector<HTMLButtonElement>('.free')!;
    let fog=true;
    const fogButton=dialog.querySelector<HTMLButtonElement>('.fog')!;
    fogButton.onclick=()=>{fog=!fog;refresh();};
    for(const name of ['reach','range','half'] as const){
      const label=document.createElement('label'),input=document.createElement('input');
      input.type='number';input.name=name;input.min='0';input.step='any';
      if(name==='half')input.max='180';
      input.value=String(state.sight[name]);
      input.onchange=()=>{
        issue(state,{type:'sight',...state.sight,[name]:input.valueAsNumber});
        input.value=String(state.sight[name]);
      };
      label.append(t[name]+' ',input);dialog.querySelector('.sight')!.append(label);
    }
    const refresh=()=>{
      fogButton.textContent=watchText.fog+' '+(fog?watchText.on:watchText.off);
      fogButton.setAttribute('aria-pressed',String(fog));
      toggle.textContent=watchText.free+' '+(free?watchText.on:watchText.off);
      toggle.setAttribute('aria-pressed',String(free));
    };
    toggle.onclick=()=>{free=!free;refresh();};
    dialog.querySelector<HTMLButtonElement>('.find')!.onclick=find;
    dialog.querySelector<HTMLButtonElement>('.whole')!.onclick=whole;
    const speeds=dialog.querySelector('.speed')!;
    function setSpeed(n:number){
      rate=n;
      for(const b of speeds.querySelectorAll('button'))b.setAttribute('aria-pressed',String(Number(b.dataset.speed)===n));
    }
    for(const [n,label] of [[0,shellText.pause],[1,shellText.normal],[2,shellText.double],[4,shellText.fast]] as const){
      const b=document.createElement('button');
      b.textContent=label;b.dataset.speed=String(n);b.onclick=()=>setSpeed(n);speeds.append(b);
    }
    setSpeed(1);refresh();resize();
    const abort=new AbortController(),options={signal:abort.signal};
    window.addEventListener('resize',resize,options);
    window.addEventListener('blur',()=>held.clear(),options);
    window.addEventListener('keyup',e=>held.delete(e.key.toLowerCase()),options);
    dialog.onkeydown=e=>{
      e.stopPropagation();
      if(e.target instanceof HTMLInputElement){
        if(e.key==='Enter')e.target.blur();
        return;
      }
      if(e.altKey||e.metaKey||e.ctrlKey)return;
      const key=e.key.toLowerCase();
      if(['w','a','s','d','arrowup','arrowleft','arrowdown','arrowright'].includes(key))held.add(key);
      else if(!e.repeat){
        if(key==='home')whole();
        else if(key==='f')fogButton.click();
        else if(key==='v')toggle.click();
        else if(key===' ')setSpeed(rate?0:1);
        else if(key==='='||key==='+')setSpeed(rate===0?1:Math.min(4,rate*2));
        else if(key==='-')setSpeed(rate<=1?0:rate/2);
        else return;
      }
      e.preventDefault();
    };
    function pan(dx:number,dy:number){follow=false;camera.x-=dx/z;camera.y-=dy/z;bounds();}
    let down:Point|undefined,drag=false;
    const local=(e:MouseEvent)=>({x:e.offsetX,y:e.offsetY});
    canvas.onpointerdown=e=>{
      if(e.button!==0)return;
      canvas.setPointerCapture(e.pointerId);down=local(e);drag=false;
    };
    canvas.onpointermove=e=>{
      hover=local(e);
      if(!down)return;
      const dx=hover.x-down.x,dy=hover.y-down.y;
      if(drag||Math.hypot(dx,dy)>5){drag=true;pan(dx,dy);down=hover;}
    };
    canvas.onpointerup=e=>{
      if(down&&!drag){
        issue(state,{type:'press',to:world(local(e))});
        blocked=false;if(!free)follow=true;
      }
      down=undefined;
    };
    canvas.onpointerleave=()=>{hover=undefined;};
    canvas.onpointercancel=()=>{down=undefined;};
    canvas.onwheel=e=>{
      e.preventDefault();follow=false;
      const p=local(e),old=world(p);
      z=clamp(z*Math.exp(-e.deltaY*.0015),fit(),30.75*1.6);
      const now=world(p);
      camera.x+=old.x-now.x;camera.y+=old.y-now.y;
      bounds();
    };
    const status=dialog.querySelector('strong')!,clock=dialog.querySelector('.stat')!;
    const key=(letter:string,arrow:string)=>Number(held.has(letter)||held.has('arrow'+arrow));
    const debug=location.hash==='#debug'?{state,screen,world,ms:0}:undefined;
    if(debug)Object.assign(window,{__proving:debug});
    function frame(ms:number){
      const dt=clamp((ms-previous)/1000,0,.25);
      previous=ms;
      const events=advance(state,dt*rate);
      if(events.some(e=>e.type==='blocked'))blocked=true;
      const dx=key('a','left')-key('d','right'),dy=key('w','up')-key('s','down');
      if(dx||dy){
        const d=canvas.width*dt/(1.5*Math.hypot(dx,dy));
        pan(dx*d,dy*d);
      }
      if(follow&&!free){
        const p=hero(),k=Math.min(1,dt*3);
        camera.x+=(p.x-camera.x)*k;camera.y+=(p.y-1.45-camera.y)*k;
      }
      bounds();
      paint(state,camera,z,fog);
      if(debug)debug.ms=ms;
      const p=hover?world(hover):hero();
      const room=(!fog||patch(state,p))&&spaces.find(r=>r.x<=p.x&&r.x+r.w>=p.x&&r.y<=p.y&&r.y+r.h>=p.y-1e-8);
      const label=(room?t[room.area]+'  ':'')+(blocked?t.blocked:state.opening?t.opening:'');
      if(status.textContent!==label)status.textContent=label;
      const secs=Math.floor(state.ticks*RULES.step);
      const time=Math.floor(secs/60)+':'+String(secs%60).padStart(2,'0');
      if(clock.textContent!==time)clock.textContent=time;
      animation=requestAnimationFrame(frame);
    }
    animation=requestAnimationFrame(frame);
    leave=()=>{
      cancelAnimationFrame(animation);abort.abort();dialog.close();dialog.remove();
      if(debug)Reflect.deleteProperty(window,'__proving');
      if(location.hash==='#proving')history.replaceState(null,'',location.pathname+location.search);
      leave=undefined;pause(false);
    };
    dialog.oncancel=e=>{e.preventDefault();leave?.();};
    dialog.querySelector<HTMLButtonElement>('.leave')!.onclick=leave;
  }
  button.onclick=open;
  const hash=()=>{if(location.hash==='#proving')open();else leave?.();};
  window.addEventListener('hashchange',hash);hash();
}
