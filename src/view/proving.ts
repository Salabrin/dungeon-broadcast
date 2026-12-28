import {drawParts2d,foeParts,type Part} from './looks';
import layout from '../../art/proving/layout.json';
import mara from '../../art/proving/built/mara.png';
import goblin from '../../art/proving/built/goblin.png';
import {closedContainer} from './roomArt';
import {floorIcon} from '../ui/floorArt';
import {provingText as text} from '../ui/strings';
import {sample,type Body,type State} from '../sim/proving';
import {items,lines,spaces,solids,chain,type Point} from '../sim/provingFloor';
import {RULES} from '../sim/rules';

type Context=CanvasRenderingContext2D;
const colours={entry:'#313849',exit:'#313849',barracks:'#44343a',hall:'#33354a',warrens:'#213b42',boss:'#282d3d'};
function picture(src:string){
  const image=new Image();
  image.src=src;
  return image;
}
const people={mara:picture(mara),armour:picture(goblin)};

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
  ctx.imageSmoothingQuality='high';
  ctx.drawImage(strip,i%columns*width,Math.floor(i/columns)*height,width,height,-b.w/2,-b.h,b.w,b.h);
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
function figure(ctx:Context,b:Body,p:Point,s:State){
  if(b.look==='mara'||b.look==='armour')return person(ctx,people[b.look],b,p,s);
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

export function painter(canvas:HTMLCanvasElement){
  const ctx=canvas.getContext('2d')!;
  const pictures=items.map(item=>{
    const image=new Image();
    if(item.look!=='crate'){
      const svg=floorIcon({def:item.look}).replace('<svg','<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"');
      image.src='data:image/svg+xml,'+encodeURIComponent(svg);
    }
    return image;
  });
  const crate=closedContainer('crate').map(([d,fill,line])=>({path:new Path2D(d),fill,line}));
  return (s:State,camera:Point,z:number)=>{
    const w=canvas.width,h=canvas.height;
    ctx.setTransform(z,0,0,z,w/2-z*camera.x,h/2-z*camera.y);
    ctx.fillStyle='#101319';ctx.fillRect(camera.x-w/z/2,camera.y-h/z/2,w/z,h/z);
    for(const r of spaces){
      ctx.fillStyle=colours[r.area];ctx.fillRect(r.x,r.y,r.w,r.h);
      for(let x=r.x+1;x<r.x+r.w;x+=2)
        stroke(ctx,'#ffffff09',.05,x,r.y,x,r.y+r.h);
    }
    ctx.fillStyle='#515361';
    for(const r of solids)ctx.fillRect(r.x,r.y,r.w,r.h);
    for(const {kind,a,b} of lines){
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
        ctx.save();ctx.translate(x,y);ctx.scale(w/26,h/20);ctx.translate(-14,-28);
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
      figure(ctx,b,pos,s);
    }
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
