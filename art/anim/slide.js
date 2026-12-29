// Follow visible contact landmarks across held drawings in floor space.
// Use the measured alpha bands, including the second shoe at hand-offs.
// A toe that is rolling up is not the planted heel. A lifted shoe is free.
()=>{
 const report={};
 for(const name of Object.keys(exposures)){
   const n=timing(name).frames;
   const stats=report[name]={peak:0,comparisons:0,transfers:[],heights:[]};
   let previous;
   for(let i=0;i<=n;i++){
     const frame=i%n, q=descriptor(name,frame);
     const {key,drift}=exposure(q);
     const {tile,scale,left,top,runs,x}=cells[key];
     const f=Number(key.slice(name.length));
     const support={};
     const mark=(label,column)=>{
       const floor=name==='walk'?step*i/fps:0;
       support[label]=(left+scale*column+drift+floor)*60/H;
     };
     const front=runs.at(-1),back=runs[0];
     if(name==='walk'){
       const side=f>=48?'far':'near',other=f>=48?'near':'far';
       mark(side+'Heel',front.l);
       if(runs.length>1){
         if(f%48===0)mark(other+'Heel',back.l);
         mark(other+'Toe',back.r);
       }
     } else if(name==='idle'){
       mark('heel',front.l);mark('toe',front.r);
     } else {
       if(f===38||f===48||f===52)mark('backToe',back.r);
       if(f!==38&&f!==48)mark('frontToe',f===74?x:front.r);
     }
     if(previous){
       const common=Object.keys(support).filter(k=>k in previous);
       if(!common.length)stats.transfers.push(frame);
       for(const label of common){
         const d=Math.abs(support[label]-previous[label]);
         stats.comparisons++;
         if(d>stats.peak)Object.assign(stats,{peak:d,frame,label});
       }
     }
     // Top of the occupied hair band, excluding the raised wooden club.
     if(frame===f&&i<n){
       const c=document.createElement('canvas');c.width=tile.width;c.height=tile.height;
       const g=c.getContext('2d');g.drawImage(tile,0,0);
       const pixels=g.getImageData(0,0,c.width,c.height).data;
       let y=0;
       if(name==='swing'&&(f===38||f===48)){
         for(;y<c.height;y++){
           let count=0;
           for(let u=0;u<c.width;u++)if(pixels[(y*c.width+u)*4+3]>128)count++;
           if(count>c.height*.08)break;
         }
       }
       stats.heights.push([f,Math.round((top-y*scale)*360/H)]);
     }
     previous=support;
   }
 }
 return report;
}
