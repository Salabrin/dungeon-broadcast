import type { GameEvent } from '../sim';
import type { MapBox } from './floorItems';
import { markIcon } from './itemCard';
import { signedCount, viewerEye } from './viewers';

const ns = 'http://www.w3.org/2000/svg';
type Point = {x:number; y:number};

export function createViewerFlights() {
  const map = document.getElementById('map')!;
  const chip = document.getElementById('viewer-chip')!;
  const layer = document.createElementNS(ns,'svg');
  layer.classList.add('viewer-flight');
  layer.setAttribute('aria-hidden','true');
  layer.innerHTML = '<defs><mask id="flight-mask" maskUnits="userSpaceOnUse"><rect width="100%" height="100%" fill="white"/><g/></mask></defs><g mask="url(#flight-mask)"/>';
  map.parentElement!.append(layer);
  const mask = layer.querySelector('mask g')!, ink = layer.lastElementChild!;
  const flights: {room:number; age:number; node:SVGGElement}[] = [];

  function reset() { flights.length = 0; ink.replaceChildren(); }
  function update(events:GameEvent[], dt:number, roof:(id:number)=>Point, occupied:MapBox[],catalog?:import('../sim/catalog').Catalog) {
    for (const e of events) {
      if (e.type !== 'viewers' || (!e.big && !e.marks?.length && !e.reasons.includes('wallSpike'))) continue;
      const node = document.createElementNS(ns,'g');
      node.classList.add('viewer-pill',e.amount > 0 ? 'gain' : 'loss');
      const label = signedCount(e.amount);
      const markWidth=(e.marks?.length??0)*15;
      const w = 29 + label.length * 9 + markWidth;
      node.innerHTML = `<rect x="${-w/2}" y="-11" width="${w}" height="22" rx="11"/>
        ${viewerEye}<text x="${7-markWidth/2}" y="4.5" text-anchor="middle">${label}</text>`;
      const eye = node.querySelector('svg')!;
      eye.setAttribute('x',String(-w/2+5)); eye.setAttribute('y','-7');
      for(const [i,def] of (e.marks??[]).entries()) {
        node.insertAdjacentHTML('beforeend',markIcon(def,catalog));
        const svg=node.lastElementChild!;
        svg.setAttribute('x',String(w/2-markWidth+i*15-3)); svg.setAttribute('y','-7');
      }
      ink.append(node);
      flights.push({room:e.room, age:0, node});
    }
    if (!flights.length) return;
    const box = layer.getBoundingClientRect(), canvas = map.getBoundingClientRect();
    const top = canvas.top - box.top, left = canvas.left - box.left;
    const badge = chip.getBoundingClientRect();
    const target = {x:badge.left-box.left+badge.width/2, y:badge.top-box.top+badge.height/2};
    // Keep the flying ink behind plates, loose loot, markers and expanded action cards.
    const holes = occupied.map(b=>({x:b.left+left,y:b.top+top,w:b.right-b.left,h:b.bottom-b.top}));
    for (const el of map.querySelectorAll('.door-choices:not([hidden]), .work-count:not([hidden]), .thing-name:not([hidden])')) {
      const r = el.getBoundingClientRect();
      holes.push({x:r.left-box.left,y:r.top-box.top,w:r.width,h:r.height});
    }
    mask.innerHTML = holes.map(h=>`<rect x="${h.x}" y="${h.y}" width="${h.w}" height="${h.h}" fill="black"/>`).join('');
    for (let i = flights.length-1; i >= 0; i--) {
      const f = flights[i]!;
      f.age += dt;
      if (f.age >= 1.8) { f.node.remove(); flights.splice(i,1); continue; }
      const start = roof(f.room);
      const progress = Math.max(0,(f.age-0.85)/0.95) ** 2;
      const x = left + start.x, y = top + start.y - Math.min(14, f.age*20);
      f.node.setAttribute('transform',`translate(${x+(target.x-x)*progress} ${y+(target.y-y)*progress})`);
      f.node.setAttribute('opacity',String(Math.min(1,(1-progress)*3)));
    }
  }
  return {update,reset};
}
