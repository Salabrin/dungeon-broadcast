// Project each captured cut once. All coordinates below are native pixels
// except the source scene, depth table and nearest-light solve (steps).
export function install(){
 window.compose=({scene,kit,make,art,raw,trace,layers,backing,feet,bare})=>{
  const {width:W,height:H,ox,oy,scale:S,top,end,parts,lights,id}=scene;
  const D=kit.depth,rise=kit.windows[id].risePerStep,B=Math.round(S*rise*D.wall);
  const X=x=>ox+x*S,Y=y=>oy+y*S,encode=c=>c.canvas.toDataURL().split(',')[1];
  const base=make(W,H),owner=new Uint8Array(W*H),depth=new Float32Array(W*H);
  const info=trace.depth={band:B,placements:[],shadows:[],returns:[],tops:[],apertures:[]};
  const cls={far:1,wall:2,structure:3,front:4,near:5};
  const mask=make(W,H);
  const sky=[],cloth=[],farSamples=new Float32Array(W*H);
  // The first walk below each source bounds its pool. Floor and roof
  // coordinates follow the supplied plan, even if a storey is inserted.
  const floors=lights.map(l=>Math.min(0,...parts.filter(p=>['deck','bridge','slab'].includes(p.kind)&&
    p.x<=l.x&&l.x<=p.x+p.w&&p.y>l.y).map(p=>p.y)));
  // Preserve distant course edges. The room is in focus, scenery beyond
  // it goes further out of focus. Distances are independent of the crop.
  const focus=z=>(.53*Math.min(1,z)+.09*z+.24*Math.max(0,z-D.wall))*S/72;
  function stamp(img,x,y,z,plane,soft=true){
    x=Math.round(x);y=Math.round(y);
    const w=img.width,h=img.height;
    const a=img.getContext('2d').getImageData(0,0,w,h).data;
    for(let v=Math.max(0,-y);v<Math.min(h,H-y);v++)
      for(let u=Math.max(0,-x),j=(v+y)*W+x+u;u<Math.min(w,W-x);u++,j++)
        if(a[(v*w+u)*4+3]>127){depth[j]=z;owner[j]=cls[plane];}
    base.save();
    if(soft&&z>.25)base.filter='blur('+focus(z)+'px)';
    base.drawImage(img,x,y);base.restore();
  }
  function ink(img,col){
    const m=make(img.width,img.height);
    m.drawImage(img,0,0);m.globalCompositeOperation='source-atop';
    m.fillStyle=col;m.fillRect(0,0,img.width,img.height);return m.canvas;
  }
  function dark(c,x,y,w,h,vertical,a,b=0){
    const g=c.createLinearGradient(x,y,x+(vertical?0:w),y+(vertical?h:0));
    g.addColorStop(0,'rgba(6,9,20,'+a+')');g.addColorStop(1,'rgba(6,9,20,'+b+')');
    c.fillStyle=g;c.fillRect(x,y,w,h);
  }
  base.fillStyle='#151925';base.fillRect(0,0,W,H);
  stamp(backing,0,-B,D.wall,'wall');
  const wallMounted=['pier','rib','plinth','archway','recess','window','sconce','banner','wash','lintel'];
  for(const a of layers){
    const {p,role}=a;
    const roof=role==='slab'&&p.y<top;
    // West door cuts the *side* wall and still meets the front walk.
    a.up=wallMounted.includes(role)||roof||role==='plate'||(role==='threshold'&&p.depth>0)?B:
      role==='standing'?Math.round(rise*S*p.depth):0;
    a.t-=a.up;
    a.z=['archway','window','recess'].includes(role)?D.face:
      role==='doorway'||role==='head'||role==='lip'?0:p.depth;
    info.placements.push({id:p.id,role,z:a.z,up:a.up});
  }
  // Project silhouettes on the wall. A cropped second pass catches shadows
  // on raised masonry. Limit the ray angle so a grazing light stays local.
  function shadow(a,receiver=D.wall,target=base){
    const {p,img,l,t,z,role}=a,gap=receiver-z;
    if(gap<=0||['slab','masonry','head','lip'].includes(role))return;
    const x=p.x+p.w/2,y=p.y+p.h/2;
    const len=q=>Math.hypot(x-q.x,y-q.y,z-D.lightDepth[q.type]);
    const light=lights.reduce((q,r)=>len(q)<len(r)?q:r);
    const factor=D.slope*S*gap/Math.max(.45,len(light));
    const dx=(x-light.x)*factor,dy=(y-light.y)*factor-rise*S*gap;
    const sigma=D.softness*S*gap;
    info.shadows.push({id:p.id,role,z,receiver,light:light.type,dx,dy,sigma});
    a.shade??=ink(img,'#020510');
    target.save();target.filter='blur('+sigma+'px)';
    target.globalAlpha=role==='standing'?.63:.72;
    target.drawImage(a.shade,l+dx,t+dy);target.restore();
  }
  // Away-facing stone: extend the actual broken edge, preserving the course
  // changes in the reveal. Soffits stop at their impost, never below it.
  function solid(a){
    const {p,img,l,t,role,z}=a;
    const relief=['pier','plinth','rib','window','recess','archway','sconce','pocket','knee'].includes(role);
    if(relief){
      const gap=role==='knee'?.28:D.wall-z;
      const n=Math.max(2,Math.round(gap*S*D.side)),rib=role==='rib';
      const side=ink(img,'#090f1ca5');
      base.save();
      if(rib){base.beginPath();base.rect(0,0,W,Y(p.y+p.h)-a.up);base.clip();}
      for(let j=n;j>0;j--)base.drawImage(side,l+(rib?0:j),t+(rib?j:Math.round(j*.24)));
      base.restore();
      info.returns.push({id:p.id,role,pixels:n});
    }
    if(role==='standing'&&!p.body){
      // A small return at the back of the loose objects and a short, local
      // contact. Upper items in a stack take the depth of their support.
      const drop=rise?Math.round(S*rise*.26):1;
      const side=ink(img,'#0b101c88');
      for(let j=drop;j>0;j--)base.drawImage(side,l+Math.ceil(j*.68),t-j);
      const foot=Y(p.y+p.h)-a.up;
      base.save();base.filter='blur(2px)';base.fillStyle='#050814ad';
      base.beginPath();base.ellipse(X(p.x+.5*p.w),foot,p.w*S*.49,2.4,0,0,2*Math.PI);base.fill();base.restore();
    }
    stamp(img,l,t,z,p.plane);
  }
  const rear=layers.filter(a=>wallMounted.includes(a.role));
  for(const a of rear)shadow(a);
  // Build the recess in the *inside* of the stone frame. The glass lattice
  // and the gate's six bars stay fixed. Only the view behind them can move.
  function opening(a){
    const rec=[...trace.openings,...trace.niches].find(o=>o.id===a.p.id);
    const {x,y,w,h,key}=rec,L=X(x),T=Y(y)-a.up,ww=w*S,hh=h*S;
    const gate=key==='gate',day=key==='frost',niche=!key;
    const [left,right,crown,spring,bottom]=niche?[.178,.822,.153,.348,.914]:
      gate?[.166,.834,.109,.312,.972]:day?[.246,.762,.166,.41,.841]:[.20,.82,.09,.09,.94];
    const gap=a.p.depth-D.face;
    const u=L+ww*left,v=T+hh*crown,bw=(right-left)*ww,bh=(bottom-crown)*hh;
    const d=Math.min(gap*S*.14,bw*.23);
    const cut=new Path2D();
    cut.moveTo(u,v+bh);cut.lineTo(u,T+hh*spring);
    if(spring>crown)cut.ellipse(u+bw/2,T+hh*spring,bw/2,(spring-crown)*hh,0,Math.PI,2*Math.PI);
    else cut.lineTo(u+bw,v);
    cut.lineTo(u+bw,v+bh);cut.closePath();
    const far=day?D.sky:D.corridor;
    info.apertures.push({id:a.p.id,u,v,bw,bh,returnPx:d,depth:a.p.depth,far:niche?null:far});
    // Original leading and iron sampled from the keyed weather sheet.
    const fixed=make(a.img.width,a.img.height);
    fixed.drawImage(a.img,0,0);
    const m=fixed.getImageData(0,0,fixed.canvas.width,fixed.canvas.height);
    for(let j=0;j<m.data.length;j+=4){
      const px=(a.l+(j/4)%m.width+.5-L)/ww,py=(a.t+Math.floor(j/4/m.width)+.5-T)/hh;
      const bar=gate&&([.194,.297,.398,.501,.606,.711,.809].some(t=>Math.abs(t-px)<.019)||
        Math.abs(py-.299)<.019||Math.abs(py-.661)<.02);
      if(!bar)m.data[j+3]=day?Math.max(0,Math.min(255,(127-m.data[j+1])*3.4)):0;
    }
    fixed.putImageData(m,0,0);
    const reveal=new Path2D();
    reveal.addPath(cut,new DOMMatrix().translate(u+d,v+d).scale((bw-d*1.34)/bw,(bh-1.46*d)/bh).translate(-u,-v));
    // Bake the moving vista once, including overscan for the camera.
    // Apply the same incident field as for the room, then place the
    // occluding jamb, bars and cold leading on the stationary wall.
    const size=Math.max((bw+S*D.motion.pan*D.motion.farRate*2+4)/.74,bh*(day?1.28:1.02));
    const dx=u+bw/2-size*(day?.454:.37),dy=v-(day?.25:.02)*size;
    const vista=make(Math.ceil(size*.74),Math.ceil(size)),src=raw.beyond;
    if(!niche){
      vista.filter='blur('+focus(far)+'px)';
      vista.drawImage(src,day?5:src.width/2+5,0,src.width/2-10,src.height,0,0,size*.74,size);
      const P=vista.getImageData(0,0,vista.canvas.width,vista.canvas.height);
      for(let j=0;j<P.width*P.height;j++){
        light(P.data,4*j,dx+j%P.width,dy+Math.floor(j/P.width),far);
      }
      vista.putImageData(P,0,0);
    }
    const draw=(c,drift,lit)=>{
      c.save();c.clip(cut);
      if(gate){
        const cover=parts.find(p=>p.kind==='deck'&&p.x<x&&p.x+p.w>x&&p.y<y&&p.y+p.h>y-B/S);
        if(cover){c.beginPath();c.rect(0,Y(cover.y+cover.h)+1,W,H);c.clip();}
      }
      if(!niche){
        if(lit)c.drawImage(vista.canvas,dx+drift,dy);
        else c.drawImage(src,day?5:src.width/2+5,0,src.width/2-10,src.height,dx,dy,size*.74,size);
      }
      if(lit&&drift===0){
        // Record the light on the distant plane before the bars, return,
        // leading and shaft are overlaid. Use visible samples only below.
        const l=Math.floor(u),t=Math.floor(v),r=Math.ceil(u+bw),b=Math.ceil(v+bh);
        const buffer=c.getImageData(l,t,r-l,b-t).data;
        for(let y=t;y<b;y++)for(let x=l;x<r;x++){
          const j=4*((y-t)*(r-l)+x-l);
          farSamples[y*W+x]=.299*buffer[j]+.587*buffer[j+1]+.114*buffer[j+2];
        }
      }
      // Visible jamb and vaulted return use the same grey as the pier.
      const rim=new Path2D(cut);
      rim.addPath(reveal);
      c.save();c.clip(rim,'evenodd');
      const stone=art.post,scale=Math.max(bw/stone.width,bh/stone.height);
      c.drawImage(stone,u,v,stone.width*scale,stone.height*scale);
      dark(c,u,v,bw,bh,true,.88,.48);
      c.restore();
      dark(c,u,v,bw,bh*.39,true,.72);
      dark(c,u,v,d*2,bh,false,.76);
      dark(c,u+bw,v,-d*1.2,bh,false,.67);
      if(!niche){c.filter=lit?'blur(.61px) brightness(.93)':'none';c.drawImage(fixed.canvas,a.l,a.t);}
      c.restore();
    };
    draw(base,0,false);
    if(!niche)sky.push(draw);
    for(let j=Math.floor(v);j<v+bh;j++)for(let i=Math.floor(u);i<u+bw;i++){
      if(!base.isPointInPath(cut,i+.5,j+.5))continue;
      const k=j*W+i;
      if(niche){depth[k]=a.p.depth;continue;}
      if(m.data[4*((j-a.t)*m.width+i-a.l)+3]>10){depth[k]=gate?kit.parts.grille.depth:a.p.depth;continue;}
      if(base.isPointInPath(reveal,i+.5,j+.5)){
        owner[k]=cls.far;depth[k]=far;
      }
    }
  }
  for(const a of rear){
    if(['wash','banner'].includes(a.role)){cloth.push(a);continue;}
    solid(a);
    if(['window','recess','archway'].includes(a.role))opening(a);
  }
  const front=layers.filter(a=>!rear.includes(a));
  const closer=make(W,H),distant=make(W,H),feetShadow=make(W,H);
  for(const a of front){
    shadow(a,D.wall,distant);shadow(a,kit.parts.pier.depth,closer);shadow(a,kit.parts.plinth.depth,feetShadow);
  }
  // Use the shorter cast instead of the long one on engaged masonry.
  const nearer=closer.getImageData(0,0,W,H),wallShadow=distant.getImageData(0,0,W,H);
  const plinth=feetShadow.getImageData(0,0,W,H);
  for(let j=0;j<W*H;j++){
    const k=4*j;
    if(Math.abs(depth[j]-kit.parts.plinth.depth)<1e-5)for(let i=0;i<4;i++)nearer.data[k+i]=plinth.data[k+i];
    if(depth[j]>1.6)for(let i=0;i<4;i++)nearer.data[k+i]=wallShadow.data[k+i];
    if(!owner[j])nearer.data[k+3]=0;
  }
  closer.putImageData(nearer,0,0);base.drawImage(closer.canvas,0,0);
  const roomFloor=parts.find(p=>p.kind==='slab'&&p.y===0);
  if(B){
    // Edge returns cut from shaft stock. The left stops above the real door.
    for(const west of [true,false]){
      const x=X(west?0:end),w=S*D.side*(west?1:-1);
      const y=Y(top)-B,b=Y(west?parts.find(p=>p.kind==='doorway').y:0);
      base.save();base.beginPath();base.moveTo(x,y);base.lineTo(x+w,y);
      base.lineTo(x+w,b-B);base.lineTo(x,b);base.clip();
      const m=art.post,h=S*.72*m.height/m.width;
      for(let v=y;v<b;v+=h)base.drawImage(m,x,v,west?S*.72:-S*.72,h+.6);
      dark(base,x,y,w,b-y,false,.44,.81);base.restore();
    }
  }
  // One orthographic transform for each horizontal board and flag.
  // Cut at the end of a run. The y scale is the projection, not a resize
  // to make a deck fit. Shared phase across adjacent beams.
  function band(p){
    if(!B)return;
    const stair=p.kind==='tread',stone=p===roomFloor;
    const x=stone?0:p.x,y=p.y+(stair?p.h:0);
    const l=Math.round(X(x)),r=Math.round(X(stone?end:x+p.w+(x+p.w>=end-.001?.49:0)));
    const b=Math.round(Y(y)),w=r-l;
    const tile=raw.floor,s=D.wall*S/(stone?507:512),period=tile.width*s;
    const c=make(w,B+1);
    c.imageSmoothingQuality='high';
    const off=((x*S)%period+period)%period;
    if(stone){
      for(let i=-off;i<w;i+=period)c.drawImage(tile,0,1,tile.width,507,i,0,period+.45,B+1);
    }else{
      // Lay a pair of boards across the span with staggered end joints.
      // Use the same stock for stair tops. Clip the last plank to length.
      const pitch=tile.width/11,unit=S*D.wall/(2*pitch),len=512*unit;
      for(let row=0;row<2;row++){
        const u=x*S+row*.45*len;
        for(let j=Math.floor(u/len);j*len-u<w;j++){
          const i=(3*j+row+Math.round(3*Math.abs(y)))%11;
          c.save();c.translate(j*len-u,(row+1)*B/2);c.rotate(-Math.PI/2);
          c.drawImage(tile,i*pitch,512,pitch,512,0,0,B/2+.6,len+.3);c.restore();
        }
      }
    }
    dark(c,0,0,w,B,true,stone?.54:.4,.01);
    dark(c,0,0,w,B*.26,true,.65);
    if(stair)dark(c,0,0,w*.46,B,false,.56);
    // A foot casts its contact on the surface where it actually stands.
    for(const a of layers.filter(a=>a.role==='standing')){
      const q=a.p;
      if(Math.abs(q.y+q.h-y)>.001)continue;
      c.save();c.translate(X(q.x+q.w/2)-l,B-a.up);c.scale(S*q.w*.76,B*.32);
      const g=c.createRadialGradient(0,0,.12,0,0,1);
      g.addColorStop(0,'#060714df');g.addColorStop(1,'#06071400');
      c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
    }
    stamp(c.canvas,l,b-B,D.wall/2,'structure',false);
    info.tops.push({id:p.id,l,r,y,front:b,back:b-B});
  }
  band(roomFloor);
  // Put the whole hanging walk behind every link.
  for(const a of front)if(a.role==='bridge')band(a.p);
  for(const a of front){
    const {role,p,l,t,img}=a;
    if(role==='masonry'&&B)base.drawImage(img,l,t-B);
    if(['deck','tread'].includes(role))band(p);
    if(role==='chain'&&B){
      // Extend at the ceiling eye with more links, no stretch at the hook.
      const v=Math.round(Y(p.y)-t);
      base.drawImage(img,0,v,img.width,B+2,l,t+v-B,img.width,B+2);
    }
    solid(a);
    if(role==='doorway')opening(a);
  }
  // One incident field on all material. Distance controls defocus (stamp),
  // attenuation and loss of local contrast, with low scattered skylight.
  function radiance(u,v,z){
    const x=(u-ox)/S,y=(v-oy)/S+rise*Math.min(D.wall,z);
    const smooth=n=>{n=Math.max(0,Math.min(1,n));return n*n*(3-2*n);};
    const fall=(x,y)=>smooth(1-Math.hypot(x,y));
    let cold=0,warm=0,source=0;
    for(let i=0;i<lights.length;i++){
      const l=lights[i];
      const day=l.type==='cold',camp=l.type==='camp';
      const d=x-l.x,h=y-l.y;
      const floor=floors[i],roof=day?top:floor-kit.scale.clear;
      const distance=z-D.lightDepth[l.type];
      const cover=smooth((floor+.46-y)/.51)*smooth((y-roof+.08)/.29);
      const lightFall=1/(1+(distance/2.65)**2);
      if(day)cold+=cover*(.8*fall((d-h*.42)/5.15,h/4.3)+.25*fall(d/1.7,h/2.6));
      else {
        warm+=lightFall*cover*(fall(d/(camp?3.32:2.76),(h-.32)/2.64)+.32*fall(d/2.65,(y-floor)/.76));
        source+=lightFall*(.76*fall(d/.36,h/.32)+.24*fall(d/.85,h/.85));
      }
    }
    // Light at the source is strong. The same lamp does not light the
    // distant passage as brightly as the door surround in front of it.
    const beyond=Math.max(0,z-D.wall);
    const transmission=Math.exp(-.25*beyond);
    warm*=transmission;cold*=transmission;source*=transmission;
    const f=Math.exp(-.127*z);
    const A=f*(.746+.112*smooth((y-top)/1.24)-.065*fall((x-end*.5)/(end*.46),(y+.95)/1.5));
    return [A,cold*f,warm*f,source*f,1-f];
  }
  const still=make(W,H);
  const data=base.getImageData(0,0,W,H),map=mask.createImageData(W,H);
  function light(p,i,u,v,z){
    const [A,c,h,s,a]=radiance(u,v,z),r=p[i],g=p[i+1],b=p[i+2];
    const rim=Math.min(1,(r+g+b)/180);
    p[i]=r*(A*.955+c*.34+h*.62)+rim*(c*15+h*66+s*155)+a*(29+62*h+22*c);
    p[i+1]=g*(A*.99+c*.47+h*.35)+rim*(c*24+h*32+s*108)+a*(36+37*h+39*c);
    p[i+2]=b*(A*1.049+c*.52+h*.04)+rim*(c*36+h*6+s*47)+a*(49+13*h+51*c);
    if(z>=D.corridor){
      // Diffuse skylight in the snow and a little blue bounce in the gallery.
      const scatter=z===D.sky?[84,105,127]:[13,16,22];
      for(let k=0;k<3;k++)p[i+k]+=a*scatter[k];
    }
    return c>.15?100:h>.15?200:0;
  }
  for(let j=0;j<W*H;j++){
    const i=4*j;
    if(owner[j]){
      map.data[i+1]=light(data.data,i,j%W,Math.floor(j/W),depth[j]);
      map.data[i]=50*owner[j];
      map.data[i+2]=Math.round(30*depth[j]);
    }
    map.data[i+3]=255;
  }
  still.putImageData(data,0,0);
  for(const a of cloth){
    const {img,l,t,z}=a,c=img.getContext('2d');
    const p=c.getImageData(0,0,img.width,img.height);
    for(let j=0;j<img.width*img.height;j++)if(p.data[j*4+3]){
      light(p.data,4*j,l+j%img.width,t+Math.floor(j/img.width),z);
    }
    stamp(img,l,t,z,'front');c.putImageData(p,0,0);
    for(let j=0;j<img.width*img.height;j++)if(p.data[4*j+3]>127)map.data[4*((t+Math.floor(j/img.width))*W+l+j%img.width)]=200;
  }
  const render=window.air({scene,kit,art,sky,cloth,still,make,B,info});
  const frame=render(0);
  // Measure after compositing. Stay one pixel inside the plane to exclude
  // mixed edges and antialias. Omit the foreground layer with its soft
  // foreground silhouettes. A local luminance difference in byte levels.
  for(let j=0;j<W*H;j++)if(render.near[4*j+3]>10)map.data[4*j]=0;
  mask.putImageData(map,0,0);
  const final=frame.getImageData(0,0,W,H).data;
  const lum=i=>(final[i*4]*.299+final[i*4+1]*.587+final[i*4+2]*.114);
  const measures=Array.from({length:5},()=>({delta:0,composite:0,n:0}));
  const group=i=>!owner[i]||render.near[i*4+3]>10?0:
    depth[i]===0?1:depth[i]<D.face?2:depth[i]<D.corridor?3:4;
  for(let v=0;v<H-1;v++)for(let u=0;u<W-1;u++){
    const j=v*W+u,k=group(j);
    if(k&&u>0&&v>0&&[j-1,j+1,j-W,j+W].every(i=>group(i)===k))
      for(const i of [j+1,j+W])if(group(i+1)===k&&group(i+W)===k){
      const d=Math.abs(lum(j)-lum(i));
      measures[k].composite+=d;
      measures[k].delta+=k===4?Math.abs(farSamples[j]-farSamples[i]):d;
      measures[k].n++;
    }
  }
  info.contrast=measures.slice(1).map(({delta,n,composite},i)=>({
    plane:['play','relief','wall','far'][i],pairs:n,mean:delta/n,composite:composite/n}));
  // Also publish the four original named room planes, independent of
  // the finer z bands. Near silhouettes are deliberately out of focus.
  const planes=Array.from({length:5},()=>({delta:0,composite:0,n:0}));
  const at=i=>map.data[4*i]/50;
  for(let v=1;v<H-2;v++)for(let u=1;u<W-2;u++){
    const j=v*W+u,k=at(j);
    if(k&&[j-1,j+1,j-W,j+W].every(i=>at(i)===k))
      for(const i of [j+1,j+W])if(at(i+1)===k&&at(i+W)===k){
        const d=Math.abs(lum(j)-lum(i));
        planes[k].composite+=d;planes[k].n++;
        planes[k].delta+=k===cls.far?Math.abs(farSamples[j]-farSamples[i]):d;
      }
  }
  info.byPlane=['front','structure','wall','far'].map(plane=>{
    const {delta,composite,n}=planes[cls[plane]];
    return {plane,pairs:n,mean:delta/n,composite:composite/n};
  });
  window.frame14=render;
  return {bare,unlit:encode(base),lit:encode(frame),mask:encode(mask),feet,trace};
 };
}
