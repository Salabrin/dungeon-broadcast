// Node 24. Run from the repository root. Only generated sheets are keyed.
// The connection audit lives in layout.mjs and runs on the same transforms.
import {png,render} from '../round5/canvas.mjs';
import {build,kit,check} from './layout.mjs';

const here='../round9/';
const sheets=['timber','reveals','irons','returns9','repairs9','returnsill'];
const sources=Object.fromEntries([...sheets,'w1','w2-v3','v1','v2','tenants'].map(name=>
  [name,png((sheets.includes(name)?here:name==='tenants'?'../round8/':'../round6/')+'source/'+name+'.png')]));
const jobs=['ab1','ab2'].map(id=>{
  const scene=build(id);
  const {good,bad,unsupported,failed,doubles,plan}=check(scene);
  console.log(id,good,'good',bad,'bad',unsupported,'unsupported',failed,'unrooted',doubles,'pier conflicts',plan.filter(p=>!p.ok),'off plan');
  return {file:here+'source/'+id+'.png',scene,sources,kit};
});
await render(jobs,paint);

async function paint({scene,sources,kit}){
  const {width,height,ox,oy,scale:S,parts,top,end,id,lights}=scene;
  const hall=id==='ab1';
  // Tiny variations on repeated exports of the wide crop. Request a CPU
  // backing store throughout that job and retain the original hall.
  const make=(width,height)=>Object.assign(document.createElement('canvas'),{width,height}).getContext('2d',{willReadFrequently:scene.width>2048});
  const c=make(width,height),raw={};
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
      if(!edge&&(n<550||id==='reveals'||id==='returnsill'||((id==='timber'||id==='repairs9')&&w>720))) for(let j=0;j<n;j++) a[4*queue[j]+3]=255;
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
    bunk:[0,0,580,495],banner:[1148,0,388,486],table:[578,90,560,413],
    crate:[12,590,360,430],cask:[389,559,278,428],chest:[674,615,411,397],rack:[1100,495,430,509]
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
  c.imageSmoothingQuality='high';
  c.fillStyle='#111522';c.fillRect(0,0,width,height);
  c.setTransform(S,0,0,S,ox,oy);
  function box(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h);}
  function region(x,y,w,h,draw){
    c.save();c.beginPath();c.rect(x,y,w,h);c.clip();draw();c.restore();
  }
  function put(key,x,y,w,h,flip=false,alpha=1,shadow=false){
    let img=art[key];
    // Scale once to the actual width and height of the placed part before
    // projecting it. A large source otherwise aliases at very small sizes.
    const name=key+'/'+Math.round(w*S)+'/'+Math.round(h*S);
    if(!art[name]){
      while(img.width>w*S*1.8||img.height>h*S*1.8){
        const ctx=make(Math.max(Math.round(w*S),Math.ceil(img.width*.5)),Math.max(Math.round(h*S),Math.ceil(img.height*.5)));
        ctx.drawImage(img,0,0,ctx.canvas.width,ctx.canvas.height);img=ctx.canvas;
      }
      art[name]=img;
    } else img=art[name];
    c.save();c.globalAlpha=alpha;
    c.translate(flip?x+w:x,y);if(flip)c.scale(-1,1);
    c.drawImage(shadow?ink(img):img,0,0,w,h);
    c.restore();
  }
  function cast(key,x,y,w,h,flip=false,d=.06,opacity=.68){
    put(key,x+d*.65,y+d,w,h,flip,opacity,true);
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
  const lit=(x,y,w,h,rgb,v,a=0)=>pool(x,y,w,h,rgb,v,a,'screen');
  const amber='255,145,37',ice='143,206,254';
  function edge(x,y,w,h,alpha,along=false){
    const g=c.createLinearGradient(x,y,along?x+w:x,along?y:y+h);
    g.addColorStop(0,'rgba(6,9,22,'+alpha+')');g.addColorStop(1,'rgba(12,15,32,0)');
    box(x,y,w,h,g);
  }
  const of=kind=>parts.filter(p=>p.kind===kind);

  // Far view, rear masonry and recessed openings. Preserve a continuous
  // field across the open crop edge. Alternate courses beneath limewash.
  for(const [i,p] of of('field').entries()){
    const {x,y,h}=p,w=p.w+(hall?.51:0);
    region(x,y,w,h,()=>{
      let row=0;
      for(let v=y;v<y+h-.01;v+=kit.scale.clear){
        let j=0;
        for(let u=x-(row%3)*1.85;u<x+w;){
          const span=[5.52,4.72,6.05,5.89][(row*3+i+j)%4];
          put((row+j+i)%2?'brick':'course',u,v,span+.02,2.721,(i+j)%3===0);
          u+=span;j++;
        }
        row++;
      }
      // Darker wash over the stone in recesses. Use just the uninterrupted
      // middle of each plaster sample across long courses.
      put('lime',x,y,w,h,i%2===0,hall?.74:.88);
      if(!hall)put(i===3?'tally':'bluewash',x,y,w,h,i<2,i===3?.75:.84);
      if(hall){
        // Chalk left above the supply stack. Use a continuous run of worn
        // plaster behind the bridge and gallery, bounded by both beams.
        put('tally',10.88,-8.1,8.18,5.4,false,.34);
        pool(18,-9.55,12,3.86,'12,19,37',.56);
        shade(8,-4.49,12,1.47,.57);shade(11,-1.68,11,2,.49);
        shade(14.4,-6.65,4.51,5,.44);shade(11,-.51,9,1.8,.56);
      }else if(i===0)put('patch',x,y,w,h,true,.22);
      edge(x,y,w,.73,.68);edge(x,y+h,w,-.38,.41);
      edge(x,y,.85,h,.57,true);
      if(!hall)edge(x+w,y,-.85,h,.59,true);
    });
  }
  for(const {x,y,w,h} of of('vista')){
    c.save();c.beginPath();c.moveTo(x+.082*w,y+.968*h);
    c.lineTo(x+.082*w,y+.43*h);
    c.ellipse(x+w/2,y+.43*h,w*.418,h*.36,0,Math.PI,Math.PI*2);
    c.lineTo(x+.918*w,y+.968*h);c.closePath();c.clip();
    put('vista',x,y,w,h,!hall);
    edge(x,y,w,h*.53,.77);edge(x,y+h,w,-h*.32,.72);
    edge(x,y,w*.24,h,.69,true);edge(x+w,y,-w*.24,h,.57,true);
    c.restore();
    cast('arch',x,y,w,h,false,.063);

  }
  for(const {x,y,w,h} of of('window')){
    cast('window',x,y,w,h,false,.09);
    lit(x+w*.5,y+h*.58,w*1.5,h*1.05,ice,.36);
    lit(x+w*.9,y+h*.84,w*1.47,h*.33,ice,.21,.53);
  }
  for(const [i,{x,y,w,h}] of of('door').entries()){
    put(['blue','gap','brown','blue'][i],x-.01,y,w+.02,h,i===3);
    edge(x,y,w,.48,.8);
  }

  // Local shadow on the wall stops at the next slab. Never put the light
  // for supper in the bay above the lamp.
  for(const p of parts.filter(p=>['deck','bridge'].includes(p.kind))){
    const {x,y,w,h}=p;
    if(p.kind==='bridge'){
      // Cast onto the rear wall from the extended bridge, including the
      // cropped end. Let the first shadow die away toward the window.
      if(w>1)edge(x,y+h-.01,w+(x+w>end-.001?.51:.001),1.04,.70);
      shade(x+w/2,y+h,w*.87,.68,.79);
    } else {
      edge(x,y+h-.01,w+.001,1.04,.85);
      shade(x+w/2,y+h,w*.82,.36,.48);
    }
  }
  for(const l of lights){
    if(l.type==='cold')continue;
    const {x,y}=l;
    const a=l.type==='camp',ground=a&&hall?-kit.scale.clear:0;
    region(hall?0:a?11.6:0,ground-2.7,hall?16:11,2.7,()=>{
      pool(x,y+.34,a?3.24:2.38,2.6,'218,94,19',.70);
      lit(x,y+.12,a?2.58:1.87,a?2.3:1.86,amber,.76);
      lit(x,ground-.17,a?2.54:1.78,.54,amber,.4);
    });
  }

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
    if(y<top&&!hall){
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
  for(const p of of('hatch')){
    const {x,y,w,h}=p;
    box(x,y,w,h,'#141624');
    if(!p.margin){
      cast('lid',x,y-.97,w,.99,false,.044);
      // Return each hinge over the stone, out of the clear climbing gap.
      for(const side of [0,1])put('rim',x+(side?w-.24:-.09),y-.093,.33,.135,!side);
    }
    for(const side of [0,1]){
      const u=x+side*w;
      put('rim',u-(side?.24:.06),y-.021,.3,h+.021,!!side);
    }
  }
  for(const {x,y,w,h,variant,flip} of of('knee'))cast('knee'+variant,x,y-.013,w,h+.013,flip,.053);
  for(const {x,y,w,h} of of('plate'))cast('plate',x,y-.025,w,h+.04);
  for(const {x,y,w,h} of of('chain'))cast('chain',x,y-.061,w,h+.12,false,.048);
  for(const p of parts.filter(p=>['deck','bridge'].includes(p.kind))){
    const {x,y,h,variant:v}=p;
    const w=p.w+(p.x+p.w>end-.001?.51:0);
    const key=p.kind==='bridge'?(p.w<1.5?'oak':v===9?'splice':v%2?'mortise':'spur'):
      (p.w<2?'oak':['deck','mortise','spur','deck','oak'][v%5]);
    if(key==='splice')put(key,x-.009,y-.025,w+.018,h*1.62);
    else put(key,x-.009,y,w+.018,h,v%3===0);
    edge(x,y+h,w,-.14,.53);
  }
  for(const {x,y,w,h} of of('shoe'))put('shoe',x,y,w,h);
  // Continuous raked stringer, then the exact number of steps in the guide.
  for(const {x,y,w,h} of of('stringer')){
    region(x-.03,y,w+.06,h,()=>{
      c.save();c.translate(x,y);c.transform(1,h/w,0,1,0,0);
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
    put(i%3?'step':'stepB',x-.008,y+h,w+.032,.075,i%4<2);
  }
  for(const {x,y,w,h,variant} of of('ladder')){
    // Both rail centres sit just inboard of the hooks, which wrap over
    // the lips. The silhouette can extend beyond the width between rails.
    const key=['tied','rope','plain'][variant];
    const outer=w*(key==='plain'?1.22:1.36);
    cast(key,x+(w-outer)/2,y-.10,outer,h+.1,false,.065);
  }
  for(const {kind,x,y,w,h} of parts.filter(p=>['lamp','sconce','wash','banner'].includes(p.kind)))
    cast(kind,x,y-(kind==='lamp'?.02:0),w,h,false,.047);
  for(const {art:key,x,y,w,h,flip,body} of of('standing')){
    shade(x+.5*w,y+h,.78*w,.105,.94);
    if(body){
      for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]])put(key,x+u/S,y+v/S,w,h,flip,1,true);
    }
    // Offset away from the nearest lamp and keep feet attached.
    const light=lights.filter(l=>Math.abs(l.y-y)<2.5).sort((a,b)=>Math.abs(a.x-x)-Math.abs(b.x-x))[0];
    const dx=light?Math.max(-.17,Math.min(.17,(x+w/2-light.x)*.08)):.068;
    c.save();c.translate(x,y+h);c.transform(1,0,-dx/h,1,0,0);
    put(key,0,-h,w,h,flip,.51,true);c.restore();
    cast(key,x,y,w,h,flip,.027);
    if(body){
      // Bounce on the side facing the source, with the ink edge intact.
      const near=lights.find(l=>Math.abs(y-l.y)<2.2&&Math.abs(x-l.x)<2);
      if(near)lit(near.x<x?x:x+w,y+.43*h,.28,h*.76,near.type==='cold'?ice:amber,.23);
    }
  }
  // Bounce from the three sources falls over the front edges and occupants.
  for(const {type,x,y} of lights){
    if(type==='cold'){
      lit(x+.25,y+.2,hall?3.35:2.03,hall?2.52:1.38,ice,.32,.41);
      lit(x+.45,hall?-5.4:-3.3,2.84,.29,ice,.24);
    } else {
      const floor=type==='camp'&&hall?-2.7:0;
      region(hall?-.6:type==='camp'?11.6:0,floor-2.7,hall?16:11,3.28,()=>{
        lit(x,y,.79,.69,'255,161,43',.64);
        lit(x,y,.32,.31,'255,222,137',.91);
        lit(x,floor,1.95,.35,amber,.4);
        lit(x,floor-.58,1.7,1.11,amber,.21);
      });
    }
  }
  return c.canvas.toDataURL().split(',')[1];
}
