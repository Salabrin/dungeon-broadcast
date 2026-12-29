// Dark, fractured slate out to the limit of the camera. Staggered beds
// expose the same painted substrate at progressively lower contrast.
export async function camera({kit,scene,view,master,textiles}){
 const {art:A,make}=window.assets,{lights}=scene,D=kit.depth,M=D.motion;
 const S=view.scale*2,margin=Math.ceil(S*M.pan)+4,W=2880+margin*2,H=1800;
 const X=x=>view.ox*2+margin+x*S,Y=y=>view.oy*2+y*S;
 const load=async url=>{let im=new Image();im.src=url;await im.decode();return im};
 const image=await load(master),still=make(W,H);
 const c=make(W,H),near=make(W,H);
 const s=S/61.5;
 still.fillStyle='#0e111b';still.fillRect(0,0,W,H);
 const noise=(i,j,k)=>{const f=Math.sin(i*13.91+j*107.6+17.3*k)*45362;return f-Math.floor(f)};
 const rnd=(i,j,k)=>noise(i,j,k)-.5;
 const grid=(i,j)=>[i*5.4+(j%2)*2.43+2.21*rnd(i,j,0),j*1.93+.89*rnd(i,j,1)];
 function joint(i,j,down){
   const [x,y]=grid(i,j),[u,v]=grid(i+(down?0:1),j+(down?1:0));
   const k=down?2:5;
   return [[x,y],...[.27,.51,.59,.82].map((f,n)=>[x+(u-x)*f+rnd(i,j,k+n)*.53,y+(v-y)*f+rnd(i,j,k+n+5)*.36]),[u,v]];
 }
 const bounds=scene.rooms.map(r=>[r.x-.6,r.y-.6,r.x+r.w+.6,r.y+r.h+.6]);
 still.save();still.setTransform(S,0,0,S,X(0),Y(0));
 for(let j=-32;j<24;j++)for(let i=-2;i<30;i++){
   const [x,y]=grid(i,j);
   if(X(x)<-10*S||X(x)>W+5*S||Y(y)<-4*S||Y(y)>H+2*S)continue;
   const distance=Math.min(...bounds.map(([l,t,r,b])=>Math.hypot(Math.max(0,l-x-2,x+2-r),Math.max(0,t-y-1,y+1-b))));
   const power=Math.exp(-distance*.142);
   const points=[...joint(i,j,false),...joint(i+1,j,true),...joint(i,j+1,false).reverse(),...joint(i,j,true).reverse()];
   still.save();still.beginPath();points.forEach(([u,v])=>still.lineTo(u,v));still.closePath();still.clip();
   const f=noise(i,j,30);
   still.globalAlpha=(.018+.31*power)*(.43+.57*f);
   still.drawImage(A.slate,x-5-7*f,y-2,19,19*A.slate.height/A.slate.width);
   still.globalAlpha=.16+.54*power;still.lineWidth=.057;still.strokeStyle='#070812';still.stroke();
   still.translate(0,.061);still.globalAlpha=.04+.09*power;still.strokeStyle='#6b7787';still.lineWidth=.034;still.stroke();
   still.restore();
 }
 still.restore();
 const left=X(0)-70*s,top=Y(0)-1050*s;
 // The two crops share a single camera exposure. Soft occlusion at the cut.
 still.imageSmoothingQuality='high';
 still.shadowColor='#02040b';still.shadowBlur=S*.63;
 still.drawImage(image,left,top,image.width*s,image.height*s);still.shadowBlur=0;
 const cloth=[];
 for(const a of textiles){
   const {p}=a;if(X(p.x)>W+S)continue;
   cloth.push({...a,img:await load(a.img)});
 }
 const nearFixtures=[[.57,-2.7,1.35],[17.2,-9.3,2.11],[33.77,-9.3,1.09],[47.66,-9.3,1.48],[71.55,-10.8,3.44],[122,-10.8,2.49]];
 const boxes=scene.parts.filter(p=>p.body||['ladder','doorway','stringer'].includes(p.kind)).map(p=>
   [X(p.x-.07),Y(p.y)-4,X(p.x+p.w+.07),Y(p.y+p.h)+4]).filter(([l])=>l<W);
 function glow(x,y,w,h,color,alpha){
   c.save();c.translate(x,y);c.scale(w,h);
   const g=c.createRadialGradient(0,0,0,0,0,1);
   for(const [f,k] of [[0,1],[.25,.67],[.58,.21],[1,0]])g.addColorStop(f,'rgba('+color+','+alpha*k+')');
   c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
 }
 function frame(phase){
   const f=phase%1,tau=f*2*Math.PI,pan=S*M.pan*Math.sin(tau);
   c.drawImage(still.canvas,0,0);
   for(const {img,p,l,t,up} of cloth){
     const pin=Math.round(1050+(p.y+.185-up)*61.5-t),x=left+l*s,y=top+t*s;
     const ctx=make(img.width,img.height);
     ctx.drawImage(img,0,0,img.width,pin,0,0,img.width,pin);
     for(let j=pin;j<img.height;j++){
       const k=Math.min(1,(j-pin)/(61.5*(p.h-.18)));
       const d=(p.kind==='wash'?.043:.078)*61.5*k*Math.sin((p.kind==='wash'?2:3)*tau-k*1.2);
       ctx.drawImage(img,0,j,img.width,1,d,j,img.width,1);
     }
     c.drawImage(ctx.canvas,x,y,img.width*s,img.height*s);
   }
   c.save();c.globalCompositeOperation='screen';
   for(const [i,l] of lights.entries()){
     const x=X(l.x),y=Y(l.y);if(x>W+5*S)continue;
     c.save();c.beginPath();c.rect(0,y-1.08*S,W,(l.floor-l.y+1.11)*S);c.clip();
     if(l.type==='cold'){
       const h=Y(l.floor)-y;
       glow(x,y,S*1.77,S*1.35,'145,205,255',.155);
       c.translate(x,y);c.transform(1,0,.73,1,0,0);
       const g=c.createLinearGradient(-.33*S,0,.48*S,0);
       for(const [a,b] of [[0,0],[.22,.12],[.38,.08],[.61,.19],[1,0]])g.addColorStop(a,'rgba(155,213,255,'+b+')');
       c.fillStyle=g;
       for(let j=0;j<h;j+=2){c.globalAlpha=Math.min(1,j/14,(h-j)/26);c.fillRect(-.33*S,j,.81*S,2)}
       c.globalAlpha=1;
       for(let j=0;j<24;j++){
         const k=(j*.61803399+f*(j%3===1?2:1))%1;
         const u=S*(.78*((j*.19183)%1)-.37+.088*Math.sin((k*2+j)*Math.PI));
         c.fillStyle='rgba(216,240,255,'+Math.sin(Math.PI*k)*.78+')';
         c.beginPath();c.arc(u,k*h,S*(.008+.003*(j%4)),0,2*Math.PI);c.fill();
       }
     }else{
       const pulse=1+.17*Math.sin(7*tau+i)+.11*Math.sin(17*tau+3*i)+.05*Math.sin(29*tau);
       glow(x,y,S*2.2,S*1.84,'255,148,56',pulse*.16);
       glow(x,y,S*.51,S*.5,'255,190,77',pulse*.48);
       glow(x,y,S*.183,S*.18,'255,239,164',pulse*.68);
     }
     c.restore();
   }
   for(const p of scene.parts.filter(p=>p.art==='pot'&&X(p.x)<W))for(let j=0;j<4;j++)for(let i=0;i<15;i++){
     const a=(f*3+j/4+i*.013)%1,u=(j-1.5)*.072+(.025+.096*a)*Math.sin(8*a+j*4+tau);
     const x=X(p.x+p.w/2+u),y=Y(p.y+.12-a*.86-p.depth*.224);
     glow(x,y,S*(.054+.081*a),S*(.06+.084*a),'244,225,190',.108*Math.sin(a*Math.PI));
   }
   c.restore();
   near.clearRect(0,0,W,H);
   for(const [i,[u,v,length]] of nearFixtures.entries()){
     if(X(u)>W+S)continue;
     const x=X(u)-pan*M.nearRate,t=Y(v),h=S*length,w=h*A.chain.width/A.chain.height;
     near.save();near.filter='brightness(32%) saturate(58%) blur('+(.031*S)+'px)';
     if(i===0||i===2){
       near.translate(x,t-.19*S);if(i)near.scale(-1,1);
       near.drawImage(A.knee0,-.54*S,0,h*A.knee0.width/A.knee0.height,h);
     }else{
       near.drawImage(A.plate,x-S*.38,t-S*.22,S*.76,S*.76*A.plate.height/A.plate.width);
       near.translate(x,t+.12*S);near.rotate(Math.sin(2*tau)*D.near[0].swing);
       near.drawImage(A.chain,-w/2,-w*.46,w,h);
     }
     near.restore();
   }
   const a=near.getImageData(0,0,W,H).data;
   let covered=0;
   for(const [l,t,r,b] of boxes)for(let y=Math.floor(t);y<b;y++)for(let x=Math.floor(l);x<Math.min(W,r);x++)if(a[4*(y*W+x)+3])covered++;
   c.drawImage(near.canvas,0,0);frame.state={pan,near:-pan*M.nearRate,covered,margin};
   return c;
 }
 window.frame14=frame;
 const full=make(2880,1800),screen=make(1440,900);
 full.drawImage(frame(0).canvas,-margin,0);
 screen.imageSmoothingQuality='high';screen.drawImage(full.canvas,0,0,1440,900);
 return {full:full.canvas.toDataURL(),screen:screen.canvas.toDataURL(),state:frame.state};
}
