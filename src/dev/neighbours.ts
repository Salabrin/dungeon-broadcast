import {roomName,type Catalog} from '../sim/catalog';
import type {Pair} from '../sim/plans';
import {esc} from './frame';
import type {Library} from './sets';

export const beside=([a,b]:Pair,id:string)=>a===id?b:b===id?a:undefined;
export const ruleKey=([a,b]:Pair)=>a<b?a+'|'+b:b+'|'+a;
const amount=(v:Pair[2])=>v==='never'?0:v;
export function ruleChanges(a:Catalog,b:Catalog,id?:string){
  const map=(c:Catalog)=>new Map(c.pairs.filter(p=>!id||beside(p,id)).map(p=>[ruleKey(p),amount(p[2])]));
  const x=map(a),y=map(b);
  return [...new Set([...x.keys(),...y.keys()])].filter(k=>x.get(k)!==y.get(k));
}
export function replaceRules(target:Catalog,source:Catalog,key:string){
  const keep=target.pairs.filter(p=>!beside(p,key));
  target.pairs=[...keep,...structuredClone(source.pairs.filter(p=>beside(p,key)))];
}
export function neighbours(book:Library,id:string,host:HTMLElement,attempt:(fn:()=>void)=>void){
  const c=book.live,keys=new Set<string>();
  const name=(k:string)=>esc(roomName(k,c));
  host.innerHTML='<h3>Neighbour rules</h3>'+c.pairs.map(p=>{
    const key=beside(p,id);if(!key)return '';
    keys.add(key);
    const n=amount(p[2]);
    return `<div class="wb-row rule" data-rule="${key}">
      <select aria-label="Rule with ${name(key)}"><option value="yes">Beside</option><option value="no" ${n?'':'selected'}>Never beside</option></select>
      <span>${name(key)}</span>
      ${n?`<input aria-label="Multiplier beside ${name(key)}" type="number" min=".1" max="20" step=".1" value="${n}"> ×`:''}
      <button>Remove</button></div>`;
  }).join('')+`<button id="newRule">+ Add rule…</button>
    <div id="ruleList" hidden><input type="search" placeholder="Find a room type" aria-label="Find a room type">
    <div class="wb-row">${c.rooms.filter(r=>!keys.has(r.id)).map(r=>`<button data-pair="${r.id}">${name(r.id)}</button>`).join('')}</div></div>`;
  const edit=(other:string,n?:number)=>attempt(()=>book.rule(id,other,n));
  host.querySelectorAll<HTMLElement>('[data-rule]').forEach(row=>{
    const input=row.querySelector('input')!;
    const mode=row.querySelector('select')!;
    mode.onchange=()=>edit(row.dataset.rule!,mode.value==='no'?0:2);
    if(input)input.onchange=()=>edit(row.dataset.rule!,input.valueAsNumber);
    row.querySelector('button')!.onclick=()=>edit(row.dataset.rule!);
  });
  const list=host.querySelector<HTMLElement>('#ruleList')!,search=list.querySelector('input')!;
  host.querySelector<HTMLButtonElement>('#newRule')!.onclick=()=>{list.hidden=!list.hidden;if(!list.hidden)search.focus();};
  const buttons=list.querySelectorAll<HTMLButtonElement>('[data-pair]');
  search.oninput=()=>buttons.forEach(b=>b.hidden=!b.textContent!.toLowerCase().includes(search.value.trim().toLowerCase()));
  buttons.forEach(b=>b.onclick=()=>edit(b.dataset.pair!,2));
}
