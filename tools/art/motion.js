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

function poseAt(walk,cycle,stride) {
  const amplitude=stride/4;
  const breathe=Math.sin(tau*cycle);
  const dy=walk?-14+3*Math.cos(tau*2*cycle):-11+3*breathe;
  const p=bindPose();
  const [x,y]=frame.joint.hip, sy=frame.joint.shoulder[1]+dy;
  p.body[1]+=dy;
  p.head[1]+=dy;
  p.head[2]=walk?0.025*Math.sin(tau*cycle):0.038*breathe;
  for(const rear of [false,true]) {
    const phase=((walk?cycle:0)+(rear?0.5:0))%1;
    const swing=Math.max(0,(phase-0.5)*2);
    const fx=x+(phase<0.5?amplitude-phase*stride:-amplitude*Math.cos(Math.PI*swing));
    const fy=frame.joint.ankle[1]-Math.sin(Math.PI*swing)*31;
    reach(p,rear?'rearLeg':'leg',rear?'rearBoot':'boot',x,y+dy,fx,fy,-1);
    p[rear?'rearFoot':'foot']=[fx,fy,0.22*Math.sin(tau*swing)];
  }
  const drive=walk?Math.cos(tau*cycle):1;
  const hx=x+91-5*drive, hy=walk?211+5*Math.sin(tau*cycle):221;
  reach(p,'sleeve','glove',x,sy,hx,hy,1);
  const tilt=walk?0.058*Math.sin(tau*cycle):0;
  const offset=frame.joint.hand[1]-frame.joint.tip[1];
  p.pole=[hx+offset*Math.sin(tilt),hy-offset*Math.cos(tilt),tilt];
  reach(p,'rearSleeve','rearGlove',x,sy,x-65+19*drive,sy+121-12*Math.abs(drive),1);
  return p;
}
