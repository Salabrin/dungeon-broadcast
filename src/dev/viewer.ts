import {generate,type Trace} from '../sim/floorgen';
import {defaults} from '../sim/floorData';
import {camera,drawing,inspect,legend,type Floor} from './diagram';
import {words as t} from './words';

export function viewer(root:HTMLElement) {
  root.innerHTML=`<div class="wb-row" id="navigation"></div>
    <div class="wb-row" id="layers">${t.layers.map((l,i)=>`<button data-layer="${i}">${l}</button>`).join('')}
    <span class="spacer"></span><button id="minus">−</button><output id="zoom"></output><button id="plus">+</button><button id="fit">${t.fit}</button></div>
    <div id="facts"></div><div class="legend">${legend}<span id="key">${t.key}</span></div>
    <svg id="diagram"></svg><div id="inspection"></div>`;
  const get=(id:string)=>root.querySelector<HTMLElement>('#'+id)!;
  const svg=root.querySelector('svg')!;
  const trace:Trace={why:{}};
  let floor:Floor,selected=-1;
  const layers=[true,false,false,false,false,false];
  const cam=camera(svg,get('zoom'),id=>{selected=selected===id?-1:id;paint();});
  get('minus').onclick=()=>cam.zoom(.72);
  get('plus').onclick=()=>cam.zoom(1.4);
  get('fit').onclick=()=>cam.fit();
  const buttons=root.querySelectorAll('button[data-layer]');
  buttons.forEach((b,i)=>b.addEventListener('click',()=>{layers[i]=!layers[i];paint();}));
  function paint() {
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(layers[i])));
    get('key').hidden=!layers[3];
    svg.innerHTML=drawing(floor,layers,selected);
    get('inspection').innerHTML=inspect(floor,trace,selected);
    get('inspection').classList.toggle('chosen',selected>=0);
  }
  function show(seed:number,data=defaults) {
    floor=generate({s:seed},data,trace);
    const f=floor;
    selected=-1;
    get('facts').textContent=[f.emergency?t.emergency:f.plan,f.width+' '+t.steps+' × '+f.depth/2+' '+t.storeys,
      f.rooms.length+' '+t.rooms,f.walk+' '+t.walk,(f.rejected.length+Number(!f.emergency))+' '+(f.rejected.length===0?t.attempt:t.tries),...f.rejected].join(' · ');
    paint();cam.fit(f.width,f.depth*4);
  }
  return {show};
}
