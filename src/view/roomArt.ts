import {hoverArt} from './hoverArt';
import type * as Phaser from 'phaser';
import type { Family } from '../sim/content';

// All coordinates are in map units. Change a part, its ink, or its placement here.
type Part = [path:string, fill:string, stroke?:string, width?:number, dx?:number];
type Kit = {wall:string; masonry:Part[]; props:Part[]; dressing?:Part[]; propOffset?:number};
const brick = Array.from({length:4},(_,i):Part => {
  const y=16+i*28, offset=i%2*26;
  return [`M4 ${y}h222 m-222 0 `+Array.from({length:4},(_,j)=>`M${20+offset+j*52} ${y}v26`).join(' '),'','#603f38',2];
});
const ribs = (color:string, gap:number):Part[] => Array.from({length:Math.floor(210/gap)+1},(_,i) =>
  [`M${8+i*gap} 4v130`,'',color,3]);
const kits: Record<Family,Kit> = {
  water:{wall:'#213b42',masonry:[['M4 31h222M4 70h222M4 104h222','','#32515a']],props:[
    ['M16 14h116v25h62v36','','#162c32',13],['M16 14h116v25h62v36','','#65949a',8],
    ['M118 86q40-16 82 0v22q-40 18-82 0z','#304d59','#80aeb1',3],
    ['M118 86q40 14 82 0-40-14-82 0z','#6dadb9'],
    ['M140 40a11 11 0 1 0 22 0a11 11 0 1 0 -22 0M151 31v18m-9-9h18','','#c0a077',3],
  ]},
  stores:{wall:'#3e362d',masonry:ribs('#514638',44),props:[
    ['M22 36h180v5H22z M22 76h180v5H22z M26 36v71h5V36z M195 36v71h5V36z','#b09068'],
  ],dressing:[
    ['M36 17h27v18H36z M70 23h33v12H70z M130 47h26v27h-26z M159 56h25v18h-25z','#826849','#bd9973'],
    ['M41 19l17 13m75 18 19 21 M79 29h12','','#d2b38c'],
  ]},
  living:{wall:'#343443',masonry:ribs('#464454',30),props:[
    ['M108 55v61m88-65v65M108 79h88','','#ac937a',5],
    ['M111 62h82v15h-82z','#ab8c77'],['M115 60q4-9 22-3v9h-22z','#d0b9a1'],
    ['M142 60h47v18h-47z','#6b8796'],['M25 21v13m-9 14 4-14h10l5 14z','#bf9c62','#d1bd87'],
  ]},
  work:{wall:'#283737',masonry:[['M12 28h205M12 32h205','','#465653']],props:[
    ['M118 36v15l-6 6 4 5 9-9V36 M147 36v22m-8-23h18v7h-18z M175 36v18l-6 13 10 2 4-14V36','#a3aaa0','#7a8d87',2],
    ['M91 76h110v8H91z M98 84h8v30h-8z M183 84h8v30h-8z','#a58a68'],
    ['M111 66h23V55h7v21h-30z','#83908b'],['M118 96h42v8h-42z','#596865'],
  ]},
  holding:{wall:'#302f39',masonry:[['M5 37h220M5 86h220','','#48444c']],props:[
    ['M112 20h81v93h-81z','#191c24','#797984',4],
    ['M125 21v91m16-91v91m16-91v91m16-91v91m14-91v91M114 49h76M114 90h76','','#727481',4],
    ['M165 55h13v18h-13z','#bb9f69'],['M171 61v5','','#292930',3],
  ]},
  fire:{propOffset:61,wall:'#412d2c',masonry:brick,props:[
    ['M74 4h13v52H74z M55 50h42l12 24v40H43V74z','#272426','#a0755c',3],
    ['M53 99V82q22-33 45 0v17z','#71382c','#c08a55',3],
    ['M61 96q-4-9 4-19l4 8 9-18 4 15 6-7 4 21z','#eea454'],
    ['M40 112h71v5H40z','#b18c70'],
  ]},
};
const shapes:Record<string,{w:number;h:number;parts:Part[]}>={};
// Bake neutral inks once. Shelves identify a storeroom even with all boxes hidden.
function fogInk(ink:string) {
  if(!ink) return ink;
  const rgb=parseInt(ink.slice(1),16);
  const grey=Math.round(16+.85*(.2126*(rgb>>16)+.7152*((rgb>>8)&255)+.0722*(rgb&255)));
  return 'rgb('+[grey,grey,grey].join(',')+')';
}
for(const [family,kit] of Object.entries(kits)) {
  const terrain:Part[]=[['M2 2H228V140H2z',kit.wall],...kit.masonry,
    ...kit.props.map(([path,fill,stroke,width]):Part=>[path,fill,stroke,width,kit.propOffset])];
  shapes[family]={w:230,h:142,parts:[...terrain,...(kit.dressing ?? [])]};
  shapes['fog-'+family]={w:230,h:142,parts:terrain.map(([path,fill,stroke,width,dx])=>
    [path,fogInk(fill),stroke && fogInk(stroke),width,dx])};
}

const box='#a17e50', rim='#dcc098', metal='#8296a1';
const containers:Record<string,[Part[],Part[]]> = {
  crate:[[['M2 9h24v18H2z',box,rim],['M4 11l20 14m0-14L4 25','',rim]],
         [['M3 16h22v10H3z','#544734','#928373'],['M2 12l20-8','','#c3a782',3]]],
  sack:[[['M11 7l-4-4h13l-3 5q17 21-4 20Q-3 28 11 7z','#b29c73','#d7bf95'],['M10 9h8','','#52412f']],
        [['M2 25q4-8 14-6l6-3 4 4-6 3q-12 6-18 2z','#74644e','#a89983']]],
  barrel:[[['M6 4q9-3 17 0 5 13 0 22-9 3-17 0-4-13 0-22z','#986a40',rim],['M5 10h19M5 21h19','',metal,3]],
          [['M5 15h19v10q-9 5-19 0z','#66553e','#998772'],['M4 15q10-6 21 0-9 5-21 0z','#25282a','#a59682']]],
  locker:[[['M5 1h18v26H5z','#566976',metal],['M9 6h10M9 10h10m-1 6v4','','#bec6c1']],
          [['M5 2h17v25H5z','#232d33','#89949a'],['M22 2l5 4v22l-5-2z','#61727c',metal]]],
};
export const containerTypes=Object.keys(containers);
for(const [key,[closed,open]] of Object.entries(containers)){
  shapes[key]={w:30,h:30,parts:closed};
  shapes[key+'-open']={w:30,h:30,parts:open};
}
const marks:Record<string,Part[]> = {
  glint:[['M16 0l3 11 10 4-10 3-3 12-4-12-10-3 10-4z','#ffe3a0']],
  web:[['M2 3q5 11 22 11M2 3q3 13 13 22M2 3l23 3M5 9q4-3 9-3M9 17q5-6 12-6','','#a9b4b0',1.6]],
  way:[['M2 6l7 9-7 9m10-18 7 9-7 9m10-18 7 9-7 9','','#f5ce75',3]],
  shimmer:[['M10 2q-9 8-1 15t-2 12m12-28q-8 7-2 15t-1 13m10-22q-5 6-1 11','','#99e8df',2.6]],
  searched:[['M5 17l6 5 13-13','','#95afad',3]],
  silhouette:[['M2 26q-2-10 5-15l-1-7 7 4q11-4 13 8l3 10z','#151c25','#94a0b0',1.8]],
};
for(const [key,parts] of Object.entries(marks)) shapes[key]={w:32,h:32,parts};
shapes.tent={w:44,h:34,parts:[['M2 32L22 2l20 30z','#6bb682'],['M16 32l6-16 6 16z','#28303d']]};
shapes['tent-canopy']={w:44,h:56,parts:[['M2 54L22 2l20 52z','#6bb682'],['M13 54l9-28 9 28z','#28303d']]};
shapes.bare={w:24,h:10,parts:[['M1 7a11 2 0 1 0 22 0a11 2 0 1 0-22 0','#857867'],['M5 5q2-3 5 0t-5 0M16 6q1-2 3 0t-3 0','#b3a18b']]};
shapes['stone-face']={w:16,h:40,parts:[['M4 2l9 1-1 11-8 1zM3 17l9-1 2 9-10 1zM4 28l9-1-1 11H3z','#39414c','#59657a',1]]};
shapes.crack={w:22,h:40,parts:[['M10 2l3 8-5 6 5 9-4 11','','#d6dbe4',1.4],['M13 10l5-5M8 16l-6 5','','#9ca9bc',1.5]]};
for(const [name,fill,line] of [['gate','#39415a','#8b94a8'],['gate-open','#f0d58a','#f0b64a'],['gate-grey','#424242','#909090']])
  shapes[name]={w:40,h:62,parts:[['M2 60V20a18 18 0 0 1 36 0v40z',fill,line]]};
for (const [tone,fill,edge] of [['bright','#845612','#ffe8a6'],['dim','#39414e','#aeb7c3'],['air','#384b61','#dce7ec']]) {
  for(let face=1;face<=20;face++) shapes['die-'+tone+'-'+face]={w:32,h:34,parts:[
    ['M16 1L30 8v17L16 33 2 25V8Z',fill,edge,1.8],
    ['M16 1L6 10l10 18 10-18ZM2 8l4 2h20l4-2M2 25l14 3 14-3M16 28v5','',edge,.75],
  ]};
}
export class RoomArt {
  private images:Phaser.GameObjects.Image[]=[];
  private used=0;
  constructor(private scene:Phaser.Scene) {
    for(const [name,{w,h,parts}] of Object.entries(shapes)) {
      const texture=scene.textures.createCanvas('kit:'+name,w*2,h*2)!;
      const ctx=texture.context;
      ctx.scale(2,2);ctx.lineJoin='round';ctx.lineCap='round';
      for(const [path,fill,stroke,width,dx=0] of parts) {
        ctx.save();ctx.translate(dx,0);
        const p=new Path2D(path);
        if(fill){ctx.fillStyle=fill;ctx.fill(p);}
        if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width??2;ctx.stroke(p);}
        ctx.restore();
      }
      if(name.startsWith('die-')) {
        ctx.font='bold 14px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
        ctx.lineWidth=3;ctx.strokeStyle='#232832';ctx.fillStyle='#fff';
        ctx.strokeText(name.split('-')[2],16,16);ctx.fillText(name.split('-')[2],16,16);
      }
      texture.refresh();
    }
  }
  backdrop(key:string,x:number,y:number,w:number,h:number,alpha:number) {
    this.draw(key,x,y,alpha);
    this.images[this.used-1].setDisplaySize(w,h);
  }
  begin(){this.used=0;}
  draw(key:string,x:number,y:number,alpha=1,angle=0,depth=1,hover=0,grow=true){
    const shape=shapes[key];
    if(!shape) return;
    const img=this.images[this.used]??this.scene.add.image(0,0,'kit:'+key).setDepth(1);
    this.images[this.used++]=img;
    if(img.depth!==depth) img.setDepth(depth);
    hoverArt(this.scene,img,'kit:'+key,shape.w,shape.h,hover,grow);
    img.setPosition(x,y).setAlpha(alpha).setAngle(angle).setVisible(true);
  }
  end(){for(let i=this.used;i<this.images.length;i++) this.images[i]!.setVisible(false);}
}
