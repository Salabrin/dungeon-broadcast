// Round 14 sheet keys, flood fill and material recipe, with C2 cast cuts.
import {png} from '../concept/round5/canvas.mjs';
const here='../round14/';
const stock=['timber','irons','repairs9','vaults','forgings','stonework','joinery'];
const fitted=['weather','oakwall','ash'];
const fresh=['arcade','broad'];
export const sources=Object.fromEntries(['slate','rails',...fresh,...stock,...fitted,'w2-v3','v1','v2','tenants'].map(name=>
  [name,png((fresh.includes(name)?'../round13/':stock.includes(name)?'../round10/':fitted.includes(name)?
    '../round11/':name==='tenants'?'../round8/':['slate','rails'].includes(name)?'../round12/':'../round6/')+'source/'+name+'.png')]));
for(const name of ['beyond','floor'])sources[name]=png(here+'source/'+name+'.png');

for(const name of ['u1-v4','v3-v2','w1'])sources[name]=png('../round6/source/'+name+'.png');
export function stockroom(){
window.prepare=async (sources,kit,icons)=>{
  const id='ag2';
  const make=(width,height)=>Object.assign(document.createElement('canvas'),{width,height}).getContext('2d',{willReadFrequently:true});
  const raw={},feet=[];
  await Promise.all(Object.entries(sources).map(async ([name,url])=>{
    const im=new Image();im.src=url;await im.decode();raw[name]=im;
  }));
  // Source windows only, in sheet pixels. Flood neutral sheet ground, keeping
  // enclosed flecks of paint while opening ladder bays and other large gaps.
  function cut(id,x=0,y=0,w=raw[id].width,h=raw[id].height) {
    const ctx=make(w,h);
    ctx.drawImage(raw[id],-x,-y);
    const p=ctx.getImageData(0,0,w,h);
    const a=p.data;
    let l=w,r=0,t=h,b=0;
    for(let i=0;i<w*h;i++) {
      const j=i*4;
      const d=Math.max(Math.abs(a[j]-128),Math.abs(a[j+1]-128),Math.abs(a[j+2]-128));
      if(d<=16) {a[j+3]=0;continue;}
      const u=i%w,v=Math.floor(i/w);
      l=Math.min(l,u); r=Math.max(r,u); t=Math.min(t,v); b=Math.max(b,v);
    }
    // Small neutral patches surrounded by painted material are part of
    // the painting. Keep them while leaving the gaps between rungs open.
    const queue=new Int32Array(w*h);
    for(let i=0;i<w*h;i++){
      if(a[4*i+3])continue;
      let n=0,edge=false;
      function add(p) {
        if(a[4*p+3]===0) {a[4*p+3]=1;queue[n++]=p;}
      }
      add(i);
      for(let j=0;j<n;j++) {
        const p=queue[j],u=p%w;
        if(!u||u===w-1||p<w||p>=w*(h-1))edge=true;
        if(u)add(p-1);
        if(u<w-1)add(p+1);
        add(p-w); add(p+w);
      }
      if(!edge&&(n<400||['vaults','stonework','arcade','broad','weather','oakwall'].includes(id)||((id==='timber'||id==='repairs9')&&w>720))) for(let j=0;j<n;j++) a[4*queue[j]+3]=255;
    }
    for(let i=3;i<a.length;i+=4) if(a[i]===1)a[i]=0;
    const out=make(r-l+1,b-t+1);
    out.putImageData(p,-l,-t);
    return out.canvas;
  }

  const art={};
  function sheet(name,windows){
    for(const [key,box] of Object.entries(windows))art[key]=cut(name,...box);
  }
  sheet('timber',{
    stone:[20,100,1150,145],deep:[22,294,1148,135],deck:[25,475,1148,142],
    splice:[21,638,1160,182],oak:[20,830,1160,130],
    step:[1199,811,307,85],stepB:[1195,906,312,89]
  });
  sheet('irons',{
    knee0:[41,17,412,353],knee1:[478,22,412,351],knee2:[916,20,414,354],
    plate:[70,400,343,222],shoe:[436,382,285,237],rim:[960,381,339,230],
    lamp:[205,632,365,383],sconce:[740,664,311,330],chain:[1339,0,182,1024]
  });
  sheet('repairs9',{
    long:[704,80,822,161],repair:[704,263,820,168]
  });
  sheet('w2-v3',{
    // Crop before the drawn floor lines. Include all six bunk / bunk-ladder feet.
    bunk:[0,0,580,468],banner:[1148,0,388,486],chest:[674,615,411,337],rack:[1100,495,430,467]
  });
  sheet('tenants',{quilts:[1036,0,500,511],wash:[0,520,571,504],
    kettle:[580,520,509,504],cargo:[1090,520,446,504]});
  sheet('v1',{shears:[0,0,641,793],cook:[652,0,631,793],thief:[1322,0,661,793]});
  sheet('v2',{watch:[50,0,624,793],bell:[695,0,608,793],lock:[1325,0,643,793]});
  const area=(img,x,y,w,h)=>{
    const b=make(w,h);b.drawImage(img,-x,-y);return b.canvas;
  };
  art.spur=area(raw.timber,46,676,799,84);
  sheet('vaults',{
    plinth:[8,811,492,203],
    recess:[495,457,460,554],pocket:[988,696,293,319]
  });
  sheet('forgings',{
    corbel:[11,18,370,416],iron:[385,22,343,408],wedge:[734,21,349,415],
    plate1:[85,439,447,267],plate2:[560,441,448,264],lintel:[30,703,1042,122],
    chain1:[1093,0,130,1019],chain2:[1234,0,136,1019],chain3:[1380,0,143,1019]
  });
  sheet('stonework',{
    trough:[20,32,826,333],hearth:[853,28,674,330],block:[71,409,398,387],
    pot:[540,407,482,388],bucket:[1084,358,364,433],t1:[21,825,492,150],t2:[525,822,499,156],t3:[1030,817,498,170]
  });
  sheet('joinery',{mealTop:[82,155,760,190],seat:[850,373,616,97],crate:[121,633,379,374],bound:[559,628,397,371],cask:[1017,615,370,389]});
  // Only the stone table with its meal and the stone bench survive from
  // these two sheets. No ash timber, grey furniture or wall panelling.
  sheet('ash',{table:[808,756,448,217]});
  sheet('oakwall',{bench:[6,855,430,153],head:[4,286,490,141],
    shutterL:[706,242,236,352],shutterR:[979,240,231,352]});
  sheet('arcade',kit.arcade.cuts);
  art.wide=cut('broad');
  sheet('weather',{
    gate:[7,8,585,1000],snow:[599,56,546,434],frost:[1180,5,325,493]
  });
  art.cap=area(raw.vaults,1325,20,194,68);
  art.post=area(raw.vaults,1357,92,131,822);
  art.string=area(raw.timber,104,836,938,101);
  art.jamb=area(raw.weather,1164,582,106,372);
  art.jambB=area(raw.weather,1374,582,104,369);
  art.slate=area(raw.slate,0,0,raw.slate.width,raw.slate.height);
  sheet('rails',{shortA:[150,115,338,905],shortB:[576,115,357,905],tall:[1050,0,335,1024]});
  const spec=kit.windows[id],pigment=kit.stone[spec.stone].pigment;
  const stock=Object.fromEntries(Object.entries(kit.materialCuts).flatMap(([name,cuts])=>cuts.map(k=>[k,name])));
  // Apply the stone recipe in source space, before compositing furniture or
  // lighting anything. Keep sky, glass, metal and ochre chips in their paint.
  for(const [key,img] of Object.entries(art)){
    const finish=kit.stone.finish[stock[key]];
    if(!finish)continue;
    const ctx=img.getContext('2d'),{width:w,height:h}=img;
    const p=ctx.getImageData(0,0,w,h),a=p.data;
    for(let i=0;i<w*h;i++){
      const j=i*4,r=a[j],g=a[j+1],b=a[j+2];
      if(!a[j+3])continue;
      const u=(i%w)/w,v=Math.floor(i/w)/h;
      if((key==='snow'||key==='frost')&&u>.15&&u<.84&&v<.87&&
        (v>.48||((u-.495)/.345)**2+((v-.48)/.26)**2<1))continue;
      if(key==='gate'&&u>.17&&u<.83&&v<.98&&b-r<10)continue;
      if((key==='jamb'||key==='jambB')&&r>b)continue;
      const light=(r*.299+g*.587+b*.114)*finish;
      const chip=Math.min(.86,Math.max(0,(r-b)/45));
      for(let k=0;k<3;k++)a[j+k]=light*pigment[k]*(1-chip)+a[j+k]*chip;
    }
    ctx.putImageData(p,0,0);
  }
  // Join the original stone supports with the natural oak tops.
  // Both cuts keep their aspect. Record their two materials separately.
  for(const [base,cap,span] of [['table','mealTop',401],['bench','seat',388]]){
    const top=art[cap],legs=art[base];
    const h=span*top.height/top.width;
    const ctx=make(span,Math.ceil(h)+legs.height-2);
    ctx.drawImage(legs,Math.round((span-legs.width)/2),Math.ceil(h)-2);
    ctx.drawImage(top,0,0,span,h);
    art[base]=ctx.canvas;
  }
  art.plateOak=area(raw.oakwall,130,144,1155,58);


  sheet('u1-v4',{veteran:[990,0,485,793]});
  sheet('v3-v2',{rust:[0,0,720,345],trap:[0,352,720,372],helmet:[732,0,685,334],boot:[732,335,685,389]});
  // The ring pull and hinges are taken from W1. No blue door leaf.
  art.ring=area(raw.w1,225,747,56,70);
  const ctx=art.ring.getContext('2d'),pull=ctx.getImageData(0,0,56,70);
  for(let i=0;i<pull.data.length;i+=4)if(pull.data[i+2]>pull.data[i])pull.data[i+3]=0;
  ctx.putImageData(pull,0,0);stock.ring='iron';
  for(const [key,src] of Object.entries(icons)){
    const im=new Image();im.src='data:image/svg+xml,'+encodeURIComponent(src);await im.decode();
    art[key]=area(im,0,0,64,64);
  }
  window.assets={art,raw,make,stock};
};
}
