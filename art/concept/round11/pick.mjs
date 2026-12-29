// Build after checks.mjs. Native rooms, quarter views, measured checks and
// comparison references. The reduced copy is for fitting the board to a screen.
import {png,render} from '../round5/canvas.mjs';
import {readFileSync} from 'node:fs';
const here='../round11/';
const read=name=>JSON.parse(readFileSync(new URL('checks/'+name+'.json',import.meta.url)));
const measures=read('measurements');
const kit=['springers','weather','oakwall','ash'];
const ids=['ad1','ac1','ad2','ac2'];
const art=Object.fromEntries([...kit,...ids].map(id=>[id,png(
  (id.startsWith('ac')?'../round10/':here)+'source/'+id+'.png')]));
const counts=['ad1','ad2'].map(id=>{
  const {audit,tests}=read(id);
  return (audit.good-audit.contacts)+' joints    +    '+audit.contacts+' contacts       /       '+
    tests.good+' placement checks       /       '+(audit.bad+tests.bad)+' flagged';
});
await render([{file:here+'pick-kit3.png',measures,kit,ids,art,counts}],board);
await render([{file:here+'checks/preview.png',src:png(here+'pick-kit3.png')}],async({src})=>{
  const im=new Image();im.src=src;await im.decode();
  const c=Object.assign(document.createElement('canvas'),{width:im.width/3,height:im.height/3}).getContext('2d',{willReadFrequently:true});
  c.imageSmoothingQuality='high';c.drawImage(im,0,0,im.width/3,im.height/3);
  return c.canvas.toDataURL().split(',')[1];
});

async function board({measures,kit,ids,art,counts}){
  const width=4548,height=3276;
  const c=Object.assign(document.createElement('canvas'),{width,height}).getContext('2d',{willReadFrequently:true});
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
  text('ART.C1     /     11',66,79,33,gold,'Arial',700);
  text('The clan hall and barracks',420,86,72,ink,'Georgia',700);
  text('Four new sheets     /     Four planes under one light     /     Two rooms on the same plans',4482,78,36,grey,'Arial',400,'right');
  const names=['Ribs for different spans','Windows and barred gate','Wall and floor joinery','Stone and weathered timber'];
  for(const [i,id] of kit.entries()){
    const x=66+927*i;
    await photo(art[id],x,132,880,474);
    text('0'+(i+1),x+84,651,29,gold,'Arial',700);
    text(names[i],x+149,651,32,ink);
  }
  box(3792,132,690,474,panel);
  text('WHERE TO LOOK',3821,196,31,gold,'Arial',700);
  for(const [j,line] of [
    '01   Hooks over whole timbers',
    '02   Banner pins below the rib',
    '03   Gate beyond the last stair',
    '04   Snow between the shutters',
    '05   Grey oak and stone table legs'
  ].entries())text(line,3821,272+j*69,34,ink);
  const titles=['West end of the clan hall','Barracks, upper two storeys'];
  const notes=[
    'The two climbs end on whole timbers. The gate sits on the axis of the last narrow bay.',
    'The window looks out on snow. The stone hatch keeps its lid and opening.',
    'The stair cuts across the gate. Both ladder slots interrupt the wooden walks.',
    'The high window shows a floor. The flag rail crosses the stone rib.'
  ];
  for(const [i,id] of ids.entries()){
    const room=i>>1,old=i%2;
    const y=room?2124:696,x=old?2310:66,{height:h,width:w,figures:f}=measures[id];
    box(x,y,2172,2,line);
    text(id.toUpperCase(),x,y+69,44,old?grey:gold,'Arial',700);
    text(titles[room],x+153,y+69,48,ink,'Georgia',700);
    text((old?'ROUND 10     /     REFERENCE':'ROUND 11     /     NEW')+'         '+w+' × '+h+'      1:1',x+2172,y+64,30,old?grey:gold,'Arial',700,'right');
    const v=y+103;
    box(x,v,2172,h,'#0d121d');
    await photo(art[id],x,v,2172,h,true);
    const z=v+h+23,mini=w/4;
    box(x,z,2172,h/4,panel);
    await photo(art[id],old?x:x+2172-mini,z,mini,h/4);
    const left=x+(old?mini:0)+33;
    text('25%',left,z+48,30,old?grey:gold,'Arial',700);
    text('Quiet  '+f[0]+'        Busy  '+f[1]+'        Black  '+f[2]+'        Mirror  '+f[3],left+167,z+48,32,mint,'Arial',700);
    text(notes[room+old*2],left,z+104,31,ink);
    text(old?'Original assembly     /     Round 10':counts[room],left,z+155,28,grey);
  }
  box(66,3180,4416,2,line);
  text('ROOM TARGETS       Quiet 10–35%       /       Busy 40–65%       /       Black 10–25%       /       Mirror ≤ 0.6',66,3242,30,grey);
  text('Concept review      •      AD',4482,3242,31,gold,'Arial',700,'right');
  return c.canvas.toDataURL().split(',')[1];
}
