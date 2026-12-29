// Node 24 with the repository's puppeteer-core and Chrome.
// No paths = compare the four black references. Otherwise paths are relative to the caller.
import puppeteer from 'puppeteer-core';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const controls = [
  ['round4/source/m3-v3.png', 12.1],
  ['round6/source/x2-v4.png', 16.7],
  ['round6/source/w1.png', 2.5],
  ['round7/source/yc.png', 66.3]
];

export function windowCheck({quiet,busy,black,mirror}) {
  const misses=[];
  if (quiet<10) misses.push('quiet low');
  if (quiet>35) misses.push('quiet high');
  if (busy<40) misses.push('busy low');
  if (busy>65) misses.push('busy high');
  if (black<10) misses.push('black low');
  if (black>25) misses.push('black high');
  if (mirror>.6) misses.push('mirror high');
  return misses.join(', ') || 'in range';
}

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
  // Count every reduced pixel, including partial tiles at the bottom.
  const black=100*b.reduce((n,luma)=>n+(luma<30),0)/b.length;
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
  return {width:w,height:h,black,quiet:100*quiet/count,busy:100*busy/count,grid:Array.from(area(64,32))};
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
      results.push({file,...data,mirror});
    }
  } finally { await browser.close(); }
  return results;
}

export function numbers(d) {
  return [d.quiet.toFixed(1)+'%',d.busy.toFixed(1)+'%',d.black.toFixed(1)+'%',d.mirror.toFixed(3)];
}

if (process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  const paths=process.argv.slice(2);
  const check=paths.length===0;
  const results=await measure(check ? controls.map(([p])=>join(import.meta.dirname,'..',p)) : paths);
  console.log('Picture  Quiet  Busy  Black  Mirror');
  for(const [i,d] of results.entries()) {
    if (check) {
      const [file,expected]=controls[i];
      console.log(file,...numbers(d),Math.abs(d.black-expected)>3?'black differs by >3 points':'OK');
    } else console.log(d.file,...numbers(d),windowCheck(d));
  }
}
