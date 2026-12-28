// Coordinates are relative to the ground under Mara. Rotate about a
// normalized pivot in the trimmed fill, leaving the outside ink intact.
function puppet(ctx, sprites, phase, walking, seconds) {
  function part(name, x, y, u, v, angle=0) {
    const img = sprites[name];
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(angle);
    ctx.drawImage(img, -(7+u*(img.width-14))/3, -(7+v*(img.height-14))/3,
      img.width/3, img.height/3);
    ctx.restore();
  }
  const stride = walking ? Math.cos(phase) : 0;
  const breath = Math.sin(seconds*3);
  const hip = -51 + (walking ? 1.6*Math.cos(phase*2) : breath*0.6);
  // Thigh and shin reach a target ankle. The planted foot moves backwards
  // at the speed of the root while the other clears the floor.
  function leg(side) {
    const time = (phase/(2*Math.PI) + (side===1 ? 0 : 0.5)) % 1;
    const swing = Math.max(0,(time-0.5)*2);
    const hx = side*3;
    const ax = walking ? (time<0.5 ? 13-52*time : -13*Math.cos(Math.PI*swing)) : side*9;
    const ay = -6-(walking ? 9*Math.sin(swing*Math.PI) : 0);
    const dx=ax-hx, dy=ay-hip, d=Math.hypot(dx,dy);
    const a=Math.atan2(dx,dy)+Math.acos(Math.min(1,(d*d+22**2-25**2)/(44*d)));
    const kx=hx+22*Math.sin(a), ky=hip+22*Math.cos(a);
    part('thigh',hx,hip,0.5,0.15,-a);
    const tilt = Math.atan2(kx-ax,ay-ky)*0.8;
    const sole = Math.sin(tilt)*(tilt>0 ? 14 : -6);
    part('boot',ax,ay-sole,0.31,0.89,tilt);
  }
  leg(-1);
  leg(1);
  const y=hip-42+(walking ? 0 : breath);
  const sway=walking ? Math.sin(phase) : breath*0.22;
  part('pack',-12,y+7,0.91,0.2,0.08+sway*0.05);
  part('coat',0,y,0.5,0.08,0.065+sway*0.025);
  part('head',3,y+1,0.57,0.96,0.02+sway*0.04);
  const angle=0.48-0.23*stride;
  const ex=1+19*Math.sin(angle), ey=y+10+19*Math.cos(angle);
  const bend=-0.17+0.09*sway;
  const handX=ex+18.5*Math.cos(bend), handY=ey+18.5*Math.sin(bend);
  part('sleeve',1,y+10,0.5,0.22,-angle);
  // Lift the tip on the recovery. During contact it tilts back as the
  // body passes, rather than dragging the tip forward with the hand.
  const lift = walking ? 6*(1-Math.cos(phase)) : 0;
  part('staff',handX,handY,0.5,1+(handY+2+lift)/128,walking ? 0.055+0.10*sway : 0);
  part('hand',ex,ey,0.12,0.5,bend);
}
