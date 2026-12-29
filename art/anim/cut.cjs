// node cut.cjs from art/anim. All cuts are made on original source pixels.
// Coordinates for the three master silhouettes use a 480 x 720 light table.
const fs=require('node:fs'),sharp=require('sharp');
const data=JSON.parse(fs.readFileSync('rig.json'));
const html=fs.readFileSync('bench.html','utf8');
const stamp='<script id="paint" type="application/json">';
const pictures=JSON.parse(html.split(stamp)[1].split('</script>')[0]);
for(const k of Object.keys(pictures))if(k.startsWith('r_'))delete pictures[k];
const registration=data.attachments;
const out=data.attachments={};
const round=x=>Math.round(x*10000)/10000;
const at=(a,x,y)=>[Math.round(x*a.w),Math.round(y*a.h)];
const cache={};
async function cut(sheet,[l,t,r,b],outline,master=false){
 if(!cache[sheet])cache[sheet]=await sharp('source/'+sheet+'.png').ensureAlpha().raw().toBuffer({resolveWithObject:true});
 const {data:src,info:{width:w,height:h}}=cache[sheet];
 const s=master?w/480:1;
 [l,t,r,b]=[l,t,r,b].map(v=>Math.round(v*s));
 const poly=outline?.map(([x,y])=>[x*s,y*s]);
 let x0=w,y0=h,x1=0,y1=0;
 const buf=Buffer.alloc((r-l)*(b-t)*4);
 for(let y=t;y<b;y++)for(let x=l;x<r;x++){
   if(poly){
     let inside=false;
     for(let i=0,j=poly.length-1;i<poly.length;j=i++){
       const [u,v]=poly[i],[p,q]=poly[j];
       if((v>y)!==(q>y)&&x<(p-u)*(y-v)/(q-v)+u)inside=!inside;
     }
     if(!inside)continue;
   }
   const a=4*(y*w+x),i=4*((y-t)*(r-l)+x-l);
   const red=src[a],g=src[a+1],blue=src[a+2];
   const d=Math.max(Math.max(red,g,blue)-Math.min(red,g,blue),Math.abs(g-128)*.58);
   if(d<=11)continue;
   buf[i]=red;buf[i+1]=g;buf[i+2]=blue;buf[i+3]=Math.min(255,(d-11)*26);
   x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y);
 }
 if(x1<=x0)throw Error(sheet+' empty');
 const width=x1-x0+1,height=y1-y0+1;
 const raw=await sharp(buf,{raw:{width:r-l,height:b-t,channels:4}})
   .extract({left:x0-l,top:y0-t,width,height}).raw().toBuffer();
 return {raw,w:width,h:height,sheet,bounds:[x0,y0,x1,y1]};
}
const mask=(tile,keep)=>{
 const raw=Buffer.from(tile.raw),{w,h}=tile;
 for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(!keep(i/w,j/h))raw[4*(j*w+i)+3]=0;
 return {...tile,raw};
};
async function add(name,tile,size,pin,parent,extra={}){
 const {w,h,sheet,bounds}=tile;
 const raw=Buffer.from(tile.raw);
 const key='r_'+name;
 const factor=size[0]?size[0]/w:size[1]/h;
 const ratio=[w,h].map(x=>round(x*factor/data.headHeight));
 const pivots=Object.fromEntries(Object.entries(pin).map(([k,[u,v]])=>[k,at(tile,u,v)]));
 const saved=registration[name.replace('insert','vest')];
 if(saved&&saved.px[0]===w&&saved.px[1]===h)Object.assign(pivots,saved.pivots);
 // Extend the hidden joint end with the same source fabric. Only fill
 // missing alpha inside the circular allowance, never overpaint the master.
 const allowance=/^(stick|hook|insideStick|insideHook)$/.test(name)?{}:data.allowance[name.replace('insert','vest')]||{};
 for(const [socket,radius] of Object.entries(allowance)){
   const [cx,cy]=pivots[socket],end=radius/factor;
   for(let y=Math.max(0,Math.floor(cy-end));y<Math.min(h,cy+end);y++)
     for(let x=Math.max(0,Math.floor(cx-end));x<Math.min(w,cx+end);x++){
       const dst=4*(y*w+x);
       if(raw[dst+3]>200||Math.hypot(x-cx,y-cy)>end)continue;
       for(let i=1;i<=8;i++){
         const src=4*(Math.round(y+(cy-y)*i/8)*w+Math.round(x+(cx-x)*i/8));
         if(tile.raw[src+3]>240){tile.raw.copy(raw,dst,src,src+4);break}
         if(i===8){
           const fabric=tile.backing||tile.raw;
           for(let j=0;j<=end;j++){
             const sample=4*(Math.min(h-1,cy+j)*w+cx);
             if(fabric[sample+3]>240){fabric.copy(raw,dst,sample,sample+4);break}
           }
         }
       }
     }
 }
 // Match the local ink contrast of the approved backs in the same palette.
 // Sample across a fixed fraction of a palm. The wrist and fingers of a
 // split hand use exactly the same source samples before separation.
 const strength=({insideOpen:.41,insideFist:.29,insideStick:.30,insideHook:.13,insideHalfHook:.23})[name.replace(/Palm$/,'')];
 if(strength){
   const base=tile.backing||tile.raw,r=Math.round(w*extra.palm*.024);
   for(let y=r;y<h-r;y++)for(let x=r;x<w-r;x++){
     const i=(y*w+x)*4;if(!raw[i+3])continue;
     const around=[i-4*r,i+4*r,i-4*w*r,i+4*w*r].filter(j=>base[j+3]>220);
     if(!around.length)continue;
     const detail=(base[i+1]-around.reduce((v,j)=>v+base[j+1],0)/around.length)*strength;
     const offset=name==='insideHalfHook'?[14,10,5]:[0,0,0];
     for(let ch=0;ch<3;ch++)raw[i+ch]=Math.max(0,Math.min(255,Math.round(raw[i+ch]+detail+offset[ch])));
   }
 }
 // Remove chroma-key spill from the skin, retaining the warm ink contour.
 if(extra.palm)for(let i=0;i<raw.length;i+=4)if(raw[i+2]>raw[i+1]){
   raw[i+2]=Math.round(raw[i+1]*.84);
   raw[i]=Math.max(raw[i],Math.min(255,raw[i+1]*1.32));
 }
 out[name]={key,source:sheet,bounds,px:[w,h],ratio,pivots,parent,...extra};
 pictures[key]=(await sharp(raw,{raw:{width:w,height:h,channels:4}})
   .webp({quality:96,alphaQuality:100,lossless:!!extra.palm}).toBuffer()).toString('base64');
}
async function split(name,tile,size,pins,parent,line,frontTop=false){
 await add(name+'Back',tile,size,pins,parent);
 await add(name+'Front',mask(tile,(x,y)=>frontTop?y<=line(x):y>=line(x)),size,pins,parent);
}
const masters=[
 {name:'side',face:[.60,.31,.86,.94],neck:[.52,.60],
  jaw:[[100,0],[400,0],[400,172],[300,172],[273,149],[258,127],[230,130],[202,132],[186,148],[100,148]],
  shoe:[[144,605],[197,605],[220,609],[232,612],[241,623],[258,631],[270,637],[279,651],[279,672],[149,680]],
  hand:[[150,344],[166,338],[180,375],[191,413],[179,419],[180,441],[167,444],[152,438],[142,420],[142,393],[151,368]]},
 {name:'quarter',face:[.39,.32,.80,.94],neck:[.43,.60],
  jaw:[[100,0],[380,0],[380,166],[268,166],[243,137],[233,121],[205,134],[184,142],[100,148]],
  shoe:[[150,599],[202,597],[214,601],[222,613],[231,621],[248,630],[265,650],[265,673],[150,677]],
  hand:[[147,326],[166,322],[169,343],[181,356],[193,391],[185,402],[178,399],[184,419],[174,430],[151,418],[144,392]]},
 {name:'front',face:[.32,.30,.72,.96],neck:[.50,.64],
  jaw:[[105,0],[380,0],[380,129],[265,129],[257,151],[242,154],[228,151],[215,130],[106,135]],
  shoe:[[152,598],[229,598],[239,649],[239,671],[151,671]],
  hand:[[135,319],[153,318],[147,344],[156,359],[154,393],[146,396],[140,390],[148,412],[140,424],[116,393],[120,356]]}
];
async function build(){
 data.masters.quarter={sheet:'f2-quarter',crown:16,chin:159,ground:671,shoulder:[187,180],hip:[200,343],wrist:[156,326],boot:[162,599,265,672],hand:[144,323,191,429]};
 for(const [i,{name,face,neck,jaw,shoe,hand}] of masters.entries()){
   const sheet=data.masters[name].sheet;
   const head=await cut(sheet,[100,0,400,175],jaw,true);
   const hair=(x,y)=>x<.42+.083*y;
   // Follow the boundary between the forelock and brow. The temple,
   // eye and entire ear belong to the fixed skull even at maximum swing.
   const lock=(x,y)=>x>(y<.28?.804:.846)&&y<.66;
   if(!i){
     await add('hair',mask(head,(x,y)=>x<Math.min(.478,.46+.08*y)),[0,data.headHeight],{root:[.45,.43]},'head');
     await add('lock',mask(head,(x,y)=>x>(y<.282?.783:.84)&&y<.66),[0,data.headHeight],{root:[.794,.35]},'head');
   }
   await add('head'+i,i?head:mask(head,(x,y)=>!hair(x,y)&&!lock(x,y)),[0,data.headHeight],{root:neck},'nape',{face});
   const leather=await cut(sheet,[143,592,282,685],shoe,true);
   // The old boot still had the master's upright shin inside its rim.
   const boot=mask(leather,(x,y)=>i===0?
     !(x>.15&&x<.35&&y<.184)&&!(x>.36&&y<.02+(x-.36)*.84):
     i===1?!(x>.16&&x<.328&&y<.167):!(x>.61&&x<.83&&y<.127));
   const ankle=[[.265,.31],[.25,.30],[.53,.31]][i];
   await split('boot'+i,boot,[0,49],{root:ankle},'Ankle',x=>.22+.10*Math.cos((x-ankle[0])*10));
   // Keep a support profile for toe rolls. The transparent corner of
   // the rectangular tile is several pixels below the leather.
   if(!i){
     const sole=[];
     for(let x=0;x<boot.w;x++){
       let y=boot.h-1;
       while(y>=0&&boot.raw[4*(y*boot.w+x)+3]<150)y--;
       if(y>=0)sole.push([x+.5,y+1]);
     }
     out.boot0Back.sole=sole.filter(([x,y],j)=>!sole.slice(j+1).some(p=>p[1]>=y));
   }
   const open=await cut(sheet,[110,306,200,453],hand,true);
   await add('open'+i,open,[i===2?26:32],{root:[[.46,.13],[.31,.14],[.65,.14]][i]},'Wrist',{palm:i===2?1:.8125});
   const shell=await cut('f2-shell',[i*591,0,(i+1)*591,887]);
   // The narrow return seen through the vent belongs behind the legs.
   // Share the original registration and overlap above the opening.
   if(i===2)await add('returnPanel',mask(shell,(x,y)=>x>.54&&y>.35),[0,318],{root:[.70,.11]},'shoulder');
   if(i)await add('vent'+i,mask(shell,(x,y)=>x>.814&&y>.535),[0,318],{root:[.5,.11]},'shoulder');
   await add('coat'+i,mask(shell,(x,y)=>i?x<=.814||y<.535:x<=.79||y<.56),[0,318],{root:[[.70,.11],[.54,.11],[.5,.11]][i]},'shoulder');
   const vest=await cut('f2-vest',[i*724,0,(i+1)*724,724]);
   const shoulder=[[.40,.21],[.28,.21],[.16,.21]][i];
   const far=[[.73,.2],[.73,.21],[.84,.21]][i];
   const collar=[[.69,.13],[.58,.12],[.50,.11]][i];
   const pins={root:[.5,.86],near:shoulder,far,collar};
   await add('vest'+i,vest,[0,174],pins,'hip');
   // A closed coat conceals the sides of the waistcoat under its panels.
   // Cut a worn insert on the identical registration with hidden shoulders.
   const insert=mask(vest,(x,y)=>{
     const seat=y>.42;
     const band=i===0?(seat?[.34,.64]:[.49,y>.29?.70:.81]):(seat?[.33,.66]:[.214,.76]);
     return x>band[0]&&x<band[1]&&y>(i===0?.09:.16)&&y<.92;
   });
   await add('insert'+i,{...insert,backing:vest.raw},[0,174],pins,'hip');
   const shirt=await cut('f2-collar',[i*724,0,(i+1)*724,724]);
   const centre=[[.36,.62],[.44,.62],[.50,.62]][i];
   const tip=[[.66,.19],[.58,.18],[.5,.16]][i];
   const splitAt=x=>[.51+.41*x,.50+.38*x,.50+.38*x][i];
   await add('neck'+i,mask(shirt,(x,y)=>y<(i?Math.min(.464+.37*x,.633):.51+.41*x-.29*Math.abs(x-.36))||(!i&&Math.hypot(.68*(x-.36),y-.62)<.125)),[0,88],{root:centre,end:tip},'shoulder');
   await split('collar'+i,mask(shirt,(x,y)=>y>.5),[0,88],{root:centre},'shoulder',splitAt);
 }
 for(const [i,cloth] of ['coat','linen'].entries()){
   const arm=await cut('f2-tailor',[i?440:0,0,i?820:430,887]);
   const size=[49];
   const upper=mask(arm,(x,y)=>y<.49||Math.hypot((x-.5)/.43,(y-.49)/.22)<1);
   const lower=mask(arm,(x,y)=>y>.53||Math.hypot((x-.5)/.395,(y-.54)/.15)<1);
   const root=[.50,.524],end=[.50,.90];
   await add(cloth+'Upper',upper,[55],{root:[.56,.13],end:[.5,.615]},'Shoulder');
   await add(cloth+'Lower',lower,size,{root,end},'Elbow');
   await split(cloth+'Cuff',mask(arm,(x,y)=>y>.74),size,{root,end},'Elbow',x=>.895+.20*(x-.5)**2,true);
 }
 const leg=await cut('f2-breeches',[590,0,1030,1024]);
 const thigh=mask(leg,(x,y)=>y>.14||Math.hypot((x-.5)/.415,(y-.145)/.13)<1);
 const pins={root:[.52,.16],end:[.49,.82]};
 await add('thigh',thigh,[60],pins,'Hip');
 await split('knee',mask(thigh,(x,y)=>y>.68),[60],pins,'Hip',x=>.94-.12*(x-.5)**2,true);
 const leather=await cut('f2-breeches',[1090,0,1536,1024]);
 // Rounded allowance under the turn of the boot and the folded breeches.
 const extend=64;
 const sock={...leather,h:leather.h+2*extend};
 const stride=leather.w*4;
 sock.raw=Buffer.alloc(stride*sock.h);
 for(let y=0;y<sock.h;y++){
   const source=Math.min(leather.h-8,Math.max(8,y-extend));
   leather.raw.copy(sock.raw,y*stride,source*stride,(source+1)*stride);
 }
 // Keep enough leather at both sides as the folded knee rides over the shin.
 const original=Buffer.from(sock.raw);
 for(let y=0;y<sock.h*.82;y++)for(let x=0;x<sock.w;x++){
   const radius=10.3*sock.h/138;
   const edge=Math.max(0,radius-y,(y-sock.h*.52)*.26);
   if(Math.hypot(x-sock.w/2,edge)>radius)continue;
   const p=(y*sock.w+x)*4;
   if(sock.raw[p+3]<220){
     // Extend the nearest leather edge so a new vertical stripe never appears.
     let u=x;
     while(Math.abs(u-sock.w/2)>1&&original[4*(y*sock.w+u)+3]<220)u+=u<sock.w/2?1:-1;
     const from=(y*sock.w+Math.round((u+sock.w/2)/2))*4;
     original.copy(sock.raw,p,from,from+4);
   }
 }
 // End the shank in a rounded cap inside the boot. Its source has a
 // second shoe rim at the bottom which must never turn with the shin.
 const cap=Math.round(sock.h*.812);
 for(let y=cap;y<sock.h;y++){
   const sample=cap-1-(y-cap)%32;
   sock.raw.copy(sock.raw,y*stride,sample*stride,(sample+1)*stride);
 }
 await add('shin',mask(sock,(x,y)=>Math.hypot((x-.5)/.44,Math.max(0,.123-y)/.083)<1&&(y<.82||Math.hypot((x-.5)/.37,Math.max(0,y-.87)/.069)<1)),[0,138],{root:[.5,.122],end:[.5,.874]},'Knee');
 // Side sockets that no longer belong to the turn must not grow lobes
 // outside the seat. Both active leg roots have rounded fabric behind them.
 data.allowance.hips={near:10,far:10,root:14};
 const seat=await cut('f2-breeches',[40,77,502,349]);
 await add('hips',mask(seat,(x,y)=>Math.hypot((x-.526)/.292,(y-.548)/.235)<1),[69],{root:[.5,.55],near:[.67,.54],far:[.33,.54]},'hip');
 const fist=await cut('f2-poses',[543,0,1086,724]);
 await add('fist',fist,[32],{root:[.47,.32],grip:[.5,.65]},'Wrist',{palm:26/32});
 for(const [kind,box,width,root,grip] of [
   ['stick',[0,0,1086,724],36,[.34,.29],[.51,.71]],
   ['hook',[1086,0,2172,724],45,[.29,.77],[.62,.32]]
 ]){
   const tile=await cut('f3-hands',box);
   const anchors={root,grip},measure={palm:26/width};
   const fingers=kind==='hook'?(x,y)=>y<.41&&x>.32:(x,y)=>y>.44;
   await add(kind+'Palm',mask(tile,(x,y)=>kind==='hook'?x<.77:y<.88),[width],anchors,'Wrist',measure);
   // The wrist goes into the sleeve, the fingers lie over the shaft.
   await add(kind,mask(tile,(x,y)=>fingers(x,y)),[width],anchors,'Wrist',measure);
 }
 // Paired faces, registered on the wrist and finger crease, not a mirror.
 const palmSheet='f5-palms';
 for(const [label,column,width,root,grip] of [
   ['insideOpen',0,32,[.39,.237]],
   ['insideFist',1,32,[.465,.31]],
   ['insideStick',2,36,[.45,.275],[.51,.70]],
   ['insideHook',3,45,[.31,.775],[.60,.25]]
 ]){
   const tile=await cut(palmSheet,[column*543,0,(column+1)*543,724]);
   const pins=grip?{root,grip}:{root},info={palm:26/width,surface:'palm'};
   if(grip){
     const hook=column===3;
     await add(label+'Palm',{...mask(tile,(x,y)=>hook?y>.16:y<.83),backing:tile.raw},[width],pins,'Wrist',info);
     await add(label,{...mask(tile,(x,y)=>hook?y<.38:y>.47),backing:tile.raw},[width],pins,'Wrist',info);
   }else await add(label,tile,[width],pins,'Wrist',info);
 }
 for(const [i,id] of ['half','insideHalf','halfHook','insideHalfHook'].entries()){
   const edge=[0,540,1040,1590,2172];
   const tile=await cut('f5-between',[edge[i],0,edge[i+1],724]);
   const w=i<2?36:45;
   const pins=i<2?{root:[.48,.24]}:{root:[.28,.74],grip:[.57,.287]};
   const info={palm:26/w,surface:i%2?'palm':'back'};
   data.allowance[id]={root:10};
   await add(id,tile,[w],pins,'Wrist',info);
 }
 for(const [i,id] of ['halfCatch','insideHalfCatch'].entries()){
   const tile=await cut('f5-catch',[1086*i,0,1086*(i+1),724]);
   const pins={root:[.30,.74],grip:[.59,i?.27:.34]};
   const info={palm:26/45,surface:i?'palm':'back'};
   data.allowance[id+'Palm']={root:10};
   await add(id+'Palm',tile,[45],pins,'Wrist',info);
   await add(id,mask(tile,(x,y)=>i?y<.30:y<.48&&x>.46),[45],pins,'Wrist',info);
 }
 data.grips.halfCatch={...data.grips.hook,picture:'halfCatch',inside:'insideHalfCatch',
   axis:[[.4,.34],[.78,.34]],palmAxis:[[.4,.27],[.78,.27]]};
 data.grips.half={...data.grips.open,picture:'half',inside:'insideHalf'};
 data.grips.halfHook={...data.grips.hook,picture:'halfHook',inside:'insideHalfHook',
   axis:[[.21,.287],[.77,.287]],palmAxis:[[.21,.287],[.77,.287]]};
 for(const key of ['open0','open1','open2','fist','stick','stickPalm','hook','hookPalm'])out[key].surface='back';
 await add('belt',await cut('f3-sling',[0,0,590,887]),[0,132],{root:[.23,.05],end:[.9,.94]},'vest');
 // A short stitched tab cut from the strap, on the same chest register.
 const tab=await cut('f3-sling',[600,0,1180,887]);
 const keeper={...tab,h:178,raw:tab.raw.subarray(0,178*tab.w*4)};
 await split('keeper',keeper,[12],{root:[.5,.46]},'vest',x=>.18);
 for(const [key,width,px,parent,root] of [['club',31.7,[64,400],'tip',[.5,.94]],['strap',12,[58,400],'shoulder',[.5,.15]],['lining',90,[312,400],'hip',[.5,.1]]]){
   const info=await sharp(Buffer.from(pictures[key],'base64')).metadata();
   const w=info.width,h=info.height;
   out[key]={key,px:[w,h],ratio:[width/data.headHeight,width*h/w/data.headHeight],parent,pivots:{root:at({w,h},...root)}};
 }
 // The turned sockets are farther apart. Keep the same breeches and
 // root but include the hidden fabric under both outside thigh roots.
 data.allowance.hipsWide={left:10,right:10,root:10};
 await add('hipsWide',{...mask(seat,(x,y)=>Math.hypot(x-.5,y-.55)<.16||
   Math.hypot(x-.5,y-.49)<.18||
   Math.hypot(Math.abs(x-.5)-.29,y-.55)<.16),backing:seat.raw},
   [69],{root:[.5,.55],left:[.21,.55],right:[.79,.55]},'hip');
 for(const a of data.views){
   const i=masters.findIndex(b=>b.name===a.master);
   a.pictures={};
   for(const key of Object.keys(out)){
     const simple=key.replace(/\d/g,'');
     if(!/\d/.test(key)||key.includes(i))a.pictures[simple]=key;
   }
   if(data.turnaround[a.master])a.pictures.hips='hipsWide';
 }
 fs.writeFileSync('rig.json',JSON.stringify(data,null,2)+'\n');
 const tags='<script id="paper" type="application/json">'+JSON.stringify(data)+'</script>\n';
 fs.writeFileSync('bench.html',html.replace(/<script id="paper"[^]*?<\/script>\s*/,'')
   .replace(/<script id="paint"[^]*?<\/script>/,()=>tags+stamp+'\n'+JSON.stringify(pictures,null,1)+'\n</script>'));
}
build();
