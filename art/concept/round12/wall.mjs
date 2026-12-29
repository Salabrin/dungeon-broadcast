// Runs inside Chrome on a lossless capture of the actual backing before
// shadows or fittings. Averages are measurements only. Never write to the art.
export async function wall({src,scene,spec}){
  const im=new Image();im.src=src;await im.decode();
  const {width:w,height:h,parts,ox,oy,scale:S}=scene;
  const c=Object.assign(document.createElement('canvas'),{width:w,height:h}).getContext('2d');
  c.drawImage(im,0,0);
  const a=c.getImageData(0,0,w,h).data;
  const X=x=>Math.round(ox+S*x),Y=y=>Math.round(oy+S*y);
  const totals=new Float64Array((w+1)*(h+1));
  const read=(x,y)=>totals[y*(w+1)+x];
  for(let y=0;y<h;y++){
    let row=0;
    for(let x=0;x<w;x++){
      const j=(y*w+x)*4;
      row+=(.299*a[j]+.587*a[j+1]+.114*a[j+2])/255;
      totals[(y+1)*(w+1)+x+1]=read(x+1,y)+row;
    }
  }
  const mean=(l,t,r,b)=>(read(r,b)-read(l,b)-read(r,t)+read(l,t))/((r-l)*(b-t));
  const fields=parts.filter(p=>p.kind==='field');
  const obstacles=parts.filter(p=>p.kind!=='field');
  return fields.map(f=>{
    const patches=[],s=spec.sample;
    for(let y=f.y+.08;y+s<f.y+f.h;y+=spec.spacing)
      for(let x=f.x+.08;x+s<f.x+f.w;x+=spec.spacing){
        if(obstacles.some(p=>x+s>p.x-.06&&x<p.x+p.w+.06&&
          y+s>p.y-(p.kind==='ladder'?.21:.06)&&y<p.y+p.h+.06))continue;
        patches.push({points:[x,y,x+s,y+s],value:mean(X(x),Y(y),X(x+s),Y(y+s))});
      }
    if(!patches.length)throw Error('No exposed masonry in '+f.id);
    const values=patches.map(p=>p.value).sort((a,b)=>a-b);
    const median=values[values.length>>1];
    const departure=Math.max(...values.map(v=>Math.abs(v-median)));
    const l=X(f.x)+1,r=X(f.x+f.w)-1,t=Y(f.y)+1,b=Y(f.y+f.h)-1;
    let holes=0;
    for(let y=t;y<b;y++)for(let x=l;x<r;x++)if(a[4*(y*w+x)+3]<250)holes++;
    // Traverse even the areas that will be covered. Compare narrow strips
    // to either side of a possible seam. Mortar at the centre is excluded.
    const depth=Math.round(S*.18),skip=Math.round(.045*S);
    function longest(vertical,delta){
      const [u,v,z,e]=vertical?[l,r,t,b]:[t,b,l,r];
      let peak=0;
      for(let i=u+depth;i<v-depth;i++){
        let run=0,last=0;
        for(let j=z;j<e;j++){
          const jump=delta(i,j),sign=Math.abs(jump)>spec.edgeJump?Math.sign(jump):0;
          run=sign?(sign===last?run+1:1):0;last=sign;
          if(run>peak)peak=run;
        }
      }
      return peak/S;
    }
    const vertical=longest(true,(x,y)=>mean(x+skip,y,x+depth,y+1)-mean(x-depth,y,x-skip,y+1));
    const horizontal=longest(false,(y,x)=>mean(x,y+skip,x+1,y+depth)-mean(x,y-depth,x+1,y-skip));
    if(longest(true,(i,j)=>i===l+depth+1?.2:0)<=spec.maxRun||
      longest(false,(i,j)=>i===t+depth+1?-.2:0)<=spec.maxRun)throw Error('Seam controls');
    return {id:f.id,patches,median,departure,holes,vertical,horizontal};
  });
}
