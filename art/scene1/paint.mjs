// Paint once at the close master scale. Both cameras sample the same cut.
export function paint(scene,kit){
 const {art:A,raw,make,stock}=window.assets,{parts,rooms,lights}=scene;
 const S=61.5,ox=70,oy=1050,W=8820,H=1320,D=kit.depth,B=D.wall*kit.windows.ag2.risePerStep;
 const X=x=>ox+x*S,Y=y=>oy+y*S;
 const base=make(W,H),depth=new Uint8Array(W*H),owner=new Uint8Array(W*H);
 const of=(...ks)=>parts.filter(p=>ks.includes(p.kind));
 const trace={feet:[],objects:[],cores:[],stiles:[],draws:[],shadows:[],tops:[],apertures:[],crowns:[],ribs:[],plates:[],holes:[]};
 let c=base,p;
 function reset(ctx){c=ctx;c.setTransform(S,0,0,S,ox,oy);c.imageSmoothingQuality='high'}
 reset(base);
 const box=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
 const region=(x,y,w,h,draw)=>{c.save();c.beginPath();c.rect(x,y,w,h);c.clip();draw();c.restore()};
 function shade(x,y,w,h,a,horiz=false){
   const g=c.createLinearGradient(x,y,x+(horiz?w:0),y+(horiz?0:h));
   g.addColorStop(0,'rgba(4,6,17,'+a+')');g.addColorStop(1,'#06091a00');box(x,y,w,h,g);
 }
 function draw(key,x,y,w,h,flip=false,mode='fit'){
   const m=A[key],s=mode==='height'?h/m.height:(mode==='crop'?Math.max:Math.min)(w/m.width,h/m.height);
   const a=m.width*s,b=m.height*s,l=x+(w-a)/2,t=y+(mode==='crop'?(h-b)/2:h-b);
   const stamp=()=>{
     c.save();c.translate(flip?l+a:l,t);c.scale(flip?-s:s,s);
     const {a:u,b,c:v,d}=c.getTransform();
     trace.draws.push({id:p?.id,key,material:stock[key]??p?.material,matrix:[u,b,v,d]});
     c.drawImage(m,0,0);c.restore();
   };
   if(mode==='crop')region(x,y,w,h,stamp);else stamp();
   return {x:l,y:t,w:a,h:b};
 }
 const fill=(...args)=>draw(...args.slice(0,5),args[5]??false,'crop');
 // Mirror the entire slate sample edge to edge, keeping the AG2 block size.
 const wall=make(A.slate.width*2,A.slate.height*2);
 for(const a of [1,-1])for(const b of [1,-1]){
   wall.setTransform(a,0,0,b,a<0?wall.canvas.width:0,b<0?wall.canvas.height:0);
   wall.drawImage(A.slate,0,0);
 }
 const pat=c.createPattern(wall.canvas,'repeat'),k=25/A.slate.width;
 pat.setTransform(new DOMMatrix().scale(k,k));
 for(const r of rooms)box(r.x,r.y-B,r.w,r.h,pat);
 const bare=base.canvas.toDataURL();
 for(const r of rooms){
   const {x,y,w,h}=r,t=y-B;
   shade(x,t+B,w,.61,.6);shade(x,t+h,w,-.46,.55);
   shade(x,t,.64,h,.63,true);shade(x+w,t,-.64,h,.61,true);
   for(let j=Math.round(Y(t));j<Y(t+h);j++){
     depth.fill(22,j*W+Math.round(X(x)),j*W+Math.round(X(x+w)));
     owner.fill(2,j*W+Math.round(X(x)),j*W+Math.round(X(x+w)));
   }
 }
 const stamps=[];
 function layer(q,up,fn,z=q.depth){
   p=q;
   const l=Math.floor(X(q.x-1)),t=Math.floor(Y(q.y-up-1)),w=Math.ceil((q.w+2)*S),h=Math.ceil((q.h+2)*S);
   const img=make(w,h);c=img;c.imageSmoothingQuality='high';
   c.setTransform(S,0,0,S,ox-l,oy-t-up*S);fn(q);c.resetTransform();
   const a=c.getImageData(0,0,w,h);
   if(stamps.length%100===0)console.log('layers',stamps.length,p.id);
   if(['slab','deck','bridge'].includes(q.kind)){
     let missing=0,span=0;
     for(let i=Math.ceil(X(q.x))+1;i<Math.floor(X(q.x+q.w))-1;i++){
       if(q.kind==='slab'&&Math.abs(i-X(q.arrival))<.55*S+1)continue;
       span++;let n=0,total=0;
       for(let j=Math.round(Y(q.y+q.h*.28));j<Y(q.y+q.h*.72);j++){
         n+=a.data[4*((j-t)*w+i-l)+3]>=180;total++;
       }
       if(n<.8*total)missing++;
     }
     trace.cores.push({id:q.id,missing,span});
   }
   if(q.kind==='ladder')for(const f of [0,1]){
     const x=X(q.x+q.w*f),walk=Y(q.y),bottom=Y(q.y+q.h);
     let top=Infinity,foot=0,holes=0;
     for(let j=t;j<t+h;j++){
       let n=0,oak=0;
       for(let i=Math.round(x)-4;i<=Math.round(x)+4;i++){
         const k=4*((j-t)*w+i-l);
         if(a.data[k+3]>180){n++;if(a.data[k]-a.data[k+2]>32)oak++}
       }
       if(oak>=3)top=Math.min(top,j);
       if(n>=5)foot=j+1;else if(j>=walk&&j<bottom-1)holes++;
     }
     trace.stiles.push({id:q.id,x,top,foot,walk,bottom,holes});
   }
   stamps.push({p:q,z,l,t,w,h,up,img:img.canvas});
 }
 // Recessed faces sit behind their frames. Shadows follow stand-off from the masonry.
 for(const q of of('rib','pier','plinth','recess','window','archway','sconce','banner','wash')){
   layer(q,B,({kind,x,y,w,h,id})=>{
     if(kind==='rib'){
       const b=draw('wide',x,y,w,h+1/S);
       const m=A.wide,a=m.getContext('2d').getImageData(0,0,m.width,m.height).data;
       let maxGap=0;
       for(let i=0;i<m.width;i+=4){
         let lo=m.height,hi=-1;
         for(let j=0;j<m.height;j++)if(a[(j*m.width+i)*4+3]>160){lo=Math.min(j,lo);hi=j}
         if(hi<0)continue;
         const u=i*w/m.width;
         if(Math.min(u,w-u)<.15)maxGap=Math.max(maxGap,Math.abs((m.height-1-hi)*w/m.width*S-1));
         trace.ribs.push({id,x:x+u,y:b.y+lo*w/m.width,w:4*w/m.width,h:(hi-lo+1)*w/m.width});
       }
       trace.crowns.push({id,...b,maxGap});
     }else if(kind==='pier'){
       region(x,y,w,h,()=>{for(let j=0;j<h;j+=w*4)fill('post',x+w*.062,y+j,.876*w,4*w+.02)});
       fill('cap',x,y,w,w*.35);shade(x,y+w*.35,w,.17,.63);
     }else if(kind==='plinth')fill('plinth',x,y,w,h);
     else if(['banner','wash'].includes(kind)){
       fill('plateOak',x,y,w,.15);draw(kind,x,y,w,h);
     }else if(kind==='sconce')draw(kind,x,y,w,h);
     else{
       const key=kind==='window'?'frost':kind==='archway'?'gate':'recess';
       const b=draw(key,x,y,w,h);
       trace.apertures.push({id,...b,key});
       // Leave the painted iron, glass and stone intact. Dark returns on the inner reveal.
       if(key==='recess'){
         c.save();c.beginPath();c.arc(b.x+b.w/2,b.y+b.h*.37,b.w*.304,Math.PI,2*Math.PI);
         c.lineTo(b.x+.804*b.w,b.y+.91*b.h);c.lineTo(b.x+.196*b.w,b.y+.91*b.h);c.clip();
         box(x,y,w,h,pat);box(x,y,w,h,'#070b1bc9');shade(x+.18*w,y,w*.34,h,.87,true);c.restore();
       }
     }
   },Math.min(2.04,q.depth));
 }
 function course(x,y,w,h){
   box(x,y,w,h,'#313844');
   region(x,y,w,h,()=>{
     let i=0;
     for(let u=x;u<x+w;){
       const s=[4.38,5.56,4.15,5.87,3.83][i%5];
       fill(['long','deep','repair','stone','deep'][i%5],u,y,s+.012,h,i%3===2);u+=s;i++;
     }
     shade(x,y+h,w,-h*.88,.74);
   });
 }
 // Floor returns are orthographic projections of the original flag and oak planes.
 function top(x,y,w,stone,stair=false){
   const b=stair?.087:B,m=raw.floor,u=D.wall/507,len=m.width*u;
   region(x,y-b,w,b+.008,()=>{
     if(stone)for(let i=Math.floor(x/len);i*len<x+w;i++)c.drawImage(m,0,1,m.width,507,i*len,y-b,len+.01,b+.008);
     else{
       const pitch=m.width/11,span=512*D.wall/(2*pitch);
       for(let row=0;row<2;row++){
         const v=row*.45*span;
         for(let j=Math.floor((x+v)/span);j*span-v<x+w;j++){
           c.save();c.translate(j*span-v,y-b+ (row+1)*b/2);c.rotate(-Math.PI/2);
           c.drawImage(m,((3*j+row+Math.round(3*Math.abs(y)))%11)*pitch,512,pitch,512,0,0,b/2+.009,span+.01);c.restore();
         }
       }
     }
     shade(x,y-b,w,b,stone?.66:.52);shade(x,y-b,w,b*.26,.57);
   });trace.tops.push({id:p.id,x,y,w,b,stone,stair});
 }
 for(const q of of('masonry'))layer(q,0,({x,y,w,h})=>{
   c.save();c.translate(x+w,y);c.rotate(Math.PI/2);course(0,0,h,w);c.restore();
   shade(x,y,w,h,.49,true);
 });
 for(const q of of('slab'))layer(q,0,({x,y,w,h,arrival})=>{
   course(x,y,w,h);
   for(const r of rooms.filter(r=>Math.abs(r.y+r.h-y)<1e-5)){
     const l=Math.max(x,r.x),u=Math.min(x+w,r.x+r.w);
     if(u>l)top(l,y,u-l,true);
   }
   if(arrival!=null){
     const a=arrival-.55;
     c.clearRect(a,y-B,1.1,h+B);
     box(a,y-B,1.1,h+B,'#080a12');
     fill('head',a-.09,y-B,1.28,.16);
     for(let side of [0,1]){
       const edge=a+side*1.1;
       fill('post',edge-.073,y-B+.04,.146,h+B-.04);
       fill('rim',edge-.14,y,.28,.205,!!side);
     }
     shade(a,y-B,1.1,B,.51);
     trace.holes.push({id:q.id,x:a,w:1.1,y,h});
   }
 });
 for(const q of of('doorway'))layer(q,0,({x,y,w,h,id})=>{
   // Side cut. An oak leaf seen on edge, dark rebate, iron hinge plates and pull.
   fill('jambB',x,y,w,h);box(x,y,w,h,'#08091677');
   const a=x+.16;
   c.save();c.translate(a+.18,y);c.rotate(Math.PI/2);fill('oak',0,0,h,.18);c.restore();
   shade(a,y,.18,h,.42,true);
   for(const v of [.25,1.78])fill('plate1',a-.05,y+v,.3,.145);
   draw('ring',a+.05,y+.94,.275,.344);
   fill('head',x,y-.153,w,.154);fill('t2',x,y+h-.07,w,.07);
   trace.apertures.push({id,key:'jambB',x,y,w,h});
 });
 for(const q of [...of('knee','pocket','deck','bridge'),...of('plate','chain','shoe','lamp')])layer(q,0,({kind,x,y,w,h,variant,flip})=>{
   if(['deck','bridge'].includes(kind)){
     top(x,y,w,false);box(x,y,w,h,'#533522');fill('deck',x-.006,y,w+.012,h,Math.round(x)%2===1);shade(x,y+h,w,-.15,.52);
   }else if(kind==='pocket'){fill('pocket',x,y,w,h);draw('rim',x,y,w,h)}
   else if(kind==='knee')draw(['corbel','iron','wedge','knee2','knee1','knee0'][variant],x,y-.01,w,h,flip,'height');
   else if(kind==='chain')draw('chain2',x,y-.04,w,h+.08,false,'height');
   else if(kind==='lamp')draw('lamp',x,y-.017,w,w*A.lamp.height/A.lamp.width);
   else draw(kind,x,y-.018,w,h+.018);
 });
 for(const q of of('stringer','tread'))layer(q,0,({x,y,w,h,kind,flip,variant})=>{
   c.translate(x+(flip?w:0),y);if(flip)c.scale(-1,1);
   if(kind==='stringer'){
     region(0,0,w,h,()=>{c.rotate(Math.atan2(h,w));fill('string',0,.08,Math.hypot(w,h),.31)});
   }else{
     if(y+h<-.01)fill('oak',0,h,w+.005,h+.01);
     if(y+h>-.01)fill('rim',-.23,h-.12,.44,.17);top(0,h,w,false,true);fill(variant%2?'step':'stepB',0,h,w+.01,.095);
   }
 });
 for(const q of of('ladder'))layer(q,0,({x,y,w,h,throat})=>{
   const key=throat?'tall':'shortA',m=A[key],k=.88/224.5;
   // Take short bites out of straight stile between rungs, never reshape the rungs.
   const cut=Math.round(m.height-(h+.1)/k),n=throat?9:7;
   const result=make(m.width,m.height-cut);
   let last=0,trim=0;
   for(let j=0;j<=n;j++){
     const stop=j===n?m.height:Math.round((throat?140:140)+j*(throat?89.5:95.6));
     result.drawImage(m,0,last,m.width,stop-last,0,last-trim,m.width,stop-last);
     const next=Math.round((j+1)*cut/n);last=stop+next-trim;trim=next;
   }
   A.rail=result.canvas;stock.rail='oak';draw('rail',x,y+h-result.canvas.height*k,w,result.canvas.height*k,false,'height');
 });
 for(const q of of('standing').sort((a,b)=>b.depth-a.depth))layer(q,q.depth*.224,({x,y,w,h,body,art,flip,id})=>{
   const obj=draw(art,x,y,w,h,flip,body&&body!=='crate'?'height':'fit');
   trace.objects.push({id,key:art,...obj});
   const m=A[art],a=m.getContext('2d').getImageData(0,0,m.width,m.height).data;
   // SVG stand-ins retain main's transparent padding inside their item box.
   const probes=body?[.5]:kit.furniture.props[art].feet;
   for(const [leg,f] of probes.entries()){
     let j=m.height;
     outer:for(;j>0;j--)for(let i=0;i<m.width;i++){
       if(probes.length>1&&Math.abs(i/m.width-f)>.046)continue;
       if(a[4*((j-1)*m.width+i)+3]>155)break outer;
     }
     trace.feet.push({id,key:art,leg,x:obj.x+(flip?1-f:f)*obj.w,inkBottom:obj.y+obj.h*j/m.height,y:['health','cleaver','shield'].includes(art)?obj.y+obj.h:obj.y+obj.h*j/m.height});
   }
 });
 window.master={base,stamps,trace,depth,owner,W,H,S,ox,oy};
 return {bare,W,H,ox,oy:oy-B*S,S};
}
