// Report visible surfaces only, using the same receiver masks before and after.
import {wall} from './wall.mjs';
import {build,kit} from './layout.mjs';
import puppeteer from 'puppeteer-core';
import {png,render} from '../round5/canvas.mjs';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
const here='../round12/',jobs=[];
const browser=await puppeteer.launch({executablePath:process.env.CHROME??
 (process.platform==='win32'?'C:/Program Files/Google/Chrome/Application/chrome.exe':'/usr/bin/google-chrome')});
try{
  const page=await browser.newPage();
  for(const id of ['ae1','ae1-b','ae2']){
    const input={before:png(here+'checks/unlit-'+id+'.png'),after:png(here+'source/'+id+'.png'),
      mask:png(here+'checks/map-'+id+'.png')};
    const backing=await page.evaluate(wall,{src:png(here+'checks/bare-'+id+'.png'),scene:build(id),spec:kit.wallTest});
    writeFileSync(join(import.meta.dirname,'checks/wall-'+id+'.json'),JSON.stringify(backing)+'\n');
    const data=await page.evaluate(stats,input);
    writeFileSync(join(import.meta.dirname,'checks/world-'+id+'.json'),JSON.stringify(data,null,2)+'\n');
    jobs.push({file:here+'checks/world-'+id+'.png',id,data,...input});
    for(const pass of ['before','after']){
      console.log(id,pass,data[pass].planes.map(p=>[p.brightness,p.warm,p.detail]),data[pass].ratio,data[pass].spread);
    }
  }
}finally{await browser.close();}

async function stats({before,after,mask}){
  let w,h;
  async function read(src){
    const im=new Image();im.src=src;await im.decode();
    w=im.width;h=im.height;
    const c=Object.assign(document.createElement('canvas'),{width:w,height:h}).getContext('2d');
    c.drawImage(im,0,0);return c.getImageData(0,0,w,h).data;
  }
  const map=await read(mask),names=['far','wall','structure','front'];
  const round=x=>Number(x.toFixed(5));
  async function analyse(src){
    const data=await read(src);
    const planes=names.map(name=>({name,n:0,sum:0,edges:0,pairs:0,warm:0,cold:0,sd:0,cells:0,
      zones:Array.from({length:3},()=>({n:0,sum:0}))}));
    // One population SD per 8 x 8 square and material plane. Require
    // majority coverage so edges cannot borrow detail from other layers.
    for(let y=0;y+8<=h;y+=8)for(let x=0;x+8<=w;x+=8){
      const count=[0,0,0,0],sum=[0,0,0,0],sq=[0,0,0,0];
      for(let v=y;v<y+8;v++)for(let u=x;u<x+8;u++){
        const j=4*(v*w+u),i=map[j]/50-1;
        if(i<0)continue;
        const r=data[j],g=data[j+1],b=data[j+2];
        const L=(.299*r+.587*g+.114*b)/255;
        const p=planes[i],z=p.zones[map[j+1]/100];
        z.n++;z.sum+=L;p.n++;p.sum+=L;
        // High-contrast neighbours within the same plane, excluding
        // silhouettes against other planes. Descriptive line comparison.
        for(const k of [u+1<w?j+4:-1,v+1<h?j+4*w:-1]){
          if(k<0||map[k]!==map[j])continue;
          const other=(.299*data[k]+.587*data[k+1]+.114*data[k+2])/255;
          p.pairs++;if(Math.abs(other-L)>.12)p.edges++;
        }
        if(r>=g&&g>=b&&r>b)p.warm++;
        if(b>=g&&b>r)p.cold++;
        count[i]++;sum[i]+=L;sq[i]+=L*L;
      }
      for(let i=0;i<4;i++){
        const n=count[i];if(n<32)continue;
        planes[i].sd+=Math.sqrt(Math.max(0,sq[i]/n-(sum[i]/n)**2));planes[i].cells++;
      }
    }
    const result=planes.map(p=>({name:p.name,pixels:p.n,brightness:round(p.sum/p.n),
      warm:round(p.warm/p.n),cold:round(p.cold/p.n),lineShare:round(p.edges/p.pairs),detail:round(p.sd/p.cells),cells:p.cells,
      zones:p.zones.map(z=>({pixels:z.n,brightness:z.n?round(z.sum/z.n):null}))}));
    const spread=[0,1,2].map(i=>{
      const v=result.map(p=>p.zones[i].brightness).filter(v=>v!==null);
      return round(Math.max(...v)-Math.min(...v));
    });
    return {planes:result,ratio:round(result[1].detail/result[3].detail),spread};
  }
  return {zones:['shade','daylight','lamp'],before:await analyse(before),after:await analyse(after)};
}

await render(jobs,async ({before,after,id,data})=>{
  const c=Object.assign(document.createElement('canvas'),{width:2000,height:1130}).getContext('2d');
  c.fillStyle='#131a25';c.fillRect(0,0,2000,1130);
  function line(x,y,t,size=27,colour='#eee9d8'){
    c.font='600 '+size+'px Arial';c.fillStyle=colour;c.fillText(t,x,y);
  }
  for(const [j,key] of ['before','after'].entries()){
    const x=34+j*990,d=data[key];
    const im=new Image();im.src=j?after:before;await im.decode();
    line(x,56,id.toUpperCase()+'     /     '+(j?'Shared room light':'Before room light'),34,'#ffc887');
    c.drawImage(im,x,86,940,940*im.height/im.width);
    const y=595;
    ['Plane','Lightness','Warm','Detail','Shade','Day','Lamp'].forEach((t,i)=>line(x+[0,152,303,437,562,698,821][i],y,t,24,'#91cdcf'));
    d.planes.forEach((p,i)=>{
      const yy=y+59*(i+1);
      [p.name,p.brightness.toFixed(3),(100*p.warm).toFixed(1)+'%',p.detail.toFixed(3),
        ...p.zones.map(z=>z.pixels?z.brightness.toFixed(3):'–')].forEach((t,i)=>line(x+[0,152,303,437,562,698,821][i],yy,t,26));
    });
    line(x,875,'Line share    '+d.planes.map(p=>(p.lineShare*100).toFixed(2)+'%').join('     /     '),24,'#91cdcf');
    line(x,918,'Wall / front detail     '+d.ratio.toFixed(3),28,'#ffc887');
    line(x,968,'Spread within shade, daylight and lamp light',25,'#91cdcf');
    line(x,1015,d.spread.map(n=>n.toFixed(3)).join('     /     '),29);
  }
  line(34,1092,'Visible samples only   •   8 px squares   •   A dash means the plane receives no light in that zone.',25,'#becad9');
  return c.canvas.toDataURL().split(',')[1];
});
