// Build after checks.mjs. Native rooms, quarter views, measured checks and
// comparison references. The reduced copy is for fitting the board to a screen.
import {png,render} from '../round5/canvas.mjs';
import {readFileSync} from 'node:fs';
const here='../round9/';
const read=name=>JSON.parse(readFileSync(new URL('checks/'+name+'.json',import.meta.url)));
const measures=read('measurements');
const kit=['timber','reveals','irons','returns9','repairs9','returnsill'];
const ids=['ab1','ab2','ab1-u'];
const art=Object.fromEntries([...kit,...ids].map(id=>[id,png(here+'source/'+id+'.png')]));
const refs=[png('../round4/source/m3-v3.png'),png(here+'checks/plan-ab2.png'),png('../round8/source/aa1.png')];
const checks=ids.map(id=>png(here+'checks/joints-'+id+'.png'));
const counts=ids.map(id=>{
  const {audit,aligned,total}=read(id);
  if(!audit)return aligned+' matched    /    '+(total-aligned)+' flagged';
  return (audit.good-audit.contacts)+' joints    +    '+audit.contacts+' contacts    /    '+audit.bad+' bad';
});
await render([{file:here+'pick-kit.png',measures,kit,ids,art,refs,checks,counts}],board);
await render([{file:here+'checks/preview.png',src:png(here+'pick-kit.png')}],async({src})=>{
  const im=new Image();im.src=src;await im.decode();
  const c=Object.assign(document.createElement('canvas'),{width:im.width/2,height:im.height/2}).getContext('2d');
  c.imageSmoothingQuality='high';c.drawImage(im,0,0,im.width/2,im.height/2);
  return c.canvas.toDataURL().split(',')[1];
});

async function board({measures,kit,ids,art,refs,checks,counts}){
  const width=3420,height=3640;
  const c=Object.assign(document.createElement('canvas'),{width,height}).getContext('2d');
  const base='#121925',panel='#192433',line='#3b495b',ink='#f5ecda',grey='#afc1d4',gold='#ffbc70',mint='#8ed7cd';
  const box=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
  const text=(t,x,y,size,color=ink,face='Arial',weight=400,align='left')=>{
    c.font=weight+' '+size+'px '+face;c.fillStyle=color;c.textAlign=align;c.fillText(t,x,y);
  };
  async function photo(src,x,y,w,h,native=false){
    const im=new Image();im.src=src;await im.decode();
    const k=native?1:Math.min(w/im.width,h/im.height);
    const ww=Math.round(im.width*k),hh=Math.round(im.height*k);
    if(ww>w+1||hh>h+1)throw Error('Insufficient space');
    c.imageSmoothingQuality='high';
    c.drawImage(im,x+Math.round((w-ww)/2),y+Math.round((h-hh)/2),ww,hh);
  }
  box(0,0,width,height,base);
  text('ART.C1     /     09',60,73,30,gold,'Arial',700);
  text('One kit for two rooms',362,82,64,ink,'Georgia',700);
  text('Six sheets in even light     /     Four planes     /     One optional repaint',3360,75,31,grey,'Arial',400,'right');
  const names=['Structure','Wall and distance','Fittings','Passages and plaster','Repairs and hatch','Recess and wall marks'];
  for(const [i,id] of kit.entries()){
    const x=60+554*i;
    await photo(art[id],x,126,530,354);
    text('0'+(i+1),x,521,26,gold,'Arial',700);
    text(names[i],x+58,521,28,ink);
  }
  const titles=['West end of the clan hall','Barracks, upper two storeys','One repaint of the hall'];
  const captions=['Round 4    /    Stone hall, material reference','Barracks plan    /    Yellow marks the cut below the frame','Round 8    /    AA1, earlier assembly'];
  const notes=[
    'The stair meets both walks. The short return crowds two hangers against a ladder hook.',
    'The hatch cuts through the slab. The four open passages look narrow seen edge-on.',
    'The light sits better on the pot. The faces and straight chains lose some of their character.'
  ];
  const sub=['JOINTS','JOINTS','LOCAL MATCH ONLY'];
  const X=2280,W=1080;
  for(const [i,id] of ids.entries()){
    const y=[572,1684,2560][i],{height:h,width:w,figures:f}=measures[id];
    box(60,y,3300,2,line);
    text(id.toUpperCase(),60,y+64,39,gold,'Arial',700);
    text(titles[i],249,y+64,47,ink,'Georgia',700);
    text(w+' × '+h+'     /     1:1',2232,y+61,27,grey,'Arial',400,'right');
    text('Quiet  '+f[0]+'       Busy  '+f[1]+'       Black  '+f[2]+'       Mirror  '+f[3],3360,y+60,32,mint,'Arial',700,'right');
    const v=y+92;
    box(60,v,2172,h,'#0d121d');
    await photo(art[id],60,v,2172,h,true);
    text(notes[i],60,v+h+37,26,grey);
    const mini=Math.ceil(h/4);
    const row=i===2?234:mini;
    box(X,v,W,h,panel);
    text('25%',X+14,v+32,22,grey,'Arial',700);
    text(sub[i],X+568,v+32,22,grey,'Arial',700);
    await photo(art[id],X,v+46,Math.round(w/4),mini);
    await photo(checks[i],X+563,v+46,517,row);
    const z=v+row+85;
    text(counts[i],X+14,z,26,mint,'Arial',700);
    text(i===2?'Red marks drift or weak matches':'Green fits within 4 px',X+W-15,z,24,grey,'Arial',400,'right');
    box(X+14,z+22,W-28,2,line);
    text(captions[i],X+14,z+60,26,gold,'Arial',700);
    await photo(refs[i],X+14,z+79,W-28,v+h-z-92);
  }
  box(60,3592,3300,2,line);
  text('TARGETS      Quiet 10–35%     /     Busy 40–65%     /     Black 10–25%     /     Mirror ≤ 0.6',60,3628,25,grey);
  text('Concept review     •     AB',3360,3628,25,gold,'Arial',700,'right');
  return c.canvas.toDataURL().split(',')[1];
}
