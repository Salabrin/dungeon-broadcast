const bone=Object.fromEntries(bones.map(b=>[b.name,b]));
const tau=2*Math.PI;

// Solve the same two-link chain for a wrist or ankle. Angles in pose are
// relative to the bind image. Feet keep their own level contact.
function reach(p,upper,lower,x,y,u,v,bend) {
  const a=bone[upper], b=bone[lower];
  const d=Math.min(Math.hypot(u-x,v-y),a.length+b.length);
  const dir=Math.atan2(v-y,u-x);
  const angle=dir+bend*Math.acos(Math.min(1,(a.length**2+d*d-b.length**2)/(2*a.length*d)));
  const ex=x+a.length*Math.cos(angle),ey=y+a.length*Math.sin(angle);
  p[upper]=[x,y,angle-a.angle];
  p[lower]=[ex,ey,Math.atan2(v-ey,u-ex)-b.angle];
}

function animate(seconds) {
  // Two seconds resting, four stepping. Three complete strides each way.
  const t=seconds%6, walk=t>=2, u=Math.max(0,t-2)/4, cycle=u*3;
  const direction=seconds<6?1:-1;
  const stride=216, amplitude=stride/4;
  const breathe=Math.sin(tau*seconds/2);
  const dy=walk?-7+4*Math.cos(tau*2*cycle):-4+4*breathe;
  const p=bindPose();
  const [x,y]=frame.joint.hip, sy=frame.joint.shoulder[1]+dy;
  p.body[1]+=dy;
  p.head[1]+=dy;
  p.head[2]=walk?0.025*Math.sin(tau*cycle):0.038*breathe;
  for(const rear of [false,true]) {
    const phase=(cycle+(rear?0.5:0))%1;
    const swing=Math.max(0,(phase-0.5)*2);
    const fx=x+(phase<0.5?amplitude-phase*stride:-amplitude*Math.cos(Math.PI*swing));
    const fy=frame.joint.ankle[1]-Math.sin(Math.PI*swing)*31;
    reach(p,rear?'rearLeg':'leg',rear?'rearBoot':'boot',x,y+dy,fx,fy,-1);
    p[rear?'rearFoot':'foot']=[fx,fy,0.22*Math.sin(tau*swing)];
  }
  const drive=walk?Math.cos(tau*cycle):1;
  const hx=x+134-9*drive, hy=221+dy+(walk?5*Math.sin(tau*cycle):0);
  reach(p,'sleeve','glove',x,sy,hx,hy,1);
  const tilt=walk?0.058*Math.sin(tau*cycle):0;
  const offset=frame.joint.hand[1]-frame.joint.tip[1];
  p.pole=[hx+offset*Math.sin(tilt),hy-offset*Math.cos(tilt),tilt];
  reach(p,'rearSleeve','rearGlove',x,sy,x-63+42*drive,sy+125-12*Math.abs(drive),1);
  return {p,direction,walk,offset:(u-0.5)*direction*3*stride};
}

function tiny(c,img,p) {
  // Round joints only once, then rasterise the links with no antialiasing.
  const point=(x,y)=>[Math.round((x-226)/14),Math.round((y-457)/14)];
  const start=id=>point(...p[id]);
  function end(id) {
    const [x,y,a]=p[id], b=bone[id];
    return point(x+b.length*Math.cos(b.angle+a),y+b.length*Math.sin(b.angle+a));
  }
  function line([x,y],[u,v],colour) {
    c.fillStyle=colour;
    const n=Math.max(1,Math.abs(u-x),Math.abs(v-y));
    for(let i=0;i<=n;i++) c.fillRect(x+Math.round(i*(u-x)/n),y+Math.round(i*(v-y)/n),1,1);
  }
  const dark='#101621', near='#252d39';
  for(const [thigh,shin,foot,col] of [['rearLeg','rearBoot','rearFoot',dark],['leg','boot','foot',near]]) {
    const [x,y]=start(foot);
    line(start(thigh),start(shin),col); line(start(shin),[x,y],col);
    line([x,y],[x+1,y],col);
  }
  line(start('rearSleeve'),start('rearGlove'),dark);
  line(start('rearGlove'),end('rearGlove'),dark);
  const [hx,hy]=end('glove');
  c.drawImage(img,12,0,5,31,hx-2,hy-14,5,31);
  line(start('sleeve'),start('glove'),near); line(start('glove'),[hx,hy],near);
  const [x,y]=start('head');
  c.drawImage(img,0,8,6,11,x-3,y,6,11);
  c.drawImage(img,0,0,9,7,x-5,y-6,9,7);
}
