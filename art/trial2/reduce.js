// A small cool ramp for haze and masonry, earths for lamp light and people.
const gamut=(`101621 191f2c 252d39 303e4a 3c4f5e 495e6f 566e80 647f90
354551 435663 516877 607788 6b8796 7492a2 85a4b3 a0c0cd c5dae0 38313a 514452 685761 846963 a0816c
bd9a77 d9b585 efd49e fff1c3 602e30 984238 cc6238 eb903b
51442b 727338 9da048 175052 208676 62c4ad`).split(/\s+/).map(
  hex=>hex.match(/../g).map(v=>parseInt(v,16)));

function reduce(c,light) {
  const image=pixels(c), d=image.data;
  for(let i=0;i<d.length;i+=4) {
    if(d[i+3]<90) { d.fill(0,i,i+4); continue; }
    const p=light?light(i/4%image.width,Math.floor(i/4/image.width),d[i],d[i+1],d[i+2]):d.subarray(i,i+3);
    let best, distance=Infinity;
    for(const rgb of gamut) {
      const error=(p[0]-rgb[0])**2+(p[1]-rgb[1])**2+(p[2]-rgb[2])**2;
      if(error<distance) { distance=error; best=rgb; }
    }
    d.set(best,i); d[i+3]=255;
  }
  c.putImageData(image,0,0);
  return c;
}
function hall(image,on) {
  const c=surface(384,208);
  c.drawImage(image,0,0,384,208);
  // Map the lamp and grille of this one painting to the grid.
  return reduce(c,(x,y,r,g,b)=>{
    const dx=x-100, dy=y-113, fall=Math.hypot(dx*0.89,dy);
    if(y>=161) return [19,25,36];
    const base=on?0.79:0.66;
    const w=on?Math.max(0,1-Math.floor(fall/7)/16)**1.8*(r/145)**0.62:0;
    const beam=y-39, offset=Math.abs(x-364+beam*0.74);
    const shaft=beam>=0 && y<160 ? Math.max(0,Math.min(1,(10+beam*0.2-offset)/8)):0;
    const cold=(on?0.16:0.59)*shaft*(1-beam/240);
    if(on && Math.abs(dx)<3 && Math.abs(dy)<3) return [255,241,195];
    if(!on && x>=356 && x<373 && y>=29 && y<40 && r>80) return [173,203,220];
    return [base*r+167*w+96*cold,base*g+87*w+144*cold,base*b+27*w+177*cold];
  });
}
function mini(source,atlas) {
  const c=surface(24,32);
  function part(name,x,y,w,h,u,v,a,b) {
    const i=bones.findIndex(p=>p.name===name);
    c.drawImage(atlas.canvas,i%4*frame.side+x,Math.floor(i/4)*frame.side+y,w,h,u,v,a,b);
  }
  part('head',146,27,143,103,0,0,9,7);
  part('body',160,126,112,155,0,8,6,11);
  // Keep the shaft continuous through the grip. Sample the hand inside the
  // shaft instead of shrinking the entire outstretched forearm into it.
  part('pole',337,6,80,69,12,0,5,5);
  c.drawImage(source.canvas,371,75,10,382,14,5,1,26);
  // Compress values on the tiny figures so metal and wood stand out
  // against both the mist and lamp. Preserve bright highlights.
  return reduce(c,(x,y,r,g,b)=>{
    const peak=Math.max(r,g,b), mean=(r+g+b)/3;
    const k=peak>181?1.12:0.74;
    if(x>=12 && y<5) return [r*1.35,g*1.35,b*1.35];
    return [r,g,b].map(v=>v*k+(v-mean)*0.65);
  });
}
function jelly(image) {
  const raw=isolate(image,image.width,image.height), p=pixels(raw);
  let l=image.width,t=image.height,r=0,b=0;
  for(let y=0;y<p.height;y++) for(let x=0;x<p.width;x++) {
    if(!p.data[(y*p.width+x)*4+3]) continue;
    l=Math.min(l,x); t=Math.min(t,y); r=Math.max(r,x); b=Math.max(b,y);
  }
  const c=surface(15,7);
  c.drawImage(raw.canvas,l,t,r-l+1,b-t+1,0,0,15,7);
  return reduce(c);
}
