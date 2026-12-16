import {gameWeight} from './mix';
import {kinds,pairs} from '../sim/plans';
import {editor as t,ui} from './words';
import type {Sheet} from './navigation';

export function sheet(host:HTMLElement,s:Sheet,close:()=>void){
  const key=s.key,kind=kinds.find(x=>x.name===key);
  const stat=(name:string,value:string|number)=>`<div><small>${name}</small><strong>${value}</strong></div>`;
  let stats='';
  if(kind){
    stats=stat(t.width,kind.width.join(' – '))+stat(t.height,kind.height.join(' – '))+
      stat(t.count,(kind.min??0)+' – '+(kind.max??'∞'))+stat(t.distance,kind.away??0)+stat(t.frequency,kind.weight===undefined?t.fixed:gameWeight(kind.name))+
      stat(t.deadEnd,kind.deadEnd?ui.yes:ui.no);
    for(const [a,b,w] of pairs)if(a===key||b===key)stats+=stat(a===key?b:a,'×'+(w==='never'?0:w));
  }
  host.innerHTML=`<div class="wb-row"><h2>${key}</h2><span class="spacer"></span><button data-close>${t.close}</button></div>
    <p>${t.only}</p>
    <div class="stats">${stats}</div>`;
  host.querySelector('button')!.onclick=close;
}
