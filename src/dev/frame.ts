import {editor as e,nav,measures,ui,sets,play} from './words';

export const frame=`
<div class="wb-row top">
  <h1>${e.title}</h1>
  <button id="undo" title="Ctrl Z">↶ ${e.undo}</button><button id="redo" title="Ctrl Shift Z">↷ ${e.redo}</button>
  <button id="browser" aria-expanded="false" aria-keyshortcuts="B">▦ ${e.browse} <kbd>B</kbd></button>
  <div id="transfer"><button id="copy">${sets.copy}</button><button id="paste">${sets.paste}</button></div>
  <span class="spacer"></span>
  <label><input id="reveal" type="checkbox"> ${play.reveal}</label>
  <button id="play" class="primary">▷ ${play.start}</button>
  <button id="exit">${ui.back}</button>
  <button id="changed" aria-expanded="false"></button>
</div>
<div class="wb-row path">
  <button id="past" aria-label="${e.back}" title="Alt ←">←</button><button id="future" aria-label="${e.forward}" title="Alt →">→</button>
  <button id="owner"></button><span>›</span><button id="seedPath">${nav.seed}</button>
  <button id="prev" aria-label="${e.prevSeed}">◀</button><input type="number" id="seed" aria-label="${nav.seed}" min="1" max="2147483647">
  <button id="next" aria-label="${e.nextSeed}">▶</button><button id="random">${nav.random}</button>
  <button id="crumb" hidden></button>
  <span id="message" role="status"></span>
</div>
<div class="panes">
  <div id="outline"></div>
  <div id="viewer">
    <div class="wb-row" id="tabs">${[nav.one,nav.many,measures.title].map((v,i)=>`<button data-tab="${i}">${v}</button>`).join('')}
    <output id="progress"></output></div>
    <div id="roomMap" hidden></div><div id="canvas"></div><div id="gallery" hidden></div><div id="census" hidden></div>
  </div>
  <div id="rail">
    <div id="identity">
      <div><b>${e.viewing}</b> <span id="viewing"></span></div>
      <div><b>${e.editing}</b> <strong id="editing"></strong></div>
      <div id="saveRow" class="wb-row"><button id="save" class="primary" title="Ctrl S">${e.save}</button>
        <button id="saveAs">${e.saveAs}…</button><button id="discard">${e.discard}</button></div>
      <div id="state"></div>
    </div>
    <div id="tuning"></div>
  </div>
</div>
<div id="drawer" hidden></div><div id="status" hidden></div>
<dialog id="exchange"></dialog>
<dialog id="addDialog" aria-label="${e.addRoom}">
  <h2>${e.addRoom}</h2><p>${e.addHint}</p>
  <input type="search" id="roomSearch" aria-label="${e.filter}" placeholder="${e.filter}">
  <div id="roomOptions"></div><button id="cancelAdd">${e.close}</button>
</dialog>`;

export function get<T extends HTMLElement=HTMLElement>(id:string){return document.getElementById(id) as T;}
export const button=(id:string)=>get<HTMLButtonElement>(id);
export const input=(id:string)=>get<HTMLInputElement>(id);
export const esc=(s:string)=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
export const pressed=(b:Element,on:boolean)=>b.setAttribute('aria-pressed',String(on));
