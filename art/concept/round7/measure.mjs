// Node 24 with the repository's puppeteer-core and Chrome.
// No paths = check the five controls. Otherwise paths are relative to the caller.
import puppeteer from 'puppeteer-core';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const controls = [
  ['round6/source/x1-v4.png', 0,94.5,.562],
  ['round6/source/x2-v4.png', .3,81.7,-.025],
  ['round6/source/x3-v8.png', 0,74.5,.929],
  ['round4/source/m3-v3.png', 10,54,.299],
  ['round6/source/w1.png', 33.8,47.3,.337]
];

export function correlation(a,b) {
  if (a.length!==b.length) throw Error('Unequal grids');
  const mean=g=>g.reduce((s,x)=>s+x,0)/g.length;
  const am=mean(a), bm=mean(b);
  let aa=0,bb=0,ab=0;
  for(let i=0;i<a.length;i++) {
    const x=a[i]-am,y=b[i]-bm;
    aa+=x*x; bb+=y*y; ab+=x*y;
  }
  return ab/Math.sqrt(aa*bb);
}

// Use Chrome only to decode at native resolution. Both reductions operate
// directly on the source, weighting each pixel by its exact area of overlap.
async function analyse(src) {
  const img=new Image();
  img.src=src;
  await img.decode();
  const {width:w,height:h}=img;
  const ctx=Object.assign(document.createElement('canvas'),{width:w,height:h}).getContext('2d');
  ctx.drawImage(img,0,0);
  const rgba=ctx.getImageData(0,0,w,h).data;
  const grey=new Float64Array(w*h);
  for(let i=0,j=0;i<grey.length;i++,j+=4)
    grey[i]=.299*rgba[j]+.587*rgba[j+1]+.114*rgba[j+2];
  function area(width,height) {
    const out=new Float64Array(width*height);
    const dx=w/width,dy=h/height;
    for(let y=0;y<height;y++) for(let x=0;x<width;x++) {
      const left=x*dx,right=Math.min(w,(x+1)*dx),top=y*dy,bottom=Math.min(h,(y+1)*dy);
      let sum=0;
      for(let v=Math.floor(top);v<bottom;v++) {
        const ry=Math.min(v+1,bottom)-Math.max(v,top);
        for(let u=Math.floor(left);u<right;u++)
          sum+=grey[v*w+u]*ry*(Math.min(u+1,right)-Math.max(u,left));
      }
      out[y*width+x]=sum/(dx*dy);
    }
    return out;
  }
  const width=600,height=Math.round(h*width/w);
  const b=area(width,height);
  let count=0,quiet=0,busy=0;
  for(let row=0;row+24<=height;row+=24) for(let col=0;col+24<=width;col+=24) {
    let change=0;
    for(let y=row;y<row+24;y++) for(let x=col;x<col+24;x++) {
      const i=y*width+x;
      if(x+1<width) change+=Math.abs(b[i+1]-b[i]);
      if(y+1<height) change+=Math.abs(b[i+width]-b[i]);
    }
    count++;
    if(change/576<4) quiet++;
    if(change/576>12) busy++;
  }
  return {width:w,height:h,quiet:100*quiet/count,busy:100*busy/count,grid:Array.from(area(64,32))};
}

export async function measure(files) {
  const browser=await puppeteer.launch({executablePath:process.env.CHROME ??
    (process.platform==='win32'?'C:/Program Files/Google/Chrome/Application/chrome.exe':'/usr/bin/google-chrome')});
  const results=[];
  try {
    const page=await browser.newPage();
    for(const file of files) {
      const src='data:image/png;base64,'+readFileSync(file,'base64');
      const data=await page.evaluate(analyse,src);
      const mirror=correlation(data.grid,data.grid.map((_,i)=>data.grid[i^63]));
      const pass=data.quiet>=25 && data.busy<=50 && mirror<=.6;
      results.push({file,...data,mirror,pass});
    }
  } finally { await browser.close(); }
  return results;
}

export function numbers(d) {
  return [d.quiet.toFixed(1)+'%',d.busy.toFixed(1)+'%',d.mirror.toFixed(3)];
}

if (process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  const paths=process.argv.slice(2);
  const check=paths.length===0;
  const results=await measure(check ? controls.map(([p])=>join(import.meta.dirname,'..',p)) : paths);
  console.log('Picture  Quiet  Busy  Mirror');
  for(const [i,d] of results.entries()) {
    if (check) {
      const [file,q,b,m]=controls[i];
      const ok=Math.abs(d.quiet-q)<=3 && Math.abs(d.busy-b)<=3 && Math.abs(d.mirror-m)<=.05;
      console.log(file,...numbers(d),ok?'OK':'outside tolerance');
      if(!ok) process.exitCode=1;
    } else console.log(d.file,...numbers(d));
  }
}
