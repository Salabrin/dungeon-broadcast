import {drawParts2d,heroParts,foeParts,type Part} from './looks';
import {closedContainer} from './roomArt';
import {floorIcon} from '../ui/floorArt';
import {provingText as text} from '../ui/strings';
import {sample,type Body,type State} from '../sim/proving';
import {doorHeight,items,lines,spaces,solids,chain,type Point} from '../sim/provingFloor';
import {grid,patch,rays,visible} from '../sim/provingSight';
import {RULES} from '../sim/rules';

type Context=CanvasRenderingContext2D;
const colours={entry:'#313849',exit:'#313849',barracks:'#44343a',hall:'#33354a',warrens:'#213b42',boss:'#282d3d'};
const hero=heroParts({head:null,body:'boilersuit',hands:null,weapon:null,neck:null,belt:null,
  legs:null,feet:null,shield:null,ring1:null,ring2:null});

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
function figure(ctx:Context,b:Body,p:Point){
  let ink=figures.get(b.look);
  if(!ink){
    ink=extent(b.look==='mara'?hero:foeParts(b.look));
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
  // One texel per simulation patch. Reuse it through camera changes
  // and interpolation frames. No blending into an unexplored neighbour.
  const mask=document.createElement('canvas');
  mask.width=grid.width;mask.height=grid.height;
  const fog=mask.getContext('2d')!,pixels=fog.createImageData(grid.width,grid.height);
  let revision=-1;
  function cover(s:State){
    if(s.revision!==revision){
      for(let i=0;i<s.map.length;i++){
        const j=i*4;
        pixels.data[j]=16;pixels.data[j+1]=19;pixels.data[j+2]=25;
        pixels.data[j+3]=s.map[i]===2?0:s.map[i]===1?146:255;
      }
      fog.putImageData(pixels,0,0);revision=s.revision;
    }
    ctx.imageSmoothingEnabled=false;
    ctx.drawImage(mask,grid.left,grid.top,grid.width/grid.scale,grid.height/grid.scale);
    ctx.imageSmoothingEnabled=true;
  }
  return (s:State,camera:Point,z:number,conceal:boolean)=>{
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
          ctx.fillStyle='#171b24';ctx.fillRect(a.x,a.y-doorHeight,b.x-a.x,doorHeight);
          stroke(ctx,'#d4ac77',.09,a.x,a.y-doorHeight,b.x,a.y-doorHeight);
        }
        stroke(ctx,'#655044',.18,a.x,a.y+.1,b.x,b.y+.1);
        stroke(ctx,kind==='door'?'#f1c269':'#ae9171',.075,a.x,a.y,b.x,b.y);
      }
    }
    for(const d of s.doors)if(conceal?d.lastOpen===false:!d.open){
      stroke(ctx,'#85573c',.3,d.x,d.y,d.x,d.y-doorHeight);
      for(const dy of [.35,1.05,1.85])
        stroke(ctx,'#f1c269',.1,d.x-.15,d.y-dy,d.x+.15,d.y-dy);
    }
    items.forEach(({x,y,w,h,look},i)=>{
      if(conceal&&!s.knownItems[i])return;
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
    const test=rays(s).sees;
    for(const b of [...s.enemies,s.hero]){
      const pos=sample(b,s.carry/RULES.step);
      if(conceal&&b!==s.hero&&!visible(s,{...pos,w:b.w,h:b.h},test))continue;
      if(b.look==='gatekeeper'){
        ctx.setLineDash([.36,.1]);
        stroke(ctx,'#c2b69e',.14,chain.x,chain.y,pos.x,pos.y-2);
        ctx.setLineDash([]);
      }
      figure(ctx,b,pos);
    }
    if(conceal)cover(s);
    // Keep names readable when the entire floor fits in the window.
    if(z<12){
      ctx.font='600 12px system-ui';
      ctx.fillStyle='#dfdfeb';
      for(const r of spaces){
        if(spaces.find(other=>other.area===r.area)!==r)continue;
        let x=r.x;
        if(conceal){
          const end=Math.max(...spaces.filter(o=>o.area===r.area).map(o=>o.x+o.w));
          while(x<end&&!patch(s,{x,y:r.y+r.h-1}))x+=1/grid.scale;
          if(x>=end)continue;
        }
        const top=Math.min(...spaces.filter(o=>o.area===r.area).map(o=>o.y));
        ctx.save();ctx.translate(x,r.area==='warrens'?r.y+r.h:top);ctx.scale(1/z,1/z);
        ctx.fillText(text[r.area],0,r.area==='warrens'?20:-10);
        ctx.restore();
      }
    }
  };
}
