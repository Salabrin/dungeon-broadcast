// The old picture is read as published. Native sources remain in their rounds.
import {png,render} from '../round5/canvas.mjs';
import {readFileSync} from 'node:fs';
const read=name=>JSON.parse(readFileSync(new URL('checks/'+name+'.json',import.meta.url)));
const here='../round13/';
const rooms=['ae1','af1','af2'].map(id=>{
  const old=id==='ae1';
  const scene=old?JSON.parse(readFileSync(new URL('../round12/checks/ae1.json',import.meta.url))).scene:read(id).scene;
  const piers=scene.parts.filter(p=>p.kind==='pier');
  const pier=piers[old?1:(piers.length-1)/2];
  const cx=Math.round(scene.ox+scene.scale*(pier.x+pier.w/2));
  const cy=Math.round(scene.oy+scene.scale*pier.y);
  const centres=piers.map(p=>p.x+p.w/2);
  const spans=centres.slice(1).map((x,i)=>x-centres[i]);
  return {id,cx,cy,spans,src:png((old?'../round12/':here)+'source/'+id+'.png')};
});
await render([{file:here+'pick-kit5.png',rooms}],async({rooms})=>{
  const W=1440,margin=56,gutter=40,width=2*margin+W*3+gutter*2,height=1620;
  const c=Object.assign(document.createElement('canvas'),{width,height}).getContext('2d');
  const base='#10151e',ink='#f6ead8',gold='#f2b873',grey='#afbfd0',line='#455062';
  const box=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
  const label=(s,x,y,px,color=ink,bold=false,face='Arial',align='left')=>{
    c.textAlign=align;c.font=(bold?'bold ':'')+px+'px '+face;c.fillStyle=color;c.fillText(s,x,y);
  };
  box(0,0,width,height,base);
  label('The clan hall',margin,97,83,ink,true,'Georgia');
  label('24.07 steps between the end piers',margin+607,94,45,grey);
  label('ART.C1      /      ROOM STUDIES      /      13',width-margin,90,34,gold,true,'Arial','right');
  box(margin,148,width-2*margin,2,line);
  for(const [i,{src,cx,cy,id,spans}] of rooms.entries()){
    const x=margin+i*(W+gutter),im=new Image();im.src=src;await im.decode();
    label(id.toUpperCase(),x,229,54,i?gold:grey,true);
    label(['Previous hall','Four equal bays','Six equal bays'][i],x+148,229,50,ink,true);
    const lengths=i?spans[0].toFixed(4)+' steps each':spans.map(p=>p.toFixed(2)).join('    /    ')+' steps';
    label(lengths,x+W-6,226,36,grey,false,'Arial','right');
    c.imageSmoothingQuality='high';
    c.drawImage(im,x,268,W,W/2);
    box(x,1017,W,2,line);
    label(i?'CENTRE PIER':'SECOND PIER',x,1083,32,i?gold:grey,true);
    label('Springing at 3×',x+W,1083,35,grey,false,'Arial','right');
    // Same source magnification and bearing height for direct comparison.
    c.drawImage(im,cx-240,cy-109,480,150,x,1116,W,450);
  }
  return c.canvas.toDataURL().split(',')[1];
});
await render([{file:here+'checks/preview.png',src:png(here+'pick-kit5.png')}],async({src})=>{
  const im=new Image();im.src=src;await im.decode();
  const c=Object.assign(document.createElement('canvas'),{width:1880,height:Math.round(1880*im.height/im.width)}).getContext('2d');
  c.imageSmoothingQuality='high';c.drawImage(im,0,0,c.canvas.width,c.canvas.height);
  return c.canvas.toDataURL().split(',')[1];
});
