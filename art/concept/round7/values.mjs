// The 1920 x 960 west cut from round6/blockout.mjs, in its original pixels.
// Read the walks from the floor again so the three scripts share their endpoints.
import { hall, wall, spaces, lines } from '../../../src/sim/provingFloor.ts';
import { render } from '../round5/canvas.mjs';
import { pathToFileURL } from 'node:url';

const room=spaces.find(s=>s.area==='hall');
const scale=1848/(25+wall);
const px=x=>Math.round(36+(x-hall+wall)*scale);
const py=y=>Math.round(480+(y-room.y-room.h/2)*scale);
const west=lines.filter(({a})=>a.x>=hall-wall-.01 && a.x<hall+25 && a.y>=room.y && a.y<=0);
const walks=west.map(({a,b,kind})=>({kind,x:px(a.x),y:py(a.y),u:Math.min(1884,px(b.x)),v:py(b.y)}));
const [lo,mid]=walks.filter(l=>l.kind==='platform').sort((a,b)=>b.y-a.y);
const [first,last]=walks.filter(l=>l.kind==='ladder').sort((a,b)=>b.y-a.y);
const [bridge,stair,ground,door]=['bridge','stairs','floor','door'].map(k=>walks.find(l=>l.kind===k));
export const plan={lo,mid,first,last,bridge,stair,ground,door,half:Math.round(.43*scale),
  top:py(-2.2),steps:Math.ceil(2.7/.22),width:1920,height:960};
if (process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  await render([{file:'../round7/layout/values-x2.png',...plan}],values);
}

function values({lo,mid,first,last,bridge,stair,ground,door,half,top,steps,width,height}) {
  const c=Object.assign(document.createElement('canvas'),{width,height}).getContext('2d');
  const [ink,wall,line,light]=[20,48,107,210];
  function box(g,x,y,w,h) {
    c.fillStyle='rgb('+g+' '+g+' '+g+')';
    c.fillRect(x,y,w,h);
  }
  // Polygon scan conversion keeps the palette at exactly four values.
  function mass(g,points) {
    const ys=points.map(p=>p[1]);
    for(let y=Math.min(...ys);y<Math.max(...ys);y++) {
      const xs=[];
      points.forEach(([x1,y1],i)=>{
        const [x2,y2]=points[(i+1)%points.length];
        if((y1<=y)!==(y2<=y))xs.push(Math.round(x1+(x2-x1)*(y-y1)/(y2-y1)));
      });
      xs.sort((a,b)=>a-b);
      for(let i=0;i<xs.length;i+=2) box(g,xs[i],y,xs[i+1]-xs[i],1);
    }
  }
  box(ink,0,0,width,height);
  mass(wall,[[76,660],[76,338],[139,179],[267,90],[439,66],[593,116],[703,254],[1084,619],[1084,676]]);
  mass(wall,[[1047,870],[1053,514],[1190,331],[1356,284],[1468,325],[1580,478],[1574,870]]);
  mass(line,[[207,428],[210,189],[258,128],[330,108],[398,175],[415,304],[738,480],[353,480]]);
  mass(light,[[265,369],[265,191],[308,146],[348,178],[348,356]]);
  mass(line,[[271,675],[463,522],[556,522],[739,675]]);
  mass(light,[[369,675],[488,544],[527,543],[632,675]]);
  box(ink,504,484,6,56);
  box(light,482,535,50,13);
  for(const [x,y,w] of [[354,620,81],[468,630,72],[581,606,33],[650,589,54]]) box(wall,x,y,w,675-y);
  box(wall,door.x,top,188,ground.y-top);
  box(line,door.u,top+31,82,ground.y-top-31);
  box(light,door.u+30,top+31,25,27);
  box(ink,door.x,top,door.u-door.x,ground.y-top);
  for(const [deck,cut] of [[lo,null],[mid,first],[bridge,last],[ground,null]]) {
    box(ink,deck.x,deck.y,deck.u-deck.x,33);
    box(line,deck.x,deck.y,deck.u-deck.x,9);
    if(!cut)continue;
    box(ink,cut.x-half,deck.y,half*2,14);
    for(const x of [cut.x-half,cut.x+half-7]) box(line,x,cut.y,7,cut.v-cut.y);
    for(let i=0;i<8;i++)box(line,cut.x-half,cut.y+12+i*24,half*2,4);
  }
  for(let i=0;i<steps;i++) {
    const x=stair.x+Math.round(i*(stair.u-stair.x)/steps);
    const y=stair.y+Math.round((i+1)*(stair.v-stair.y)/steps);
    box(ink,x,y,35,ground.y-y);
    box(line,x,y,34,7);
    box(line,x,y-15,5,15);
  }
  return c.canvas.toDataURL().split(',')[1];
}
