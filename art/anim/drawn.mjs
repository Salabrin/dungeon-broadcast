// node drawn.mjs [base] [move] — run in art/anim, with the existing Chrome.
// The baseline is the unmodified HTML blob, including its embedded pictures.
import puppeteer from 'puppeteer-core';
import {execFileSync} from 'node:child_process';
import {existsSync,mkdirSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const dir=resolve('../../artifacts/fix3');
mkdirSync(dir,{recursive:true});
const base=process.argv.includes('base'),free=process.argv.includes('free');
const path=base?dir+'/base.html':'bench.html';
if(base)writeFileSync(path,execFileSync('git',['show','8f46005:art/anim/bench.html'],{maxBuffer:16e6}));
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
  trace.mesh=(key,mesh,cloth)=>{pending={id:key==='r_returnPanel'?'returnPanel':'coat',key,meta:{mesh,strip:cloth.el.width/cloth.w,view:currentView}}};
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
      sx:width/img.width,sy:height/img.height,count:0,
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
  const frames=scene(options).frames;
  const keys=['grip','wrist','depth','stack','collar','panel','10','12','weight','1','2','3','4','5','6','7','8','9','P1','P2','P3','P4','P5'];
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
    const out=file[name]={frames:n,side:0,detail:{},weight:weight(name,n),all:{},checks:0,bad:Object.fromEntries(keys.map(key=>[key,[]])),why:{},minFace:1,maxHue:0};
    for(const armed of variants)for(const coat of [true,false]){
      let last={},prev={},prevSize={},prevPins={};
      for(let f=0;f<n;f++){
        const raw=name==='sequence'?onPath(frames,f,coat):dressed(name,f,3,true,coat,armed);
        if(name==='climb')raw.q.ladder=true;
        const pose=project(raw),{p,q,view}=pose;
        out.checks++;owners.fill(0);partsList=[];byId={};
        currentView=paintedViews(pose).torso;parts(c,pose,false,false,trace);
        const a=byId, rear=view.panel<0?'near':'far';
        const fails=new Set();
        function fail(rule,what){
          fails.add(String(rule));
          const reason=rule+' '+what;
          out.all[reason]=(out.all[reason]||0)+1;
          if([0,4].includes(currentView)&&head.meta.view===currentView){
            out.why[reason]=(out.why[reason]||0)+1;
            (out.detail[reason]??=[]).push([f,+coat,+armed]);
          }
        }
        const head=a.head,body=a.coat||a.vest;
        if(!head||!body||!a.hips)throw Error('missing head/body '+name);
        const direction=body.meta?.view??(view.panel<0?4-Number(body.key.at(-1)):Number(body.key.at(-1)));
        const facing=head.meta?.view??(view.face.forward<0?4:0);
        if(head.meta&&Math.abs(direction-facing)>(name==='idle'&&!q.join?0:1))fail(1,'head and chest');
        const hip=a.hips.meta?.view??(view.hip<0?3:1);
        const dirs=[direction,hip,...sides.map((s,i)=>a[s+'boot'].meta?.view??(a[s+'boot'].key==='squareBoot'?2:view.soles[i].x<0?3:1))];
        if(Math.max(...dirs)-Math.min(...dirs)>(name==='idle'||(!q.join&&name==='walk')?0:1))fail(1,'views');
        // FIX-1 side torso is strict profile over a three-quarter pelvis.
        if(base&&[0,4].includes(direction)&&hip!==direction)fail(1,'profile over quarter hips');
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
          sandwich(s+'cuff',s+'hand');sandwich(s+'boot',s+'shin');sandwich(s+'knee',s+'shin');
          if(a[s+'hand'].meta?.pocket??(view.pockets[i]&&!(q.inHand&&!i)))sandwich(s+'pocket',s+'hand');
          joint(s+'Shoulder','vest',s+'upper');joint(s+'Elbow',s+'upper',s+'lower');
          joint(s+'Wrist',s+'lower',s+'hand');joint(s+'Hip','hips',s+'thigh');
          joint(s+'Knee',s+'thigh',s+'shin');joint(s+'Ankle',s+'shin',s+'boot');
        }
        joint('nape','neck','head');joint('shoulder','vest','neck');joint('hip','vest','hips');
        sandwich('collar','neck');
        if(!q.inHand){
          sandwich('loop','club');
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
          const guide=paper.grips?.[hand.meta?.form]?.axis??(club?[[.5,.4],[.5,.9]]:[[.2,.6],[.8,.6]]);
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
        if(!face||visible<.6*face)fail('P5','face');
        out.minFace=Math.min(out.minFace,visible/face);
        prev=Object.fromEntries(Object.values(a).map(z=>[z.id,z.n]));prevSize=sizes;prevPins=pins;
        if(side)for(const rule of fails)out.bad[rule].push([f,+coat,+armed]);
      }
    }
  }
  return file;
 },{base,free,only:process.argv.slice(2).find(v=>!['base','free'].includes(v))});
 if(issues.length)throw Error(issues.join(' '));
 const label=base?'baseline':free?'free':'after';
 writeFileSync(dir+'/'+label+(Object.keys(report).length===1?'-'+Object.keys(report)[0]:'')+'.json',JSON.stringify(report));
 for(const [name,r] of Object.entries(report))console.log(name,r.side,r.checks,Object.values(r.bad).map(a=>a.length).join(' '),r.minFace.toFixed(3),r.maxHue.toFixed(2));
}finally{await browser.close()}
