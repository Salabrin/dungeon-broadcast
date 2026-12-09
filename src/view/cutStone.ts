import type * as Phaser from 'phaser';
import type { Edge, Room } from '../sim';

type Brush = CanvasRenderingContext2D;
const ink = '#101319', wood = '#795835', grain = '#c09865';
const stone = '#717988', highlight = '#9aa4b5';

function shape(c:Brush, path:string, fill:string, stroke='', width=2) {
  const p=new Path2D(path);
  if(fill) {c.fillStyle=fill;c.fill(p);}
  if(stroke) {c.strokeStyle=stroke;c.lineWidth=width;c.stroke(p);}
}

export function masonry(scene:Phaser.Scene) {
  // One seamless two-course tile, also visible beyond the camera's floor bounds.
  const tex=scene.textures.createCanvas('wall-courses',128,48)!;
  const c=tex.context;
  c.fillStyle='#252a34';c.fillRect(0,0,128,48);
  c.fillStyle='#282d37';c.fillRect(32,25,62,21);
  shape(c,'M0 0H128 M0 24H128 M0 0V24 M64 0V24 M32 24V48 M96 24V48','','#1b2028',3);
  shape(c,'M0 2H128 M0 26H128','','#303540',1);
  tex.refresh();
  return scene.add.tileSprite(0,0,128,48,tex.key).setDepth(-1);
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

type Face = {slab:boolean; upper:boolean; lower:boolean; frame:string; spill:number; broken:boolean; blocked:boolean; rubble:boolean; side:number};
function opening(c:Brush,f:Face) {
  const rim=f.frame;
  if(!f.slab) {
    const arch='M-15 1V-46Q-15 -64 0 -64Q15 -64 15 -46V1';
    const torn='M-15 1l2-18-4-8 5-11-4-13 6-7 1-9 10 3 7-6 9 12-3 13 5 9-5 12 3 8-1 15';
    const contour=f.broken?torn:arch;
    shape(c,contour+'Z',ink);shape(c,contour,'',rim,f.broken?2:3);
    if(!f.broken) {
      shape(c,'M-4 -68h8l-1 9h-6Z',rim);
      shape(c,'M-15 0h30v4h-30Z','#697890');
    } else pile(c,-18,2,.44);
    if(f.spill) {
      c.save();c.scale(f.spill,1);
      const gradient=c.createLinearGradient(13,0,77,0);
      gradient.addColorStop(0,'rgba(249,194,96,.34)');gradient.addColorStop(1,'rgba(249,194,96,.035)');
      c.fillStyle=gradient;c.fill(new Path2D('M13 -46L79 0H13Z'));c.restore();
    }
    if(f.rubble) pile(c,0,1,1.12);
  } else {
    // y = upper walking surface; the slab and both cut rims extend to y = 27.
    const sides=f.broken?'M-19 -1l5 6-6 8 4 6-5 8 M18 -1l4 8-6 5 5 7-4 8':'M-17 -1v28 M17 -1v28';
    const outline=f.broken?'M-19 -1l5 6-6 8 4 6-5 8h38l4-8-5-7 6-5-4-8Z':'M-17 -1h34v28h-34Z';
    shape(c,outline,ink);shape(c,sides,'',rim,2.5);
    const top=f.upper && !f.blocked && !f.rubble?-22:24;
    const bottom=f.lower?166:24;
    if(top<bottom) {
      const rails=new Path2D();rails.moveTo(-9,top);rails.lineTo(-9,bottom);
      rails.moveTo(9,top);rails.lineTo(9,bottom);
      for(let y=top+9;y<bottom-3;y+=13){rails.moveTo(-9,y);rails.lineTo(9,y);}
      c.strokeStyle=f.blocked?'#907549':'#d5ab62';c.lineWidth=3;c.stroke(rails);
    }
    if(!f.broken && !f.blocked && !f.rubble && f.upper)
      shape(c,'M16 -1l24-18 3 4L19 3Z',wood,grain,1.5);
    if(f.rubble) pile(c,0,2,.92);
    if(f.broken && f.lower) pile(c,10,166,.58);
  }
}

function barricade(c:Brush,f:Face) {
  if(f.slab) {
    for(let i=0;i<3;i++) {
      c.save();c.translate(-12+12*i,1);c.rotate(i===1?.08:-.07);
      shape(c,'M-5 -5H5V7H-5Z',wood,grain,1);c.restore();
    }
    shape(c,'M-21 -7l42 2v4l-42-2Z',wood,grain,1);
  } else planks(c,f.side);
}

export class Openings {
  private images:Phaser.GameObjects.Image[]=[];
  private used=0;
  constructor(private scene:Phaser.Scene) {}
  begin(){this.used=0;}
  draw(edge:Edge,first:Room,last:Room,x:number,y:number,side:number,jolt:number) {
    const lit=first.knowledge==='cleared', farLit=last.knowledge==='cleared';
    const known=(r:Room)=>r.knowledge!=='unknown' && !r.sealed;
    const f:Face={slab:first.row!==last.row,upper:known(first),lower:known(last),
      frame:edge.passage?'#65cdc1':lit || farLit?'#a6b4ce':'#657188',
      broken:!!edge.brokenThrough,blocked:!!edge.barricade,rubble:!!edge.obstacle,side:edge.barricade?side:0,
      spill:!edge.obstacle && !edge.barricade && known(first) && known(last) && lit!==farLit?(lit?1:-1):0};
    const key='opening:'+Object.values(f).join('/');
    this.sprite(key,x,y,c=>opening(c,f));
    if(f.blocked) this.sprite('boards:'+f.slab+'/'+side,x+(f.slab?0:jolt),y+(f.slab?jolt:0),c=>barricade(c,f));
  }
  private sprite(key:string,x:number,y:number,paint:(c:Brush)=>void) {
    if(!this.scene.textures.exists(key)){
      const tex=this.scene.textures.createCanvas(key,164*2,244*2)!;
      const c=tex.context;c.scale(2,2);c.translate(82,74);
      c.lineJoin='round';c.lineCap='round';paint(c);tex.refresh();
    }
    const img=this.images[this.used]??this.scene.add.image(0,0,key).setDepth(2);
    this.images[this.used++]=img;
    img.setTexture(key).setDisplaySize(164,244).setOrigin(.5,74/244).setPosition(x,y).setVisible(true);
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
