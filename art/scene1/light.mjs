// AG2 projection and light coefficients. Use the nearest lamps in each
// horizontal neighbourhood. Occlude a pool at the next floor.
export function finish(scene,kit){
 const {base:c,stamps,trace,depth,owner,W,H,S,ox,oy}=window.master;
 const {make,art}=window.assets,{lights}=scene,D=kit.depth;
 const X=x=>ox+x*S,Y=y=>oy+y*S, B=.224*D.wall;
 const local=Array.from({length:144},(_,i)=>lights.filter(q=>Math.abs(q.x-i)<9));
 const cls={wall:2,structure:3,front:4};
 c.resetTransform();
 const cloth=[];
 for(const a of stamps){
   const {img,l,t,p,z,w,h,up}=a;
   const x=p.x+p.w/2,y=p.y+p.h/2-up;
   const m=make(w,h);m.drawImage(img,0,0);
   m.globalCompositeOperation='source-in';m.fillStyle='#06091a';m.fillRect(0,0,w,h);
   const silhouette=m.canvas,stand=p.kind==='standing',mounted=['wash','banner'].includes(p.kind);
   const gap=D.wall-z;
   if(gap>0&&!['masonry','slab','doorway'].includes(p.kind)){
     const len=q=>Math.hypot(x-q.x,y-q.y,z-D.lightDepth[q.type]);
     const light=lights.reduce((q,r)=>len(q)<len(r)?q:r);
     const gain=D.slope*S*gap/Math.max(.45,len(light));
     const dx=(x-light.x)*gain,dy=(y-light.y)*gain-.224*S*gap,sigma=D.softness*S*gap;
     const penumbra=make(w,h);penumbra.filter='blur('+sigma+'px)';
     penumbra.drawImage(silhouette,0,0);
     c.save();c.globalAlpha=stand?.60:.57;c.drawImage(penumbra.canvas,l+dx,t+dy);c.restore();
     trace.shadows.push({id:p.id,gap,dx,dy,sigma,light:lights.indexOf(light)});
   }
   if(stand){
     const foot=Y(p.y+p.h-up);
     c.save();c.translate(X(x),foot);c.scale(p.w*S*.69,5);const g=c.createRadialGradient(0,0,0,0,0,1);
     g.addColorStop(0,'#060819f8');g.addColorStop(1,'#06081900');
     c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
   }
   if(mounted){cloth.push(a);continue}
   if(stand&&p.body){
     for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]])c.drawImage(silhouette,l+u,t+v);
   }else if(['pier','plinth','rib','sconce','window','archway','knee','recess','standing'].includes(p.kind)){
     const n=stand?3:Math.max(2,Math.round(S*(p.kind==='knee'?.28:gap)*D.side));
     c.save();c.globalAlpha=.45;
     for(let i=n;i>0;i--)c.drawImage(silhouette,l+(p.kind==='rib'?0:i),t+(stand?-i:p.kind==='rib'?i:Math.round(i*.24)));
     c.restore();
   }
   if(z>.25){
     const soft=make(w,h);soft.filter='blur('+(.53*Math.min(1,z)+.09*z)*S/72+'px)';
     soft.drawImage(img,0,0);c.drawImage(soft.canvas,l,t);
   }else c.drawImage(img,l,t);
   const bytes=img.getContext('2d').getImageData(0,0,w,h).data;
   for(let j=Math.max(-t,0);j<Math.min(h,H-t);j++)for(let i=Math.max(-l,0);i<Math.min(w,W-l);i++){
     if(bytes[(j*w+i)*4+3]<128)continue;
     const k=(t+j)*W+l+i;
     let d=z;
     if(p.kind==='window'||p.kind==='archway'||p.kind==='recess'){
       const u=((l+i-ox)/S-p.x)/p.w,v=((t+j-oy)/S+up-p.y)/p.h;
       if(u>.24&&u<.76&&v>.28&&v<.84)d=p.depth;
     }
     depth[k]=Math.round(d*10);owner[k]=cls[p.plane];
   }
 }
 const smooth=n=>n<=0?0:n>=1?1:n*n*(3-2*n),fall=(x,y)=>smooth(1-Math.sqrt(x*x+y*y));
 function light(data,j,u,v,z){
   const x=(u-ox)/S,y=(v-oy)/S;
   let cold=0,warm=0,source=0;
   for(const l of local[Math.max(0,Math.floor(x))]??[]){
     const day=l.type==='cold',camp=l.type==='camp',d=x-l.x,h=y-l.y;
     const cover=smooth((l.floor+.25-y)/.34)*smooth((y-l.y+(day?1.55:.8))/.52);
     if(!cover)continue;
     const f=1/(1+((z-D.lightDepth[l.type])/2.65)**2);
     if(day)cold+=cover*(.84*fall((d-h*.42)/4.25,h/4.3)+.26*fall(d/1.72,h/2.6));
     else{
       warm+=f*cover*(fall(d/(camp?3.32:2.76),(h-.32)/2.64)+.32*fall(d/2.65,(y-l.floor)/.76));
       source+=f*cover*(.76*fall(d/.36,h/.32)+.24*fall(d/.85,h/.85));
     }
   }
   const f=Math.exp(-.127*z),A=f*(.835+.04*Math.cos(x*.68+y*.61)),b=cold*f,h=warm*f,s=source*f,a=1-f;
   const rim=Math.min(1,(data[j]+data[j+1]+data[j+2])/180);
   data[j]=data[j]*(A*.955+b*.34+h*.62)+rim*(b*15+h*66+s*155)+a*(29+62*h+22*b);
   data[j+1]=data[j+1]*(A*.99+b*.47+h*.35)+rim*(b*24+h*32+s*108)+a*(36+37*h+39*b);
   data[j+2]=data[j+2]*(A*1.049+b*.52+h*.04)+rim*(b*36+h*6+s*47)+a*(49+13*h+51*b);
 }
 const pic=c.getImageData(0,0,W,H);
 for(let i=0;i<W*H;i++)if(pic.data[4*i+3])light(pic.data,4*i,i%W,Math.floor(i/W),depth[i]/10);
 c.putImageData(pic,0,0);
 for(const {img,l,t,w,h,z} of cloth){
   const ctx=img.getContext('2d'),a=ctx.getImageData(0,0,w,h);
   for(let i=0;i<w*h;i++)if(a.data[i*4+3])light(a.data,4*i,l+i%w,t+Math.floor(i/w),z);
   ctx.putImageData(a,0,0);
 }
 window.master.cloth=cloth;
 // Adjacent-pixel contrast inside a single plane.
 const measures=[1,2,3,4].map(k=>({plane:['','reveal','wall','structure','front'][k],pairs:0,sum:0,rgb:[0,0,0]}));
 const lum=j=>.299*pic.data[4*j]+.587*pic.data[4*j+1]+.114*pic.data[4*j+2];
 for(let j=0;j<owner.length;j++)if(depth[j]>22)owner[j]=1;
 for(let j=W;j<W*(H-1);j++){
   const k=owner[j];if(!k||owner[j-1]!==k||owner[j-W]!==k||owner[j+1]!==k||owner[j+W]!==k)continue;
   const m=measures[k-1];m.pairs+=2;m.sum+=Math.abs(lum(j)-lum(j+1))+Math.abs(lum(j)-lum(j+W));
   for(let i=0;i<3;i++)m.rgb[i]+=pic.data[4*j+i]*2;
 }
 trace.planes=measures.map(({plane,pairs,sum,rgb})=>({plane,pairs,contrast:sum/pairs,rgb:rgb.map(v=>v/pairs)}));
 return trace;
}
