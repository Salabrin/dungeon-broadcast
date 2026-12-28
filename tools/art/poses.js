// Cache assembled poses at build time. Origin is the centre of the feet.
// Stroke the combined mask, never the individual pieces.
function strip(atlas,layout){
  const {width,height,idle,walk,columns}=layout;
  const out=surface(columns*width,Math.ceil((idle+walk)/columns)*height);
  const pose=surface(512,512),ink=surface(512,512);
  for(let i=0;i<idle+walk;i++){
    pose.clearRect(0,0,512,512);
    assemble(pose,atlas.canvas,poseAt(i>=idle,i<idle?i/idle:(i-idle)/walk,layout.stride));
    ink.clearRect(0,0,512,512);
    for(let a=0;a<16;a++){
      const t=a*Math.PI/8;
      ink.drawImage(pose.canvas,Math.round(6*Math.cos(t)),Math.round(6*Math.sin(t)));
    }
    ink.globalCompositeOperation='source-in';
    ink.fillStyle='#101621';
    ink.fillRect(0,0,512,512);
    ink.globalCompositeOperation='source-over';
    ink.drawImage(pose.canvas,0,0);
    const data=new Uint32Array(pixels(ink).data.buffer);
    const left=frame.joint.hip[0]-width,top=472-height*2;
    const bad=data.findIndex((p,k)=>p&&(k%512<left||k%512>=left+width*2||k<top*512||k>=472*512)); if(bad!==-1)
      throw Error('Pose clipping at '+i+' x '+bad%512+' y '+Math.floor(bad/512));
    out.drawImage(ink.canvas,left,top,width*2,height*2,i%columns*width,Math.floor(i/columns)*height,width,height);
  }
  return reduce(out);
}
