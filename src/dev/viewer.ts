import {roomMap} from './roomMap';
import {roomName} from '../sim/catalog';
import {generate,type Trace} from '../sim/floorgen';
import {defaults,type FloorData} from '../sim/floorData';
import {distances} from '../sim/geometry';
import {title} from './libraryContent';
import {finds,camera,drawing,legend,type Floor} from './diagram';
import {button,get,pressed} from './frame';
import {nav,words as t,editor as e} from './words';
import {resolveRoom,type Place} from './navigation';

export function viewer(select:(id:number)=>void,navigate:(p:Partial<Place>)=>void,spot:(id:number,step?:number)=>void,refresh:()=>void) {
  get('canvas').innerHTML=`<div class="wb-row" id="passes">${nav.passes.map((v,i)=>`<button data-pass="${i}">${i+1} · ${v}</button>`).join('')}</div>
    <div class="wb-row" id="layers">${t.layers.map((v,i)=>`<button data-layer="${i}">${v}</button>`).join('')}</div>
    <div id="mapbox"><svg id="diagram" tabindex="0" aria-label="${t.inspect}"></svg>
      <div class="wb-row zoom"><button id="key" aria-expanded="false">${t.key}</button><span id="caption" hidden></span><span class="spacer"></span>
      <output id="zoom"></output><button id="minus" aria-label="${e.zoomOut}">−</button><button id="plus" aria-label="${e.zoomIn}">+</button><button id="fit">${t.fit}</button></div>
      <div class="legend" id="legend" hidden>${legend()}</div>
    </div><div id="facts"></div>`;
  const svg=document.querySelector<SVGSVGElement>('#diagram')!;
  const caption=get('caption'),cam=camera(svg,get('zoom'),select);
  const trace:Trace={why:{},passes:[]};
  let floor:Floor,nearest:Floor['rooms'],seed=0,data:FloorData=defaults,place:Place;
  button('key').onclick=()=>{
    const key=get('legend');key.hidden=!key.hidden;
    button('key').setAttribute('aria-expanded',String(!key.hidden));
  };
  button('minus').onclick=()=>cam.zoom(.72);
  button('plus').onclick=()=>cam.zoom(1.4);
  button('fit').onclick=()=>cam.fit();
  get('tabs').querySelectorAll<HTMLButtonElement>('button').forEach((b,i)=>b.onclick=()=>navigate({view:i}));
  get('passes').querySelectorAll<HTMLButtonElement>('button').forEach((b,i)=>b.onclick=()=>navigate({pass:i}));
  get('layers').querySelectorAll<HTMLButtonElement>('button').forEach((b,i)=>b.onclick=()=>{
    navigate({layers:place.layers.map((v,j)=>i===j?!v:v)});
  });
  function load(p:Place,config:FloorData) {
    place=p;
    if(seed!==p.seed||config!==data){
      seed=p.seed;data=config;
      floor=generate({s:seed},data,trace);
      const routes=distances(floor.rooms,floor.edges);
      nearest=floor.rooms.slice().sort((a,b)=>routes[a.id].distance-routes[b.id].distance||a.id-b.id);
    }
    const old=p.selected,resolved=resolveRoom(floor.rooms,old);
    p.selected=resolved.selected;
    return {floor,nearest,trace,message:old?resolved.message.replace(old.name,()=>roomName(old.name,data.catalog)):resolved.message};
  }
  function paint(matches:number[],frame=false){
    const {pass,view,selected,layers}=place;
    const inside=place.sheet?.category===1;
    get('roomMap').hidden=!inside;
    get('tabs').hidden=inside;
    ['canvas','gallery','census'].forEach((id,i)=>get(id).hidden=inside||view!==i);
    if(inside)return roomMap(place,floor,data.catalog!,navigate,spot,refresh);
    get('tabs').querySelectorAll('button').forEach((b,i)=>pressed(b,i===view));
    if(view===2)return;
    if(view===1){
      const g=get('gallery');g.replaceChildren();
      for(let i=0;i<12;i++){
        const n=(seed-1+i)%2147483647+1,f=generate({s:n},data);
        const b=document.createElement('button');
        b.innerHTML=`<svg viewBox="-1 -1 ${f.width+2} ${f.depth*4+2}">${drawing(f,[true],-1,[],data.catalog)}</svg>
          <span>${nav.seed} ${n} · ${f.plan} · ${f.rooms.length} ${t.rooms}</span>`;
        const s=place.sheet;
        if(s&&data.catalog&&(s.category===2||s.category===3)){
          const count=s.category===2?f.groups.reduce((n,g)=>n+g.foes.filter(x=>x.kind===s.key).length,0):
            f.rooms.filter(r=>finds(r).includes(s.key)).length;
          const note=document.createElement('small');
          note.textContent=title(data.catalog,s)+' × '+count;b.querySelector('span')!.append(note);
        }
        b.onclick=()=>navigate({view:0,seed:n,camera:undefined});g.append(b);
      }
      return;
    }
    const visible=layers.map((on,i)=>on&&pass>=[2,2,3,3,2,1][i]);
    get('passes').querySelectorAll('button').forEach((b,i)=>pressed(b,pass===i));
    get('layers').querySelectorAll('button').forEach((b,i)=>{
      b.disabled=pass<[2,2,3,3,2,1][i];pressed(b,visible[i]);
    });
    svg.innerHTML=drawing({...floor,...trace.passes![pass]},visible,selected?.id,matches,data.catalog);
    get('legend').innerHTML=legend(data.catalog);
    caption.hidden=!selected;caption.textContent=selected?roomName(selected.name,data.catalog):'';
    cam.restore(floor.width,floor.depth*4,place.camera);
    if(selected){
      const room=floor.rooms[selected.id];
      if(frame)cam.frame(room);else cam.reveal(room);
    }
    const f=floor;
    get('facts').textContent=[f.emergency?t.emergency:f.plan,f.width+' '+t.steps+' × '+f.depth/2+' '+t.storeys,
      f.rooms.length+' '+t.rooms,f.walk+' '+t.walk,(f.rejected.length+Number(!f.emergency))+' '+(f.rejected.length===0?t.attempt:t.tries),
      ...new Set(f.rejected)].join(' · ');
  }
  return {load,paint,remember(){if(place?.view===0&&!get("canvas").hidden)place.camera=cam.position();}};
}
