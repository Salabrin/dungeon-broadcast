export * from './run';
import type {Run} from './run';
import {library} from './sets';
import {census} from './census';
import './workbench.css';
import {viewer} from './viewer';
import {panel} from './panel';
import {ui as t,play} from './words';

export function mount(seed:number,pause:(open:boolean)=>void,begin:(seed:number,run:Run)=>void) {
  const dev=document.createElement('button');
  dev.id='dev';dev.textContent=t.dev;
  document.querySelector('.app>footer')!.append(dev);
  const dialog=document.createElement('dialog');
  dialog.id='workbench';
  dialog.innerHTML=`<div class="wb-row wb-head"><h1>${t.title}</h1><span id="changed"></span>
    <button id="reset">${t.reset}</button><div id="transfer"></div><span class="spacer"></span>
    <div id="play"><label><input type="checkbox"> ${play.reveal}</label><button>${play.start}</button></div><button id="back">${t.back}</button></div>
    <div class="wb-body"><div id="viewer"></div><div id="rail"><div id="tabs"></div><div id="tuning"></div><div id="census" hidden></div></div></div>`;
  document.body.append(dialog);
  const get=(id:string)=>dialog.querySelector<HTMLElement>('#'+id)!;
  let ready=false;
  function open() {
    if(dialog.open) return;
    dialog.showModal();pause(true);
    if(ready) return;
    ready=true;
    let readySeed=false;
    const view=viewer(get('viewer'));
    const recount=census(get('tabs'),get('tuning'),get('census'));
    const load=panel(get('tuning'),({data,changes})=>{
      sets.save(changes);
      get('changed').textContent=Object.keys(changes).length+' '+t.changed;
      view.show(readySeed?view.seed():seed,data);
      readySeed=true;recount(data);
    });
    const sets=library(get('sets'),get('transfer'),load);
    get('play').querySelector('button')!.onclick=()=>{
      begin(view.seed(),{...sets.current(),reveal:get('play').querySelector('input')!.checked});
      dialog.close();
    };
    get('reset').onclick=()=>load({});
    load(sets.current().changes);
  }
  dialog.onkeydown=e=>e.stopPropagation();
  dialog.onclose=()=>{
    pause(false);
    if(location.hash==='#dev') history.replaceState(null,'',location.pathname+location.search);
  };
  get('back').onclick=()=>dialog.close();
  dev.onclick=open;
  window.addEventListener('hashchange',()=>{if(location.hash==='#dev') open();});
  if(location.hash==='#dev') open();
}
