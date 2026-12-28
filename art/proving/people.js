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
