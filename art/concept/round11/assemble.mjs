// Node 24. Run from the repository root. Only generated sheets are keyed.
// The connection audit lives in layout.mjs and runs on the same transforms.
import {png} from '../round5/canvas.mjs';
import {build,kit,check} from './layout.mjs';

import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
import puppeteer from 'puppeteer-core';
const here='../round11/';
const sheets=['timber','reveals','irons','returns9','repairs9','returnsill','courses','vaults','forgings','portals','stonework','joinery'];
const sources=Object.fromEntries([...sheets,'w1','w2-v3','v1','v2','tenants'].map(name=>
  [name,png((sheets.includes(name)?here:name==='tenants'?'../round8/':'../round6/')+'source/'+name+'.png')]));
const jobs=['ad1','ad2'].map(id=>{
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
    const {unlit,lit,mask,feet,trace}=await page.evaluate(paint,job);
    const {id}=job.scene;
    writeFileSync(join(import.meta.dirname,'checks/trace-'+id+'.json'),JSON.stringify(trace)+'\n');
    for(const [name,b64] of [['source/'+id,lit],['checks/unlit-'+id,unlit],['checks/map-'+id,mask]])
      writeFileSync(join(import.meta.dirname,name+'.png'),Buffer.from(b64,'base64'));
    writeFileSync(join(import.meta.dirname,'checks/feet-'+id+'.json'),JSON.stringify(feet,null,2)+'\n');
  }
}finally{await browser.close();}

async function paint({scene,sources,kit}){
  const {width,height,ox,oy,scale:S,parts,top,end,id,lights}=scene;
  const hall=id==='ad1';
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
    const veto=i=>i/w>436&&i%w>380&&i%w<920;
    const ctx=make(w,h);
    ctx.drawImage(raw[id],-x,-y);
    const p=ctx.getImageData(0,0,w,h);
    const a=p.data;
    let l=w,r=0,t=h,b=0;
    for(let i=0;i<w*h;i++) {
      const j=i*4;
      const d=Math.max(Math.abs(a[j]-128),Math.abs(a[j+1]-128),Math.abs(a[j+2]-128));
      if(d<=16||(id==='vaults'&&x===70&&veto(i))) {a[j+3]=0;continue;}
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
      if(!edge&&(n<400||['vaults','stonework'].includes(id)||id==='reveals'||id==='returnsill'||((id==='timber'||id==='repairs9')&&w>720))) for(let j=0;j<n;j++) a[4*queue[j]+3]=255;
    }
    for(let i=3;i<a.length;i+=4) if(a[i]===1)a[i]=0;
    if(id==='returnsill')for(let j=0;j<a.length;j+=4)
      if(a[j+1]-Math.max(a[j],a[j+2])>18)a[j+3]=0;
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
    splice:[21,638,1160,182],oak:[20,830,1160,130],plain:[1190,7,328,799],
    step:[1199,811,307,85],stepB:[1195,906,312,89]
  });
  sheet('reveals',{window:[1220,0,308,499]});
  sheet('returnsill',{arch:[8,8,734,1003]});
  sheet('irons',{
    knee0:[41,17,412,353],knee1:[478,22,412,351],knee2:[916,20,414,354],
    plate:[70,400,343,222],shoe:[436,382,285,237],rim:[960,381,339,230],
    lamp:[205,632,365,383],sconce:[740,664,311,330],chain:[1339,0,182,1024]
  });
  sheet('repairs9',{
    tied:[0,3,355,1018],rope:[365,0,337,1018],long:[704,80,822,161],repair:[704,263,820,168],
    mortise:[704,452,811,157],lid:[870,623,443,390]
  });
  sheet('w2-v3',{
    // Crop before the drawn floor lines. Include all six bunk / bunk-ladder feet.
    bunk:[0,0,580,468],banner:[1148,0,388,486],chest:[674,615,411,337],rack:[1100,495,430,467]
  });
  sheet('tenants',{pot:[545,0,476,511],quilts:[1036,0,500,511],wash:[0,520,571,504],
    kettle:[580,520,509,504],cargo:[1090,520,446,504]});
  sheet('v1',{shears:[0,0,641,793],cook:[652,0,631,793],thief:[1322,0,661,793]});
  sheet('v2',{watch:[50,0,624,793],bell:[695,0,608,793],lock:[1325,0,643,793]});
  const area=(img,x,y,w,h)=>{
    const b=make(w,h);b.drawImage(img,-x,-y);return b.canvas;
  };
  // Keep neutral paint in glass, distant caverns and the quiet wall fields.
  for(const [key,box] of Object.entries({
    brick:[39,49,570,412],course:[669,47,519,416],vista:[928,535,574,443]
  }))art[key]=area(raw.reveals,...box);
  for(const [key,box] of Object.entries({
    lime:[40,101,921,373],patch:[42,554,917,361],blue:[1032,89,110,840],
    gap:[1204,88,110,841],brown:[1380,90,115,838]
  }))art[key]=area(raw.returns9,...box);
  art.bluewash=area(raw.returnsill,773,84,721,368);
  art.tally=area(raw.returnsill,766,530,729,424);
  art.spur=area(raw.timber,46,676,799,84);
  // Sheets 01–06. The outer silhouette of the grate supplies the ONE arch
  // surround. Only the receding passage inside the other painting is sampled.
  sheet('vaults',{
    rib:[70,4,1210,496],pier:[1304,1,230,1012],plinth:[8,811,492,203],
    recess:[495,457,460,554],pocket:[988,696,293,319]
  });
  sheet('forgings',{
    corbel:[11,18,370,416],iron:[385,22,343,408],wedge:[734,21,349,415],
    plate1:[85,439,447,267],plate2:[560,441,448,264],lintel:[30,703,1042,122],
    socket:[21,821,1055,192],chain1:[1093,0,130,1019],chain2:[1234,0,136,1019],chain3:[1380,0,143,1019]
  });
  sheet('stonework',{
    trough:[20,32,826,333],hearth:[853,28,674,330],block:[71,409,398,387],
    pot:[540,407,482,388],bucket:[1084,358,364,433],t1:[21,825,492,150],t2:[525,822,499,156],t3:[1030,817,498,170]
  });
  sheet('portals',{grate:[866,0,583,545],door0:[806,539,219,478],door1:[1047,540,231,479],door2:[1300,541,222,474]});
  art.shaft=area(raw.vaults,1359,108,125,803);
  art.hallway=area(raw.portals,219,229,470,752);
  for(const [key,x,y] of [['dry',31,35],['mend',794,35],['wet',31,535],['smoke',794,535]])
    art[key]=area(raw.courses,x,y,712,453);
  sheet('joinery',{table:[82,155,760,470],bench:[850,373,616,232],
    crate:[121,633,379,374],bound:[559,628,397,371],cask:[1017,615,370,389]});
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
  const trace={transfers:[],beams:[],ribs:[],rails:[],openings:[],lid:false};
  function transfer(key,img,x,y,w,h,flip=false,alpha=1,shadow=false){
    c.save();c.globalAlpha=alpha;
    c.translate(flip?x+w:x,y);if(flip)c.scale(-1,1);
    c.scale(w/img.width,h/img.height);
    const {a,b,c:v,d,e,f}=c.getTransform();
    const X=[e,e+a*img.width,e+v*img.height,e+a*img.width+v*img.height];
    const Y=[f,f+b*img.width,f+d*img.height,f+b*img.width+d*img.height];
    if(!shadow)trace.transfers.push({key,matrix:[a,b,v,d],box:[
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
  function scanBeam(p){
    const l=Math.ceil(ox+p.x*S)+1,r=Math.floor(ox+(p.x+p.w)*S)-1;
    const t=Math.floor(oy+(p.y+.44*p.h)*S);
    const bytes=c.getImageData(l,t,r-l,3).data;
    let missing=0;
    for(let x=0;x<r-l;x++)if([0,1,2].every(y=>bytes[(y*(r-l)+x)*4+3]<180))missing++;
    trace.beams.push({id:p.id,sampled:r-l,missing});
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


  // Only the opening in the engaged surround looks into the far plane.
  function aperture({x,y,w,h,passage}){
    const dx=passage?.396:.417,mid=passage?.424:.434;
    c.beginPath();c.moveTo(x+w*(.5-dx),y+h*(passage?1:.972));
    c.lineTo(x+w*(.5-dx),y+mid*h);
    c.ellipse(x+.5*w,y+mid*h,w*dx,h*(mid-.074),0,Math.PI,2*Math.PI);
    c.lineTo(x+w*(.5+dx),y+h*(passage?1:.972));c.closePath();
  }
  for(const p of of('vista')){
    const {x,y,w,h,passage}=p;
    c.save();aperture(p);c.clip();
    put(passage?'hallway':'vista',x,y,w,h,!passage);
    edge(x,y,w,h*.39,.55);edge(x,y,w*.25,h,.6,true);edge(x+w,y,-w*.25,h,.5,true);
    c.restore();
  }
  c=planes.wall;
  for(const [i,p] of of('field').entries()){
    const {x,y,h}=p,w=p.w+(hall?.51:0);
    region(x,y,w,h,()=>{
      // Vary the bond between bays. Soot belongs in a lamp bay only.
      let row=0;
      for(let v=y;v<y+h-.01;v+=kit.scale.clear){
        const l=lights.find(l=>l.type!=='cold'&&l.x>=x&&l.x<=x+w&&l.y>=v&&l.y<v+2.7);
        let j=0;
        for(let u=l?l.x-2.56-Math.max(0,Math.ceil((l.x-2.56-x)/5.12))*5.12:x-(row%3)*1.17;u<x+w;){
          const span=l?5.12:[5.1,4.54,5.36,4.88][(row*3+i+j)%4];
          const key=l&&Math.abs(u+span/2-l.x)<.1?'smoke':
            ['dry','wet','dry','mend','dry','wet','dry'][(i*3+row*2+j)%7];
          put(key,u,v,span+.016,2.715,(i+j+row)%3===0);u+=span;j++;
        }
        row++;
      }
      put('lime',x,y,w,h,i%2===0,.15);
      if(!hall&&i===0)put('patch',x,y,w,h,true,.43);
      if(!hall&&i===3)put('tally',x,y,w,h,false,.41);
      if(hall){
        // Distinct masonry bays. Old smooth lime survives above the gate
        // and behind the water run. Exposed courses surround the window.
        // Fit the sheltered plaster inside the last vault.
        const bay=of('rib').at(-1);
        c.save();c.beginPath();
        c.ellipse(bay.x+bay.w/2,bay.y+bay.h,bay.w/2,bay.h*.94,0,Math.PI,2*Math.PI);
        c.closePath();c.clip();
        put('bluewash',bay.x,bay.y,bay.w,bay.h,false,.83);c.restore();
        put('tally',15.54,-8.1,8.96,5.4,false,.77);
        put('lime',7.55,-2.7,7.99,2.7,false,.77);
        shade(15,-8.3,11,3,.32);shade(11,-1.18,10,1.33,.26);
      }
      edge(x,y,w,.53,.52);edge(x,y+h,w,-.32,.33);
      edge(x,y,.64,h,.48,true);
      if(!hall)edge(x+w,y,-.65,h,.45,true);
    });
  }
  for(const [i,p] of of('rib').entries()){
    const {x,y,w,h}=p;
    // Recess follows the intrados, rather than a rectangle behind the arch.
    c.save();c.beginPath();c.ellipse(x+w*.5,y+h,w*.51,h,0,Math.PI,2*Math.PI);
    c.lineTo(x+w,y+h+1.5);c.lineTo(x,y+h+1.5);c.closePath();c.clip();
    shade(x+w*.5,y+h*.37,w*.67,h*1.39,.69);
    c.restore();
    cast('rib',x-w*.078,y,w*1.156,h,i%2!==0,.097);
  }
  for(const [i,{x,y,w,h}] of of('pier').entries()){
    // Keep the ashlar near the same height through tall and short bays.
    if(h<2.5)cast('pier',x,y,w,h,i%2===0);
    else {
      const n=Math.ceil(h/3.9);
      for(let j=0;j<n;j++)cast(j?'shaft':'pier',x,y+j*h/n,w,h/n+.022,(i+j)%2===0,.082);
    }
  }
  for(const {kind,x,y,w,h} of parts.filter(p=>['plinth','pocket','recess','lintel'].includes(p.kind)))
    cast(kind,x,y,w,h,false,.062);
  for(const p of of('vista')){
    c.save();aperture(p);c.globalCompositeOperation='destination-out';c.fillStyle='black';c.fill();c.restore();
    const {x,y,w,h}=p;
    cast(p.passage?'grate':'arch',x,y,w,h,false,.063,.48);
  }
  for(const {x,y,w,h,daylight} of of('window'))if(daylight)cast('window',x,y,w,h,false,.048);
  for(const [i,{x,y,w,h}] of of('doorway').entries()){
    // Use the inner opening. The existing solid supplies the jamb edges.
    put(['door0','door1','door2','door0'][i],x,y,w,h,i===3);
    edge(x,y,w,.39,.5);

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
  function course(x,y,w,h){
    region(x,y,w,h,()=>{
      for(let u=x;u<x+w-.001;){
        const j=turn++,span=[4.38,5.56,4.15,5.87,3.83][j%5];
        put(['long','deep','repair','stone','deep','long','stone'][j%7],u,y,span+.012,h,j%3===2);
        u+=span;
      }
      edge(x,y+h,w,-h*.82,.64);
    });
  }
  for(const p of of('masonry')){
    c.save();c.translate(p.x+p.w,p.y);c.rotate(Math.PI/2);course(0,0,p.h,p.w);c.restore();
  }
  for(const {x,y,w,h} of of('slab')){
    const span=w+(hall?.51:0);
    // We see the unlit back of the roof course. Leave the chipped top
    // faces to the illuminated walks. Avoid another identical white seam.
    if(y<top){
      region(x,y,span,h,()=>{
        put('bluewash',x,y,span,h);
        for(let u=x,i=0;u<x+span;i++){
          const width=[7.82,6.2,5.41][i%3];
          put(i%2?'long':'deep',u,y-.065,width,h+.07,i%3===0,.42);
          u+=width;
        }
        edge(x,y,span,.29,.56);
        edge(x,y+h,span,-.12,.66);
      });
    }else {
      course(x,y,span,h);
      // Exposed crown on the tall room, carrying the chain anchors.
    }
  }
  // Timber heads span the passage and socket into the cut above it.
  for(const [i,{x,y,w}] of of('doorway').entries())put('lintel',x,y-.156,w,.15,i%2===1);
  for(const p of of('hatch')){
    const {x,y,w,h}=p;
    box(x,y,w,h,'#141624');
    if(!p.margin){
      trace.lid=true;
      cast('lid',x,y-.97,w,.99,false,.044);
      // Return each hinge over the stone, out of the clear climbing gap.
      for(const side of [0,1])put('rim',x+(side?w-.24:-.09),y-.093,.33,.135,!side);
    }
    for(const side of [0,1]){
      const u=x+side*w;
      put('rim',u-(side?.24:.06),y-.021,.3,h+.021,!!side);
    }
  }
  for(const {x,y,w,h} of of('threshold'))put('t2',x,y,w,h);
  for(const {x,y,w,h,variant,flip} of of('knee'))
    cast(['corbel','iron','wedge','knee2','knee1','knee0'][variant],x,y-.024,w,h+.024,flip,.044);
  for(const [i,{x,y,w,h}] of of('plate').entries())
    cast(['plate1','plate2','plate'][i%3],x,y-.018,w,h+.026);
  for(const [i,{x,y,w,h}] of of('chain').entries())
    cast(['chain1','chain3','chain','chain2','chain1'][i%5],x,y-.055,w,h+.107,i%2===1,.048);
  for(const p of parts.filter(p=>['deck','bridge'].includes(p.kind))){
    const {x,y,h,variant:v}=p;
    const w=p.w+(p.x+p.w>end-.001?.51:0);
    const key=p.kind==='bridge'?(v===9?'splice':v%2?'mortise':'spur'):
      ['deck','mortise','spur','deck','oak'][v%5];
    c.save();
    fill(key,x-.009,y,w+.018,h,v%3===0);
    scanBeam(p);
    edge(x,y+h,w,-.14,.55);c.restore();
  }
  for(const {x,y,w,h} of of('pocket')){
    // Projecting lip of each wall socket grips the face of the incoming beam.
    put('rim',x<0?0:x,y+h*.13,x<0?w*.5:w,h*.68,x>0);
  }
  for(const {x,y,w,h} of of('shoe'))put('shoe',x,y,w,h);
  // Continuous raked stringer, then the exact number of steps in the guide.
  for(const {x,y,w,h} of of('stringer')){
    region(x-.03,y,w+.06,h,()=>{
      c.save();c.translate(x,y);c.rotate(Math.atan2(h,w));
      cast('oak',0,.156,w,.35,false,.061);
      edge(0,.506,w,-.19,.72);
      c.restore();
    });
    shade(x+w-.48,y+h,1.18,.09);
  }
  for(const {x,y,w,h,variant:i} of of('tread')){
    // Top of the tread is one rise below the incoming line. The last
    // tread is flush with the slab. The nosing is keyed into the floor.
    if(y+1.5*h<0){
      put('oak',x,y+h,w+.005,h+.015,i%2===0);
      edge(x,y+h,w,h,.6);
    }
    if(i===0||y+1.5*h>0){
      const b=y+1.5*h>0;
      put('rim',b?x-.46:x-.38,b?y+.008:y+.015,.48,b?.20:.30,false);
    }
    put(i===3?'t1':i%3?'t3':'t2',x-.008,y+h,w+.032,.099,i%4<2);
  }
  for(const {x,y,w,h,variant} of of('ladder')){
    // Both rail centres sit just inboard of the hooks, which wrap over
    // the lips. The silhouette can extend beyond the width between rails.
    const key=['tied','rope','plain'][variant];
    trace.rails.push(of('ladder').find(p=>p.x===x&&p.y===y).id);
    const outer=w*(key==='plain'?1.22:1.36);
    cast(key,x+(w-outer)/2,y-.10,outer,h+.1,false,.065);
  }
  for(const {x,y,w,h} of of('lamp'))cast('lamp',x,y-.02,w,h);
  c=planes.front;
  for(const {kind,x,y,w,h} of parts.filter(p=>['wash','banner'].includes(p.kind)))
    cast(kind,x,y,w,h,false,.073);
  for(const p of of('standing')){
    const {x,y,w,h,art:label,flip,body}=p;
    const key=p.variant??label;
    const im=art[key],ctx=im.getContext('2d');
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
    const hall=id==='ad1';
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
      out.data[i]=r*(ambient*.88+cold*.35+warm*.76)+rim*(cold*17+warm*74+source*160);
      out.data[i+1]=g*(ambient*.98+cold*.51+warm*.36)+rim*(cold*26+warm*35+source*118);
      out.data[i+2]=b*(ambient*1.14+cold*.53+warm*.03)+rim*(cold*37+warm*5+source*51);
    }
    const after=canvas(width,height);
    after.putImageData(out,0,0);
    const mask=canvas(width,height),map=mask.createImageData(width,height);
    for(let i=0;i<n;i++){
      map.data[i*4]=owners[i]*50;map.data[i*4+1]=exposure[i]*100;map.data[i*4+3]=255;
    }
    mask.putImageData(map,0,0);
    const encode=c=>c.canvas.toDataURL().split(',')[1];
    return {unlit:encode(before),lit:encode(after),mask:encode(mask),feet,trace};
  }
}
