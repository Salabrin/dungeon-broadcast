import {left,top,width,bottom,distances,other,way} from '../sim/geometry';
import {containerCount} from '../sim/positions';
import type {generate,Trace} from '../sim/floorgen';
import type {Edge,Room} from '../sim/types';
import {ITEM} from '../ui/strings';
import type {Position} from './navigation';
import {editor as e,words as t} from './words';

export type Floor=ReturnType<typeof generate>;
const colors:Record<string,string>={
  'start room':'#146b64','gate hall':'#93404a','sealed room':'#634481','store room':'#2e5983',
  shaft:'#293448','bunk room':'#735632',closet:'#735632',kitchen:'#286052',workshop:'#286052',
  'dining hall':'#826038','great hall':'#826038',pantry:'#315e87',cells:'#653c5e','guard post':'#653c5e',cistern:'#306276'
};
const x=(r:Room)=>left(r)+width(r)/2, y=(r:Room)=>(top(r)+bottom(r))/2;
const wayColor=['#cdd7e7','#57dfcb','#ffd16e','#8bb9ff','#c092ff','#ff7474','#d39665','#fa8ddb','#d5abff'];
const glyph=(idx:number)=>idx===7?'M-.8 0H-.3M.3 0H.8':idx===6?'M-.7 .6L0-.6L.7 .6Z':idx===8?'M-.6-.6L.6 .6M.6-.6L-.6 .6':
    ['M-1 0H1','M-1 .6H-.3V0H.3V-.6H1','M-.5-1V1M.5-1V1M-.5 0H.5M-.5 .6H.5',
      'M-1 0H1M0-1V1M-.45-.6H.45M-.45 .6H.45','M-1 0H1M-.4-.4L0 0L-.4 .4'][idx];
export const legend=t.legend.map((label,i)=>`<span><svg viewBox="-1.4 -1.4 2.8 2.8" width="18" height="18">${i===5?'<circle r=".5" fill="#ff7474"/>':`<path d="${glyph(i)}" fill="none" stroke="${wayColor[i]}" stroke-width=".28"/>`}</svg> ${label}</span>`).join('')+`<span>◆ ${t.supplies}</span><span>▣ ${t.containers}</span>`;
function landing(a:Room,b:Room) {
  const horizontal=top(a)===bottom(b)||bottom(a)===top(b);
  const cx=horizontal?Math.max(left(a),left(b))+2:Math.max(left(a),left(b));
  const cy=horizontal?Math.max(top(a),top(b)):Math.min(bottom(a),bottom(b))-1.25;
  return {cx,cy};
}
function joint(a:Room,b:Room,e?:Edge) {
  const {cx,cy}=landing(a,b);
  const idx=['door','stairs','ladder','wall ladder','shaft'].indexOf(way(a,b)!);
  const ink=wayColor[!e?7:e.obstacle?6:e.kind==='wall'?8:idx];
  const shape=glyph(!e?7:e.obstacle?6:e.kind==='wall'?8:idx);
  return `<g transform="translate(${cx} ${cy})"><rect x="-1" y="-1" width="2" height="2" rx=".45" fill="#111722"/>
    <path d="${shape}" stroke="${ink}" stroke-width=".3" fill="none"/>${e?.door?.state==='shut'?'<circle r=".42" fill="#ff7474"/>':''}</g>`;
}

export const finds=(r:Room)=>[...r.loot,...(r.searchDraught?[r.searchDraught]:[]),...(r.pouchCache?[t.pouch]:[])];
export function foes(f:Floor,id:number) {
  return f.groups.filter(g=>g.home===id).map(g=>(g.foes.length>1?g.foes.length+'× ':'')+g.foes[0].kind+' L'+g.foes[0].level);
}
export function drawing(f:Floor,layers:boolean[],selected=-1,highlight:number[]=[] ) {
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
    const fill=levels?`hsl(${204-22*r.level} 46% 31%)`:names?colors[r.name]??'#39465e':'#344158';
    return `<rect data-room="${r.id}" ${selected===r.id?'data-selected="true"':''} class="${highlight.includes(r.id)?'match':''}" x="${left(r)+.14}" y="${top(r)+.14}" width="${width(r)-.28}" height="${bottom(r)-top(r)-.28}"
      fill="${fill}" stroke="${selected===r.id?'#ffcb58':r.sealed?'#d5abff':'#66748b'}" stroke-width="${selected===r.id?.38:.09}"/>`;
  }).join('');
  const labels=f.rooms.map(r=>{
    const stats=[levels?'L'+r.level:'',distance?routes[r.id].distance+'′':''].filter(Boolean);
    const counts=loot?[...finds(r).map(k=>ITEM[k]),r.supplies?'◆ '+r.supplies:'',containerCount(r)?'▣ '+containerCount(r):''].filter(Boolean).join(' · '):'';
    const lines=[names?r.name:'',stats.join(' · '),...(enemies?foes(f,r.id):[]),counts].filter(Boolean);
    const shaft=width(r)===4;
    const w=shaft?bottom(r)-top(r):width(r), h=shaft?4:bottom(r)-top(r);
    const size=Math.min(1.58,(w-1.6)/(.57*Math.max(...lines.map(l=>l.length),1)),(h-.65)/(lines.length*1.15));
    return `<g transform="translate(${x(r)} ${y(r)}) rotate(${shaft?-90:0})" font-size="${size}">`+
      lines.map((l,i)=>`<text y="${(i-(lines.length-1)/2)*size*1.14}">${l}</text>`).join('')+'</g>';
  }).join('');
  return boxes+'<g pointer-events="none">'+
    (walk?'<polyline points="'+walkPoints.join(' ')+'" stroke="#ffce56" stroke-width=".52" fill="none"/>':'')+
    f.edges.map(e=>joint(f.rooms[e.a],f.rooms[e.b],e)).join('')+
    f.passages.map(p=>joint(f.rooms[p.a],f.rooms[p.b])).join('')+
    '<g text-anchor="middle" dominant-baseline="central" fill="white" stroke="#162130" stroke-width=".16" paint-order="stroke">'+labels+'</g></g>';
}

export function inspect(f:Floor,trace:Trace,id:number) {
  const r=f.rooms[id],why=trace.why[id];
  const link=(n:number,title:string)=>`<button data-link="${n}">${f.rooms[n].name} · ${title}</button>`;
  const joins=f.edges.filter(edge=>other(edge,id)>=0).map(edge=>
    link(other(edge,id),edge.way+(edge.kind==='wall'?' '+t.sealed:edge.obstacle?' '+t.rubble:edge.door?.state==='shut'?' '+t.shut:'')));
  for(const p of f.passages) if([p.a,p.b].includes(id))joins.push(link(p.a===id?p.b:p.a,t.hidden));
  const contents=f.groups.filter(g=>g.home===id).map((g,i)=>
    `<button data-foe="${g.foes[0].kind}">${foes(f,id)[i]}</button>`);
  for(const k of finds(r))contents.push(`<button data-item="${k}">${ITEM[k]}</button>`);
  return `<div class="wb-row"><b>${e.room}</b> · ${r.name}<span class="spacer"></span><button data-link="${id}">${e.frame}</button></div>
    <p>${width(r)} ${t.steps} × ${r.height!/2} ${r.height===2?t.storey:t.storeys} · ${t.level} ${r.level} · ${r.supplies} ${t.supplies} · ${containerCount(r)} ${t.containers}</p>
    <div class="wb-row">${t.holds} ${contents.join('')||t.none}</div>
    <div class="wb-row">${t.joins} ${joins.join('')}</div>
    <details><summary>${t.why} · ${why?t.source[why.source]:t.none}</summary>${why?.options?.map(o=>
      (o.name===r.name?'✓ ':'')+o.name+' '+Number(o.weight.toFixed(4))+o.neighbours.map(n=>' ('+n.name+' ×'+n.factor+')').join('')).join(' · ')??''}</details>`;
}

export function camera(svg:SVGSVGElement,readout:HTMLElement,select:(id:number)=>void,caption:HTMLElement) {
  let cx=0,cy=0,scale=1,fitScale=1,w=1,h=1,moved=false;
  const pointers=new Map<number,{x:number;y:number}>();
  const paint=()=>{
    const a=svg.clientWidth/scale,b=svg.clientHeight/scale;
    svg.setAttribute('viewBox',[cx-a/2,cy-b/2,a,b].join(' '));
    const box=svg.querySelector('[data-selected]')?.getBoundingClientRect();
    if(box){
      const bounds=svg.getBoundingClientRect();
      caption.style.left=Math.max(4,Math.min(bounds.width-caption.offsetWidth-4,box.x-bounds.x+(box.width-caption.offsetWidth)/2))+'px';
      caption.style.top=Math.max(4,Math.min(bounds.height-caption.offsetHeight-4,box.y-bounds.y-caption.offsetHeight-3))+'px';
    }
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
