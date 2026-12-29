// node drawn.mjs [base] [move] — run in art/anim, with the existing Chrome.
// The baseline is the unmodified HTML blob, including its embedded pictures.
import puppeteer from 'puppeteer-core';
import {execFileSync} from 'node:child_process';
import {existsSync,mkdirSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const dir=resolve('../../artifacts/fix5');
mkdirSync(dir,{recursive:true});
const base=process.argv.includes('base'),free=process.argv.includes('free');
const path=base?dir+'/base.html':'bench.html';
if(base)writeFileSync(path,execFileSync('git',['show','763ad40:art/anim/bench.html'],{maxBuffer:16e6}));
const chrome='C:/Program Files/Google/Chrome/Application/chrome.exe';
const browser=await puppeteer.launch({protocolTimeout:1200000,args:['--disable-accelerated-2d-canvas'],
 executablePath:process.env.CHROME??(existsSync(chrome)?chrome:'/usr/bin/google-chrome')});
try{
 const page=await browser.newPage(),issues=[];
 page.on('pageerror',e=>issues.push(e.message));
 page.on('request',r=>{if(!r.url().startsWith('file:'))issues.push(r.url())});
 await page.setOfflineMode(true);
 await page.goto(pathToFileURL(resolve(path)).href);
 await page.evaluate(async()=>{playing=false;await loaded});
 const report=await page.evaluate(({base,free,only})=>{
  const W=850,Ht=640,k=360/H,X=360,Y=510;
  const surface=document.createElement('canvas');
  surface.width=W;surface.height=Ht;
  const c=surface.getContext('2d',{willReadFrequently:true});
  c.setTransform(k,0,0,-k,X,Y);
  const owners=new Uint8Array(W*Ht);
  const file={};
  const raster=c.drawImage.bind(c),clear=c.clearRect.bind(c);
  let pending,partsList,byId,clipping=0;
  const stack=[];
  for(const fn of ['save','restore','clip']){
    const original=c[fn].bind(c);
    c[fn]=(...args)=>{
      if(fn==='save')stack.push(clipping);
      if(fn==='restore')clipping=stack.pop();
      if(fn==='clip')clipping++;
      original(...args);
    };
  }
  const map={sideHead:'head',frontHead:'head',quarterHead:'head',frontNeck:'neck',
    plainThigh:'thigh',singleShin:'shin',laceBoot:'boot',squareBoot:'boot',
    upper:'upper',lower:'lower',shirtUpper:'upper',shirtLower:'lower',
    open:'hand',tucked:'hand',grip:'hand',fist:'hand',pocket:'hand',rungHand:'hand',along:'hand',across:'hand'};
  const trace=(side,key,m,rect,meta)=>{
    const id=meta?.id??(side==='weapon'?key:side+(map[key]||key.replace(/^bib\d/,'vest')));
    pending={id,key,meta};
  };
  trace.mesh=(key,mesh,cloth)=>{pending={id:/^r_(returnPanel|vent)/.test(key)?'returnPanel':'coat',key,meta:{mesh,strip:cloth.el.width/cloth.w,view:currentView}}};
  let currentView;
  const hue=(r,g,b)=>Math.atan2(Math.sqrt(3)*(g-b),2*r-g-b)*180/Math.PI;
  const tones=new Map();
  function tone(img){
    if(tones.has(img))return tones.get(img);
    const el=document.createElement('canvas');el.width=img.width;el.height=img.height;
    const ctx=el.getContext('2d');ctx.drawImage(img,0,0);
    const d=ctx.getImageData(0,0,el.width,el.height).data;
    let r=0,g=0,b=0;
    for(let i=0;i<d.length;i+=4)if(d[i+3]>200){r+=d[i];g+=d[i+1];b+=d[i+2]}
    const a=hue(r,g,b);tones.set(img,a);return a;
  }
  // Rasterize each real draw with the player's active transform and clip.
  // Retain both the isolated mask and the last opaque owner at each pixel.
  c.drawImage=(img,x,y,w,h)=>{
    if(!pending)throw Error('unlabelled draw');
    const {id,key,meta}=pending;pending=null;
    const m=c.getTransform(),inv=m.inverse();
    const pos=(u,v)=>[m.a*(x+w*u)+m.c*(y+h*v)+m.e,m.b*(x+w*u)+m.d*(y+h*v)+m.f];
    const corners=[pos(0,0),pos(1,0),pos(0,1),pos(1,1)];
    const xs=corners.map(p=>p[0]),ys=corners.map(p=>p[1]);
    const l=Math.max(0,Math.floor(Math.min(...xs))),t=Math.max(0,Math.floor(Math.min(...ys)));
    const r=Math.min(W,Math.ceil(Math.max(...xs))),b=Math.min(Ht,Math.ceil(Math.max(...ys)));
    if(l>=r||t>=b)throw Error('outside capture '+id);
    raster(img,x,y,w,h);
    const bytes=c.getImageData(l,t,r-l,b-t).data;
    c.save();c.resetTransform();clear(l-1,t-1,r-l+2,b-t+2);c.restore();
    const n=partsList.length+1;
    const width=Math.hypot(m.a,m.b)*w,height=Math.hypot(m.c,m.d)*h;
    const a={id,key,meta,n,l,t,r,b,width,height,pos,clipping,
      compression:Math.hypot(m.a,m.c)/Math.hypot(m.b,m.d),sx:width/img.width,sy:height/img.height,count:0,
      has:(u,v)=>u>=l&&u<r&&v>=t&&v<b&&bytes[4*((v-t)*(r-l)+u-l)+3]>=128,
      uv:(u,v)=>[(inv.a*u+inv.c*v+inv.e-x)/w,(inv.b*u+inv.d*v+inv.f-y)/h]};
    if(/^(far|near)(upper|lower|thigh|shin|boot)/.test(id)&&tiles[key]&&img!==tiles[key]){
      const d=Math.abs(tone(img)-tone(tiles[key]));a.tint=Math.min(d,360-d);
    }
    let z=3;
    for(let v=t;v<b;v++)for(let u=l;u<r;u++,z+=4)if(bytes[z]>=128){
      owners[v*W+u]=n;a.count++;
    }
    partsList.push(a);
    byId[id]??=a;
    if(id.endsWith('bootBack'))byId[id.slice(0,-4)]=a;
  };
  function overlap(a,b,visible=false){
    if(!a||!b)return 0;
    let hits=0;
    const right=Math.min(a.r,b.r),bottom=Math.min(a.b,b.b);
    for(let v=Math.max(a.t,b.t);v<bottom;v++)for(let u=Math.max(a.l,b.l);u<right;u++)
      if((!visible||owners[v*W+u]===a.n)&&a.has(u,v)&&b.has(u,v))hits++;
    return hits;
  }
  // Invariant UV tests also exercise the extrema of the loose cuts.
  // Each forbidden pixel is transformed at both stops, in local pixels.
  const dirty={},limits={};
  for(const id of ['hair','lock','boot0Back','boot1Back','boot2Back']){
    const d=paper.attachments[id],tile=tiles[d.key],[w,h]=d.px;
    const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
    const g=canvas.getContext('2d');g.drawImage(tile,0,0);
    const src=g.getImageData(0,0,w,h).data;
    const limit=paper.weight[id]?.limit??63;
    const [cx,cy]=d.pivots.root;
    const samples=limits[id]=[0,0];
    for(let v=0;v<h;v++)for(let u=0;u<w;u++){
      const j=(v*w+u)*4,x=u/w,y=v/h;
      if(src[j+3]<128)continue;
      const leak=id==='hair'?x>.48&&y>.488&&src[j]-src[j+2]>49:
        id==='lock'?x<.81&&y>.345&&src[j]-src[j+2]>50:
        id==='boot0Back'?x>.17&&x<.32&&y<.174:
        id==='boot1Back'?x>.17&&x<.31&&y<.15:x>.62&&x<.78&&y<.095;
      if(!leak)continue;
      for(const [i,t] of [-limit,limit].entries()){
        const du=(u-cx)*cos(t)-(v-cy)*sin(t),dv=(u-cx)*sin(t)+(v-cy)*cos(t);
        if(Math.abs(du)+Math.abs(dv)>0)samples[i]++;
      }
    }
    dirty[d.key]=samples.some(Boolean);
  }
  // Compare decoded, unshaded hand faces at a common palm breadth.
  // Line contrast is the mean absolute local high-pass response in the skin.
  function skin(id){
    const d=paper.attachments[id],img=tiles[d.key],el=document.createElement('canvas');
    const w=el.width=Math.round(96/d.palm),h=el.height=Math.round(w*img.height/img.width);
    const g=el.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(img,0,0,w,h);
    const bytes=g.getImageData(0,0,w,h).data;
    let rgb=[0,0,0],n=0,ink=0,m=0,fringe=0;
    for(let i=0;i<bytes.length;i+=4){
      const r=bytes[i],green=bytes[i+1],b=bytes[i+2];
      if(bytes[i+3]<160)continue;
      if(b>green+9&&r>green+12)fringe++;
      if(r<80||r-b<23)continue;
      for(let j=0;j<3;j++)rgb[j]+=bytes[i+j];
      n++;
      if([i-8,i+8,i-8*w,i+8*w].every(p=>bytes[p+3]>200)){
        ink+=Math.abs(green-(bytes[i-7]+bytes[i+9]+bytes[i-8*w+1]+bytes[i+8*w+1])/4);m++;
      }
    }
    return {rgb:rgb.map(v=>v/n),ink:ink/m,fringe};
  }
  const skins={},mismatch=new Set(),purple=new Set();
  for(const [id,d] of Object.entries(paper.attachments))if(d.surface&&d.palm){
    const info=skins[id]=skin(id);
    if(info.fringe)purple.add(d.key);
    if(d.surface!=='palm'||id.endsWith('Palm'))continue;
    const peer=id.slice(6).toLowerCase(),back=peer==='open'?'open0':peer==='halfhook'?'halfHook':peer==='halfcatch'?'halfCatch':peer;
    if(!paper.attachments[back])throw Error('no matching hand '+id);
    const ref=skin(back);
    info.delta=Math.hypot(...ref.rgb.map((v,i)=>v-info.rgb[i]));
    info.lines=info.ink/ref.ink;
    if(info.delta>12||info.lines<.9||info.lines>1.1)mismatch.add(d.key);
  }
  // Examine the cut edge at atlas resolution, then intersect the suspect
  // boundary with the visible owner mask instead of counting hidden seams.
  function contour(id){
    const {key,px:[w,h]}=paper.attachments[id],el=document.createElement('canvas');
    el.width=w;el.height=h;
    const g=el.getContext('2d');g.drawImage(tiles[key],0,0);
    const alpha=g.getImageData(0,0,w,h).data;
    const rows=[];
    for(let x=0;x<w;x++){
      let y=h-1;
      while(y>=0&&alpha[(y*w+x)*4+3]<128)y--;
      rows.push(y);
    }
    return {w,h,rows};
  }
  const seats={};
  for(const key of ['hips','hipsWide'])if(paper.attachments[key]){
    const seat=seats[paper.attachments[key].key]=contour(key);
    seat.flat=seat.rows.map((v,x,a)=>x>=16&&x<a.length-16&&v>0&&
    Math.abs(a[x+16]+a[x-16]-2*v)<=1&&Math.abs(a[x+16]-a[x-16])<15);
  }
  if(only==='skin')return {skins,summary:{}};
  document.querySelector('[data-art=parts]').click();
  const frames=scene(options).frames;
  const keys=['grip','wrist','depth','stack','collar','panel','10','12','weight','1','2','3','4','5','6','7','8','9','P1','P2','P3','P4','13','copy','heel','cuff','arrival','sockets','steps','seam','feet','14','carry','swap','curl','P6','seat','stub','purple','push','shoulder'];
  options.art='parts';options.physics=true;
  const dynamics=['holder','stick','back','front','hem','hair','lock'];
  function weight(name,n){
    if(typeof stepWeight!=='function')return {ok:false,missing:dynamics};
    const result={ok:true};
    for(const id of dynamics){
      const state={angle:0,v:0},values=[];
      for(let f=0;f<=40;f++){
        stepWeight(id,state,f===0?-6:0,0);
        values.push(state.angle);
      }
      const cross=values.findIndex(x=>x*values[0]<0);
      const last=values.findLastIndex(x=>Math.abs(x)>.1);
      let seam=0,travel=0;
      if(['walk','run'].includes(name)){
        const cycle=weightsFor(dressed(name,0).cycle);
        seam=Math.abs(cycle[n][id]-cycle[0][id])*rad*paper.weight[id].length*k;
        const v=cycle.map(x=>x[id]);
        travel=Math.max(...v)-Math.min(...v);
      }
      result[id]={cross,last,seam,travel};
      if(cross<1||last>=40||seam>1||(['walk','run'].includes(name)&&!travel))result.ok=false;
    }
    return result;
  }
  for(const name of [...Object.keys(moves),'sequence']){
    if(only&&name!==only)continue;
    const n=name==='sequence'?frames.length:timing(name,3).frames;
    const variants=['idle','walk','run','turn','pivot','flinch'].includes(name)?[false,true]:[false];
    const out=file[name]={frames:n,skins,mount:0,sway:0,limits,side:0,detail:{},weight:weight(name,n),all:{},checks:0,bad:Object.fromEntries(keys.map(key=>[key,[]])),why:{},minFace:1,maxHue:0};
    for(const armed of variants)for(const coat of [true,false]){
      const timeline=[];
      let lastFeet={},stage=null,since=0,lastDepth=null;
      let last={},prev={},prevSize={},prevPins={};
      for(let f=0;f<n;f++){
        const raw=name==='sequence'?onPath(frames,f,coat):dressed(name,f,3,true,coat,armed);
        if(name==='climb')raw.q.ladder=true;
        const pose=typeof partsPose==='function'?partsPose(raw,options):project(raw),{p,q,view}=pose;
        out.checks++;owners.fill(0);partsList=[];byId={};
        currentView=paintedViews(pose).torso;parts(c,pose,false,false,trace);
        const a=byId, rear=view.panel<0?'near':'far';
        const fails=new Set();
        function fail(rule,what){
          fails.add(String(rule));
          const reason=rule+' '+what;
          out.all[reason]=(out.all[reason]||0)+1;
          {
            out.why[reason]=(out.why[reason]||0)+1;
            (out.detail[reason]??=[]).push([f,+coat,+armed]);
          }
        }
        const head=a.head,body=a.coat||a.vest;
        if(!head||!body||!a.hips)throw Error('missing head/body '+name);
        const direction=a.vest.meta?.view??body.meta?.view??(view.panel<0?4-Number(body.key.at(-1)):Number(body.key.at(-1)));
        const facing=head.meta?.view??(view.face.forward<0?4:0);
        if(head.meta&&Math.abs(direction-facing)>(name==='idle'&&!q.join?0:1))fail(1,'head and chest');
        const hip=a.hips.meta?.view??(view.hip<0?3:1);
        const dirs=[direction,hip,...sides.map((s,i)=>a[s+'boot'].meta?.view??(a[s+'boot'].key==='squareBoot'?2:view.soles[i].x<0?3:1))];
        if(Math.max(...dirs)-Math.min(...dirs)>(name==='idle'||(!q.join&&name==='walk')?0:1))fail(1,'views');
        // FIX-1 side torso is strict profile over a three-quarter pelvis.
        if([0,4].includes(direction)&&hip!==direction)fail(1,'profile over quarter hips');
        const sizes={},pins={};
        for(const z of partsList){
          const {id,key,meta}=z;
          if(!z.count)fail(8,'empty '+id);
          if(z.clipping||(!['coat','lining','returnPanel'].includes(id)&&Math.abs(z.sx/z.sy-1)>.001))fail(8,'clip/scale '+id);
          if(a[id]!==z)fail(8,'multiple '+id);
          if(z.tint>6)fail('P3',id);
          out.maxHue=Math.max(out.maxHue,z.tint||0);
          // Measure in local picture axes, independent of screen rotation.
          // Calibrated palm breadth, not fingertip reach, survives a fist swap.
          const kind=id.replace(/^(near|far)/,'');
          const size=(kind==='hand'||kind==='palm')?[z.width*(meta?.palm??(key==='open'?.88:1))]:[z.width,z.height];
          const expected=meta?.palm?[.27]:meta?.ratio??({boot:[.84,.50],hand:[.27],hips:[.65,.40],upper:[.42,.98],
            lower:[.43,.71],shin:[.35,.87],thigh:[.54,1.22],vest:[.66,1.65],neck:[.28,.57]}[kind]);
          if(expected&&id!=='coat'){
            if(meta?.palm&&Math.abs(size[0]/head.height/.27-1)>.06)fail(2,'palm '+id);
            if(expected.some((v,i)=>Math.abs(size[i]/head.height/v-1)>.06))fail(2,'master '+id);
            if(prevSize[id]?.some((v,i)=>Math.abs(size[i]/v-1)>.03))fail(2,'jump '+id);
            sizes[id]=size;
          }
          // Independent landmarks on the registered 480 x 720 masters.
          // These test the actual silhouettes with known outlines. Hidden
          // allowances have only the cut registration as their reference.
          const ix=meta?Math.min(meta.view,4-meta.view):key==='frontHead'||key==='squareBoot'?2:key==='quarterHead'?1:0;
          if(/^r_open/.test(key)){
            const [w,h]=[[45,100],[47,106],[32,103]][ix],ref=[139,143,138][ix];
            if([z.width,z.height].some((d,i)=>Math.abs(d/head.height*ref/[w,h][i]-1)>.06))fail(2,'open ruler '+id);
          }
          const guide=({head:[[235,139],[203,143],[190,138]],boot:[[117,71],[103,73],[78,69]],
            bootBack:[[117,71],[103,73],[78,69]],coat:[[185,448],[193,426],[195,430]]})[kind]?.[ix];
          if(guide&&kind!=='coat'){
            const ref=[139,143,138][ix];
            if([z.width,z.height].some((d,i)=>Math.abs(d/head.height*ref/guide[i]-1)>.06))fail(2,'ruler '+id);
          }
          if(prev[id]&&a[id]===z)for(const other of partsList){
            if(other.n>=z.n)break;
            if(a[other.id]!==other)continue;
            if(prev[other.id]>prev[id]&&overlap(z,other)>.02*Math.min(z.count,other.count))fail(3,'cross '+id+' '+other.id);
          }
        }
        const trunk=[a.hips,a.vest,a.coat,a.neck,a.head].filter(Boolean);
        for(const z of partsList)if(z.id.startsWith(rear)&&[0,1,3,4].includes(direction)){
          for(const b of trunk)if(z.n>b.n&&overlap(z,b,true)){fail(3,'far '+z.id);break}
        }
        // Check a common pixel in the socket, not two unrelated overlaps
        // at opposite ends of a limb. The allowance is one palm radius
        // plus the 6 px root margin. Socket coordinates are in image space.
        function insertion(id,back,item,front){
          const s=id.match(/^(near|far)/)?.[0]||'';
          const joint=({cuff:s+'Wrist',knee:s+'Knee',boot:s+'Ankle',collar:'shoulder'})[id.slice(s.length)];
          const [x,y]=(joint?item.meta?.pins[joint]:null)??(id.endsWith('fingers')?pin(back,'grip'):back.pos(.5,.38));
          for(let v=Math.round(y)-17;v<=y+17;v++)for(let u=Math.round(x)-17;u<=x+17;u++)
            if((u-x)**2+(v-y)**2<=17**2&&front.has(u,v)&&item.has(u,v)&&back.has(u,v))return true;
          return false;
        }
        function sandwich(id,inner){
          const back=a[id+'Back'],front=a[id+'Front'],item=a[inner];
          if(!back||!front||!item||!(back.n<item.n&&item.n<front.n)||!overlap(item,back)||!overlap(item,front)||!insertion(id,back,item,front)){
            fail(4,id);
            if(id==='loop')fail(7,'loop');
            if(id.endsWith('pocket'))fail('P4',id);
          }
        }
        const point=t=>[Math.round(X+k*p[t][0]),Math.round(Y-k*p[t][1])];
        function joint(label,one,two){
          const parent=a[one],child=a[two];
          const at=parent.meta?.pins?.[label]??child.meta?.pins?.[label]??point(label);
          let thin=false,hole=false;
          const [x,y]=at.map(Math.round);
          if(label.endsWith('Shoulder')){
            const uv=parent.uv(...at),id=parent.key+label;
            if(prevPins[id]?.some((u,i)=>Math.abs(uv[i]-u)>.014))fail(5,'wandering '+label);
            pins[id]=uv;
          }
          for(let dx=-6;dx<=6;dx++)for(let dy=-6;dy<=6;dy++)if(dx*dx+dy*dy<=36){
            const u=x+dx,v=y+dy;
            if(!owners[v*W+u])hole=true;
            if(!parent.has(u,v)||!child.has(u,v))thin=true;
          }
          if(hole)fail('P2',label);
          if(thin)fail(5,label);
        }
        for(const [i,s] of sides.entries()){
          const wristTile=a[s+'palm']&&a[s+'hand'].n>a[s+'cuffFront'].n?s+'palm':s+'hand';
          sandwich(s+'cuff',wristTile);sandwich(s+'boot',s+'shin');sandwich(s+'knee',s+'shin');
          if(a[s+'hand'].meta?.pocket??(view.pockets[i]&&!(q.inHand&&!i)))sandwich(s+'pocket',s+'hand');
          joint(s+'Shoulder','vest',s+'upper');joint(s+'Elbow',s+'upper',s+'lower');
          joint(s+'Wrist',s+'lower',wristTile);joint(s+'Hip','hips',s+'thigh');
          joint(s+'Knee',s+'thigh',s+'shin');joint(s+'Ankle',s+'shin',s+'boot');
        }
        joint('nape','neck','head');joint('shoulder','vest','neck');joint('hip','vest','hips');
        sandwich('collar','neck');
        if(!q.inHand){
          sandwich(paper.carry?'keeper':'loop','club');
          if(a.club.n>head.n&&overlap(a.club,head,true))fail(7,'hair');
        }else if(!overlap(a.nearhand,a.club))fail('P4','club');
        if(q.ladder&&!q.join)for(const s of sides){
          const [gx,gy]=p[s+'Grip'];
          if(Math.abs(gx-rig.rail)<.01&&Math.abs((gy+pose.lift)/rung-Math.round((gy+pose.lift)/rung))<.001){
            let hit=false;
            for(let u=-30;u<=30;u++)for(let v=0;v<9;v++)
              if(a[s+'hand'].has(Math.round(X+k*(gx+u)),Math.round(Y-k*(gy-v))))hit=true;
            if(!hit)fail('P4','rung');
          }
        }
        if(coat){
          if(!a.coat||partsList.filter(z=>z.id==='coat').length!==1)fail('P1','coat');
          else{
            const cloth=a.coat;
            // Find both outer boundaries on each row in the coat plane.
            const span=cloth.meta?.opening;
            const edges=new Map();
            if(!span)for(let v=cloth.t;v<cloth.b;v++)for(let u=cloth.l;u<cloth.r;u++)if(cloth.has(u,v)){
              const [x,y]=cloth.uv(u,v),j=Math.round(y*cloth.height);
              const pair=edges.get(j)??[1,0];pair[0]=Math.min(pair[0],x);pair[1]=Math.max(pair[1],x);edges.set(j,pair);
            }
            const z=a.vest;
            outer:for(let v=z.t;v<z.b;v++)for(let u=z.l;u<z.r;u++)if(owners[v*W+u]===z.n){
              const [x,y]=cloth.uv(u,v),j=Math.round(y*cloth.height);
              const pair=span?span(y):edges.get(j);
              if(!pair||x<pair[0]||x>pair[1]){fail(6,'vest');break outer}
            }
          }
        }
        // FIX-3. All distances below are on the actual 360 px raster.
        const side=[0,4].includes(direction)&&direction===facing;
        const front=rear==='near'?'far':'near';
        const degrees=(a,b)=>Math.atan2(b[1]-a[1],b[0]-a[0])/rad;
        const difference=(a,b)=>Math.abs(mod(a-b+180,360)-180);
        const gap=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
        const defs=Object.fromEntries(Object.values(paper.attachments).map(d=>[d.key,d]));
        const pin=(z,name='root')=>{
          const d=defs[z.key],pt=d&&(z.meta?.pivots??d.pivots)[name];
          return pt?z.pos(pt[0]/d.px[0],pt[1]/d.px[1]):z.pos(.5,.5);
        };
        const axis=z=>degrees(z.pos(.5,0),z.pos(.5,1));
        const group=re=>partsList.filter(z=>re.test(z.id));
        for(const s of sides){
          const hand=a[s+'hand'],lower=a[s+'lower'],at=pin(hand);
          const fore=degrees(pin(lower),pin(lower,'end'));
          const bend=difference(hand.meta?.form&&paper.grips[hand.meta.form].axis?degrees(at,pin(hand,'grip')):axis(hand),fore);
          // Only one visible plane. Radial deviation is measurable for
          // the back-of-hand views; profile hands show flexion instead.
          const limit=paper.grips?.[hand.meta?.form]?.plane==='sideways'||/^r_(rung|open)/.test(hand.key)?25:60;
          if(bend>limit+.01)fail('wrist',s+' '+limit);
          const [gx,gy]=p[s+'Grip'];
          const planted=q.ladder&&Math.abs(gx-(q.railX??rig.rail))<.01&&
            Math.abs((gy+pose.lift)/rung-Math.round((gy+pose.lift)/rung))<.001;
          const club=q.inHand&&s==='near';
          if(!club&&!planted)continue;
          const item=club?a.club:a[s+'bar'],palm=a[s+'palm'];
          const rule=paper.grips?.[hand.meta?.form];
          const guide=(defs[hand.key]?.surface==='palm'?rule?.palmAxis:rule?.axis)??(club?[[.5,.4],[.5,.9]]:[[.2,.6],[.8,.6]]);
          const angle=degrees(...guide.map(pt=>hand.pos(...pt)));
          const err=difference(angle,club?axis(item):0);
          if(Math.min(err,180-err)>5.001)fail('grip',s+' axis');
          if(!palm||!item||!(palm.n<item.n&&item.n<hand.n)||!insertion(s+'fingers',palm,item,hand))
            fail('grip',s+' wrap');
          if(!club){
            if(!item||Math.abs(pin(item)[1]-item.height/2-(Y-k*gy))>3)fail('grip',s+' rung');
            // Mere tangency at a knuckle is not a wrap. The painted
            // fold must be over the nine-unit rung, between its edges.
            if(!item||Math.abs(pin(hand,'grip')[1]-pin(item)[1])>item.height/2)fail('grip',s+' nail line');
          }
        }
        const cranium=group(/^(head|hair|lock)$/);
        const arm=s=>group(new RegExp('^'+s+'(upper|lower|cuff|hand|palm|bar)'));
        for(const s of sides)for(const z of [...arm(s),...((s==='near'&&q.inHand)?[a.club]:[])])
          for(const h of cranium)if((s===front?z.n<h.n:z.n>h.n)&&overlap(z,h))fail('depth',z.id);
        for(const s of ['Back','Front'])for(const t of ['Back','Front']){
          const z=a[front+'boot'+s],b=a[rear+'boot'+t];
          if(z.n<b.n&&overlap(z,b))fail('depth','boot');
        }
        // A shoe may be correctly ordered but disappear in a stack.
        const fb=a[rear+'bootBack'],nb=a[front+'bootBack'];
        if(overlap(fb,nb)>.35*fb.count)fail('stack','boot');
        const collar=a.collarFront;
        for(const z of [a.neck,head]){
          outer:for(let v=z.t;v<z.b;v++)for(let u=z.l;u<z.r;u++){
            if(owners[v*W+u]!==z.n)continue;
            const [x,y]=collar.uv(u,v);
            if(y>.51+.41*x+.012&&y>.51){fail('collar',z.id);break outer}
          }
        }
        if(coat){
          const legs=group(/^(near|far)(thigh|shin|knee|boot)/);
          for(const z of legs){
            if(a.lining.n>z.n&&overlap(a.lining,z))fail('panel','lining');
            if(a.returnPanel&&a.returnPanel.n>z.n&&overlap(a.returnPanel,z))fail('panel','return');
            if(a.coat.n<z.n&&overlap(z,a.coat))fail('panel','front');
          }
          // The long return on the profile painting belongs behind
          // the leg from the vent down. Test source UV, not screen x.
          const cloth=a.coat,{mesh,strip}=cloth.meta;
          for(const z of legs){
            outer:for(let v=z.t;v<z.b;v++)for(let u=z.l;u<z.r;u++){
              if(!z.has(u,v)||owners[v*W+u]!==cloth.n)continue;
              const [x,y]=cloth.uv(u,v);
              if(y<.60||y>=1)continue;
              const row=y*32,j=Math.floor(row);
              const offset=mix(mesh.rows[j].x,mesh.rows[j+1].x,row-j);
              if((x*strip-1.5)-offset/mesh.width>.84){fail('panel','return');break outer}
            }
          }
        }
        // Independent landmarks in the registered light-table pictures.
        const ix=Math.min(direction,4-direction),sgn=direction>2?-1:1;
        const chest=a.vest,basePt=pin(chest),shoePts={},feet=[];
        const anyPixel=(z,predicate)=>{
          for(let v=z.t;v<z.b;v++)for(let u=z.l;u<z.r;u++)
            if(z.has(u,v)&&predicate(u,v))return true;
          return false;
        };
        const onRung=(s)=>{
          const [x,y]=p[s+'Grip'];
          return Math.abs(x-(q.railX??rig.rail))<.01&&Math.abs((y+pose.lift)/rung-Math.round((y+pose.lift)/rung))<.001;
        };
        const entry={mirror:(q.facing||1)*(pose.mirrored?-1:1)};
        for(const id of ['head','vest','nearboot','farboot','nearhand','farhand']){
          const z=a[id],form=z.meta.form;
          entry[id]={key:z.key,half:/^half/.test(form),closed:['hook','stick'].includes(form),
            scale:z.compression};
          if(mismatch.has(z.key))fail('P6',z.key);
          if(purple.has(z.key))fail('purple',z.key);
        }
        timeline.push(entry);
        const seat=seats[a.hips.key];
        if(anyPixel(a.hips,(u,v)=>{
          if(owners[v*W+u]!==a.hips.n)return false;
          const [x,y]=a.hips.uv(u,v),col=Math.floor(x*seat.w);
          return seat.flat[col]&&seat.rows[col]-y*seat.h<7;
        }))fail('seat','flat edge');
        const faceView=paper.views[direction],away=faceView.rear;
        const ladder=q.ladder||q.railX!=null&&q.join;
        for(const s of sides){
          const hand=a[s+'hand'],form=hand.meta.form,far=s===away;
          const expected=far&&(direction!==2||ladder||q.counter>.4)?'palm':'back';
          const actual=defs[hand.key]?.surface??'back';
          if(actual!==expected)fail('13',s+' '+expected);
          const hooked=!!q.ladder&&onRung(s),held=s==='near'&&q.inHand;
          const cuff=a[s+'cuffFront'];
          if(held||hooked){
            if(anyPixel(hand,(u,v)=>{
              if(cuff.n<hand.n||!cuff.has(u,v))return false;
              const [x,y]=hand.uv(u,v);
              return held?y>.44:y<.41&&x>.32;
            }))fail('cuff',s);
          }
          if(ladder){
            const rail=X+k*(q.railX??rig.rail),pitch=k*rung;
            const hit=anyPixel(hand,(u,v)=>Math.abs(u+.5-rail)<36*k&&mod(v+.5-Y-k*pose.lift,pitch)<9*k);
            const bar=a[s+'bar'];
            const over=a[s+'rail'];
            const behind=over&&over.n>hand.n&&!anyPixel(hand,(u,v)=>Math.abs(u+.5-rail)<36*k&&mod(v+.5-Y-k*pose.lift,pitch)<9*k&&!over.has(u,v));
            if(hit&&form==='open')fail('curl',s+' flat across rung');
            if(hit&&!behind&&(!bar||!['halfCatch','hook'].includes(form)||!(a[s+'palm']?.n<bar.n&&bar.n<hand.n)))fail('arrival',s+' rung');
            if(form==='hook'&&!bar&&!hooked)fail('arrival',s+' air');
          }
          if(s==='near'&&['draw','stow'].includes(q.name)){
            const stick=a.club;
            if(form==='open'&&anyPixel(hand,(u,v)=>stick.has(u,v)&&stick.uv(u,v)[1]>.8))fail('curl','flat across stick');
            if(anyPixel(hand,(u,v)=>stick.has(u,v)&&stick.uv(u,v)[1]>.8)&&hand.n>stick.n&&
              !(form==='stick'&&a.nearpalm?.n<stick.n))fail('arrival','handle');
          }
          if(ix){
            const socket=chest.pos(...(ix===1?(far?[.80,.184]:[.192,.184]):[far?.873:.127,.185]));
            if(gap(pin(a[s+'upper']),socket)>3)fail('sockets',s);
          }
          const boot=a[s+'bootBack'],lip=a[s+'bootFront'],shin=a[s+'shin'];
          if(gap(pin(boot),pin(lip))>.01||difference(axis(boot),axis(lip))>.01)fail('heel',s+' offset');
          if(dirty[boot.key])fail('heel',s+' extra shin');
          if(anyPixel(shin,(u,v)=>{
            if(owners[v*W+u]!==shin.n)return false;
            const uv=shin.uv(u,v),knee=pin(a[s+'thigh'],'end');
            return uv[1]<.08||uv[1]<.18&&v<knee[1]-6;
          }))fail('stub',s);
          const ankle=pin(shin,'end');
          shoePts[s]=ankle;
          const prevFoot=lastFeet[s],dx=prevFoot?ankle[0]-prevFoot[0]:0,dy=prevFoot?ankle[1]-prevFoot[1]:0;
          const low=Math.min(...['Heel','Toe','Ball'].map(id=>p[s+id][1]))+level(q);
          const planted=low<1&&!ladder;
          const toe=degrees(boot.pos(.2,.83),boot.pos(.8,.83));
          if(name==='run'&&coat&&!armed&&!planted)(out.arc??=[]).push([s,f,dx,dy,toe,Math.atan2(dy,dx)/rad].map(v=>typeof v==='number'?Math.round(v*10)/10:v));
          const orient=boot.key.match(/boot(\d)/)?.[1];
          const push=q.name==='walk'&&planted&&p[s+'Heel'][1]>p[s+'Toe'][1]+6;
          if(push&&toe<4)fail('push',s);
          if(planted&&!push&&Math.min(difference(toe,0),difference(toe,180))>3)fail('feet',s+' floor');
          if(!planted&&Math.hypot(dx,dy)>.5&&difference(toe,Math.atan2(dy,dx)/rad)>25)fail('feet',s+' travel');
          if(Math.abs(Number(orient)-Math.min(2,Math.round(Math.acos(Math.abs(view.soles[+ (s==='far')].x))/rad/45)))>0)
            fail('feet',s+' view');
          let l=Infinity,r=-Infinity,bottom=-Infinity;
          // Only the load-bearing sole counts, not the upturned heel.
          for(let v=boot.b-1;v>=boot.t&&v>=bottom-2;v--)for(let u=boot.l;u<boot.r;u++)if(boot.has(u,v)&&boot.uv(u,v)[1]>.8){
            bottom=Math.max(bottom,v);
            l=Math.min(l,u);r=Math.max(r,u);
          }
          feet.push({l,r,planted,dx,x:ankle[0]});
        }
        lastFeet=shoePts;
        if(ix||facing!==direction){
          if(gap(pin(a.hips),chest.pos(.5,.86))>4)fail('sockets','hips');
          const socket=[[.56,.67],[.49,.694],[.50,.699]][Math.min(facing,4-facing)];
          if(gap(head.pos(...socket),pin(a.neck,'end'))>2)fail('sockets','nape');
        }
        if((q.name==='pivot'&&!q.quick)||q.name==='turn'){
          const turned=direction!==stage;
          if(turned&&stage!=null&&(Math.abs(direction-stage)>1||f-since<3))fail('steps','view');
          if(turned){stage=direction;since=f}
          if(q.name==='pivot'&&direction===4&&q.rotation<157.5)fail('steps','early profile');
          if(q.name==='pivot'&&direction===0&&q.rotation>22.5)fail('steps','late profile');
        }else stage=null;
        if(!coat){
          const trousers=[a.hips,a.nearthigh,a.farthigh];
          if(!trousers.some(z=>overlap(z,chest)))fail('seam','gap');
          for(const z of trousers)if(z.n>chest.n&&overlap(z,chest,true))fail('seam','order');
          // The waistband is under the vest. A sliver escaping out the
          // rear of the vest above its tails also reads as a broken hem.
          if(anyPixel(a.hips,(u,v)=>{
            if(owners[v*W+u]!==a.hips.n)return false;
            const [x,y]=chest.uv(u,v);
            return y<.84&&y>.58&&!chest.has(u,v);
          }))fail('seam','waistband');
        }
        if(!ladder){
          let mass=0,sum=0;
          const member=[false,...partsList.map(z=>!z.id.endsWith('bar'))];
          for(let j=0;j<owners.length;j++)if(member[owners[j]]){mass++;sum+=j%W}
          const centre=sum/mass,ground=feet.filter(z=>z.planted);
          const l=Math.min(...ground.map(z=>z.l)),r=Math.max(...ground.map(z=>z.r));
          const catchStep=feet.some(z=>!z.planted&&((centre<l&&z.dx<-.05)||(centre>r&&z.dx>.05)));
          if(name==='flinch'&&f>=12&&f<=66)(out.support??=[]).push([f,+coat,+armed,centre-l,r-centre]);
          if(!(centre>=l&&centre<=r||catchStep))fail('14',centre<l?'back':'forward');
        }
        for(const z of [a.hair,a.lock])if(z&&dirty[z.key])fail('copy',z.id);
        if(!q.inHand){
          const mount=[[.114,.217],[.12,.192],base?[.66,.153]:[.18,.153]][ix];
          const spec=paper.carry?.weapons.stick;
          const club=a.club,mark=club.pos(...(spec?.carry??[.5,.61]));
          const want=chest.pos(...mount),rest=axis(chest)+180-sgn*[-12,-18,base?-48:48][ix];
          const grip=club.pos(...spec.grip),drawing=pin(a.nearupper),other=pin(a.farupper);
          if(grip[1]>drawing[1]||ix===2&&Math.abs(grip[0]-drawing[0])>Math.abs(grip[0]-other[0]))fail('shoulder','grip');
          const off=gap(mark,want),err=difference(axis(club),rest);
          out.mount=Math.max(out.mount,off);out.sway=Math.max(out.sway,err);
          if(off>2)fail('carry','point');
          if(err>6.001)fail('carry','axis');
          if(![chest,a.coat,a.belt].filter(Boolean).some(z=>{
            for(let x=-4;x<=4;x++)for(let y=-4;y<=4;y++)if(x*x+y*y<=16&&z.has(Math.round(mark[0]+x),Math.round(mark[1]+y)))return true;
          }))fail('carry','daylight');
          if(cranium.some(z=>z.n<club.n&&overlap(z,club))||club.n>chest.n||
            lastDepth!=null&&lastDepth!==club.n)fail('carry','depth');
          lastDepth=club.n;
        }else{
          lastDepth=null;
          if(a.loopBack||a.strap)fail('carry','empty holder');
        }
        const next={};
        for(const z of partsList){
          const {id,key}=z;
          const s=id.match(/^(near|far)/)?.[0]||'',part=id.slice(s.length);
          const parent=({upper:'vest',lower:s+'upper',hand:s+'lower',palm:s+'lower',bar:s+'hand',
            thigh:'hips',shin:s+'thigh',bootBack:s+'shin',bootFront:s+'shin',head:'neck',neck:'vest',
            hair:'head',lock:'head',coat:'vest',lining:'hips',returnPanel:'vest',club:q.inHand?'nearhand':'loopBack',
            loopBack:'vest',strap:'vest',belt:'vest',vest:'hips'})[part]||
            (/pocket/.test(part)?'vest':/cuff/.test(part)?s+'lower':/knee/.test(part)?s+'thigh':
            /collar/.test(part)?'vest':id==='loopFront'?'loopBack':null);
          const par=a[parent],anchor=z.meta?.mesh?pinMesh(z):pin(z);
          function pinMesh(z){const [x,y]=z.meta.mesh.shoulder;return [X+k*x,Y-k*y]}
          const uv=par?par.uv(...anchor):[0,0];
          const rel=par?[uv[0]*par.width,uv[1]*par.height]:[0,0];
          const prior=last[id],angle=axis(z);
          next[id]={key,rel,angle,parent};
          if(!prior)continue;
          const shift=gap(rel,prior.rel),turn=difference(angle,prior.angle);
          const swap=paper.swaps?.find(e=>e.part===part&&e.from.includes(prior.key)&&e.to.includes(key)&&prior.key!==key);
          if((/pocket/.test(id)||id==='belt'||id==='strap'&&parent==='vest')&&shift>.3)fail(10,id+' slide');
          if(!swap){
            if(parent===prior.parent&&shift>6.001)fail(12,id+' move');
            if(turn>20.001)fail(12,id+' turn');
            if(key!==prior.key&&partsList.some(b=>b!==z&&overlap(z,b)))fail(12,id+' image');
            for(const b of partsList)if(b.n<z.n&&prev[b.id]>prev[id]&&overlap(z,b))fail(12,id+' depth');
          }
        }
        if(f)for(const id of new Set([...Object.keys(last),...Object.keys(next)]))
          if(/pocket|belt|strap/.test(id)&&(!last[id]||!next[id]))fail(10,id+' missing');
        last=next;
        if(!out.weight.ok)fail('weight','response');
        if(side)out.side++;
        let face=0,visible=0;
        const box=head.meta?.face??({sideHead:[.6,.29,.90,.94],quarterHead:[.40,.34,.77,.95],frontHead:[.38,.35,.68,.94]}[head.key]);
        for(let v=head.t;v<head.b;v++)for(let u=head.l;u<head.r;u++){
          const [x,y]=head.uv(u,v);
          if(x<box[0]||y<box[1]||x>box[2]||y>box[3]||!head.has(u,v))continue;
          if(['coat','lining','collarFront'].includes(partsList[owners[v*W+u]-1]?.id))fail('collar','face');
          face++;if(owners[v*W+u]===head.n)visible++;
        }
        // The director withdrew P5. Keep the measurement for comparison.
        out.minFace=Math.min(out.minFace,visible/face);
        prev=Object.fromEntries(Object.values(a).map(z=>[z.id,z.n]));prevSize=sizes;prevPins=pins;
        for(const rule of fails)out.bad[rule].push([f,+coat,+armed]);
      }
      const mark=(rule,f,why)=>{
        if(!out.bad[rule].some(([i,c,h])=>i===f&&c===+coat&&h===+armed)){
          out.bad[rule].push([f,+coat,+armed]);
          (out.detail[rule+' '+why]??=[]).push([f,+coat,+armed]);
          out.why[rule+' '+why]=(out.why[rule+' '+why]||0)+1;
        }
      };
      // Score whole runs, including the release side of a grip.
      for(const id of ['head','vest','nearboot','farboot','nearhand','farhand']){
        const at=i=>timeline[i]?.[id];
        for(let i=1;i<n;i++){
          const a=at(i-1),b=at(i);
          if(a.key===b.key)continue;
          let l=i-1,r=i;
          while(at(l-1)?.key===a.key)l--;
          while(at(r+1)?.key===b.key)r++;
          const narrowed=[i-2,i-1,i,i+1].every(j=>at(j)?.scale<.99);
          const mirror=timeline[i].mirror!==timeline[i-1].mirror;
          const tween=a.half||b.half;
          if(!mirror&&(!tween&&!narrowed||i-l<2||r-i<1))mark('swap',i,id);
          if(!id.endsWith('hand'))continue;
          if(b.closed&&!a.closed&&(!a.half||i-l<2))mark('curl',i,id+' close');
          if(a.closed&&!b.closed&&(!b.half||r-i<1))mark('curl',i,id+' release');
        }
      }
    }
  }
  return file;
 },{base,free,only:process.argv.slice(2).find(v=>!['base','free'].includes(v))});
 if(issues.length)throw Error(issues.join(' '));
 if(process.argv.includes('skin')){
   console.log(JSON.stringify(report.skins));
 }else{
 const label=base?'baseline':free?'free':'after';
 writeFileSync(dir+'/'+label+(Object.keys(report).length===1?'-'+Object.keys(report)[0]:'')+'.json',JSON.stringify(report));
 for(const [name,r] of Object.entries(report))console.log(name,r.side,r.checks,Object.values(r.bad).map(a=>a.length).join(' '),r.minFace.toFixed(3),r.maxHue.toFixed(2));
 }
}finally{await browser.close()}
