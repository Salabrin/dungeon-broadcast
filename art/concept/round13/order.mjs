// Measure seats on actual posts. The old drawings are observations only.
// All new runs are equal. Unknown orders fail rather than excusing arbitrary widths.
export function pitchCheck(xs,order,limit){
  const widths=xs.slice(1).map((x,i)=>x-xs[i]);
  const smallest=Math.min(...widths),largest=Math.max(...widths);
  const spread=largest/smallest-1;
  const good=order==='equal'&&smallest>0&&widths.length>0&&spread<=limit+1e-9;
  return {order,xs,widths,spread,good};
}

export function setOut(spec,rule){
  const {order,count}=spec.run;
  if(order!=='equal'||!Number.isInteger(count)||count<1)throw Error('Invalid arcade order');
  const span=spec.span-rule.leftSetback-rule.rightSetback;
  const pitch=span/count;
  const xs=Array.from({length:count+1},(_,i)=>rule.leftSetback+i*pitch);
  const centres=xs.slice(1).map((x,i)=>(xs[i]+x)/2);
  return {order,count,span,pitch,xs,centres};
}

export function fit(axes,run){
  return axes.map(({kind,bay,y,w,h})=>{
    const axis=run.centres.at(bay>0?bay-1:bay);
    if(!bay||axis===undefined)throw Error('No bay for '+kind);
    return [kind,axis-w/2,y,w,h];
  });
}
