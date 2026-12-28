// Run from any directory with Node 24, npm ci and Chrome (or set CHROME).
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';

const root = new URL('./', import.meta.url);
const scene = new URL('../../docs/reference/mocks/art-directions/scene.js', root);
const chrome = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME ?? (existsSync(chrome) ? chrome : '/usr/bin/google-chrome')
});

// Sheet cells in source pixels. Dimensions exclude the ink margin. A is 3x
// room units for rotation, B is one sample per three room units.
const sheets = {
  'a-wall': [['wall',0,0,1254,1254,576,480]],
  'b-wall': [['wall',0,0,1254,1254,64,56]],
  'b-objects': [
    ['slime',0,0,625,620,25,15], ['goblin',625,0,1254,620,27,36],
    ['door',0,620,625,1254,13,36], ['crate',625,620,1254,1254,19,19]
  ],
  'a-objects': [
    ['slime',0,0,625,620,225,135], ['goblin',625,0,1254,620,243,324],
    ['door',0,620,625,1254,114,321], ['crate',625,620,1254,1254,171,171]
  ],
  // The alternate stride is processed after walk1 for registration.
  'b-mara': [
    ['walk1',0,0,510,512,28,40], ['walk2',510,0,1024,512,23,40],
    ['walk4',0,512,510,1024,23,40],
    ['idle1',510,512,1024,1024,23,40], ['idle2',1024,512,1536,1024,23,39]
  ],
  'b-stride': [['walk3',1024,0,1536,512,31,40]],
  'a-mara': [
    ['head', 0,0,420,510, 150,114], ['coat', 420,0,770,510, 105,174],
    ['sleeve', 770,0,1110,510, 44,84], ['hand', 1110,0,1536,470, 78,36],
    ['thigh', 0,510,380,1024, 46,93], ['boot', 380,510,750,1024, 67,105],
    ['pack', 750,510,1130,1024, 88,132], ['staff', 1130,470,1536,1024, 39,384]
  ]
};

try {
  const page = await browser.newPage();
  await page.addScriptTag({path: fileURLToPath(scene)});
  for (const [sheet, cells] of Object.entries(sheets)) {
    const dir = sheet[0];
    mkdirSync(new URL(dir, root), {recursive:true});
    const data = readFileSync(new URL('source/' + sheet + '.png', root)).toString('base64');
    const results = await page.evaluate(processSheet, {data, cells, dir});
    for (const [name, png, bounds, eye] of results) {
      if (eye) writeFileSync(new URL(dir + '/eye.png', root), Buffer.from(eye, 'base64'));
      console.log(dir, name, bounds);
      writeFileSync(new URL(dir + '/' + name + '.png', root), Buffer.from(png, 'base64'));
    }
  }
} finally {
  await browser.close();
}

async function processSheet({data, cells, dir}) {
  const img = new Image();
  img.src = 'data:image/png;base64,' + data;
  await img.decode();
  const src = layer(img.width, img.height).getContext('2d', {willReadFrequently:true});
  src.drawImage(img, 0, 0);
  const pixels = src.getImageData(0, 0, img.width, img.height);
  const rgba = pixels.data;
  const palette = Object.values(PAL).map(hex);
  const ink = [...hex(PAL.ink),255];
  function snap(name, r, g, b) {
    // Keep the warm olive guard and the blue-green jelly in their PAL
    // families even when RGB distance favours wood or navy.
    if (name==='goblin' && g>60 && g>r*0.78 && b<g*0.64 && r<205)
      return hex(g>128 ? PAL.gob : PAL.gobDark);
    if (name==='slime' && g>60 && g>r*1.35)
      return hex(g>222 ? PAL.slimeLight : g>155 ? PAL.slime : PAL.slimeDark);
    let best, dist = Infinity;
    for (const p of palette) {
      const d = (p[0]-r)**2 + (p[1]-g)**2 + (p[2]-b)**2;
      if (d < dist) { best = p; dist = d; }
    }
    return best;
  }
  // Some nominally transparent sheets contain a translucent white matte.
  for (let i=3; i<rgba.length; i+=4) rgba[i] = rgba[i] >= 225 ? 255 : 0;
  src.putImageData(pixels, 0, 0);
  return cells.map(([name, left, top, right, bottom, w, h]) => {
    let l=right, t=bottom, r=left, b=top;
    for (let y=top; y<bottom; y++) for (let x=left; x<right; x++) {
      if (!rgba[(y*img.width+x)*4+3]) continue;
      l=Math.min(l,x); t=Math.min(t,y); r=Math.max(r,x); b=Math.max(b,y);
    }
    if (l>=r || t>=b) throw Error('Empty crop ' + name);
    const wall = name === 'wall';
    const line = wall ? 0 : dir==='b' ? 1 : ['door','crate'].includes(name) ? 4 : 7;
    const width=w+2*line, height=h+2*line;
    const out = layer(width,height).getContext('2d');
    out.imageSmoothingQuality = 'high';
    // Sample cluster interiors instead of blending neighbouring colours.
    if (dir==='b' && !wall) out.imageSmoothingEnabled=false;
    out.drawImage(src.canvas,l,t,r-l+1,b-t+1,line,line,w,h);
    // Register the same generated head in the passing poses. Otherwise
    // the eye blinks out on every other step at this resolution.
    if (name==='walk1') window.contact=out.getImageData(0,0,width,height);
    if (name==='walk2' || name==='walk4') {
      out.clearRect(0,0,width,16);
      out.putImageData(window.contact,-2,0,0,0,30,16);
    }
    // The second generation moved the arm to the opposite side of the
    // staff. Reuse frame one's upper body and shaft down to the boot,
    // registered at the belt. Keep the new coat hem, stride and feet.
    if (name==='walk3') {
      out.clearRect(0,0,width,24);
      out.putImageData(window.contact,3,0,0,0,30,24);
      out.clearRect(25,24,8,10);
      out.putImageData(window.contact,3,0,22,24,8,10);
      // The rear boot lands lower in this pose. Carry the last three
      // shaft samples down to meet it.
      out.putImageData(window.contact,3,3,23,31,3,3);
    }
    const scaled = out.getImageData(0,0,width,height).data;
    const result = out.createImageData(width,height);
    // Disk dilation of the hardened alpha, then the original fill on top.
    for (let y=line; y<line+h; y++) for (let x=line; x<line+w; x++) {
      if (scaled[(y*width+x)*4+3]<128) continue;
      for (let dy=-line; dy<=line; dy++) for (let dx=-line; dx<=line; dx++) {
        if (dx*dx+dy*dy<=line*line) result.data.set(ink, ((y+dy)*width+x+dx)*4);
      }
    }
    for (let i=0; i<scaled.length; i+=4) {
      if (scaled[i+3]>=128) result.data.set([...snap(name,scaled[i],scaled[i+1],scaled[i+2]),255],i);
    }
    out.putImageData(result,0,0);
    const encode = () => out.canvas.toDataURL().split(',')[1];
    const png = encode();
    let eye;
    if (name==='goblin') {
      // Derive an emissive mask from the sprite, without painting an eye
      // in a fixed room position or requiring canvas readback on file://.
      for (let i=0; i<result.data.length; i+=4) {
        const [r,g,b] = result.data.subarray(i,i+3);
        if (i < width*height*2 && r>=230 && g>=180 && b<110)
          result.data.set([...hex(PAL.eye),255],i);
        else result.data.fill(0,i,i+4);
      }
      out.putImageData(result,0,0);
      eye = encode();
    }
    return [name,png,[l,t,r,b],eye];
  });
}
