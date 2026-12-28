// Browser-side build only. Every source uses the same absolute registration.
function surface(w,h) {
  const canvas=document.createElement('canvas');
  canvas.width=w; canvas.height=h;
  const c=canvas.getContext('2d',{willReadFrequently:true});
  c.imageSmoothingQuality='high';
  return c;
}
const pixels=c=>c.getImageData(0,0,c.canvas.width,c.canvas.height);
function isolate(image,w,h) {
  const c=surface(w,h);
  c.drawImage(image,0,0,w,h);
  const p=pixels(c), d=p.data;
  for(let i=0;i<d.length;i+=4) {
    // White paper. Keep the light yellow of the slime eyes.
    if(Math.min(d[i],d[i+1],d[i+2])>205 && Math.max(d[i],d[i+1],d[i+2])-Math.min(d[i],d[i+1],d[i+2])<28)
      d.fill(0,i,i+4);
  }
  // Remove paper contamination by propagating the closest opaque interior
  // colour onto edge pixels. Keep the keyed silhouette for the comparison.
  const old=new Uint32Array(d.buffer).slice(), out=new Uint32Array(d.buffer);
  const dirs=[-1,1,-w,w];
  for(let i=w;i<old.length-w;i++) {
    if(!old[i] || dirs.every(k=>old[i+k])) continue;
    const step=dirs.find(k=>!old[i-k] && old[i+2*k] && old[i+k]);
    if(step) out[i]=old[i+2*step];
  }
  c.putImageData(p,0,0);
  return c;
}

const byName=Object.fromEntries(bones.map(b=>[b.name,b]));
function inCapsule(b,x,y) {
  const dx=b.u-b.x, dy=b.v-b.y;
  const t=Math.min(1,Math.max(0,((x-b.x)*dx+(y-b.y)*dy)/(b.length**2||1)));
  return (x-b.x-t*dx)**2+(y-b.y-t*dy)**2<=b.radius**2;
}

// Decide visible ownership before duplicating circular caps. Keep the fist
// with the forearm and split the pole above and below it.
function region(x,y) {
  const {hand,neck,hip,shoulder}=frame.joint;
  const {hem,shoulderBack,shoulderFront,handTop,handBottom}=frame.cuts;
  if(x>hand[0]-34 && (y<hand[1]-handTop || y>hand[1]+handBottom)
      && (y<100 || x>hand[0]-14)) return 'pole';
  if(y<neck[1] && x<hand[0]-34) return 'head';
  const rear=x<hip[0];
  if(y>hip[1]+hem) {
    const [kx,ky]=rear?frame.joint.backKnee:frame.joint.knee;
    if(y>=frame.joint.ankle[1]) return rear?'rearFoot':'foot';
    if(y-ky+(x-kx)*(rear?-1:1)*0.52>=0) return rear?'rearBoot':'boot';
    return rear?'rearLeg':'leg';
  }
  const taper=Math.min(12,Math.max(0,(y-164)*0.6));
  if((x>=shoulder[0]-shoulderBack && x<=shoulder[0]+shoulderFront-taper)
    || (y>236 && Math.abs(x-hip[0])<66)) return 'body';
  const [ex,ey]=rear?frame.joint.backElbow:frame.joint.elbow;
  return (x-ex)*(rear?-1:1)+(y-ey)*0.4>0 ? (rear?'rearGlove':'glove') : (rear?'rearSleeve':'sleeve');
}

function cut(source) {
  const s=frame.side, input=new Uint32Array(pixels(source).data.buffer);
  const cells=Object.fromEntries(bones.map(b=>[b.name,new Uint32Array(s*s)]));
  // Each joint's child gives the cap radius. The cropped arms continue
  // underneath the torso using the nearest exposed cross-section.
  const links=Object.entries(frame.parent);
  for(let i=0;i<input.length;i++) {
    if(!input[i]) continue;
    const x=i%s, y=Math.floor(i/s), id=region(x,y);
    if(!inCapsule(byName[id],x,y)) continue;
    cells[id][i]=input[i];
    for(const [child,parent] of links) {
      if(id!==parent && id!==child) continue;
      const b=byName[child];
      if((x-b.x)**2+(y-b.y)**2<=b.overlap**2)
        cells[id===parent?child:parent][i]=input[i];
    }
  }
  for(const id of ['sleeve','rearSleeve']) {
    const b=byName[id], dir=Math.sign(b.u-b.x);
    const reach=1+(dir>0?frame.cuts.shoulderFront:frame.cuts.shoulderBack);
    for(let t=-15;t<reach;t++) for(let d=-15;d<=15;d++) {
      if(t<0 && d*d+t*t>225) continue;
      const at=r=>Math.round(b.y+r*(b.v-b.y)/Math.abs(b.u-b.x)+d)*s+b.x+r*dir;
      if(cells.body[at(t)]) cells[id][at(t)]=input[at(reach+3)] || input[at(t)];
    }
  }
  // Under the belt, extend each thigh up to its pivot. Sample only its
  // own side of the split. Visible pixels in the original pose stay on top.
  const [cx,cy]=frame.joint.hip;
  for(const dir of [-1,1]) {
    const leg=cells[dir>0?'leg':'rearLeg'];
    for(let y=cy-12;y<=cy+frame.cuts.hem;y++) for(let dx=0;dx<46;dx++) {
      const i=y*s+cx+dir*dx;
      if(cells.body[i] && (dx-19)**2+(y-cy-14)**2<27**2)
        leg[i]=input[(cy+31)*s+cx+dir*(dx+3)] || input[i];
    }
  }
  // Let the shaft tuck into the rotating fist on both sides.
  const [gx,gy]=frame.joint.hand;
  for(let y=gy-frame.cuts.handTop;y<=gy+frame.cuts.handBottom;y++) for(let x=gx-8;x<=gx+8;x++) {
    const i=y*s+x;
    if(cells.glove[i]) cells.pole[i]=input[(gy-30)*s+x];
  }
  const atlas=surface(4*s,Math.ceil(bones.length/4)*s);
  bones.forEach(({name},i)=>{
    if(!cells[name].some(Boolean)) throw Error('Empty '+name);
    atlas.putImageData(new ImageData(new Uint8ClampedArray(cells[name].buffer),s),i%4*s,Math.floor(i/4)*s);
  });
  return atlas;
}

function difference(source,atlas,pose) {
  const c=surface(frame.side,frame.side);
  assemble(c,atlas.canvas,pose);
  const a=new Uint32Array(pixels(source).data.buffer), b=new Uint32Array(pixels(c).data.buffer);
  let changed=0, union=0;
  for(let i=0;i<a.length;i++) {
    if(a[i]||b[i]) union++;
    if(a[i]!==b[i]) changed++;
  }
  return {changed,union,rate:changed/union};
}
