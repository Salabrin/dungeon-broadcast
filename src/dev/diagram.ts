import {roomName,roomById} from '../sim/catalog';
import {left,top,width,bottom,distances,other,way} from '../sim/geometry';
import {containerCount} from '../sim/positions';
import type {generate,Trace} from '../sim/floorgen';
import type {Edge,Room} from '../sim/types';
import {art,icon} from './icons';
import {foeName,itemName,markup} from '../ui/strings';
import {gameCatalog,type Catalog} from '../sim/catalog';
import type {Position} from './navigation';
import {editor as e,words as t} from './words';

export type Floor=ReturnType<typeof generate>;
const x=(r:Room)=>left(r)+width(r)/2, y=(r:Room)=>(top(r)+bottom(r))/2;
const wayColor=['#cdd7e7','#57dfcb','#ffd16e','#8bb9ff','#c092ff','#ff7474','#d39665','#fa8ddb','#d5abff'];
const glyph=(idx:number)=>idx===7?'M-.8 0H-.3M.3 0H.8':idx===6?'M-.7 .6L0-.6L.7 .6Z':idx===8?'M-.6-.6L.6 .6M.6-.6L-.6 .6':
    ['M-1 0H1','M-1 .6H-.3V0H.3V-.6H1','M-.5-1V1M.5-1V1M-.5 0H.5M-.5 .6H.5',
      'M-1 0H1M0-1V1M-.45-.6H.45M-.45 .6H.45','M-1 0H1M-.4-.4L0 0L-.4 .4'][idx];
export const legend=(c=gameCatalog)=>c.rooms.map(k=>`<span>${icon(k.art)}${markup(k.name)}</span>`).join('')+'<hr>'+t.legend.map((label,i)=>`<span><svg viewBox="-1.4 -1.4 2.8 2.8" width="18" height="18">${i===5?'<circle r=".5" fill="#ff7474"/>':`<path d="${glyph(i)}" fill="none" stroke="${wayColor[i]}" stroke-width=".28"/>`}</svg> ${label}</span>`).join('')+`<span>◆ ${t.supplies}</span><span>▣ ${t.containers}</span>`;
function landing(a:Room,b:Room) {
  const horizontal=top(a)===bottom(b)||bottom(a)===top(b);
  const cx=horizontal?Math.max(left(a),left(b))+2:Math.max(left(a),left(b));
  const cy=horizontal?Math.max(top(a),top(b)):Math.min(bottom(a),bottom(b))-1.25;
  return {cx,cy};
}
export function waySymbol(a:Room,b:Room,e?:Edge) {
  const idx=['door','stairs','ladder','wall ladder','shaft'].indexOf(way(a,b)!);
  const ink=wayColor[!e?7:e.obstacle?6:e.kind==='wall'?8:idx];
  const shape=glyph(!e?7:e.obstacle?6:e.kind==='wall'?8:idx);
  return `<g><rect x="-1" y="-1" width="2" height="2" rx=".45" fill="#111722"/>
    <path d="${shape}" stroke="${ink}" stroke-width=".3" fill="none"/>${e?.door?.state==='shut'?'<circle r=".42" fill="#ff7474"/>':''}</g>`;
}

function joint(a:Room,b:Room,e?:Edge){
  const {cx,cy}=landing(a,b);
  return `<g transform="translate(${cx} ${cy})">${waySymbol(a,b,e)}</g>`;
}

export const hiddenCrates=(r:Room)=>r.containers.filter(c=>c.holds?.kind==='supply').length;
export const finds=(r:Room)=>[...r.loot,...r.containers.flatMap(c=>c.holds&&c.holds.kind!=='supply'?[c.holds.item]:[])];
export function disposition(f:Floor,r:Room,key:string,index=r.loot.indexOf(key)){
  if(index<0||index>=r.loot.length)return 'Hidden';
  return f.groups.some(g=>g.home===r.id)?'Carried':r.sealed?'Sealed':'Lying';
}
export function findIcon(f:Floor,r:Room,key:string,index?:number){
  const where=disposition(f,r,key,index);
  return where==='Carried'?'🎒':where==='Hidden'?'🔍':where==='Sealed'?'🔒':'↓';
}
export function foes(f:Floor,id:number,c:Catalog,links=false) {
  return f.groups.filter(g=>g.home===id).map(g=>{
    const {kind,level}=g.foes[0];
    const name=(g.foes.length>1?g.foes.length+'× ':'')+markup(foeName(kind,c))+' L'+level;
    return links?`<a href="#enemy" data-enemy="${kind}" data-level="${level}">${name}</a>`:name;
  });
}
export function drawing(f:Floor,layers:boolean[],selected=-1,highlight:number[]=[],catalog=gameCatalog) {
  const [names,levels,enemies,loot,walk,distance]=layers;
  const routes=walk||distance?distances(f.rooms,f.edges):[];
  const path=routes[f.rooms.find(r=>r.exit)?.id??-1]?.path??[];
  const walkPoints=path.flatMap((id,i)=>{
    const r=f.rooms[id],center=x(r)+','+y(r);
    if(!i) return [center];
    const {cx,cy}=landing(f.rooms[path[i-1]],r);
    return [cx+','+cy,center];
  });
  const boxes=f.rooms.map(r=>{
    const fill=levels?`hsl(${204-22*r.level} 46% 31%)`:distance?`hsl(209 38% ${Math.max(17,42-routes[r.id].distance/8)}%)`:'#2a384c';
    return `<rect data-room="${r.id}" ${selected===r.id?'data-selected="true"':''} class="${highlight.includes(r.id)?'match':''}" x="${left(r)+.14}" y="${top(r)+.14}" width="${width(r)-.28}" height="${bottom(r)-top(r)-.28}"
      fill="${fill}" stroke="${selected===r.id?'#ffcb58':'#66748b'}" stroke-width="${selected===r.id?.38:.09}"/>`;
  }).join('');
  const labels=f.rooms.map(r=>{
    const stats=[levels?'L'+r.level:'',distance?routes[r.id].distance+'′':''].filter(Boolean);
    const hidden=hiddenCrates(r);
    const counts=loot?[...finds(r).map((k,i)=>findIcon(f,r,k,i)+' '+markup(itemName(k,catalog))),hidden?'🔍 '+hidden+' crates':'',r.supplies?'◆ '+r.supplies:'',containerCount(r)?'▣ '+containerCount(r):''].filter(Boolean).join(' · '):'';
    const compact=loot?[[...new Set(finds(r).map((k,i)=>findIcon(f,r,k,i)))].join(''),hidden?'🔍◆'+hidden:'',r.supplies?'◆'+r.supplies:'',containerCount(r)?'▣'+containerCount(r):''].filter(Boolean).join(' '):'';
    const lines=[stats.join(' · '),...(enemies?foes(f,r.id,catalog):[]),counts].filter(Boolean);
    const shaft=width(r)===4;
    const w=(shaft?bottom(r)-top(r):width(r))-1.5,h=(shaft?4:bottom(r)-top(r))-.6;
    const head=names?Math.min(3.1,h/(1+lines.length*.65),w):0;
    // Reserve space for the icons even when names only fit at higher zoom.
    const limit=(h-head)/(lines.length*1.15);
    const size=Math.min(1.6,w/Math.max(1,...lines.map(l=>l===counts ? .8*[...compact].length : .57*l.length)),limit);
    const def=roomById(r.name,catalog),display=def?.name??r.name;
    const nameSize=Math.min(1.55,w/(.57*display.length),h/2.5);
    const block=head+size*lines.length*1.15;
    const label=names&&!lines.length?`<text class="roomName" data-size="${nameSize}" font-size="${nameSize}" y="${Math.min(head*.44,h*.30)}">${markup(display)}</text>`:'';
    const drawing=names?`<g class="roomMark" color="#e6effc" transform="translate(0 ${(head-block)/2}) scale(${head/20}) rotate(${shaft?90:0}) translate(-10 -10)">${art(def?.art??r.name)}</g>`:'';
    return `<g transform="translate(${x(r)} ${y(r)}) rotate(${shaft?-90:0})" font-size="${size}">${drawing}${label}`+
      lines.map((l,i)=>{
        const y=head-block/2+(i+.5)*size*1.15;
        if(l!==counts||!compact)return `<text y="${y}">${l}</text>`;
        const fit=Math.min(size,w/(.6*counts.length));
        return `<text class="findNames" font-size="${fit}" data-size="${fit}" y="${y}">${l}</text><text y="${y}">${compact}</text>`;
      }).join('')+'</g>';
  }).join('');
  return boxes+'<g pointer-events="none">'+
    (walk?'<polyline points="'+walkPoints.join(' ')+'" stroke="#ffce56" stroke-width=".52" fill="none"/>':'')+
    f.edges.map(e=>joint(f.rooms[e.a],f.rooms[e.b],e)).join('')+
    f.passages.map(p=>joint(f.rooms[p.a],f.rooms[p.b])).join('')+
    '<g text-anchor="middle" dominant-baseline="central" fill="white" stroke="#162130" stroke-width=".16" paint-order="stroke">'+labels+'</g></g>';
}

export function inspect(f:Floor,trace:Trace,id:number,catalog=gameCatalog) {
  const r=f.rooms[id],why=trace.why[id];
  const link=(n:number,title:string)=>`<button data-link="${n}">${markup(roomName(f.rooms[n].name,catalog))} · ${title}</button>`;
  const joins=f.edges.filter(edge=>other(edge,id)>=0).map(edge=>
    link(other(edge,id),edge.way+(edge.kind==='wall'?' '+t.sealed:edge.obstacle?' '+t.rubble:edge.door?.state==='shut'?' '+t.shut:'')));
  for(const p of f.passages) if([p.a,p.b].includes(id))joins.push(link(p.a===id?p.b:p.a,t.hidden));
  const contents=f.groups.filter(g=>g.home===id).map((g,i)=>
    `<button data-foe="${g.foes[0].kind}">${foes(f,id,catalog)[i]}</button>`);
  if(hiddenCrates(r))contents.push('🔍 Hidden crates · '+hiddenCrates(r));
  for(const [i,k] of finds(r).entries())contents.push(`<button data-item="${k}">${findIcon(f,r,k,i)} ${disposition(f,r,k,i)} · ${markup(itemName(k,catalog))}</button>`);
  return `<div class="wb-row"><b>${e.room}</b> · ${markup(roomName(r.name,catalog))}<span class="spacer"></span><button data-link="${id}">${e.frame}</button></div>
    <p>${width(r)} ${t.steps} × ${r.height!/2} ${r.height===2?t.storey:t.storeys} · ${t.level} ${r.level} · ${r.supplies} ${t.supplies} · ${containerCount(r)} ${t.containers}</p>
    <div class="wb-row">${t.holds} ${contents.join('')||t.none}</div>
    <div class="wb-row">${t.joins} ${joins.join('')}</div>
    <details><summary>${t.why} · ${why?t.source[why.source]:t.none}</summary>${why?.options?.map(o=>
      (o.name===r.name?'✓ ':'')+markup(roomName(o.name,catalog))+' '+Number(o.weight.toFixed(4))+o.neighbours.map(n=>' ('+markup(roomName(n.name,catalog))+' ×'+n.factor+')').join('')).join(' · ')??''}</details>`;
}

export function camera(svg:SVGSVGElement,readout:HTMLElement,select:(id:number)=>void) {
  let cx=0,cy=0,scale=1,fitScale=1,w=1,h=1,moved=false;
  const pointers=new Map<number,{x:number;y:number}>();
  const paint=()=>{
    const a=svg.clientWidth/scale,b=svg.clientHeight/scale;
    svg.setAttribute('viewBox',[cx-a/2,cy-b/2,a,b].join(' '));
    svg.querySelectorAll<SVGTextElement>('.roomName').forEach(label=>{
      const visible=Number(label.dataset.size)*scale>=10;
      label.style.display=visible?'inline':'none';
      label.previousElementSibling!.setAttribute('style',visible?'translate:0 -0.78px;scale:.68':'');
    });

    svg.querySelectorAll<SVGTextElement>('.findNames').forEach(label=>{
      const large=Number(label.dataset.size)*scale>=10;
      label.style.display=large?'inline':'none';
      label.nextElementSibling!.setAttribute('display',large?'none':'inline');
    });
    readout.textContent=Math.round(scale/fitScale*100)+'%';
  };
  function fit(width=w,height=h) {
    w=width;h=height;cx=w/2;cy=h/2;
    fitScale=scale=Math.max(.01,Math.min(svg.clientWidth/(w+4),svg.clientHeight/(h+4)));
    paint();
  }
  function zoom(factor:number,x=0,y=0) {
    const old=scale;
    scale=Math.max(fitScale,Math.min(fitScale*48,scale*factor));
    if(old===scale)return;
    cx+=x*(1/old-1/scale);cy+=y*(1/old-1/scale);
    if(scale===fitScale) fit(); else paint();
  }
  svg.onkeydown=e=>{
    if(e.altKey||e.ctrlKey)return;
    const step=50/scale;
    switch(e.key){
      case 'ArrowLeft':cx-=step;break;
      case 'ArrowRight':cx+=step;break;
      case 'ArrowUp':cy-=step;break;
      case 'ArrowDown':cy+=step;break;
      default:return;
    }
    e.preventDefault();paint();
  };
  svg.onwheel=e=>{
    e.preventDefault();
    const b=svg.getBoundingClientRect();
    zoom(Math.exp(-e.deltaY*.002),e.clientX-b.left-b.width/2,e.clientY-b.top-b.height/2);
  };
  svg.onpointerdown=e=>{
    moved=pointers.size>0;
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});svg.setPointerCapture(e.pointerId);
  };
  svg.onpointermove=e=>{
    const p=pointers.get(e.pointerId);if(!p) return;
    const dx=e.clientX-p.x,dy=e.clientY-p.y;
    if(!moved && Math.hypot(dx,dy)<4) return;
    moved=true;
    const q=[...pointers.values()].find(v=>v!==p);
    if(q) {
      const b=svg.getBoundingClientRect();
      zoom(Math.hypot(e.clientX-q.x,e.clientY-q.y)/Math.max(1,Math.hypot(p.x-q.x,p.y-q.y)),
        q.x-b.left-b.width/2,q.y-b.top-b.height/2);
    } else {cx-=dx/scale;cy-=dy/scale;paint();}
    p.x=e.clientX;p.y=e.clientY;
  };
  svg.onpointerup=e=>{
    pointers.delete(e.pointerId);
    const id=document.elementFromPoint(e.clientX,e.clientY)?.getAttribute('data-room');
    if(!moved && id!=null) select(Number(id));
  };
  svg.onpointercancel=e=>pointers.delete(e.pointerId);
  const position=():Position=>({cx,cy,ratio:scale/fitScale});
  function restore(width:number,height:number,p?:Position) {
    if(!svg.clientWidth||!svg.clientHeight)return;
    fit(width,height);
    if(p){cx=p.cx;cy=p.cy;scale=p.ratio*fitScale;paint();}
  }
  function reveal(r:Room) {
    const box=svg.querySelector('[data-selected]')?.getBoundingClientRect();
    const bounds=svg.getBoundingClientRect();
    if(box&&(box.right<=bounds.left||box.left>=bounds.right||box.bottom<=bounds.top||box.top>=bounds.bottom)){
      cx=x(r);cy=y(r);paint();
    }
  }
  function frame(r:Room) {
    cx=x(r);cy=y(r);
    scale=Math.min(fitScale*48,Math.max(fitScale,Math.min(svg.clientWidth/(width(r)+5),svg.clientHeight/(bottom(r)-top(r)+6))));
    paint();
  }
  new ResizeObserver(()=>restore(w,h,position())).observe(svg);
  return {fit,zoom,position,restore,frame,reveal};
}
