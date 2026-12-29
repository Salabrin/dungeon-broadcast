// Run with Node 24. With no arguments, check every X painting on disk.
// Example for a single attempt: node art/concept/round6/blockout.mjs x2
import { mkdirSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { png, render } from '../round5/canvas.mjs';
import { spaces, lines, solids, wall, hall, boss, barracks, cell, chain, sizes } from '../../../src/sim/provingFloor.ts';

const home = '../round6/';
const eps = 1e-6;
const bossRoom = spaces.find(s => s.area==='boss');
const hallRoom = spaces.find(s => s.area==='hall');
const bunk = spaces.filter(s => s.area==='barracks' && s.x < barracks+2*cell-eps && s.y+s.h < -eps);
const top = Math.min(...bunk.map(s=>s.y));
const sill = Math.max(...bunk.map(s=>s.y+s.h));
const right = Math.max(...bunk.map(s=>s.x+s.w));

// Positions and dimensions of the cut in steps, including the door thresholds.
// No clipping of the horizontal span except at the open end of the hall.
const views = {
  x1: {area:'barracks', x:barracks-wall, y:top, w:right-barracks+2*wall, h:sill-top, aspect:3},
  x2: {area:'hall', x:hall-wall, y:hallRoom.y, w:25+wall, h:hallRoom.h, aspect:2},
  x3: {area:'boss', x:boss-wall, y:bossRoom.y, w:bossRoom.w+2*wall, h:bossRoom.h, aspect:3}
};

function cut(view) {
  const {area,x,y,w,h,aspect} = view;
  const width = aspect===3 ? 2172 : 1920, height = width/aspect;
  const scale = (width-72)/w, left = (width-scale*w)/2, pad = (height-scale*h)/2;
  const px = v=>left+(v-x)*scale, py = v=>pad+(v-y)*scale;
  const rooms = spaces.filter(r=>r.area===area && r.y<y+h-eps && r.y+r.h>y+eps &&
    r.x<x+w-eps && r.x+r.w>x+eps).map(r=>({
    x:px(Math.max(x,r.x)), y:py(Math.max(y,r.y)),
    w:px(Math.min(x+w,r.x+r.w))-px(Math.max(x,r.x)),
    h:py(Math.min(y+h,r.y+r.h))-py(Math.max(y,r.y))
  }));
  const edges=[];
  for(const {kind,a,b} of lines) {
    // Segment against a rectangular window. This also handles reversed stairs.
    let lo=0, hi=1;
    for (const [start,delta,min,max] of [[a.x,b.x-a.x,x,x+w],[a.y,b.y-a.y,y,y+h]]) {
      if (Math.abs(delta)<eps) {
        if(start<min-eps || start>max+eps) hi=-1;
      } else {
        const l=(min-start)/delta, r=(max-start)/delta;
        lo=Math.max(lo,Math.min(l,r));
        hi=Math.min(hi,Math.max(l,r));
      }
    }
    if (hi-lo<eps) continue;
    const X = t=>px(a.x+(b.x-a.x)*t), Y = t=>py(a.y+(b.y-a.y)*t);
    const e={kind,x:X(lo),y:Y(lo),u:X(hi),v:Y(hi)};
    if(kind==='door') {
      const jamb=solids.find(s=>Math.abs(s.x-a.x)<eps && s.y+s.h<a.y && s.y+s.h>a.y-3);
      if(!jamb) throw Error('Missing doorway at '+a.x);
      e.top=py(jamb.y+jamb.h);
    }
    if(kind==='hatch') {
      const slab=solids.find(s=>Math.abs(s.y-a.y)<eps && s.x+s.w<a.x && a.x-s.x-s.w<1);
      e.gap=2*(X(lo)-px(slab.x+slab.w));
    }
    edges.push(e);
  }
  const count = k=>edges.filter(e=>e.kind===k).length;
  const expected = {barracks:[4,1,0,0,0,1],hall:[1,2,1,1,2,0],boss:[1,2,2,1,0,0]}[area];
  if(['floor','ladder','stairs','bridge','platform','hatch'].some((k,i)=>count(k)!==expected[i]))
    throw Error('Recheck '+area+' window '+JSON.stringify(edges));
  const bodies = [];
  if (area==='boss') {
    const ledge=edges.find(e=>e.kind==='ledge');
    const body=(kind,cx,base)=>{
      const [bw,bh]=sizes[kind].map(n=>n*scale);
      bodies.push({x:cx-bw/2,y:base-bh,w:bw,h:bh});
    };
    body('mara',ledge.x+5*scale,ledge.y);
    body('gatekeeper',px(chain.x)-5*scale,py(chain.y));
  }
  return {width,height,scale,rooms,edges,bodies};
}

for(const dir of ['layout','checks']) mkdirSync(join(import.meta.dirname,dir), {recursive:true});
const plans=Object.fromEntries(Object.entries(views).map(([id,view])=>[id,cut(view)]));
const jobs=Object.entries(plans).map(([id,plan])=>({
  file:home+'layout/plan-'+id+'.png',...plan
}));
const ids=process.argv.length>2 ? process.argv.slice(2) :
  readdirSync(join(import.meta.dirname,'source')).filter(s=>/^x[123](-v\d+)?\.png$/.test(s)).map(s=>s.slice(0,-4));
for(const id of ids) {
  if(!/^x[123](-v\d+)?$/.test(id)) throw Error(id);
  jobs.push({file:home+'checks/check-'+id+'.png',...plans[id.slice(0,2)],
    art:png(home+'source/'+id+'.png')});
}

await render(jobs,async ({width,height,scale,rooms,edges,bodies,art})=>{
  const c=Object.assign(document.createElement('canvas'),{width,height}).getContext('2d');
  if(art) {
    const img=new Image();
    img.src=art;
    await img.decode();
    if(Math.abs(img.width/img.height-width/height)>.03) throw Error('Check aspect ratio');
    c.drawImage(img,0,0,width,height);
  } else {
    c.fillStyle='#a0a0a0';
    c.fillRect(0,0,width,height);
    c.fillStyle='#e7e7e7';
    for(const r of rooms) c.fillRect(r.x,r.y,r.w,r.h);
  }
  function line(x,y,u,v,thick=3) {
    c.lineWidth=thick;
    c.beginPath(); c.moveTo(x,y); c.lineTo(u,v); c.stroke();
  }
  for(const {kind,x,y,u,v,top,gap} of edges) {
    c.strokeStyle=art ? (['door','hatch','ladder'].includes(kind)?'#ff60c6':'#10ffec') : '#202020';
    if(kind==='door') {
      if(!art) {
        c.fillStyle='#e7e7e7';
        c.fillRect(x-1,top,u-x+2,y-top);
      }
      line(x,y,x,top); line(x,top,u,top); line(u,top,u,v);
      line(x,y,u,v);
    } else if(kind==='ladder' || kind==='hatch') {
      const half=(gap??scale*.86)/2;
      if(kind==='hatch' && !art) {
        c.fillStyle='#e7e7e7';
        c.fillRect(x-half,y-4,2*half,v-y+6);
      }
      line(x-half,y,u-half,v); line(x+half,y,u+half,v);
      if(kind==='ladder') {
        const n=Math.round((v-y)/scale/.34);
        for(let j=0;j<n;j++) {
          const rung=y+(j+.5)*(v-y)/n;
          line(x-half,rung,x+half,rung,2);
        }
      }
    } else if(kind==='stairs') {
      const n=Math.ceil((v-y)/scale/.22);
      for(let i=0;i<n;i++){
        const t=x+(u-x)*i/n, r=y+(v-y)*i/n;
        line(t,r,t,r+(v-y)/n,2);
        line(t,r+(v-y)/n,t+(u-x)/n,r+(v-y)/n,2);
      }
      if(art) line(x,y,u,v,1);
    } else {
      // An open deck has a cut for a ladder arriving from below.
      const cuts=edges.filter(e=>e.kind==='ladder' && Math.abs(e.y-y)<.01 &&
        e.x>Math.min(x,u) && e.x<Math.max(x,u)).sort((a,b)=>a.x-b.x);
      let start=Math.min(x,u);
      for(const cut of cuts) {
        line(start,y,cut.x-.45*scale,y);
        start=cut.x+.45*scale;
      }
      line(start,y,Math.max(x,u),y);
    }
  }
  // Target sizes only. The two characters can move along their own surfaces.
  if(art) {
    c.strokeStyle='#ffff4c'; c.lineWidth=2;
    for(const r of bodies) c.strokeRect(r.x,r.y,r.w,r.h);
  }
  return c.canvas.toDataURL().split(',')[1];
});
