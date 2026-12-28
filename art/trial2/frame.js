// Bind coordinates in a 512 square. Lengths and bearings derive from endpoints.
// In paint order. Each bone has a finite capsule and circular joint allowance.
const frame = {
  side:512, limit:0.02,
  joint:{
    neck:[228,125], crown:[228,74], shoulder:[226,156], hip:[226,263],
    backElbow:[151,191], backHand:[75,221], elbow:[301,191], hand:[377,221],
    backKnee:[180,350], backAnkle:[134,437], knee:[272,350], ankle:[318,437],
    tip:[377,39], butt:[377,449]
  },
  // name, start, end, capture radius, overlap at start, mannequin width
  bones:[
    ['rearSleeve','shoulder','backElbow',41,20,36],
    ['rearGlove','backElbow','backHand',35,16,28],
    ['rearFoot','backAnkle','backAnkle',51,20,0],
    ['rearBoot','backKnee','backAnkle',51,22,38],
    ['rearLeg','hip','backKnee',44,23,46],
    ['foot','ankle','ankle',51,20,0],
    ['boot','knee','ankle',51,22,38],
    ['leg','hip','knee',44,23,46],
    ['pole','tip','butt',34,0,10],
    ['sleeve','shoulder','elbow',41,20,36],
    ['glove','elbow','hand',35,16,28],
    ['body','neck','hip',67,16,76],
    ['head','neck','crown',66,16,74]
  ],
  parent:{head:'body',boot:'leg',rearBoot:'rearLeg',foot:'boot',
    rearFoot:'rearBoot',glove:'sleeve',rearGlove:'rearSleeve',leg:'body',rearLeg:'body',
    sleeve:'body',rearSleeve:'body'},
  cuts:{hem:17, shoulderBack:63, shoulderFront:40, handTop:24, handBottom:21}
};
const bones = frame.bones.map(([name,start,end,radius,overlap,width])=>{
  const [x,y]=frame.joint[start], [u,v]=frame.joint[end];
  return {name,start,end,x,y,u,v,radius,overlap,width,
    length:Math.hypot(u-x,v-y),angle:Math.atan2(v-y,u-x)};
});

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

// Atlas cells are in paint order. Both the check and the player use this blit.
function assemble(c, atlas, pose) {
  const s=frame.side;
  bones.forEach(({name,x,y},i)=>{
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
