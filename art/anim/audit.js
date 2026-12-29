// Evaluated inside the bench by review.mjs, with access to its real tiles.
// Inspect each pair separately, so a coat hiding a detached arm cannot pass.
()=>{
 const k=360/H;
 function canvas(w,h){
   const el=document.createElement('canvas');el.width=w;el.height=h;
   return el.getContext('2d',{willReadFrequently:true});
 }
 const masks={};
 for(const [key,tile] of Object.entries(tiles)){
   const {width:w,height:h}=tile, c=canvas(w,h);
   c.drawImage(tile,0,0);
   masks[key]={w,h,data:c.getImageData(0,0,w,h).data};
 }
 const ctx=canvas(720,540);
 ctx.setTransform(k,0,0,-k,250,450);
 const result={poses:0,joints:0,gaps:{},directions:0,height:{},reversals:0,held:0};
 const measure=(pose,label,f)=>{
   const {p,view}=pose,marks={};
   let head,torso;
   function trace(role,key,m,[x,y,w,h]){
     const raw=masks[key],inv=m.inverse();
     const dir=m.a<0?-1:1;
     if(key.endsWith('Head'))head=90-dir*({frontHead:0,quarterHead:45,sideHead:90}[key]);
     if(key.startsWith(pose.layer?'coat':'vest'))torso=90-dir*(2-Number(key.at(-1)))*45;
     const toeHalf=key==='boot'&&!!marks[role+'boot'];
     const contains=(a,b)=>{
       const local=inv.a*a+inv.c*b+inv.e;
       if(key==='boot'&&(toeHalf?local< -3:local>4))return false;
       const u=Math.floor((local-x)*raw.w/w);
       const v=Math.floor((inv.b*a+inv.d*b+inv.f-y)*raw.h/h);
       return u>=0&&v>=0&&u<raw.w&&v<raw.h&&raw.data[4*(v*raw.w+u)+3]>127;
     };
     const id=role+key.toLowerCase().replace('shirtupper','upper').replace('shirtlower','lower')
       .replace(/^(fist|open|pocket|grip)$/,'hand').replace('frontboot','boot').replace(/^(side|quarter|front)head$/,'head')
       .replace(/^vest\d$/,'vest');
     (marks[id]??=[]).push(contains);
   }
   ctx.clearRect(-350,-120,1000,750);
   parts(ctx,pose,false,false,trace);
   if(!Number.isFinite(head+torso))throw Error('missing heading');
   if(pose.q.name==='pivot'&&!pose.q.join&&pose.q.t>=25&&head<180)result.reversals++;
   result.directions=Math.max(result.directions,Math.abs(torso-head));
   function joint(point,a,b){
     result.joints++;
     const x=Math.round(250+point[0]*k),y=Math.round(450-point[1]*k);
     for(let r=0;r<=25;r++)for(let u=-r;u<=r;u++)for(const v of [-r,r]){
       for(const [dx,dy] of [[u,v],[v,u]]){
         const hit=fn=>fn(x+dx+.5,y+dy+.5);
         if(marks[a].some(hit)&&marks[b].some(hit))return;
       }
     }
     const key=label+' '+a+' '+b;
     const gap=result.gaps[key]??={count:0,first:f};gap.count++;
   }
   for(const s of sides){
     joint(p[s+'Hip'],'hips',s+'thigh');
     joint(p[s+'Knee'],s+'thigh',s+'shin');
     joint(p[s+'Ankle'],s+'shin',s+'boot');
     joint(p[s+'Shoulder'],'vest',s+'upper');
     joint(p[s+'Elbow'],s+'upper',s+'lower');
     joint(p[s+'Wrist'],s+'lower',s+'hand');
   }
   if(pose.q.inHand){
     result.held++;
     if(!marks.weaponclub)throw Error('missing prop');
   }
   joint(p.hip,'hips','vest');
   joint(p.shoulder,'vest','frontneck');
   joint(p.nape,'frontneck','head');
   // Isolate the actual crown and boot silhouettes from the club, raised
   // hands and trailing garments. Include airborne poses in the range.
   function edge(point,ids,up){
     const x=Math.round(250+k*point[0]),y=Math.round(450-k*point[1]);
     for(let v=65;v>=-40;v--)for(let u=-75;u<=75;u+=2){
       if(ids.some(id=>marks[id].some(fn=>fn(x+u+.5,y+up*v+.5))))return y+up*v;
     }
     throw Error('missing edge '+label+f);
   }
   const crown=edge(p.head,['head'],-1);
   const bottom=Math.max(...sides.map(s=>edge(p[s+'Ball'],[s+'boot'],1)));
   const height=bottom-crown+1;
   const stats=result.height[label]??={min:999,max:0,short:0,tall:0};
   if(height<stats.min){stats.min=height;stats.low=f}
   if(height>stats.max){stats.max=height;stats.high=f}
   if(height<342)stats.short++;
   if(height>378)stats.tall++;
   result.poses++;
 };
 const frames=scene(options).frames;
 for(const name of [...Object.keys(moves),'sequence']){
   const n=name==='sequence'?frames.length:timing(name,3).frames;
   const variants=['idle','walk','run','flinch','turn','pivot'].includes(name)?[false,true]:[false];
   for(const armed of variants)for(const coat of [true,false])for(let i=0;i<n;i++){
     const pose=name==='sequence'?onPath(frames,i,coat):dressed(name,i,3,true,coat,armed);
     if(name==='climb')pose.q.ladder=true;
     measure(project(pose),name,i);
   }
 }
 // Neutral is a registration fixture only. Drop both hands clear of the
 // pockets without modifying the accepted player or carrying the club.
 const q=descriptor('idle',0);
 q.arms=[[-24,27,0,0],[3,22,0,0]];
 const pose=project(hang(solve(q),()=>q,true));
 const sheet=canvas(520,390);
 sheet.fillStyle=ink;sheet.fillRect(0,0,520,390);
 const masks2=[];
 for(let i=0;i<2;i++){
   const c=canvas(260,390);c.imageSmoothingQuality='high';
   if(!i)c.drawImage(tiles.neutral,52,15,360*tiles.neutral.width/tiles.neutral.height,360);
   else{
     c.setTransform(k,0,0,-k,113,375);
     parts(c,pose,false,false,null,true);
   }
   masks2.push(c.getImageData(0,0,260,390).data);
   sheet.drawImage(c.canvas,i*260,0);
 }
 let union=0,difference=0,error=0,intersection=0;
 const [a,b]=masks2;
 for(let i=0;i<a.length;i+=4){
   const x=a[i+3]>127,y=b[i+3]>127;
   if(x||y)union++;
   if(x!==y)difference++;
   if(x&&y){intersection++;for(let j=0;j<3;j++)error+=Math.abs(a[i+j]-b[i+j])}
 }
 result.neutral={union,difference,intersection,rgb:error/(3*intersection)};
 return {result,picture:sheet.canvas.toDataURL()};
}
