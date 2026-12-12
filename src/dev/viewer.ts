import {generate,type Trace} from '../sim/floorgen';
import {defaults} from '../sim/floorData';
import {camera,drawing,inspect,legend,type Floor} from './diagram';
import {nav,words as t} from './words';

export function viewer(root:HTMLElement) {
  root.innerHTML=`<div class="wb-row" id="navigation">
    <label for="seed">${nav.seed}</label><button id="prev">◀</button><input id="seed" type="number" min="1" max="2147483647">
    <button id="next">▶</button><button id="random">${nav.random}</button><button id="many">${nav.many}</button>
    <span class="spacer"></span>${nav.passes.map((p,i)=>`<button data-pass="${i}">${i+1} · ${p}</button>`).join('')}</div>
    <div class="wb-row" id="layers">${t.layers.map((l,i)=>`<button data-layer="${i}">${l}</button>`).join('')}
    <span class="spacer"></span><button id="minus">−</button><output id="zoom"></output><button id="plus">+</button><button id="fit">${t.fit}</button></div>
    <div id="facts"></div><div class="legend">${legend}<span id="key">${t.key}</span></div>
    <div id="gallery" hidden></div><svg id="diagram"></svg><div id="inspection"></div>`;
  const get=(id:string)=>root.querySelector<HTMLElement>('#'+id)!;
  const svg=root.querySelector('svg')!;
  const trace:Trace={why:{},passes:[]};
  let seed=1,data=defaults,many=false,pass=3;
  const input=get('seed') as HTMLInputElement;
  const gallery=get('gallery');
  const passes=root.querySelectorAll('button[data-pass]');
  passes.forEach((b,i)=>b.addEventListener('click',()=>{pass=i;many=false;paint();}));
  const change=(n:number)=>show(Math.min(2147483647,Math.max(1,Math.round(n)||1)),data);
  input.onchange=()=>change(input.valueAsNumber);
  input.onkeydown=e=>{if(e.key==='Enter') input.blur();};
  get('prev').onclick=()=>change(seed-1);
  get('next').onclick=()=>change(seed+1);
  get('random').onclick=()=>change(1+Math.floor(Math.random()*1e9));
  get('many').onclick=()=>{many=!many;pass=3;paint();};
  let floor:Floor,selected=-1;
  const layers=[true,false,false,false,false,false];
  const cam=camera(svg,get('zoom'),id=>{selected=selected===id?-1:id;paint();});
  get('minus').onclick=()=>cam.zoom(.72);
  get('plus').onclick=()=>cam.zoom(1.4);
  get('fit').onclick=()=>cam.fit();
  const buttons=root.querySelectorAll('button[data-layer]');
  buttons.forEach((b,i)=>b.addEventListener('click',()=>{layers[i]=!layers[i];paint();}));
  function paint() {
    passes.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===pass && !many)));
    gallery.hidden=!many;
    svg.style.display=many?'none':'block';
    get('inspection').hidden=many;get('layers').hidden=many;get('facts').hidden=many;
    get('many').textContent=many?nav.one:nav.many;
    if(many) {
      gallery.replaceChildren();
      for(let i=0;i<12;i++) {
        const n=(seed-1+i)%2147483647+1,f=generate({s:n},data);
        const b=document.createElement('button');
        b.innerHTML=`<svg viewBox="-1 -1 ${f.width+2} ${f.depth*4+2}">${drawing(f,[true])}</svg>
          <span>#${n} · ${f.plan} · ${f.rooms.length} ${t.rooms}</span>`;
        b.onclick=()=>{many=false;change(n);};gallery.append(b);
      }
      return;
    }
    const visible=layers.map((enabled,i)=>enabled && pass>=[2,2,3,3,2,1][i]);
    buttons.forEach((b,i)=>b.toggleAttribute('disabled',pass<[2,2,3,3,2,1][i]));
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(visible[i])));
    get('key').hidden=!visible[3];
    const snapshot={...floor,...trace.passes![pass]};
    svg.innerHTML=drawing(snapshot,visible,selected);
    get('inspection').scrollTop=0;
    get('inspection').innerHTML=inspect(snapshot,trace,selected,pass);
    get('inspection').classList.toggle('chosen',selected>=0);
  }
  function show(n:number,config=defaults) {
    seed=n;input.value=String(seed);data=config;
    floor=generate({s:seed},data,trace);
    const f=floor;
    selected=-1;
    get('facts').textContent=[f.emergency?t.emergency:f.plan,f.width+' '+t.steps+' × '+f.depth/2+' '+t.storeys,
      f.rooms.length+' '+t.rooms,f.walk+' '+t.walk,(f.rejected.length+Number(!f.emergency))+' '+(f.rejected.length===0?t.attempt:t.tries),...f.rejected].join(' · ');
    paint();cam.fit(f.width,f.depth*4);
  }
  return {show,seed:()=>seed};
}
