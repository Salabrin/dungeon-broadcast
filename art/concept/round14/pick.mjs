// The same five rectangles of the native art in all three columns.
import {png,render} from '../round5/canvas.mjs';
import {readFileSync} from 'node:fs';
const here='../round14/';
const rooms=['af1','ag1','ag2'].map((id,i)=>({id,src:png((i?here:'../round13/')+'source/'+id+'.png')}));
await render([{file:here+'pick-kit7.png',rooms}],async({rooms})=>{
  const cuts=[
    ['Pier and springing',1232,51,244],
    ['Window and light shaft',187,144,346],
    ['Barred gate',560,628,250],
    ['Deck edge',198,531,202],
    ['Near hook',12,10,347]
  ];
  const margin=46,gap=34,w=1188,width=2*margin+3*w+2*gap;
  const y0=246+w/2,height=y0+cuts.reduce((sum,r)=>sum+r[3]*3+94,0)+margin;
  const c=Object.assign(document.createElement('canvas'),{width,height}).getContext('2d');
  c.fillStyle='#10151e';c.fillRect(0,0,width,height);
  const ink='#f8ecdb',amber='#ffbf7c',fog='#b6cbdd';
  function title(str,x,y,size,col=ink,right=false,font='Arial'){
    c.font='bold '+size+'px '+font;c.fillStyle=col;c.textAlign=right?'right':'left';c.fillText(str,x,y);
  }
  title('The clan hall',margin,95,80,ink,false,'Georgia');
  title('ART.C1      /      THE SAME FOUR BAYS      /      14',width-margin,87,37,amber,true);
  c.fillStyle='#415162';c.fillRect(margin,138,width-2*margin,2);
  for(const [i,{id,src}] of rooms.entries()){
    const x=margin+i*(w+gap),im=new Image();im.src=src;await im.decode();
    const name=id.toUpperCase(),accent=i?amber:fog;
    title(name,x,214,53,accent);
    title(['Front elevation','Relief and air','View from above'][i],x+149,214,48);
    c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(im,x,246,w,w/2);
    let y=y0;
    c.imageSmoothingEnabled=false;
    for(const [label,l,t,h] of cuts){
      title(label,x,y+65,40);
      title(name+'     /     3×',x+w,y+65,34,accent,true);
      c.drawImage(im,l,t,w/3,h,x,y+94,w,h*3);y+=94+h*3;
    }
  }
  return c.canvas.toDataURL().split(',')[1];
});
await render([{file:here+'checks/preview.png',src:png(here+'pick-kit7.png')}],async({src})=>{
  const im=new Image();im.src=src;await im.decode();
  const c=Object.assign(document.createElement('canvas'),{width:1650,height:Math.round(1650*im.height/im.width)}).getContext('2d');
  c.imageSmoothingQuality='high';c.drawImage(im,0,0,c.canvas.width,c.canvas.height);
  return c.canvas.toDataURL().split(',')[1];
});
// Read the delivered ANMF payloads and inspect them after compression.
function frames(id){
  const data=readFileSync(new URL('loop-'+id+'.webp',import.meta.url)),images=[];
  for(let i=12;i<data.length;){
    const n=data.readUInt32LE(i+4);
    if(data.toString('ascii',i,i+4)==='ANMF'){
      const img=data.subarray(i+24,i+8+n),hdr=Buffer.from('RIFF    WEBP');
      hdr.writeUInt32LE(img.length+4,4);
      images.push('data:image/webp;base64,'+Buffer.concat([hdr,img]).toString('base64'));
    }
    i+=8+n+n%2;
  }
  return [0,images.length/4,images.length*3/4].map(i=>images[i]);
}
await render(['ag1','ag2'].map(id=>({file:here+'checks/motion-'+id+'.png',images:frames(id)})),async({images})=>{
  const c=Object.assign(document.createElement('canvas'),{width:1200,height:2070}).getContext('2d');
  c.fillStyle='#10151e';c.fillRect(0,0,1200,2070);
  for(const [i,src] of images.entries()){
    const im=new Image();im.src=src;await im.decode();c.drawImage(im,0,690*i);
  }
  return c.canvas.toDataURL().split(',')[1];
});
