// Compare occupied 5-bit RGB cells with the model, excluding the grey key.
// Counts are weighted by area, worst errors are per occupied cell.
const sharp=require('sharp'),fs=require('node:fs');
async function colors(file) {
 const data=await sharp(file).removeAlpha().raw().toBuffer();
 const cells=new Map();
 for(let i=0;i<data.length;i+=3){
   const r=data[i],g=data[i+1],b=data[i+2];
   if(Math.max(r,g,b)-Math.min(r,g,b)<21)continue;
   const code=(r>>3)*1024+(g>>3)*32+(b>>3);
   if(!cells.has(code))cells.set(code,{rgb:[r|7,g|7,b|7].map(x=>x-3),n:0});
   cells.get(code).n++;
 }
 return cells;
}
(async()=>{
 const model=await colors('../concept/round6/source/u1-v4.png'),cache=new Map();
 for(const file of fs.readdirSync('source').filter(f=>f.endsWith('.png')&&!f.startsWith('guide-'))){
   const cells=await colors('source/'+file);
   let inside=0,total=0,worst=-1,pair;
   for(const [k,{rgb,n}] of cells){
     total+=n;
     if(model.has(k)){inside+=n;continue}
     if(!cache.has(k)){
       let min=Infinity,to;
       for(const {rgb:q} of model.values()){
         const d=(rgb[0]-q[0])**2+(rgb[1]-q[1])**2+(rgb[2]-q[2])**2;
         if(d<min){min=d;to=q}
       }
       cache.set(k,[Math.sqrt(min),to]);
     }
     const [d,to]=cache.get(k);
     if(d>worst){worst=d;pair=rgb+' -> '+to}
   }
   console.log(file,(100*inside/total).toFixed(2),worst.toFixed(1),pair);
 }
})();
