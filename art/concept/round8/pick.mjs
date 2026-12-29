// Node 24. Run layers.mjs before this script to rebuild AA1.
// The four scores come from the actual pictures, before captions or resampling.
import { join } from 'node:path';
import { readdirSync, mkdirSync } from 'node:fs';
import { png, render } from '../round5/canvas.mjs';
import { measure, numbers, windowCheck } from './measure.mjs';
import { plan } from '../round7/values.mjs';

const here='../round8/';
const picked=[
  ['aa1','Built from layers','Find the cooks under the bell lamp, then the patched window.','Stone hall   /   Round 4'],
  ['aa2b','Edited hall','Find the pot between the squatters, then the wheel window.','Clan hall   /   Round 6'],
  ['aa3','Fresh painting','Find the bread table, then the bunk in the daylight.','Y-C   /   Round 7']
];
const prior=[
  ['aa1-first','AA1   /   Wall 1'],['aa1-second','AA1   /   Wall 2'],
  ['aa1-third','AA1   /   Before floor fix'],['aa2','AA2   /   First edit'],
  ['aa3b','AA3   /   Second painting'],['aa3c','AA3   /   Third painting']
];
const refs=['../round4/source/m3-v3.png','../round6/source/x2-v4.png','../round7/source/yc.png'];
const file=id=>'source/'+id+'.png';
const files=[...refs,'../round6/source/w1.png','../round6/source/w2-v3.png','../round6/source/v1.png',
  '../round6/layout/plan-x2.png','../round7/layout/values-x2.png',
  ...readdirSync(join(import.meta.dirname,'source')).filter(n=>n.endsWith('.png')).sort().map(n=>'source/'+n)];
const run=files=>measure(files.map(f=>join(import.meta.dirname,f)));
const report=(name,d)=>console.log([name,...numbers(d),windowCheck(d)].join('  '));
const readings=await run(files);
const info=Object.fromEntries(files.map((name,i)=>{
  const d=readings[i];
  report(name,d);
  return [name,{stats:numbers(d),status:windowCheck(d)}];
}));
mkdirSync(join(import.meta.dirname,'checks'),{recursive:true});
const checks=picked.map((_,i)=>'checks/check-aa'+(i+1)+'.png');
const load=f=>png(here+f);
await render(picked.map(([id],i)=>({file:here+checks[i],art:load(file(id)),...plan})),overlay);
const board='pick-rooms.png';
await render([{
  file:here+board,width:2592,height:3540,
  rows:picked.map(([id,label,eye,ref],i)=>({
    label,eye,ref,...info[file(id)],refStats:info[refs[i]].stats
  })),
  prior:prior.map(([id,label])=>({label,...info[file(id)]})),
  images:[...picked.flatMap(([id],i)=>[load(file(id)),load(checks[i]),load(refs[i])]),
    ...prior.map(([id])=>load(file(id)))]
}],compose);
// A lighter review copy for readers who cannot preview the full-size PNG.
const preview='checks/preview.png';
await render([{file:here+preview,src:load(board)}],async ({src})=>{
  const im=new Image(); im.src=src; await im.decode();
  const small=await createImageBitmap(im,{resizeWidth:1296,resizeHeight:1770,resizeQuality:'high'});
  const canvas=Object.assign(document.createElement('canvas'),{width:small.width,height:small.height});
  canvas.getContext('2d').drawImage(small,0,0);
  small.close();
  return canvas.toDataURL().split(',')[1];
});
const outputs=[...checks,board,preview];
(await run(outputs)).forEach((d,i)=>report(outputs[i],d));

// Same cyan walk, pink openings and diagonal guide as round 6, in plan pixels.
async function overlay({art,width,height,lo,mid,bridge,ground,first,last,door,top,stair,half,steps}) {
  const c=Object.assign(document.createElement('canvas'),{width,height}).getContext('2d');
  const img=new Image();
  img.src=art; await img.decode();
  c.drawImage(img,0,0,width,height);
  function line(x,y,u,v,thick=3) {
    c.lineWidth=thick;
    c.beginPath(); c.moveTo(x,y); c.lineTo(u,v); c.stroke();
  }
  c.strokeStyle='#10ffec';
  for(const [edge,cut] of [[ground],[lo],[mid,first],[bridge,last]]) {
    const {x,u,y}=edge;
    if(cut) {
      line(x,y,cut.x-half-1,y);
      line(cut.x+half+1,y,u,y);
    } else line(x,y,u,y);
  }
  const {x,y,u,v}=stair;
  line(x,y,u,v,1);
  const dx=(u-x)/steps,dy=(v-y)/steps;
  for(let i=0;i<steps;i++) {
    const a=x+i*dx,b=y+i*dy;
    line(a,b,a,b+dy,2); line(a,b+dy,a+dx,b+dy,2);
  }
  c.strokeStyle='#ff60c6';
  c.lineWidth=3;
  c.strokeRect(door.x,top,door.u-door.x,door.y-top);
  for(const {x,y,v} of [first,last]) {
    for(const a of [x-half,x+half]) line(a,y,a,v);
    for(let j=0;j<8;j++) {
      const rung=y+(j+.5)*(v-y)/8;
      line(x-half,rung,x+half,rung,2);
    }
  }
  return c.canvas.toDataURL().split(',')[1];
}
async function compose({rows,prior,width,height,images}) {
  const art=await Promise.all(images.map(async src=>{
    const im=new Image(); im.src=src; await im.decode(); return im;
  }));
  const canvas=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h}).getContext('2d',{willReadFrequently:true});
  const c=canvas(width,height);
  const paper='#f3eee4', ink='#242531', red='#993820';
  c.imageSmoothingQuality='high';
  function fill(x,y,w,h,col) { c.fillStyle=col; c.fillRect(x,y,w,h); }
  function text(s,x,y,sz=22,col=ink,align='left',font='Arial') {
    c.fillStyle=col; c.font='bold '+sz+'px '+font; c.textAlign=align;
    c.fillText(s,x,y);
  }
  function line(x,y,u,v,col=ink,w=2) {
    c.strokeStyle=col; c.lineWidth=w; c.beginPath(); c.moveTo(x,y); c.lineTo(u,v); c.stroke();
  }
  fill(0,0,width,height,paper);
  text('AA',40,66,49,red,'left','Georgia');
  text('West end of the clan hall',154,66,51,ink,'left','Georgia');
  text('DUNGEON BROADCAST     /     ART.C1     /     ROUND 8',width-40,36,18,red,'right');
  text('Quiet   10–35%       Busy   40–65%       Black   ≤ 25%       Mirror   ≤ 0.600',width-40,70,23,ink,'right');
  line(40,97,width-40,97);
  const compact=stats=>stats.join('     /     ');
  const statusColor=s=>s==='in range'?'#266452':red;
  let y=190;
  rows.forEach(({label,eye,ref,stats,status,refStats},i)=>{
    const [room,check,old]=art.slice(3*i,3*i+3);
    if(room.width!==2*room.height) throw Error('Expected 2:1 room');
    const h=room.height, x=40, cx=x+room.width+(width-80-room.width)/2;
    text('AA'+(i+1),x,y-43,35,red);
    text(label,x+102,y-43,35,ink,'left','Georgia');
    text(eye,x,y-13,21);
    text(['Quiet','Busy','Black','Mirror'].map((name,j)=>name+'   '+stats[j]).join('       '),
      x+room.width,y-43,26,ink,'right');
    text(status,x+room.width,y-13,22,statusColor(status),'right');
    c.drawImage(room,x,y);
    function centre(im,w,top) {
      c.drawImage(im,cx-w/2,top,w,im.height*w/im.width);
    }
    text('¼ size',cx,y-13,21,ink,'center');
    centre(room,room.width/4,y);
    const checkTop=y+Math.ceil(h/4)+51;
    text('Walks',cx-45,checkTop-13,20,'#007775','right');
    text('Ladders and door',cx+25,checkTop-13,20,'#a92c78');
    line(cx-155,checkTop-20,cx-120,checkTop-20,'#00ad9e',6);
    line(cx-19,checkTop-20,cx+14,checkTop-20,'#ff60c6',6);
    centre(check,576,checkTop);
    const w=i===0?417:490, refTop=y+h-34-w*old.height/old.width;
    line(cx-262,refTop-54,cx+262,refTop-54,'#aba99d',1);
    text(ref,cx,refTop-16,22,red,'center');
    centre(old,w,refTop);
    text(compact(refStats),cx,y+h-6,19,ink,'center');
    line(x,y+h+15,width-40,y+h+15);
    y+=h+90;
  });
  text('Earlier attempts',40,3169,30,red,'left','Georgia');
  text('Figures below each picture and reference read left to right     /     Quiet     /     Busy     /     Black     /     Mirror',
    width-40,3169,21,ink,'right');
  prior.forEach(({label,stats,status},i)=>{
    const x=40+i*422;
    text(label,x,3210,22);
    c.drawImage(art[9+i],x,3225,402,201);
    text(compact(stats),x,3460,19);
    text(status,x,3490,19,statusColor(status));
  });
  return c.canvas.toDataURL().split(',')[1];
}
