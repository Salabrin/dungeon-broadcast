import {hoverArt} from './hoverArt';
import type * as Phaser from 'phaser';
import { knowsContents,RULES,type Edge,type Room } from '../sim';

type Brush = CanvasRenderingContext2D;
const ink = '#101319', wood = '#795835', grain = '#c09865';
const stone = '#717988', highlight = '#9aa4b5';

function shape(c:Brush, path:string, fill:string, stroke='', width=2) {
  const p=new Path2D(path);
  if(fill) {c.fillStyle=fill;c.fill(p);}
  if(stroke) {c.strokeStyle=stroke;c.lineWidth=width;c.stroke(p);}
}

function pile(c:Brush,x:number,y:number,scale:number) {
  c.save();c.translate(x,y);c.scale(scale,scale);
  shape(c,'M-24 0l4-11 6-2 3-11 8 4 5-11 9 6 4 10 6 4 5 11Z',stone,ink,1.5);
  shape(c,'M-18 -10l6-3 4 4-5 8h-8Z M-2 -18l5-9 7 5-2 7Z',highlight);
  shape(c,'M-5 0l6-12 8 1 5 11Z M13 -4l6-6 6 10H13Z','#535b6a');
  c.restore();
}

function planks(c:Brush,side:number) {
  for(let i=0;i<3;i++){
    c.save();c.translate(0,-11-17*i);c.rotate(i===1?.12:-.1);
    shape(c,'M-20 -4h40v9h-40Z',wood,grain,1.5);
    shape(c,'M-15 -1h2v2h-2Z M13 0h2v2h-2Z',ink);c.restore();
  }
  c.save();c.scale(side,1);
  shape(c,'M13 -1l9-41 4 1-8 41Z','#a17b4e',grain,1);c.restore();
}

type Face = {run:number;farSeen:boolean; farRemembered:boolean; closedSide:'upper'|'lower'|null; leaf:boolean; slab:boolean; upper:boolean; lower:boolean; frame:string; spill:number; broken:boolean; blocked:boolean; rubble:boolean; side:number};
function opening(c:Brush,f:Face) {
  const rim=f.frame;
  if(!f.slab) {
    c.save();c.scale(.8,1);
    const arch='M-15 1V-46Q-15 -64 0 -64Q15 -64 15 -46V1';
    const torn='M-15 1l2-18-4-8 5-11-4-13 6-7 1-9 10 3 7-6 9 12-3 13 5 9-5 12 3 8-1 15';
    const contour=f.broken?torn:arch;
    shape(c,contour+'Z',ink);shape(c,contour,'',rim,f.broken?2:3);
    if(!f.broken) {
      shape(c,'M-4 -68h8l-1 9h-6Z',rim);
      shape(c,'M-15 0h30v4h-30Z','#697890');
    }
    c.restore();
    if(f.rubble) {c.save();c.scale(.72,1);pile(c,0,1,1.12);c.restore();}
    // Ladders occupy the right end of a room, always left of the adjoining arch.
    if(f.broken) pile(c,22,2,.44);
  } else {
    // y = upper walking surface; the slab and both cut rims extend to y = 27.
    const sides=f.broken?'M-19 -1l5 6-6 8 4 6-5 8 M18 -1l4 8-6 5 5 7-4 8':'M-17 -1v28 M17 -1v28';
    const outline=f.broken?'M-19 -1l5 6-6 8 4 6-5 8h38l4-8-5-7 6-5-4-8Z':'M-17 -1h34v28h-34Z';
    c.save();c.translate(-3,0);c.scale(.8,1);
    if(!f.closedSide){shape(c,outline,ink);shape(c,sides,'',rim,2.5);}
    c.restore();
    const top=f.closedSide!=='lower' && f.upper && !f.blocked && !f.rubble?-22:24;
    const bottom=f.closedSide==='upper'?0:f.lower?f.run:24;
    function railsBetween(top:number,bottom:number,remembered=false) {
      if(top>=bottom) return;
      const rails=new Path2D();rails.moveTo(-9,top);rails.lineTo(-9,bottom);
      rails.moveTo(9,top);rails.lineTo(9,bottom);
      for(let y=top+9;y<bottom-3;y+=13){rails.moveTo(-9,y);rails.lineTo(9,y);}
      c.strokeStyle=remembered?'#83785f':f.blocked?'#907549':'#d5ab62';c.lineWidth=3;c.stroke(rails);
    }
    railsBetween(top,bottom);
    if(f.farSeen && f.closedSide==='upper' && f.lower) railsBetween(24,f.run,f.farRemembered);
    if(f.farSeen && f.closedSide==='lower' && f.upper) railsBetween(-22,0,f.farRemembered);
    if(!f.leaf && !f.broken && !f.blocked && !f.rubble && f.upper)
      shape(c,'M-17 -1l-24-18 -3 4L-20 3Z',wood,grain,1.5);
    if(f.rubble) pile(c,-5,2,.7);
    if(f.broken && f.lower) pile(c,-16,f.run,.58);
  }
}

function barricade(c:Brush,f:Face) {
  if(f.slab) {
    c.translate(-3,0);c.scale(.8,1);
    for(let i=0;i<3;i++) {
      c.save();c.translate(-12+12*i,1);c.rotate(i===1?.08:-.07);
      shape(c,'M-5 -5H5V7H-5Z',wood,grain,1);c.restore();
    }
    shape(c,'M-21 -7l42 2v4l-42-2Z',wood,grain,1);
  } else {c.scale(.7,1);planks(c,f.side);}
}

export class Openings {
  private images:Phaser.GameObjects.Image[]=[];
  private used=0;
  constructor(private scene:Phaser.Scene) {}
  begin(){this.used=0;}
  draw(edge:Edge,first:Room,last:Room,x:number,y:number,side:number,jolt:number,hover:number,grow:boolean,closed:number,ladderHover:number,near:Room) {
    const lit=first.knowledge==='cleared', farLit=last.knowledge==='cleared';
    const known=(r:Room)=>r.knowledge!=='unknown' && !r.sealed;
    const slab=edge.way?edge.way==='ladder':first.row!==last.row;
    const lowerFace=slab && (near===last || !known(first));
    const closedSide=edge.door?.state==='shut' && slab && !edge.obstacle
      ? lowerFace?'lower':'upper' : null;
    const lidY=lowerFace?24:0;
    const far=lowerFace?first:last;
    const f:Face={run:(last.height??2)*83,closedSide,farSeen:!!closedSide && knowsContents(far),farRemembered:!!closedSide && !far.inSight,leaf:!!edge.door,slab,upper:known(first),lower:known(last),
      frame:edge.passage?'#65cdc1':lit || farLit?'#a6b4ce':'#657188',
      broken:!!edge.brokenThrough,blocked:!!edge.barricade,rubble:!!edge.obstacle,side:edge.barricade?side:0,
      spill:first.row===last.row && edge.door?.state!=='shut' && !edge.obstacle && !edge.barricade && known(first) && known(last) && lit!==farLit?(lit?1:-1):0};
    if(f.spill) this.sprite('opening-light:'+f.spill,x,y,f.spill<0?-80:0,-47,f.spill<0?0:80,1,c=>{
      c.save();c.scale(f.spill,1);
      const gradient=c.createLinearGradient(12,0,77,0);
      gradient.addColorStop(0,'rgba(249,194,96,.34)');gradient.addColorStop(1,'rgba(249,194,96,.035)');
      c.fillStyle=gradient;c.fill(new Path2D('M12 -46L79 0H12Z'));c.restore();
    });
    const key='opening:'+Object.values(f).join('/');
    const left=f.slab ? -46 : f.spill<0 ? -80 : -23;
    const right=f.slab ? 16 : f.spill>0 ? 80 : f.broken ? 36 : 24;
    this.sprite(key,x,y,left,f.slab?-25:-70,right,f.slab?(f.lower?f.run+3:30):6,c=>opening(c,f),f.rubble || f.blocked?0:f.slab?ladderHover:f.leaf?0:hover,grow);
    if(edge.door && !edge.obstacle) {
      const damage=Math.ceil(3*(1-edge.door.hp/RULES.doorHp)-1e-8);
      const frame=Math.round(12*closed);
      const broken=edge.door.state==='broken';
      const key='leaf:'+f.slab+'/'+lowerFace+'/'+broken+'/'+damage+'/'+frame;
      this.sprite(key,x+(f.slab?0:jolt),y+lidY+(f.slab?jolt:0),f.slab?-47:-24,f.slab?-32:-65,24,f.slab && lowerFace?34:10,c=>{
        // Match the slab rims and boards; preserve the walkable strip beside the arch.
        if(f.slab) {c.translate(-3,0);c.scale(.8,1);}
        if(broken) {
          if(f.slab) {
            shape(c,'M-18 -7l12 2-5 3 6 1-13 5Z M11 1l9 4-3 5-13-6 8 1Z','#be8854','#4c301e',1.5);
            shape(c,'M-15 -4l6 1 M8 6l7 2','','#ffe1a2',2);
          } else {
            shape(c,'M-11 0v-29l5 8 1-5 4 16-4-2 4 12Z M1 1l16-12 5 5-17 9Z','#c58e50','#452d20',1.5);
            shape(c,'M-10 -28l5 10 M4 0l13-9','','#ffe1a2',2.4);
          }
          return;
        }
        if(f.slab) {c.translate(-16,1);c.rotate((lowerFace?1:-1)*Math.PI*(1-frame/12));}
        else {c.translate(-12,0);c.scale(.18+.82*frame/12,1);}
        const outline=f.slab?'M0 -6h32v10H0Z':'M0 1v-47q0-17 12-17t12 17V1Z';
        shape(c,outline,f.slab?'#795333':'#382a21','#211913',2);
        shape(c,f.slab?'M3 -4h26 M3 1h26':'M1 -40h22 M1 -15h22','',f.slab?'#d8a363':'#91795d',f.slab?1.5:4);
        shape(c,f.slab?'M13 -7v-3h6v3':'M13 -28h6v4h-6Z','#f4d296','#45321e',1);
        for(let i=0;i<damage;i++){
          c.save();
          if(f.slab){c.translate(6+i*9,-5);shape(c,'M0 0l-1 4 3-1-2 6','','#261913',2);}
          else {c.translate(4+i*5,-46+i*9);shape(c,'M0 0l3 8-4-2 3 14','','#25170d',2.2);}
          c.restore();
        }
      },f.blocked?0:hover,grow);
    }
    if(f.rubble && hover) this.sprite('hover-rubble:'+f.slab,x,y,-30,-34,30,5,c=>{if(f.slab) pile(c,-5,2,.7);else {c.scale(.72,1);pile(c,0,1,1.12);}},hover,grow);
    if(f.blocked) this.sprite('boards:'+f.slab+'/'+side,x+(f.slab?0:jolt),y+lidY+(f.slab?jolt:0),
      -22,f.slab?-10:-53,21,f.slab?10:3,c=>barricade(c,f),hover,grow);
  }
  private sprite(key:string,x:number,y:number,left:number,top:number,right:number,bottom:number,paint:(c:Brush)=>void,hover=0,grow=true) {
    const w=right-left,h=bottom-top;
    if(!this.scene.textures.exists(key)){
      const tex=this.scene.textures.createCanvas(key,w*2,h*2)!;
      const c=tex.context;c.scale(2,2);c.translate(-left,-top);
      c.lineJoin='round';c.lineCap='round';paint(c);tex.refresh();
    }
    const img=this.images[this.used]??this.scene.add.image(0,0,'__DEFAULT').setDepth(2);
    this.images[this.used++]=img;
    hoverArt(this.scene,img,key,w,h,hover,grow,-left/w,-top/h);
    img.setPosition(x,y).setVisible(true);
  }
  end(){for(let i=this.used;i<this.images.length;i++) this.images[i]!.setVisible(false);}
}

type G=Phaser.GameObjects.Graphics;
export function fissure(g:G,x:number,y:number,slab:boolean,step:number,now:number,motion:boolean) {
  g.save().translateCanvas(x,y);
  if(slab) g.rotateCanvas(Math.PI/2);
  const scale=1+step*.21;
  g.scaleCanvas(scale,scale);
  const points=[[0,-18],[3,-10],[-2,-4],[3,5],[-1,16]];
  if(step>1) g.fillStyle(0x101319).fillTriangle(-4,-10,3,-14,step*1.9,9);
  g.lineStyle(1.4+step*.6,0xd6dbe4);
  for(let i=1;i<points.length;i++){
    const [a,b]=points[i-1]!,[c,d]=points[i]!;
    g.lineBetween(a!,b!,c!,d!);
  }
  g.lineStyle(1.5,0x9ca9bc).lineBetween(3,-10,8+step,-15).lineBetween(-2,-4,-8-step,1);
  if(step===3) g.lineBetween(3,5,9,10).lineBetween(9,10,7,17);
  g.restore();
  if(step && motion) fragments(g,x,y,now,0xa5adba,step+1);
}
export function fragments(g:G,x:number,y:number,now:number,color:number,count:number) {
  for(let i=0;i<count;i++) {
    const t=(now/550+i*.37)%1,side=i%2?1:-1;
    g.fillStyle(color,1-t).fillTriangle(x+side*t*18,y+t*t*25,x+side*t*18+4,y+t*t*25+2,x+side*t*18+1,y+t*t*25+5);
  }
}
export function breakthrough(g:G,x:number,y:number,t:number,reduced:boolean) {
  const alpha=1-t;
  g.fillStyle(0xffe9b7,alpha*(reduced?.35:.8)).fillEllipse(x,y,reduced?32:24+25*t,reduced?24:32+20*t);
  if(reduced) return;
  for(let i=0;i<8;i++){
    const angle=i*Math.PI/4+.24,dx=Math.cos(angle),dy=Math.sin(angle);
    const px=x+dx*(10+34*t),py=y+dy*(10+29*t)+t*t*13;
    g.fillStyle(0xa4acb8,.27*alpha).fillCircle(px,py,6+7*t);
    g.fillStyle(i%2?0x8b93a1:0xb5bfd1,alpha).fillTriangle(px-4,py,px+2,py-5,px+5,py+3);
    g.lineStyle(2,0xffefc9,alpha).lineBetween(x+dx*9,y+dy*9,x+dx*24*alpha,y+dy*24*alpha);
  }
}
