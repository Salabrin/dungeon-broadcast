// Compare BEFORE cutting. A complete but misplaced limb can survive the
// reconstruction test. Require both global silhouette and local coverage.
function fit(source,guide) {
  const mask=c=>new Uint32Array(pixels(c).data.buffer);
  const a=mask(source), b=mask(guide);
  let intersection=0,union=0;
  for(let i=0;i<a.length;i++){
    if(a[i]&&b[i])intersection++;
    if(a[i]||b[i])union++;
  }
  const iou=intersection/union;
  const missing=[];
  for(const {name,x,y,u,v,width} of bones){
    const r=Math.max(3,Math.round(width*.18));
    // Check both pivots and the core along the full bone.
    for(let t=0;t<=8;t++){
      const cx=Math.round(x+(u-x)*t/8),cy=Math.round(y+(v-y)*t/8);
      let total=0,covered=0;
      for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){
        if(i*i+j*j>r*r)continue;
        total++;
        if(a[(cy+j)*frame.side+cx+i])covered++;
      }
      if(covered<total*.65){missing.push(name+'@'+t+'/8');break;}
    }
  }
  return {iou,missing,ok:iou>=.65&&!missing.length};
}
