import {drawParts2d,foeParts,type Part} from './looks';
import layout from '../../art/proving/layout.json';
import mara from '../../art/proving/built/mara.png';
import goblin from '../../art/proving/built/goblin.png';
import maraFar from '../../art/proving/built/mara-far.png';
import goblinFar from '../../art/proving/built/goblin-far.png';
import wallArt from '../../art/proving/built/wall.png';
import edge from '../../art/proving/built/edge.png';
import door from '../../art/proving/built/door.png';
import ladder from '../../art/proving/built/ladder.png';
import box from '../../art/proving/built/crate.png';
import lamp from '../../art/proving/built/lamp.png';
import {closedContainer} from './roomArt';
import {floorIcon} from '../ui/floorArt';
import {provingText as text} from '../ui/strings';
import {sample,type Body,type State} from '../sim/proving';
import {items,lines,spaces,solids,chain,barracks,hall,wall,pitch,type Space,type Line,type Point} from '../sim/provingFloor';
import {RULES} from '../sim/rules';

type Context=CanvasRenderingContext2D;
const colours={entry:'#313849',exit:'#313849',barracks:'#44343a',hall:'#33354a',warrens:'#213b42',boss:'#282d3d'};
function picture(src:string){
  const image=new Image();
  image.src=src;
  return image;
}
const people={mara:picture(mara),armour:picture(goblin)};
const overview={mara:picture(maraFar),armour:picture(goblinFar)};

function person(ctx:Context,strip:HTMLImageElement,b:Body,p:Point,s:State){
  if(!strip.naturalWidth)return;
  const {width,height,columns,walk,idle,stride}=layout;
  const moving=b.motion.some(m=>m.until>s.carry/RULES.step);
  // A planted foot moves back one stride in image space per world stride.
  // Sample the actual path, including on pause, without a second game clock.
  const distance=p.x*b.face+(b.x===b.before.x?p.y:0);
  const phase=moving?distance*2*width/(b.w*stride):(s.ticks*RULES.step+s.carry)/2;
  const i=(moving?idle:0)+Math.floor((phase-Math.floor(phase))*(moving?walk:idle));
  ctx.save();
  ctx.translate(p.x,p.y);
  ctx.scale(b.face,1);
  const w=strip.naturalWidth/columns;
  const cellH=strip.naturalHeight/Math.ceil((idle+walk)/columns);
  ctx.imageSmoothingQuality='high';
  if(cellH<height)ctx.imageSmoothingEnabled=false;
  ctx.drawImage(strip,i%columns*w,Math.floor(i/columns)*cellH,w,cellH,-b.w/2,-b.h,b.w,b.h);
  ctx.restore();
}

// Fit the existing ink exactly inside the physical rectangle, including
// the rat's tail and the bat's airborne origin.
function extent(parts:Part[]){
  const bounds=parts.map(p=>{
    if(p.t==='rect')return [p.x,p.y,p.x+p.w,p.y+p.h];
    const w=p.t==='circ'?p.r:p.w/2,h=p.t==='circ'?p.r:p.h/2;
    return [p.x-w,p.y-h,p.x+w,p.y+h];
  });
  const left=Math.min(...bounds.map(b=>b[0])),right=Math.max(...bounds.map(b=>b[2]));
  const top=Math.min(...bounds.map(b=>b[1])),bottom=Math.max(...bounds.map(b=>b[3]));
  return {parts,mid:(left+right)/2,bottom,w:right-left,h:bottom-top};
}
const figures=new Map<string,ReturnType<typeof extent>>();
function figure(ctx:Context,b:Body,p:Point,s:State,z:number){
  if(b.look==='mara'||b.look==='armour')return person(ctx,(z<12?overview:people)[b.look],b,p,s);
  let ink=figures.get(b.look);
  if(!ink){
    ink=extent(foeParts(b.look));
    figures.set(b.look,ink);
  }
  ctx.save();
  ctx.translate(p.x,p.y);
  ctx.scale(-b.face*b.w/ink.w,b.h/ink.h);
  drawParts2d(ctx,ink.parts,-ink.mid,-ink.bottom,1);
  ctx.restore();
}

function stroke(ctx:Context,colour:string,w:number,x:number,y:number,u:number,v:number){
  ctx.strokeStyle=colour;ctx.lineWidth=w;
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke();
}

const art={wall:picture(wallArt),edge:picture(edge),door:picture(door),
  ladder:picture(ladder),crate:picture(box),lamp:picture(lamp)};
const rooms=spaces.filter(r=>r.area==='barracks');
const lamps=rooms.map((r,i)=>{
  const x=r.x+r.w*(i%2 ? .75 : .25);
  const obstructed=lines.some(l=>l.kind==='ladder'&&Math.abs(l.a.x-x)<1&&Math.abs(l.a.y-r.y)<.01);
  return {x:obstructed?2*r.x+r.w-x:x,y:r.y+.78};
});
function backdrop(ctx:Context,r:Space,z:number){
  ctx.save();
  ctx.imageSmoothingQuality='high';
  ctx.globalAlpha=Math.min(.85,.18+z*.017);
  for(let i=0;i<2;i++)ctx.drawImage(art.wall,r.x+i*r.w/2,r.y,r.w/2,r.h);
  ctx.restore();
  ctx.drawImage(art.lamp,lamps[rooms.indexOf(r)].x-.17,r.y,.34,1.02);
}

function dressedSurface(ctx:Context,{kind,a,b}:Line){
  if(a.y>0||a.x<barracks-wall||a.x>=hall)return false;
  if(kind==='door'){
    ctx.drawImage(art.door,a.x-.25,a.y-2.55,b.x-a.x+.5,2.55);
    stroke(ctx,'#efd49e',.075,a.x,a.y,b.x,b.y);
  }else if(kind==='hatch'||kind==='ladder'){
    // One ladder runs through the opening and down to the lower sill.
    if(b.y>0)return false; // Keep the hatch into the warrens with its original ladder.
    if(kind==='hatch')ctx.drawImage(art.ladder,a.x-.5,a.y,1,pitch);
  }else if(kind==='floor'){
    const room=rooms.find(r=>a.x>=r.x&&a.x<r.x+r.w&&Math.abs(a.y-r.y-r.h)<1e-6);
    if(!room||!art.edge.naturalWidth)return false;
    const scale=art.edge.naturalWidth/room.w;
    // Crop at openings, keeping the same stone size even on a short ledge.
    let start=room.x;
    const span=(end:number)=>{
      ctx.drawImage(art.edge,(start-room.x)*scale,0,(end-start)*scale,art.edge.naturalHeight,
        start,a.y,end-start,.48);
    };
    for(const opening of lines){
      if(opening.kind!=='hatch'||opening.a.y!==a.y||opening.a.x<start||opening.a.x>=room.x+room.w)continue;
      span(opening.a.x-.55);
      start=opening.a.x+.55;
    }
    span(room.x+room.w);
  }else return false;
  return true;
}

function lightLayer(){
  const layer=document.createElement('canvas'),c=layer.getContext('2d')!;
  let previous='';
  return (ctx:Context,camera:Point,z:number)=>{
    const {width:w,height:h}=ctx.canvas;
    const key=[w,h,camera.x,camera.y,z].join('/');
    if(key!==previous){
      previous=key;
      if(layer.width!==w||layer.height!==h){layer.width=w;layer.height=h;}
      c.resetTransform();
      c.fillStyle='#a5b2ca';
      c.fillRect(0,0,w,h);
      c.setTransform(ctx.getTransform());
      for(const {x,y} of lamps){
        if(Math.abs(x-camera.x)>w/(2*z)+5||Math.abs(y-camera.y)>h/(2*z)+3)continue;
        c.save();
        c.translate(x,y);
        c.scale(1.65,1);
        const pool=c.createRadialGradient(0,0,0,0,0,3);
        for(const [i,colour] of ['#fffadf','#fff2cf','#fbe7c8','#ecdcc4','#d5cdbf','#c8c5c3','#b5bbc6','#a5b2ca00'].entries()){
          if(i)pool.addColorStop((i-.38)/7,colour);
          pool.addColorStop(i/7,colour);
        }
        c.fillStyle=pool;
        c.fillRect(-3,-3,6,6);
        c.restore();
      }
    }
    ctx.save();
    ctx.resetTransform();
    ctx.globalCompositeOperation='multiply';
    ctx.drawImage(layer,0,0);
    ctx.restore();
    ctx.save();
    ctx.globalCompositeOperation='screen';
    for(const {x,y} of lamps){
      const glow=ctx.createRadialGradient(x,y,0,x,y,1.15);
      glow.addColorStop(0,'#ffbd54eb');
      glow.addColorStop(.3,'#ff942e66');
      glow.addColorStop(1,'#ff872000');
      ctx.fillStyle=glow;
      ctx.fillRect(x-1.15,y-1.15,2.3,2.3);
    }
    ctx.restore();
  };
}

export function painter(canvas:HTMLCanvasElement){
  const ctx=canvas.getContext('2d')!;
  const light=lightLayer();
  const pictures=items.map(item=>{
    const image=new Image();
    if(item.look!=='crate'){
      const svg=floorIcon({def:item.look}).replace('<svg','<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"');
      image.src='data:image/svg+xml,'+encodeURIComponent(svg);
    }
    return image;
  });
  const crate=closedContainer('crate').map(([d,fill,line])=>({path:new Path2D(d),fill,line}));
  return (s:State,camera:Point,z:number,lit=true)=>{
    const w=canvas.width,h=canvas.height;
    ctx.setTransform(z,0,0,z,w/2-z*camera.x,h/2-z*camera.y);
    ctx.fillStyle='#101319';ctx.fillRect(camera.x-w/z/2-1,camera.y-h/z/2-1,w/z+2,h/z+2);
    for(const r of spaces){
      ctx.fillStyle=colours[r.area];ctx.fillRect(r.x,r.y,r.w,r.h);
      if(r.area==='barracks'){backdrop(ctx,r,z);continue;}
      for(let x=r.x+1;x<r.x+r.w;x+=2)
        stroke(ctx,'#ffffff09',.05,x,r.y,x,r.y+r.h);
    }
    ctx.fillStyle='#515361';
    for(const r of solids)ctx.fillRect(r.x,r.y,r.w,r.h);
    for(const line of lines){
      if(dressedSurface(ctx,line))continue;
      const {kind,a,b}=line;
      if(kind==='ladder'||kind==='hatch'){
        for(const dx of [-.44,.44])stroke(ctx,'#d1a757',.1,a.x+dx,a.y,a.x+dx,b.y);
        for(let y=a.y+.16;y<b.y;y+=.36)stroke(ctx,'#d1a757',.075,a.x-.44,y,b.x+.44,y);
      }else if(kind==='stairs'){
        const n=Math.ceil(Math.abs(a.x-b.x)*2);
        for(let i=0;i<n;i++){
          const x=a.x+(b.x-a.x)*i/n,y=a.y+(b.y-a.y)*(i+.5)/n;
          stroke(ctx,'#d4ac77',.17,x,y,x+(b.x-a.x)/n,y);
        }
      }else{
        if(kind==='door'){
          ctx.fillStyle='#171b24';ctx.fillRect(a.x,a.y-2.2,b.x-a.x,2.2);
          stroke(ctx,'#d4ac77',.09,a.x,a.y-2.2,b.x,a.y-2.2);
        }
        stroke(ctx,'#655044',.18,a.x,a.y+.1,b.x,b.y+.1);
        stroke(ctx,kind==='door'?'#f1c269':'#ae9171',.075,a.x,a.y,b.x,b.y);
      }
    }
    items.forEach(({x,y,w,h,look},i)=>{
      if(look==='crate'){
        ctx.save();ctx.translate(x,y);ctx.scale(w/26,h/20);
        if(x>=barracks&&x<hall){ctx.drawImage(art.crate,-13,-20,26,20);ctx.restore();return;}
        ctx.translate(-14,-28);
        ctx.lineWidth=1.5;
        for(const {path,fill,line} of crate){
          if(fill){ctx.fillStyle=fill;ctx.fill(path);}
          if(line){ctx.strokeStyle=line;ctx.stroke(path);}
        }
        ctx.restore();
      }else if(pictures[i].naturalWidth)ctx.drawImage(pictures[i],x-w/2,y-h,w,h);
    });
    for(const x of [chain.x-chain.radius,chain.x+chain.radius])
      stroke(ctx,'#9f8b85',.17,x,chain.y,x,chain.y-1.4);
    const goal=s.path.at(-1)?.b;
    if(goal)stroke(ctx,'#8ce6d6',.14,goal.x-.38,goal.y,goal.x+.38,goal.y);
    for(const b of [...s.enemies,s.hero]){
      const pos=sample(b,s.carry/RULES.step);
      if(b.look==='gatekeeper'){
        ctx.setLineDash([.36,.1]);
        stroke(ctx,'#c2b69e',.14,chain.x,chain.y,pos.x,pos.y-2);
        ctx.setLineDash([]);
      }
      figure(ctx,b,pos,s,z);
    }
    if(lit)light(ctx,camera,z);
    // Keep names readable when the entire floor fits in the window.
    if(z<12){
      ctx.font='600 12px system-ui';
      ctx.fillStyle='#dfdfeb';
      for(const r of spaces){
        if(spaces.find(other=>other.area===r.area)!==r)continue;
        const top=Math.min(...spaces.filter(o=>o.area===r.area).map(o=>o.y));
        ctx.save();ctx.translate(r.x,r.area==='warrens'?r.y+r.h:top);ctx.scale(1/z,1/z);
        ctx.fillText(text[r.area],0,r.area==='warrens'?20:-10);
        ctx.restore();
      }
    }
  };
}
