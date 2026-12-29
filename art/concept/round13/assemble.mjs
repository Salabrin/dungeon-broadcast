// Node 24. Run from the repository root. Only generated sheets are keyed.
// The connection audit lives in layout.mjs and runs on the same transforms.
import {png} from '../round5/canvas.mjs';
import {build,kit,check} from './layout.mjs';

import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
import puppeteer from 'puppeteer-core';
const here='../round13/';
const stock=['timber','irons','repairs9','vaults','forgings','stonework','joinery'];
const fitted=['weather','oakwall','ash'];
const fresh=['arcade','broad'];
const sources=Object.fromEntries(['slate','rails',...fresh,...stock,...fitted,'w2-v3','v1','v2','tenants'].map(name=>
  [name,png((fresh.includes(name)?here:stock.includes(name)?'../round10/':fitted.includes(name)?
    '../round11/':name==='tenants'?'../round8/':['slate','rails'].includes(name)?'../round12/':'../round6/')+'source/'+name+'.png')]));
const jobs=['af1','af2'].map(id=>{
  const scene=build(id);
  const {good,bad,unsupported,failed,doubles,plan}=check(scene);
  console.log(id,good,'good',bad,'bad',unsupported,'unsupported',failed,'unrooted',doubles,'pier conflicts',plan.filter(p=>!p.ok),'off plan');
  return {file:here+'source/'+id+'.png',scene,sources,kit};
});
// Return the unlit view, receiver IDs and contact samples from the same draw.
const browser=await puppeteer.launch({executablePath:process.env.CHROME??
  (process.platform==='win32'?'C:/Program Files/Google/Chrome/Application/chrome.exe':'/usr/bin/google-chrome')});
try{
  const page=await browser.newPage();
  for(const job of jobs){
    const {bare,unlit,lit,mask,feet,trace}=await page.evaluate(paint,job);
    const {id}=job.scene;
    writeFileSync(join(import.meta.dirname,'checks/trace-'+id+'.json'),JSON.stringify(trace)+'\n');
    for(const [name,b64] of [['checks/bare-'+id,bare],['source/'+id,lit],['checks/unlit-'+id,unlit],['checks/map-'+id,mask]])
      writeFileSync(join(import.meta.dirname,name+'.png'),Buffer.from(b64,'base64'));
    writeFileSync(join(import.meta.dirname,'checks/feet-'+id+'.json'),JSON.stringify(feet,null,2)+'\n');
  }
}finally{await browser.close();}

async function paint({scene,sources,kit}){
  const {width,height,ox,oy,scale:S,parts,top,end,id,lights}=scene;
  const hall=scene.area==='hall';
  const make=(width,height)=>Object.assign(document.createElement('canvas'),{width,height}).getContext('2d',{willReadFrequently:true});
  const planes=Object.fromEntries(['far','wall','structure','front'].map(name=>[name,make(width,height)]));
  for(const ctx of Object.values(planes)){
    ctx.setTransform(S,0,0,S,ox,oy);ctx.imageSmoothingQuality='high';
  }
  let c=planes.far;
  const raw={},feet=[];
  await Promise.all(Object.entries(sources).map(async ([name,url])=>{
    const im=new Image();im.src=url;await im.decode();raw[name]=im;
  }));
  // Source windows only, in sheet pixels. Flood neutral sheet ground, keeping
  // enclosed flecks of paint while opening ladder bays and other large gaps.
  function cut(id,x=0,y=0,w=raw[id].width,h=raw[id].height) {
    const ctx=make(w,h);
    ctx.drawImage(raw[id],-x,-y);
    const p=ctx.getImageData(0,0,w,h);
    const a=p.data;
    let l=w,r=0,t=h,b=0;
    for(let i=0;i<w*h;i++) {
      const j=i*4;
      const d=Math.max(Math.abs(a[j]-128),Math.abs(a[j+1]-128),Math.abs(a[j+2]-128));
      if(d<=16) {a[j+3]=0;continue;}
      const u=i%w,v=Math.floor(i/w);
      l=Math.min(l,u); r=Math.max(r,u); t=Math.min(t,v); b=Math.max(b,v);
    }
    // Small neutral patches surrounded by painted material are part of
    // the painting. Keep them while leaving the gaps between rungs open.
    const queue=new Int32Array(w*h);
    for(let i=0;i<w*h;i++){
      if(a[4*i+3])continue;
      let n=0,edge=false;
      function add(p) {
        if(a[4*p+3]===0) {a[4*p+3]=1;queue[n++]=p;}
      }
      add(i);
      for(let j=0;j<n;j++) {
        const p=queue[j],u=p%w;
        if(!u||u===w-1||p<w||p>=w*(h-1))edge=true;
        if(u)add(p-1);
        if(u<w-1)add(p+1);
        add(p-w); add(p+w);
      }
      if(!edge&&(n<400||['vaults','stonework','arcade','broad','weather','oakwall'].includes(id)||((id==='timber'||id==='repairs9')&&w>720))) for(let j=0;j<n;j++) a[4*queue[j]+3]=255;
    }
    for(let i=3;i<a.length;i+=4) if(a[i]===1)a[i]=0;
    const out=make(r-l+1,b-t+1);
    out.putImageData(p,-l,-t);
    return out.canvas;
  }

  const art={};
  function sheet(name,windows){
    for(const [key,box] of Object.entries(windows))art[key]=cut(name,...box);
  }
  sheet('timber',{
    stone:[20,100,1150,145],deep:[22,294,1148,135],deck:[25,475,1148,142],
    splice:[21,638,1160,182],oak:[20,830,1160,130],
    step:[1199,811,307,85],stepB:[1195,906,312,89]
  });
  sheet('irons',{
    knee0:[41,17,412,353],knee1:[478,22,412,351],knee2:[916,20,414,354],
    plate:[70,400,343,222],shoe:[436,382,285,237],rim:[960,381,339,230],
    lamp:[205,632,365,383],sconce:[740,664,311,330],chain:[1339,0,182,1024]
  });
  sheet('repairs9',{
    long:[704,80,822,161],repair:[704,263,820,168]
  });
  sheet('w2-v3',{
    // Crop before the drawn floor lines. Include all six bunk / bunk-ladder feet.
    bunk:[0,0,580,468],banner:[1148,0,388,486],chest:[674,615,411,337],rack:[1100,495,430,467]
  });
  sheet('tenants',{quilts:[1036,0,500,511],wash:[0,520,571,504],
    kettle:[580,520,509,504],cargo:[1090,520,446,504]});
  sheet('v1',{shears:[0,0,641,793],cook:[652,0,631,793],thief:[1322,0,661,793]});
  sheet('v2',{watch:[50,0,624,793],bell:[695,0,608,793],lock:[1325,0,643,793]});
  const area=(img,x,y,w,h)=>{
    const b=make(w,h);b.drawImage(img,-x,-y);return b.canvas;
  };
  art.spur=area(raw.timber,46,676,799,84);
  sheet('vaults',{
    plinth:[8,811,492,203],
    recess:[495,457,460,554],pocket:[988,696,293,319]
  });
  sheet('forgings',{
    corbel:[11,18,370,416],iron:[385,22,343,408],wedge:[734,21,349,415],
    plate1:[85,439,447,267],plate2:[560,441,448,264],lintel:[30,703,1042,122],
    chain1:[1093,0,130,1019],chain2:[1234,0,136,1019],chain3:[1380,0,143,1019]
  });
  sheet('stonework',{
    trough:[20,32,826,333],hearth:[853,28,674,330],block:[71,409,398,387],
    pot:[540,407,482,388],bucket:[1084,358,364,433],t1:[21,825,492,150],t2:[525,822,499,156],t3:[1030,817,498,170]
  });
  sheet('joinery',{mealTop:[82,155,760,190],seat:[850,373,616,97],crate:[121,633,379,374],bound:[559,628,397,371],cask:[1017,615,370,389]});
  // Only the stone table with its meal and the stone bench survive from
  // these two sheets. No ash timber, grey furniture or wall panelling.
  sheet('ash',{table:[808,756,448,217]});
  sheet('oakwall',{bench:[6,855,430,153],head:[4,286,490,141],
    shutterL:[706,242,236,352],shutterR:[979,240,231,352]});
  sheet('arcade',kit.arcade.cuts);
  art.wide=cut('broad');
  sheet('weather',{
    gate:[7,8,585,1000],snow:[599,56,546,434],frost:[1180,5,325,493]
  });
  art.cap=area(raw.vaults,1325,20,194,68);
  art.post=area(raw.vaults,1357,92,131,822);
  art.string=area(raw.timber,104,836,938,101);
  art.jamb=area(raw.weather,1164,582,106,372);
  art.jambB=area(raw.weather,1374,582,104,369);
  art.slate=area(raw.slate,0,0,raw.slate.width,raw.slate.height);
  sheet('rails',{shortA:[150,115,338,905],shortB:[576,115,357,905],tall:[1050,0,335,1024]});
  const spec=kit.windows[id],pigment=kit.stone[spec.stone].pigment;
  const stock=Object.fromEntries(Object.entries(kit.materialCuts).flatMap(([name,cuts])=>cuts.map(k=>[k,name])));
  // Apply the stone recipe in source space, before compositing furniture or
  // lighting anything. Keep sky, glass, metal and ochre chips in their paint.
  for(const [key,img] of Object.entries(art)){
    const finish=kit.stone.finish[stock[key]];
    if(!finish)continue;
    const ctx=img.getContext('2d'),{width:w,height:h}=img;
    const p=ctx.getImageData(0,0,w,h),a=p.data;
    for(let i=0;i<w*h;i++){
      const j=i*4,r=a[j],g=a[j+1],b=a[j+2];
      if(!a[j+3])continue;
      const u=(i%w)/w,v=Math.floor(i/w)/h;
      if((key==='snow'||key==='frost')&&u>.15&&u<.84&&v<.87&&
        (v>.48||((u-.495)/.345)**2+((v-.48)/.26)**2<1))continue;
      if(key==='gate'&&u>.17&&u<.83&&v<.98&&b-r<10)continue;
      if((key==='jamb'||key==='jambB')&&r>b)continue;
      const light=(r*.299+g*.587+b*.114)*finish;
      const chip=Math.min(.86,Math.max(0,(r-b)/45));
      for(let k=0;k<3;k++)a[j+k]=light*pigment[k]*(1-chip)+a[j+k]*chip;
    }
    ctx.putImageData(p,0,0);
  }
  // Join the original stone supports with the natural oak tops.
  // Both cuts keep their aspect. Record their two materials separately.
  for(const [base,cap,span] of [['table','mealTop',401],['bench','seat',388]]){
    const top=art[cap],legs=art[base];
    const h=span*top.height/top.width;
    const ctx=make(span,Math.ceil(h)+legs.height-2);
    ctx.drawImage(legs,Math.round((span-legs.width)/2),Math.ceil(h)-2);
    ctx.drawImage(top,0,0,span,h);
    art[base]=ctx.canvas;
  }
  art.plateOak=area(raw.oakwall,130,144,1155,58);

  const shadowCache=new Map();
  function ink(img){
    if(!shadowCache.has(img)){
      const b=make(img.width,img.height);
      b.drawImage(img,0,0);b.globalCompositeOperation='source-in';
      b.fillStyle='#0b0c1a';b.fillRect(0,0,img.width,img.height);
      shadowCache.set(img,b.canvas);
    }
    return shadowCache.get(img);
  }
  function box(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h);}
  function region(x,y,w,h,draw){
    c.save();c.beginPath();c.rect(x,y,w,h);c.clip();draw();c.restore();
  }
  // Source pixels to final device pixels. Shadows are projections and are
  // excluded. Cropping a long timber never changes the underlying scale.
  const trace={topsOfFurniture:{table:stock.mealTop,bench:stock.seat},transfers:[],beams:[],ribs:[],rails:[],openings:[],tops:[],stone:spec.stone};
  function transfer(key,img,x,y,w,h,flip=false,alpha=1,shadow=false){
    c.save();c.globalAlpha=alpha;
    c.translate(flip?x+w:x,y);if(flip)c.scale(-1,1);
    c.scale(w/img.width,h/img.height);
    const {a,b,c:v,d,e,f}=c.getTransform();
    const X=[e,e+a*img.width,e+v*img.height,e+a*img.width+v*img.height];
    const Y=[f,f+b*img.width,f+d*img.height,f+b*img.width+d*img.height];
    if(!shadow)trace.transfers.push({key,material:stock[key],matrix:[a,b,v,d],box:[
      (Math.min(...X)-ox)/S,(Math.min(...Y)-oy)/S,(Math.max(...X)-ox)/S,(Math.max(...Y)-oy)/S]});
    c.drawImage(shadow?ink(img):img,0,0);c.restore();
  }
  function put(key,x,y,w,h,flip=false,alpha=1,shadow=false,mode='contain'){
    const img=art[key];
    const k=(mode==='cover'?Math.max:Math.min)(w/img.width,h/img.height);
    const W=k*img.width,H=k*img.height;
    const paint=()=>transfer(key,img,x+(w-W)/2,y+(h-H)/2,W,H,flip,alpha,shadow);
    if(mode==='cover')region(x,y,w,h,paint);else paint();
  }
  const fill=(key,x,y,w,h,flip=false,alpha=1)=>put(key,x,y,w,h,flip,alpha,false,'cover');
  function scanBeam(p,start){
    const l=Math.ceil(ox+p.x*S)+1,r=Math.floor(ox+(p.x+p.w)*S)-1;
    const t=Math.floor(oy+(p.y+.28*p.h)*S),h=Math.round(.44*p.h*S);
    const bytes=c.getImageData(l,t,r-l,h).data;
    let missing=0;
    for(let x=0;x<r-l;x++){
      let painted=0;
      for(let y=0;y<h;y++)if(bytes[(y*(r-l)+x)*4+3]>=180)painted++;
      if(painted<h*.8)missing++;
    }
    const cuts=trace.transfers.slice(start).map(t=>t.key);
    trace.beams.push({id:p.id,sampled:r-l,missing,cuts});
  }
  function cast(key,x,y,w,h,flip=false,d=.06,opacity=.68){
    // Cast several low-opacity silhouettes over a small cone of angles.
    // The umbra follows holes, legs and mouldings in the original cutout.
    for(const [a,b] of [[.2,.48],[.5,.7],[.9,.9],[-.07,.92],[.28,1.12],[.56,1.36],[1.17,1.25]]){
      put(key,x+d*a,y+d*b,w,h,flip,opacity/8,true);
    }
    put(key,x,y,w,h,flip);
  }
  function pool(x,y,rx,ry,color,power,angle=0,mode='source-over'){
    c.save();
    c.translate(x,y);c.rotate(angle);c.scale(rx,ry);
    c.globalCompositeOperation=mode;
    const g=c.createRadialGradient(0,0,0,0,0,1);
    for(const [at,gain] of [[0,1],[.22,.86],[.52,.43],[.76,.15],[1,0]])
      g.addColorStop(at,'rgba('+color+','+power*gain+')');
    c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
  }
  const shade=(x,y,w,h,v=.75)=>pool(x,y,w,h,'6,10,24',v);
  function edge(x,y,w,h,alpha,along=false){
    const g=c.createLinearGradient(x,y,along?x+w:x,along?y:y+h);
    g.addColorStop(0,'rgba(6,9,22,'+alpha+')');g.addColorStop(1,'rgba(12,15,32,0)');
    box(x,y,w,h,g);
  }
  const of=kind=>parts.filter(p=>p.kind===kind);


  // Separate the painted depth from its frame without shifting either.
  const windows=parts.filter(p=>['window','archway'].includes(p.kind)).map(p=>{
    const key=p.kind==='archway'?'gate':p.daylight?'frost':'snow';
    const img=art[key],u=Math.min(p.w/img.width,p.h/img.height);
    const w=img.width*u,h=img.height*u,x=p.x+(p.w-w)/2,y=p.y+p.h-h;
    const gate=key==='gate';
    const [l,t,r,b]=gate?[.171,.11,.83,.973]:[.15,.24,.84,.85];
    trace.openings.push({id:p.id,centre:x+w/2,view:gate?'passage':p.daylight?'glass':'weather',
      floor:gate,key,x,y,w,h});
    return {key,x,y,w,h,far:!p.daylight,mask(){
      const H=(gate?.318:.48)*h;
      c.beginPath();c.moveTo(x+l*w,y+b*h);c.lineTo(x+l*w,y+H);
      c.ellipse(x+(l+r)*w/2,y+H,(r-l)*w/2,H-t*h,0,Math.PI,2*Math.PI);
      c.lineTo(x+r*w,y+b*h);c.closePath();
    }};
  });
  for(const p of windows.filter(p=>p.far)){
    c.save();p.mask();c.clip();put(p.key,p.x,p.y,p.w,p.h);
    if(p.key==='snow'){
      edge(p.x,p.y,p.w,p.h*.99,.53);
      edge(p.x,p.y,.55*p.w,p.h,.47,true);
      edge(p.x+p.w,p.y,-.55*p.w,p.h,.47,true);
    }
    c.restore();
  }
  c=planes.wall;
  // A single field covers the union, with no join even behind the shared
  // floor. Save the actual cropped substrate before any attached part or shade.
  c.save();c.beginPath();
  for(const r of scene.rooms)c.rect(r.x,r.y,r.w,r.h);
  c.clip();fill('slate',0,top,end,-top);
  const bare=c.canvas.toDataURL().split(',')[1];
  for(const r of scene.rooms){
    edge(r.x,r.y,r.w,.72,.48);
    edge(r.x,r.y+r.h,r.w,-.53,.35);
    edge(r.x,r.y,.62,r.h,.44,true);
    if(!hall)edge(r.x+r.w,r.y,-.62,r.h,.44,true);
  }
  c.restore();
  // Every band runs from cap centre to cap centre. The two feet on
  // an intermediate cap each occupy one side. No second pair of caps.
  for(const p of of('rib')){
    const key=spec.run.drawing;
    const img=art[key],k=scene.run.pitch/img.width,w=k*img.width,h=k*img.height;
    const x=p.x,spring=p.y+p.h,y=spring-h+kit.arcade.seatPx/S;
    const crown={id:p.id,key,centre:x+w/2,spring,left:x,right:x+w,h,y,feet:[]};
    (trace.crowns??=[]).push(crown);
    const ox1=p.x;
    c.save();c.beginPath();c.ellipse(ox1+p.w/2,spring,p.w*.51,h,0,Math.PI,2*Math.PI);
    c.lineTo(ox1+p.w,spring+1.5);c.lineTo(ox1,spring+1.5);c.closePath();c.clip();
    shade(ox1+p.w*.5,y+h*.37,p.w*.67,h*1.39,.69);c.restore();
    cast(key,x,y,w,h,false,.07);
    const pixels=img.getContext('2d').getImageData(0,0,img.width,img.height).data;
    // Check actual stone contact inside both half caps, independently of the
    // joint graph. Record the worst vertical error on the central half of each bed.
    for(const sign of [1,-1]){
      const bearing=kit.arcade.width/2,edge=sign>0?x:x+w;
      let gap=0,coverage=0;
      const probes=16;
      for(let n=0;n<probes;n++){
        const u=(.25+.5*n/(probes-1))*bearing;
        const col=Math.floor((sign>0?u:w-u)/k);
        let v=img.height-1;
        while(v>=0&&pixels[4*(v*img.width+col)+3]<180)v--;
        const miss=(spring-y-(v+1)*k)*S;
        if(miss<.5)coverage++;
        gap=Math.max(gap,Math.abs(miss));
      }
      crown.feet.push({edge,gap,coverage,probes});
    }
    // Column intervals on the silhouette distinguish curved masonry from open soffit.
    for(let j=0;j<img.width;j+=3){
      let a=img.height,b=-1;
      for(let l=0;l<img.height;l++)if(pixels[(l*img.width+j)*4+3]>127){a=Math.min(a,l);b=l;}
      if(b>=0)trace.ribs.push({id:p.id,x:x+k*j,y:y+k*a,w:k*3,h:k*(b-a+1)});
    }
  }
  for(const [i,{x,y,w,h}] of of('pier').entries()){
    const capH=w*.35;
    region(x,y,w,h,()=>{
      for(let j=0;j<h;j+=w*4)fill('post',x+.062*w,y+j,.876*w,4*w+.03,(i+j)%2===0);
      fill('cap',x,y,w,capH,i%2===0);edge(x,y+capH,w,.18,.57);
    });
  }
  for(const {kind,x,y,w,h} of parts.filter(p=>['plinth','pocket','recess','lintel'].includes(p.kind))){
    if(kind==='recess'){
      // Open the blind arch onto the same coursing behind it. The rim
      // and sill come from the vault sheet, the interior from the wall.
      const img=art.recess,u=Math.min(w/img.width,h/img.height);
      const W=u*img.width,H=u*img.height,X=x+(w-W)/2,Y=y+(h-H)/2;
      const aperture=()=>{
        c.moveTo(X+.178*W,Y+.914*H);c.lineTo(X+.178*W,Y+.348*H);
        c.ellipse(X+.5*W,Y+.348*H,.322*W,.195*H,0,Math.PI,2*Math.PI);
        c.lineTo(X+.822*W,Y+.914*H);c.closePath();
      };
      c.save();c.beginPath();aperture();c.clip();
      box(X,Y,W,H,'#06091839');edge(X,Y+.14*H,W,.59*H,.71);
      edge(X+.17*W,Y,.27*W,H,.62,true);edge(X+.83*W,Y,-.22*W,H,.49,true);
      c.restore();
      c.save();c.beginPath();c.rect(x-.3,y-.3,w+.6,h+.6);aperture();c.clip('evenodd');
      cast(kind,x,y,w,h,false,.062);c.restore();
    }
    else fill(kind,x,y,w,h);
  }
  for(const p of windows){
    const {x,y,w,h,key}=p;
    cast(key,x,y,w,h,false,.063,.48);
    if(p.far){
      c.save();p.mask();c.globalCompositeOperation='destination-out';c.fillStyle='black';c.fill();c.restore();
    }
  }
  for(const p of of('shutter'))cast(p.flip?'shutterL':'shutterR',p.x,p.y,p.w,p.h);
  for(const [i,p] of of('doorway').entries()){
    const {x,y,w,h}=p;
    fill(i%2?'jamb':'jambB',x,y,w,h,i===3);
    edge(x,y,w,.39,.5);
    trace.openings.push({id:p.id,centre:x+w/2,view:'passage',floor:true,key:i%2?'jamb':'jambB',x,y,w,h});
  }
  for(const p of parts.filter(p=>['deck','bridge'].includes(p.kind))){
    const {x,y,w,h}=p;
    edge(x,y+h-.01,w+.01,.70,.64);shade(x+w/2,y+h,w*.79,.31,.42);
  }
  for(const {x,y,w,h} of of('sconce'))cast('sconce',x,y,w,h);
  c=planes.structure;
  // The slab cut face only occupies the thickness of a solid. End the
  // strip with part of a block, never a squeezed full run.
  let turn=0;
  function course(x,y,w,h,lead=0){
    region(x,y,w,h,()=>{
      for(let u=x;u<x+w-.001;){
        const j=turn++,span=[4.38,5.56,4.15,5.87,3.83][j%5]+(u===x?lead:0);
        fill(['long','deep','repair','stone','deep','long','stone'][j%7],u,y,span+.012,h,j%3===2);
        u+=span;
      }
      edge(x,y+h,w,-h*.82,.64);
    });
  }
  for(const p of of('masonry')){
    c.save();c.translate(p.x+p.w,p.y);c.rotate(Math.PI/2);course(0,0,p.h,p.w);c.restore();
  }
  for(const p of of('slab')){
    const start=trace.transfers.length;
    // Break bond between storeys. Cut the first piece back so neither
    // upright is pinned over a painted mortar joint or resting on one.
    const lead=hall?0:p.arrival?-.19:p.y>-.1?-.36:0;
    course(p.x,p.y,p.w,p.h,lead);scanBeam(p,start);
    if(p.y<top)edge(p.x,p.y,p.w,p.h,.53);
  }
  // Timber heads span the passage and socket into the cut above it.
  for(const [i,{x,y,w}] of of('doorway').entries())fill('head',x,y-.156,w,.157,i%2===1);
  for(const {x,y,w,h} of of('threshold'))fill('t2',x,y,w,h);
  for(const {x,y,w,h,variant,flip} of of('knee')){
    const key=['corbel','iron','wedge','knee2','knee1','knee0'][variant];
    const H=Math.min(h+.024,w*art[key].height/art[key].width);
    cast(key,x,y-.008,w,H,flip,.044);
  }
  for(const [i,{x,y,w,h}] of of('plate').entries())
    {
      const key=['plate1','plate2','plate'][i%3],W=Math.min(w,(h+.025)*art[key].width/art[key].height);
      cast(key,x+(w-W)/2,y-.018,W,W*art[key].height/art[key].width);
    }
  for(const [i,{x,y,w,h}] of of('chain').entries())
    {
      const key=['chain1','chain3','chain','chain2','chain1'][i%5],W=(h+.107)*art[key].width/art[key].height;
      cast(key,x+(w-W)/2,y-.055,W,h+.107,i%2===1,.048);
    }
  for(const p of parts.filter(p=>['deck','bridge'].includes(p.kind))){
    const {x,y,h,variant:v}=p;
    const w=p.w+(p.x+p.w>end-.001?.51:0);
    // The whole landing and the piece under both feet are single baulks.
    // Use strap joints elsewhere, away from pins.
    const key=kit.assembly.stockBySpan[v-1];
    c.save();
    fill(key,x-.009,y,w+.018,h,v%3===0||v===8);
    scanBeam(p,trace.transfers.length-1);
    edge(x,y+h,w,-.14,.55);c.restore();
  }
  for(const {x,y,w,h} of of('pocket')){
    // Projecting lip of each wall socket grips the face of the incoming beam.
    put('rim',x<0?0:x,y+h*.13,x<0?w*.5:w,h*.68,x>0);
  }
  for(const {x,y,w,h} of of('shoe'))put('shoe',x,y-.046,w,w*.806);
  // Continuous raked stringer, then the exact number of steps in the guide.
  for(const {x,y,w,h} of of('stringer')){
    region(x-.03,y,w+.06,h,()=>{
      c.save();c.translate(x,y);c.rotate(Math.atan2(h,w));
      fill('string',0,.078,Math.hypot(w,h)+.03,.35);
      edge(0,.428,Math.hypot(w,h),-.19,.72);
      c.restore();
    });
    shade(x+w-.48,y+h,1.18,.09);
  }
  for(const {x,y,w,h,variant:i} of of('tread')){
    // Top of the tread is one rise below the incoming line. The last
    // tread is flush with the slab. The nosing is keyed into the floor.
    if(y+1.5*h<0){
      fill('oak',x,y+h,w+.005,h+.015,i%2===0);
      edge(x,y+h,w,h,.6);
    }
    if(i===0||y+1.5*h>0){
      const b=y+1.5*h>0;
      put('rim',b?x-.46:x-.38,b?y+.008:y+.015,.48,b?.20:.30,false);
    }
    fill(i%3?'step':'stepB',x-.008,y+h,w+.032,.099,i%4<2);
  }
  // Shorten stock between rungs only. Each strip retains the exact
  // scale of the other strips, nail, side grain and wooden ends included.
  for(const p of of('ladder')){
    const key=['shortA','shortB','tall'][p.variant],raw=art[key];
    const pitch=hall?.806:.86,unit=pitch/224.5;
    const trim=hall?8:6,gaps=hall?7:9;
    const out=make(raw.width,raw.height-trim*gaps);
    let prev=0;
    for(let n=0;n<=gaps;n++){
      const stop=n===gaps?raw.height:Math.round((hall?140:142)+(hall?95.6:89.55)*n);
      out.drawImage(raw,0,prev,raw.width,stop-prev,0,prev-n*trim,raw.width,stop-prev);
      prev=stop+trim;
    }
    art[key]=out.canvas;
    const w=out.canvas.width*unit,h=out.canvas.height*unit;
    const x=p.x+(p.w-w)/2,y=p.y+p.h-h;
    const main=c;
    for(const d of [.02,.04,.06])put(key,x+d*.65,y+d,w,h,false,.24,true);
    c=make(width,height);c.setTransform(S,0,0,S,ox,oy);
    c.imageSmoothingQuality='high';
    put(key,x,y,w,h);
    const bottom=oy+(p.y+p.h)*S,walk=oy+p.y*S;
    for(const i of [0,1]){
      const centre=ox+S*(p.x+p.w/2+(i-.5)*pitch),left=Math.round(centre)-4;
      const a=c.getImageData(left,0,9,height).data;
      let top=height,foot=0,holes=0;
      for(let v=0;v<height;v++){
        let oak=0,solid=0;
        for(let u=0;u<9;u++){
          const j=(v*9+u)*4;
          if(a[j+3]>200){solid++;if(a[j]-a[j+2]>32)oak++;}
        }
        if(oak>=3)top=Math.min(top,v);
        if(solid>=5)foot=v+1;
        else if(v>=walk&&v<bottom-1)holes++;
      }
      trace.tops.push({id:p.id,side:i,centre,walk,top,foot,bottom,holes,
        pin:oy+(y+50*unit)*S,offset:Math.abs(centre-ox-(p.x+i*p.w)*S)});
    }
    trace.rails.push(p.id);
    main.save();main.resetTransform();main.drawImage(c.canvas,0,0);main.restore();c=main;
  }
  for(const {x,y,w,h} of of('lamp'))cast('lamp',x,y-.018,w,.744);
  c=planes.front;
  for(const {kind,x,y,w,h} of parts.filter(p=>['wash','banner'].includes(p.kind)))
    {
      fill('plateOak',x,y,w,.17);
      cast(kind,x,y,w,h,false,.073);
    }
  for(const p of of('standing')){
    const {art:label,flip,body}=p;
    const key=p.variant??label;
    const im=art[key],ctx=im.getContext('2d');
    const factor=body?p.h/im.height:Math.min(p.w/im.width,p.h/im.height);
    const w=im.width*factor,h=im.height*factor,x=p.x+(p.w-w)/2,y=p.y+p.h-h;
    (trace.objects??=[]).push({id:p.id,key,x,y,w,h});
    const a=ctx.getImageData(0,0,im.width,im.height).data;
    const probes=body?[.5]:kit.furniture.props[label].feet;
    // Check the painted sole in a small band under each leg. For a flat
    // base or a body use the full footprint, including toes out to the sides.
    for(const [j,u] of probes.entries()){
      let base=-1;
      for(let v=im.height-1;v>=0&&base===-1;v--){
        for(let col=0;col<im.width;col++){
          if(probes.length>1&&Math.abs(col/im.width-u)>.046)continue;
          if(a[(v*im.width+col)*4+3]>155){base=v+1;break;}
        }
      }
      const xx=x+w*(flip?1-u:u),yy=y+h*base/im.height;
      feet.push({id:p.id,key,leg:j+1,x:xx,y:yy});
      shade(xx,yy,probes.length===1?w*.59:w*.154,.051,.74);
    }
    const l=lights.toSorted((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))[0];
    const dx=Math.max(-.2,Math.min(.2,(x+w/2-l.x)*.11));
    for(const d of [-.032,-.016,0,.016,.032]){
      c.save();c.translate(x,y+h);c.transform(1,0,-(dx+d)/h,1+d/h,0,0);
      put(key,0,-h,w,h,flip,.106,true);c.restore();
    }
    // Project the silhouette onto the receiving surface as well as the
    // backing. Keep the point of contact sharp, spread toward the head.
    for(const f of [.74,1,1.29]){
      c.save();c.translate(x,y+h);c.transform(1,0,-dx*f/h,-.043*f,0,0);
      put(key,0,-h,w,h,flip,.145,true);c.restore();
    }
    if(body){
      for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]])put(key,x+u/S,y+v/S,w,h,flip,1,true);
    }
    put(key,x,y,w,h,flip);
  }
  trace.dimensions=Object.fromEntries(Object.entries(art).map(([k,im])=>[k,[im.width,im.height]]));
  return illuminate({scene,planes,canvas:make,feet});
  // One spatial light field in game coordinates. Every visible surface,
  // including the cast, receives the same incident RGB at a given position.
  // No adjustments by plane. The byte map records the visible receiver.
  function illuminate({scene,planes,canvas,feet}){
    const {width,height,scale:S,ox,oy,lights,id}=scene;
    const n=width*height;
    const names=['far','wall','structure','front'];
    const before=canvas(width,height);
    before.fillStyle='#151925';before.fillRect(0,0,width,height);
    const owners=new Uint8Array(n),exposure=new Uint8Array(n);
    for(const [i,name] of names.entries()){
      const layer=planes[name];
      before.drawImage(layer.canvas,0,0);
      const pixels=layer.getImageData(0,0,width,height).data;
      for(let j=0;j<n;j++)if(pixels[j*4+3]>127)owners[j]=i+1;
    }
    const albedo=before.getImageData(0,0,width,height);
    const out=before.getImageData(0,0,width,height);
    const clamp=v=>Math.min(1,Math.max(0,v));
    const smooth=v=>{const t=clamp(v);return t*t*(3-2*t);};
    const fall=(dx,dy)=>smooth(1-Math.hypot(dx,dy));
    const hall=scene.area==='hall';
    for(let v=0,j=0;v<height;v++)for(let u=0;u<width;u++,j++){
      if(!owners[j])continue;
      const x=(u-ox)/S,y=(v-oy)/S;
      let cold=0,warm=0,source=0;
      for(const l of lights){
        const day=l.type==='cold',camp=l.type==='camp';
        const d=x-l.x,h=y-l.y;
        const left=hall?-.6:camp?11.6:0,right=hall?25.6:camp?22.6:11;
        const floor=day?(hall?-5.4:-3.3):camp&&hall?-2.7:0;
        const roof=day?scene.top:floor-2.7;
        if(x<left||x>right||y<roof-.09||y>floor+.48)continue;
        const cover=smooth((floor+.43-y)/.47)*smooth((y-roof+.09)/.25);
        if(day){
          cold+=cover*(.88*fall((d-h*.42)/(hall?5.15:3.25),h/(hall?4.3:2.58))+
            .23*fall(d/1.7,h/2.6));
        } else {
          const cone=fall(d/(camp?3.32:2.76),(h-.32)/2.64);
          const bounce=fall(d/2.65,(y-floor)/.76);
          warm+=cover*(cone+.32*bounce);
          source+=.76*fall(d/.36,h/.32)+.24*fall(d/.85,h/.85);
        }
      }
      exposure[j]=cold>.15?1:warm>.15?2:0;
      // Ambient skylight is weakest under the roof and just beneath walks.
      const ceiling=hall?scene.top:y<-3.29?scene.top:-2.7;
      const shade=hall?fall((x-12)/11,(y+.95)/1.5)*.09:0;
      const ambient=.735+.068*smooth((y-ceiling)/1.08)-shade;
      const i=j*4;
      const r=albedo.data[i],g=albedo.data[i+1],b=albedo.data[i+2];
      const rim=clamp((r+g+b)/180);
      out.data[i]=r*(ambient*.955+cold*.35+warm*.65)+rim*(cold*17+warm*74+source*160);
      out.data[i+1]=g*(ambient*.995+cold*.51+warm*.36)+rim*(cold*26+warm*35+source*118);
      out.data[i+2]=b*(ambient*1.075+cold*.53+warm*.03)+rim*(cold*37+warm*5+source*51);
    }
    const after=canvas(width,height);
    after.putImageData(out,0,0);
    const mask=canvas(width,height),map=mask.createImageData(width,height);
    for(let i=0;i<n;i++){
      map.data[i*4]=owners[i]*50;map.data[i*4+1]=exposure[i]*100;map.data[i*4+3]=255;
    }
    mask.putImageData(map,0,0);
    const encode=c=>c.canvas.toDataURL().split(',')[1];
    return {bare,unlit:encode(before),lit:encode(after),mask:encode(mask),feet,trace};
  }
}
