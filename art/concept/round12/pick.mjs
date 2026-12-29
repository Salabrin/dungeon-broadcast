// The three views are native pixels. Both crops in each row are from that
// exact final PNG, including the room light. No alternate detail drawings.
import {png,render} from '../round5/canvas.mjs';
const here='../round12/';
const rooms=['ae1','ae1-b','ae2'].map(id=>({id,src:png(here+'source/'+id+'.png')}));
await render([{file:here+'pick-kit4.png',rooms}],async({rooms})=>{
  const width=2952,height=3192;
  const c=Object.assign(document.createElement('canvas'),{width,height}).getContext('2d');
  const paper='#10141d',panel='#151925',gold='#efbc7d',pale='#f2ebdc',grey='#acb9c9';
  const box=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h);};
  function text(t,x,y,size,colour=pale,weight=500,family='Arial'){
    c.fillStyle=colour;c.font=weight+' '+size+'px '+family;c.fillText(t,x,y);
  }
  box(0,0,width,height,paper);
  text('STONE   /   TIMBER',54,83,62,pale,700,'Georgia');
  text('ART.C1      /      ROOM STUDIES',2250,74,26,gold,700);
  text('12',2860,74,26,gold,700);
  text('Two hall finishes under the same light. The barracks uses the grey stone.',58,139,32,grey);
  const X=2278;
  for(const [i,{id,src}] of rooms.entries()){
    const hall=i<2,im=new Image();im.src=src;await im.decode();
    const y=182+1058*i;
    box(54,y,width-108,2,'#4c5562');
    text(id.toUpperCase(),55,y+56,39,gold,700);
    text(hall?'Clan hall':'Barracks',219,y+56,39,pale,700);
    text(i===1?'Blue stone':'Grey stone',508,y+55,34,grey);
    text('LADDER HEAD',X,y+53,25,gold,700);
    const h=im.height,t=y+76;
    box(54,t,2172,h,panel);c.drawImage(im,54+(2172-im.width)/2,t);
    // Compare equal locations between the two hall variants.
    const crop=(u,v,cy)=>{
      const W=600,H=(h-76)/2;
      c.drawImage(im,u-W/6,v-H/6,W/3,H/3,X,cy,W,H);
    };
    crop(hall?801:618,hall?480:335,t);
    text('WALL',X,t+h/2+16,25,gold,700);
    crop(hall?1375:1746,hall?471:503,t+h/2+38);
  }
  text('Main views at native size     /     Details at 3×',54,3157,27,grey);
  return c.canvas.toDataURL().split(',')[1];
});
await render([{file:here+'checks/preview.png',src:png(here+'pick-kit4.png')}],async({src})=>{
  const im=new Image();im.src=src;await im.decode();
  const c=Object.assign(document.createElement('canvas'),{width:im.width/2,height:im.height/2}).getContext('2d');
  c.imageSmoothingQuality='high';c.drawImage(im,0,0,im.width/2,im.height/2);
  return c.canvas.toDataURL().split(',')[1];
});
