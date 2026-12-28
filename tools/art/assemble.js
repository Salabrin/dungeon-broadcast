function drawDummy(c) {
  c.fillStyle='white';
  c.fillRect(0,0,frame.side,frame.side);
  function line(x,y,u,v,w,color) {
    c.beginPath(); c.moveTo(x,y); c.lineTo(u,v);
    c.lineCap='round'; c.lineWidth=w; c.strokeStyle=color; c.stroke();
  }
  // Keep the guide's pouch visible in front of the rear arm.
  const order=['rearSleeve','rearGlove','rearBoot','rearLeg','boot','leg','body','head','pole','sleeve','glove'];
  for(const {name,x,y,u,v,width:w} of order.map(id=>bones.find(b=>b.name===id))) {
    if(!w) continue; // boot already draws its foot
    const color=name.startsWith('rear')?'#657482':'#94a4ae';
    if(name==='head') {
      line(x,84,x,92,w,color);
      line(x,98,x+39,98,10,color);
      line(x+24,87,x+24,87,7,'#253648');
    } else if(name==='body') {
      line(x,y+43,u,v-8,w,color);
      line(x,115,x,162,32,color);
      line(x-39,167,x-39,219,34,'#738491');
    } else {
      line(x,y,u,v,w,color);
      if(name.toLowerCase().endsWith('boot')) line(u-4,v+6,u+29,v+6,27,color);
      if(name.toLowerCase().endsWith('glove')) line(u,v,u,v,36,color);
      if(name==='pole') line(x,y,x,y+13,21,color);
    }
  }
}

// In the extended bind pose the coat overlaps the shoulder. Once folded,
// the near arm swings in front of the coat.
function assemble(c, atlas, pose, folded=false) {
  const s=frame.side;
  const order=folded?[...bones].sort((a,b)=>Number(['sleeve','glove'].includes(a.name))-Number(['sleeve','glove'].includes(b.name))):bones;
  order.forEach(bone=>{
    const {name,x,y}=bone,i=bones.indexOf(bone);
    const [u,v,a]=pose[name];
    c.save();
    c.translate(u,v); c.rotate(a);
    c.drawImage(atlas,i%4*s,Math.floor(i/4)*s,s,s,-x,-y,s,s);
    c.restore();
  });
}
function bindPose() {
  return Object.fromEntries(bones.map(b=>[b.name,[b.x,b.y,0]]));
}
