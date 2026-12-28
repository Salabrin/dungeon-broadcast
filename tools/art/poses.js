// Cache assembled poses at build time. Origin is the centre of the feet.
// Stroke the combined mask, never the individual pieces.
function strip(atlas,layout){
  const {width,height,idle,walk,columns}=layout;
  const out=surface(columns*width,Math.ceil((idle+walk)/columns)*height);
  const size=frame.side+64,pad=32;
  const pose=surface(size,size),ink=surface(size,size);
  for(let i=0;i<idle+walk;i++){
    pose.clearRect(0,0,size,size);
    pose.save();
    pose.translate(pad,pad);
    assemble(pose,atlas.canvas,poseAt(i>=idle,i<idle?i/idle:(i-idle)/walk,layout.stride),true);
    pose.restore();
    ink.clearRect(0,0,size,size);
    for(let a=0;a<16;a++){
      const t=a*Math.PI/8;
      ink.drawImage(pose.canvas,Math.round(6*Math.cos(t)),Math.round(6*Math.sin(t)));
    }
    ink.globalCompositeOperation='source-in';
    ink.fillStyle='#101621';
    ink.fillRect(0,0,size,size);
    ink.globalCompositeOperation='source-over';
    ink.drawImage(pose.canvas,0,0);
    const data=new Uint32Array(pixels(ink).data.buffer);
    const left=pad+frame.joint.hip[0]-width,bottom=pad+472,top=bottom-height*2;
    const bad=data.findIndex((p,k)=>p&&(k%size<left||k%size>=left+width*2||k<top*size||k>=bottom*size));
    if(bad!==-1)throw Error('Pose clipping at '+i+' x '+bad%size+' y '+Math.floor(bad/size));
    out.drawImage(ink.canvas,left,top,width*2,height*2,i%columns*width,Math.floor(i/columns)*height,width,height);
  }
  return reduce(out);
}

// At whole-floor scale a character is only a few pixels across. Pool the
// inked pixels within each output pixel, weighting bright colours so that
// a small area of coat survives the dark outline. Never sample across cells.
function overview(full,{columns,width,height,idle,walk}){
  const w=6,h=12;
  const out=surface(columns*w,Math.ceil((idle+walk)/columns)*h);
  const dst=pixels(out),src=pixels(full);
  for(let y=0;y<dst.height;y++)for(let x=0;x<dst.width;x++){
    const x0=Math.round(x*width/w),x1=Math.round((x+1)*width/w);
    const y0=Math.round(y*height/h),y1=Math.round((y+1)*height/h);
    let total=0,count=0;
    const rgb=[0,0,0];
    for(let v=y0;v<y1;v++)for(let u=x0;u<x1;u++){
      const i=4*(v*src.width+u),d=src.data;
      if(!d[i+3])continue;
      const weight=Math.max(d[i],d[i+1],d[i+2])**3;
      total+=weight;
      count++;
      for(let j=0;j<3;j++)rgb[j]+=weight*d[i+j];
    }
    const coverage=count/((x1-x0)*(y1-y0));
    if(coverage<.21)continue;
    const gain=coverage<.36 ? .65 : 1.92;
    dst.data.set([...rgb.map(v=>v*gain/total),255],4*(y*dst.width+x));
  }
  out.putImageData(dst,0,0);
  return reduce(out);
}
