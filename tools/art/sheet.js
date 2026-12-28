// Split at empty rows, then columns. Trim each result to its alpha bounds.
function dressing(image){
  const w=image.width,h=image.height;
  const sheet=isolate(image,w,h),data=new Uint32Array(pixels(sheet).data.buffer);
  function spans(n,occupied){
    const runs=[];
    for(let i=0;i<n;i++){
      if(!occupied(i))continue;
      if(runs.at(-1)?.[1]===i)runs.at(-1)[1]++;
      else runs.push([i,i+1]);
    }
    return runs;
  }
  const rows=(left,right)=>spans(h,y=>data.subarray(y*w+left,y*w+right).some(Boolean));
  const boxes=[];
  for(const [a,b] of rows(0,w)){
    const columns=spans(w,x=>{
      for(let y=a;y<b;y++)if(data[y*w+x])return true;
      return false;
    });
    for(const [left,right] of columns){
      const inside=rows(left,right).filter(([y])=>y>=a&&y<b);
      boxes.push([left,inside[0][0],right-left,inside.at(-1)[1]-inside[0][0]]);
    }
  }
  const names=['wall','edge','door','ladder','crate','lamp'];
  if(boxes.length!==names.length)throw Error('Sheet layout '+JSON.stringify(boxes));
  const result={};
  boxes.forEach(([x,y,width,height],i)=>{
    const scale=Math.min(1,640/width,256/height);
    const c=surface(Math.round(width*scale),Math.round(height*scale));
    c.drawImage(sheet.canvas,x,y,width,height,0,0,c.canvas.width,c.canvas.height);
    result[names[i]]=reduce(c).canvas.toDataURL().split(',')[1];
  });
  return result;
}
