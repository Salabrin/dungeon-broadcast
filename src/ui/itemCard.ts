import {gameCatalog,catalogOf} from '../sim/catalog';
import { RULES, footprint, headline, bonus, statKeys, changeIfWorn, type GameState, type Item } from '../sim';
import { giftText, giftEffect, itemName,markup, numberText, packText as T } from './strings';

const icons: Record<string,string> = {
  pouch:'M9 8h14l-2 5q8 9 3 14H8q-5-6 3-14z M10 13h12', ladle:'M7 26 19 13 M18 13q-5-6 1-10 7-3 9 2 0 7-10 8z',
  cleaver:'M5 27l8-9 3 3-8 8z M12 17l9-12 8 6-11 12z',
  shovel:'M4 27l12-12 M16 15l-2-5 9-7q8 5 4 12l-8 3z',
  fireaxe:'M5 28 23 5 M15 8q6 3 9-1l5 7q-4 5-9 5l-1-5-7-1z',
  halberd:'M6 29 23 5 27 2 25 9 M16 13q6 1 9-4l2 8q-5 4-10 3',
  health:'M12 4h8m-6 0v8L7 23q-2 5 3 5h12q5 0 3-5l-7-11V4 M12 21h8m-4-4v8',
  tonic:'M12 4h8m-6 0v8L7 23q-2 5 3 5h12q5 0 3-5l-7-11V4 M17 16l-4 5h5l-4 5',
  weapon:'M6 27 24 8 27 5 M16 9 24 17 M6 27 9 21', head:'M5 21a11 11 0 0 1 22 0v3H5z M10 24v3m12-3v3',
  body:'m6 9 6-4 4 4 4-4 6 4-3 6-3-2v14H11V13l-3 2z', hands:'M8 26V14q2-4 4 0V9q2-4 4 0v4-6q3-3 4 1v6q4-4 4 1v11z',
  tool:'M6 28 22 8 M10 6q13-3 18 11', shield:'M6 6h20v11q-2 7-10 11Q6 21 6 17z', belt:'M3 12h26v8H3z M12 10h8v12h-8z',
  legs:'M8 5h15l2 23h-7l-2-14-2 14H7z', feet:'M9 5h9v13l8 4v5H8z',
  ring1:'M8 20a8 8 0 1 0 16 0 8 8 0 1 0-16 0 M12 10l4-5 4 5-4 4z',
  neck:'M5 5q8 24 11 17Q23 15 27 5 M13 24l3-5 4 5-4 5z', draught:'M12 5h8m-6 0v8L7 24q-1 4 3 4h12q4 0 3-4l-7-11V5',
};
const hues:Record<string,string> = {
  pouch:'#c7a782',health:'#f1a39b',tonic:'#85d9cf',weapon:'#c4d6e8',fireaxe:'#eab080',halberd:'#ccbddb',
  shield:'#97b7c8',body:'#a1c4be',head:'#d0c3ad',hands:'#c7b298',belt:'#d6ad80',tool:'#dfbd86',
  feet:'#ccb39d',legs:'#a1b3c9',ring1:'#d9c390',neck:'#9fcaca',
};
export const tierInk={common:'#c2c9d1',uncommon:'#82dc9e',rare:'#79b9ff',epic:'#cd94ff',legendary:'#ffd06d'};
export const giftInk=(def:string,c=gameCatalog)=>{const tier=c.items[def]?.giftTier; return tier && tierInk[tier];};
export function itemGlyph(id:string,c=gameCatalog){
  const def=c.items[id];
  return icons[def.art??id]??icons[def.slot]??icons.ladle;
}
export const markIcon=(def:string,c=gameCatalog)=>`<svg width="14" height="14" viewBox="0 0 32 32" class="gift-mark" style="color:${giftInk(def,c)}"><title>${markup(itemName(def,c))}</title><path d="${itemGlyph(def,c)}"/></svg>`;
export function icon(item:Item,c=gameCatalog){
  return `<svg style="color:${itemColor(item.def,c)}" viewBox="0 0 32 32" aria-hidden="true"><path d="${itemGlyph(item.def,c)}" /></svg>`;
}
// One picture per footprint. Measure the existing path once, then fit the ink
// (not the 32px source canvas) to the turned box without scaling the stroke.
const bounds=new Map<string,string>();
export function itemColor(def:string,c=gameCatalog){
  const d=c.items[def];
  return giftInk(def,c)??hues[d.art??def]??hues[d.slot]??'#c4d6e8';
}
export function itemPicture(def:string,turn:number,shape:ReturnType<typeof footprint>,c=gameCatalog){
  const [w,h]=dimensions(shape), path=itemGlyph(def,c);
  if(!bounds.has(path)){
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    const p=document.createElementNS(svg.namespaceURI!,'path') as SVGPathElement;
    p.setAttribute('d',path);
    svg.append(p);document.body.append(svg);
    const b=p.getBBox();
    bounds.set(path,[b.x-b.width*.1,b.y-b.height*.1,b.width*1.2,b.height*1.2].join(' '));
    svg.remove();
  }
  // Mirror the native diagonal for L shapes whose handle is on the right.
  const mirror=c.items[def].slot==='weapon' && !c.items[def].shape.some(([x,y])=>x===0 && y===1);
  return `<svg class="item-picture" style="color:${itemColor(def,c)}" viewBox="0 0 ${w} ${h}" aria-hidden="true">
    <g transform="translate(${w/2} ${h/2}) rotate(${turn*90}) scale(${mirror?-1:1} 1)">
      <svg x="${-(turn%2?h:w)/2}" y="${-(turn%2?w:h)/2}" width="${turn%2?h:w}" height="${turn%2?w:h}" viewBox="${bounds.get(path)}" preserveAspectRatio="none">
        <path d="${path}" vector-effect="non-scaling-stroke"/>
      </svg>
    </g></svg>`;
}
export const name=(i:Item,c=gameCatalog)=>itemName(i.def,c)+(i.level?' +'+i.level:'');
export const dimensions=(shape:readonly (readonly [number,number])[])=>[1+Math.max(...shape.map(c=>c[0])),1+Math.max(...shape.map(c=>c[1]))];
const keycap=(key:string,label:string)=>`<span><kbd>${key}</kbd> ${label}</span>`;

export function showItemCard(card:HTMLElement,s:GameState,i:Item,x:number,y:number,mode:'map'|'inline'|'floating'='floating') {
  const map=mode==='map';
  const c=catalogOf(s),d=c.items[i.def], stat=headline(i,c), shape=footprint(i.def,i.turn,c), [w,h]=dimensions(shape);
  const big=i.def==='pouch'?RULES.pouchWidth*RULES.packHeight:stat?bonus(i,stat,c):d.restore==='hp'?RULES.healthDrink:d.restore==='stamina'?RULES.staminaDrink:i.usesLeft;
  const label=i.def==='pouch'?T.extraCells:stat?T.stats[stat]:d.restore==='hp'?T.health:d.restore==='stamina'?T.tonic:T.uses;
  const extras=statKeys.filter(k=>k!==stat && bonus(i,k,c)).map(k=>T.stats[k]+' +'+bonus(i,k,c));
  if(d.slot==='belt') extras.push(T.pockets);
  if(i.level) extras.push(T.mergedBonus(i.level));
  const change=changeIfWorn(s,i);
  const comparison=change?statKeys.filter(k=>change.delta[k]).map(k=>`<div class="${change.delta[k]>0?'gain':'loss'}">${T.stats[k]} <b>${change.delta[k]>0?'+':''}${change.delta[k]}</b></div>`).join(''):'';
  const keys=map ? [keycap(T.tap,T.controls.pickUp)] : [keycap(T.dragKey,T.controls.drag),keycap('R',T.controls.turn)];
  if(!map && (i.place.type==='body'||i.place.type==='pocket')) keys.push(keycap('RMB',T.controls.takeOff));
  else if(!map && d.slot!=='tool' && d.slot!=='pouch') keys.push(keycap('RMB',d.slot==='draught'?T.controls.pocket:T.controls.wear));
  if(d.restore && i.place.type!=='floor') keys.push(keycap('D',T.controls.drink));
  if(!map && i.place.type==='floor') keys.push(keycap('2×',T.controls.pickUp));
  const kind=[T.family[d.slot],d.hands===2?T.two:d.hands===1?T.one:'',d.restore?(mode==='inline'?numberText.of(i.count,RULES.stackCap):T.stack+' '+i.count+'/'+RULES.stackCap):''].filter(Boolean).join(' · ');
  card.style.borderColor=giftInk(i.def,c)??'';
  if (d.giftTier) extras.unshift(giftText.tiers[d.giftTier],giftEffect[i.def]!);
  card.innerHTML=`<strong>${markup(name(i,c))}</strong><div class="kind">${kind}</div><div class="mini" style="width:${w*9}px;height:${h*9}px">${shape.map(([a,b])=>`<i style="left:${a*9}px;top:${b*9}px"></i>`).join('')}</div>
    ${stat || d.uses || !d.giftTier ? `<div class="headline"><b>${big}</b> ${label}</div>` : ''}${extras.map(t=>'<div>'+t+'</div>').join('')}
    ${change?`<section><h4>${T.compare}</h4>${comparison||T.unchanged}${change.removed.length?`<small>${T.off} · ${change.removed.map(i=>markup(name(i,c))).join(', ')}</small>`:''}</section>`:''}
    ${mode==='inline'?'':'<footer>'+keys.join('')+'</footer>'}`;
  if(mode==='inline'){
    // The window supplies its own full-size picture beside these details.
    card.querySelector('.mini')!.remove();
    card.hidden=false;
  }else placeCard(card,x,y);
}

export function placeCard(card:HTMLElement,x:number,y:number) {
  card.hidden=false;
  const bounds=card.getBoundingClientRect(), margin=10;
  const left=x+18+bounds.width<innerWidth ? x+18 : x-bounds.width-15;
  card.style.left=Math.max(margin,Math.min(left,innerWidth-bounds.width-margin))+'px';
  card.style.top=Math.max(margin,Math.min(y+12,innerHeight-bounds.height-margin))+'px';
}
