// All phase-dependent work is here. Fixed carriers are a single exposure.
// The camera is applied to the entire result once by movie.mjs.
export function animate(){
 window.air=({scene,kit,art,sky,cloth,still,make,B,info})=>{
  const {width:W,height:H,scale:S,ox,oy,top,end,lights,parts}=scene;
  const X=x=>ox+x*S,Y=y=>oy+y*S,D=kit.depth,M=D.motion;
  const c=make(W,H),near=make(W,H),t=Y(top)-B;
  const pot=parts.find(p=>p.art==='pot'),day=lights.find(l=>l.type==='cold');
  const lamps=lights.filter(l=>l!==day);
  const [hoist,knee]=D.near;
  const sweep=parts.filter(p=>p.body||['ladder','doorway','archway','stringer','tread'].includes(p.kind));
  const boxes=sweep.map(p=>[X(p.x)-(p.body?.4:.05)*S,Y(p.y)-(p.kind==='archway'?B:0)-5,
    X(p.x+p.w)+(p.body?.4:.05)*S,Y(p.y+p.h)+5]);
  const glow=(x,y,w,h,color,alpha)=>{
    c.save();c.translate(x,y);c.scale(w,h);
    const g=c.createRadialGradient(0,0,0,0,0,1);
    for(const [f,k] of [[0,1],[.25,.67],[.58,.21],[1,0]])
      g.addColorStop(f,'rgba('+color+','+alpha*k+')');
    c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
  };
  const sx=X(day.x),sy=Y(day.y)-B;
  const sillFloor=Math.min(0,...parts.filter(p=>['deck','bridge','slab'].includes(p.kind)&&
    p.x<=day.x&&day.x<=p.x+p.w&&p.y>day.y).map(p=>p.y));
  function sun(f){
    const x=sx,y=sy-S*.88,base=Y(sillFloor),h=base-y;
    c.save();c.globalCompositeOperation='screen';
    glow(x,sy,S*2.24,S*2.44,'145,205,255',.205);
    // Start at the leaded panes. Soften both edges of each band of light.
    c.translate(x,y);c.transform(1,0,.73,1,0,0);
    for(const [l,r,power] of [[-.36,.78,.183],[-.29,-.065,.13],[.09,.46,.10]]){
      c.save();
      const w=(r-l)*S;c.translate(l*S,0);
      const g=c.createLinearGradient(0,0,w,0);
      for(const [at,k] of [[0,0],[.19,1],[.76,.83],[1,0]])g.addColorStop(at,'rgba(152,215,255,'+power*k+')');
      c.fillStyle=g;
      for(let i=0;i<h;i+=2){
        c.globalAlpha=Math.min(1,i/32,(h-i)/55)*(.99-.46*i/h);
        c.fillRect(0,i,w,2);
      }
      c.restore();
    }
    for(let i=0;i<46;i++){
      const a=(i*.61803399+f*(i%3===1?2:1))%1;
      const u=S*(.95*((i*.19183)%1)-.37+.088*Math.sin((a*2+i)*Math.PI));
      const v=a*h,r=.45+(i%6)*.16;
      c.fillStyle='rgba(216,240,255,'+(Math.sin(Math.PI*a)*(.4+.14*(i%4)))+')';
      c.beginPath();c.ellipse(u,v,r,r*1.23,0,0,Math.PI*2);c.fill();
    }
    c.restore();
  }
  function breathe(f,tau){
    c.save();c.globalCompositeOperation='screen';
    lamps.forEach((l,i)=>{
      const x=X(l.x),y=Y(l.y)-(l.type==='camp'?0:B);
      const pulse=1+.17*Math.sin(7*tau+i)+.11*Math.sin(17*tau+3*i)+.05*Math.sin(29*tau);
      glow(x,y,S*2.2,S*1.84,'255,148,56',pulse*.19);
      glow(x,y,S*.51,S*.5,'255,190,77',pulse*.48);
      glow(x,y,S*.183,S*.18,'255,239,164',pulse*.68);
    });
    // Individual translucent wisps shed from the pot lip. Wrap only at zero opacity.
    for(let j=0;j<4;j++)for(let i=0;i<15;i++){
      const a=(f*3+j/4+i*.013)%1;
      const u=(j-1.5)*.072+(.025+.096*a)*Math.sin(8*a+j*4+tau);
      const x=X(pot.x+pot.w/2+u),y=Y(pot.y+.12-a*.86)-Math.round(pot.depth*S*kit.windows[scene.id].risePerStep);
      glow(x,y,S*(.054+.081*a),S*(.06+.084*a),'244,225,190',.108*Math.sin(a*Math.PI));
    }
    c.restore();
  }
  function textile(a,tau){
    const {img,l,t,p}=a;
    const pin=Y(p.y+.185)-a.up-t;
    c.save();c.filter='blur(.51px)';
    c.drawImage(img,0,0,img.width,pin,l,t,img.width,pin);
    c.filter='none';
    for(let v=Math.round(pin);v<img.height;v++){
      const k=Math.min(1,(v-pin)/(S*(p.h-.18)));
      const d=(p.kind==='wash'?.043:.078)*S*k*Math.sin((p.kind==='wash'?2:3)*tau-k*1.2);
      c.drawImage(img,0,v,img.width,1,l+d,t+v,img.width,1);
    }
    c.restore();
  }
  function foreground(slide,tau){
    near.clearRect(0,0,W,H);near.save();near.translate(slide,0);
    near.filter='brightness(32%) saturate(58%) blur(2.05px)';
    const h=S*hoist.length,w=h*art.chain.width/art.chain.height;
    const x=X(hoist.inset);
    near.drawImage(art.plate,x-S*.44,t-S*.22,S*.88,S*.88*art.plate.height/art.plate.width);
    near.save();near.translate(x,t+.165*S);near.rotate(Math.sin(2*tau)*hoist.swing);
    near.drawImage(art.chain,-w/2,-w*.46,w,h);near.restore();
    near.translate(X(end+.47),t-5);near.scale(-1,1);
    const kh=S*knee.length;
    near.drawImage(art.knee0,0,0,kh*art.knee0.width/art.knee0.height,kh);
    near.restore();
  }
  // The fixed layer has no per-object pan parameters. There are only two
  // relative slides, both in camera space. Check the actual alpha at every pose.
  const render=(phase)=>{
    const f=phase%1,tau=f*2*Math.PI;
    const pan=S*M.pan*Math.sin(tau);
    c.drawImage(still.canvas,0,0);
    for(const draw of sky)draw(c,pan*M.farRate,true);
    for(const a of cloth)textile(a,tau);
    sun(f);breathe(f,tau);
    foreground(-pan*M.nearRate,tau);
    const a=near.getImageData(0,0,W,H).data;
    render.near=a;
    let covered=0;
    for(const [l,t,r,b] of boxes)for(let y=Math.floor(t);y<b;y++)for(let x=Math.floor(l);x<r;x++)
      if(a[(y*W+x)*4+3])covered++;
    c.drawImage(near.canvas,0,0);
    render.state={pan,far:pan*M.farRate,near:-pan*M.nearRate,covered};
    info.clearance={boxes:boxes.length,covered};
    return c;
  };
  return render;
 };
}
