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
 const result={poses:0,joints:0,gaps:{},directions:0,height:{},reversals:0,held:0,
   mesh:{coats:0,edges:0,shared:0,rows:0,texels:0,errors:0},paired:{},
   ladder:{holds:0,misses:0,exit:[]}};
 // Render the two bodies with identical camera, scale, coat and alpha threshold.
 // Exclude only the slung prop and harness from both silhouettes.
 function span(pose,render){
   const c=canvas(520,540);
   c.setTransform(k,0,0,-k,250,450);
   const {stroke,drawImage}=c;
   c.stroke=function(...args){
     if(!['#f0f1f2','#747a80','#69727b'].includes(c.strokeStyle))stroke.apply(c,args);
   };
   c.drawImage=function(tile,...args){
     if(![tiles.club,tiles.loop,tiles.strap,tiles.r_loopBack,tiles.r_loopFront,tiles.r_sling,tiles.r_belt,tiles.r_keeperBack,tiles.r_keeperFront].includes(tile))drawImage.call(c,tile,...args);
   };
   render(c,pose,false,false);
   const data=c.getImageData(0,0,520,540).data;
   let a=3,b=data.length-1;
   while(a<data.length&&data[a]<128)a+=4;
   while(b>=0&&data[b]<128)b-=4;
   if(a>b||a<2080||b>=data.length-2080)throw Error('empty or clipped height');
   return Math.floor(b/2080)-Math.floor(a/2080)+1;
 }
 const measure=(pose,label,f)=>{
   const {p,view}=pose,marks={};
   let head,torso;
   function trace(role,key,m,[x,y,w,h],meta){
     const raw=masks[key],inv=m.inverse();
     const dir=m.a<0?-1:1;
     if(meta){
       if(meta.id==='head')head=meta.view*45;
       if(meta.id==='vest'&&!pose.layer)torso=meta.view*45;
       const id=meta.id==='club'?'weaponclub':meta.id==='neck'?'frontneck':meta.id.replace('bootBack','boot');
       const inside=(a,b)=>{
         const u=Math.floor((inv.a*a+inv.c*b+inv.e-x)*raw.w/w);
         const v=Math.floor((inv.b*a+inv.d*b+inv.f-y)*raw.h/h);
         return u>=0&&v>=0&&u<raw.w&&v<raw.h&&raw.data[4*(v*raw.w+u)+3]>127;
       };
       (marks[id]??=[]).push(inside);
       if(id.endsWith('palm'))(marks[role+'hand']??=[]).push(inside);
       return;
     }
     if(key.endsWith('Head'))head=90-dir*({frontHead:0,quarterHead:45,sideHead:90}[key]);
     key=({plainThigh:'thigh',singleShin:'shin',laceBoot:'boot',squareBoot:'frontBoot',
       along:'grip',across:'grip',rungHand:'grip',tucked:'pocket'})[key]??key.replace(/^bib/,'vest');
     if(!pose.layer&&key.startsWith('vest'))torso=90-dir*(2-Number(key.at(-1)))*45;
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
   trace.mesh=(key,{rows,mirror,width,height},cloth,m)=>{
     if(!/^r_(returnPanel|vent)/.test(key))torso=90-mirror*(2-Number(key.at(-1)))*45;
     const {source,w,h,el,pixels}=cloth,stats=result.mesh;
     if(/^r_(returnPanel|vent)/.test(key))stats.returns=(stats.returns||0)+1;
     else stats.coats++;
     // All 33 cross edges and 32 left/right pairs. Traverse the entire
     // strip between adjacent edges, including transparent painted margins.
     if(rows.length!==33||!(height>0&&width>0&&Math.abs(m.a*m.d-m.b*m.c)>0))stats.errors++;
     let next=0;
     for(const [i,a] of rows.entries()){
       stats.edges++;
       if(i&&i<32)stats.shared++;
       if(!Number.isFinite(a.x+a.y)||Math.abs(a.y+32-a.v*height)>.0001)stats.errors++;
       if(i===32)break;
       const b=rows[i+1];
       stats.edges+=2;
       if(!(b.y>a.y)||Math.round(a.v*h)!==next)stats.errors++;
       for(let y=Math.round(a.v*h);y<Math.round(b.v*h);y++){
         const v=((y+.5)/h-a.v)/(b.v-a.v);
         const x=Math.round(w*(1.5+((1-v)*a.x+v*b.x)/width));
         if(x<0||x+w>el.width||y!==next++)stats.errors++;
         for(let u=0;u<w;u++)if(pixels[y*el.width+x+u]!==source[y*w+u])stats.errors++;
         stats.rows++;stats.texels+=w;
       }
     }
     if(next!==h)stats.errors++;
   };
   ctx.clearRect(-350,-120,1000,750);
   parts(ctx,pose,false,false,trace);
   if(!Number.isFinite(head+torso))throw Error('missing heading');
   if(pose.q.name==='pivot'&&!pose.q.join&&(pose.q.quick?pose.q.t>=4&&!pose.mirrored:pose.q.t>=25&&head<180))result.reversals++;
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
     joint(p.nearGrip,'nearhand','weaponclub');
   }
   if(pose.q.ladder){
     const rail=pose.q.railX??rig.rail;
     const contact=s=>{
       // Test the actual hand mask against the rung and both uprights
       // separately. During the exit the actor intentionally lets go.
       const [x,y]=p[s+'Grip'];
       const level=Math.round((y+pose.lift)/rung)*rung-pose.lift;
       const top=pose.q.edge??Infinity;
       const hit=(a,b)=>marks[s+'hand'].some(fn=>fn(250+k*a,450-k*b));
       if(level<=top+.001)for(let u=-34;u<=34;u++)for(let v=0;v<=9;v++){
         if(hit(rail+u,level-v))return 'r';
       }
       for(const sign of [-1,1])for(let v=-40;v<=40;v++)for(let d=-2;d<=2;d++)
         if(y+v<=top&&hit(rail+sign*29+d,y+v))return '|';
       return '-';
     };
     if(label==='climb')for(const s of sides){
       const [x,y]=p[s+'Grip'];
       if(Math.abs(x-rail)<.01&&Math.abs((y+pose.lift)/rung-Math.round((y+pose.lift)/rung))<.001){
         result.ladder.holds++;
         if(contact(s)!=='r')result.ladder.misses++;
       }
     }
     if(label==='sequence'&&pose.layer&&f>=1616&&f<=1640)
       result.ladder.exit.push([f,...sides.map(contact)]);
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
     const projected=partsPose(pose);
     measure(projected,name,i);
     if(!coat&&!armed&&['walk','flinch'].includes(name)){
       for(const draw of [figure,parts]){
         const value=span(projected,draw);
         const s=result.paired[name+' '+draw.name]??={frames:0,min:999,max:0,short:0,tall:0};
         s.frames++;
         if(value<s.min){s.min=value;s.low=i}
         if(value>s.max){s.max=value;s.high=i}
         if(value<342)s.short++;
         if(value>378)s.tall++;
       }
     }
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
