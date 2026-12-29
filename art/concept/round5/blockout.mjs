// Node 24. With no arguments, draw the four layouts and check all existing S attempts.
// Pass source stems (for example s1 s1-v2) to check just those attempts.
import { mkdirSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { level, wall, pitch, sizes, lines, solids } from '../../../src/sim/provingFloor.ts';
import { png, render } from './canvas.mjs';

const width = 1536, height = 1024, scale = 120;
const px = steps => Math.round(scale * steps);
const slab = px(wall), clear = px(level), bay = width - 2*slab;
const pad = (height - px(2*pitch + wall))/2;
const upper = pad + px(pitch), lower = upper + px(pitch);
const top = upper - clear, bottom = lower - clear;

// Read the actual gap in the masonry on either side of a hatch centre.
const {x, y} = lines.find(l => l.kind === 'hatch').a;
const spans = solids.filter(s => Math.abs(s.y - y) < 1e-6 && Math.abs(s.h - wall) < 1e-6);
const left = Math.max(...spans.map(s => s.x + s.w).filter(v => v < x));
const right = Math.min(...spans.map(s => s.x).filter(v => v > x));
const shaft = px(right - left);
if (shaft < px(sizes.mara[0]) || shaft > px(1.5*sizes.mara[0]) ||
    upper + slab !== bottom || pad < 0) throw Error('Revisit proving floor scale');

console.log({scale, slab, clear, pitch: px(pitch), upper, lower, shaft,
  upperBody: sizes.mara.map(px), lowerBody: sizes.armour.map(px)});

// Distances in steps from the inside left wall, heights measured up from the feet.
// Prop tuples give x, width, height and optional lift above the floor.
const rooms = {
  s1: { // Stone hall
    centre: 3.2, worker: 8.65, guard: 9.05,
    upstairs: {
      door:[.55,1.35,2.2], table:[4.85,2.45,.9], bundle:[5.15,1.75,.48,.9],
      banner:[9.65,1.25,1.52,.86]
    },
    downstairs: {
      rack:[.45,1.25,2.15], chest:[.21,1.15,.73], cupboard:[4.25,.78,1.65],
      table:[5.24,2.76,.92], bench:[5.32,2.58,.48], lamp:[6.22,.78,.58,2.12],
      laundry:[8.44,2.77,.58,1.99]
    }
  },
  s2: { // Lava forge
    centre: 4.2, worker: 6.05, guard: 2.48,
    upstairs: {
      wheel:[.44,2.18,2.18], vents:[6.85,1.79,1.72,.62],
      bellows:[8.4,1.89,1.12], apron:[10.52,.78,1.5,.5]
    },
    downstairs: {
      furnace:[0,1.47,2.26], anvil:[5.68,1.17,1.06], bucket:[7.13,.52,.63],
      tools:[6.34,1.85,.87,1.52], workbench:[8.5,2.68,.92], pots:[8.78,2.1,.6,.92],
      ingots:[9.06,1.48,.5]
    }
  },
  s3: { // Fungus cellar
    centre: 2.98, worker: 5.1, guard: 4.96,
    upstairs: {
      cask:[.31,1.42,1.64], shelf:[6.35,2.51,.64,1.19], herbs:[9.34,1.62,.96,1.41],
      basket:[9.61,.85,.56], caps:[10.63,.72,.85]
    },
    downstairs: {
      spears:[.4,1.11,2.16], fungus:[6.13,4.03,2.47],
      lamp:[5.42,.67,.59,2.11], table:[6.01,2.12,.98], stools:[6.29,1.59,.54],
      still:[8.59,1.95,1.58], boots:[10.72,.65,.61]
    }
  },
  s4: { // Market hall
    centre: 7.45, worker: 3.53, guard: 4.22,
    upstairs: {
      fabric:[.5,2.15,1.19], rugs:[4.38,1.97,1.39,.66], bulbs:[4.34,2.05,.39,2.31],
      spice:[9.08,2.06,.87], peppers:[9.4,1.45,.85,1.52]
    },
    downstairs: {
      canopy:[.15,5.63,.54,2.16], lantern:[2.78,.71,.82,1.79],
      stall:[.48,2.78,.97], potions:[.73,2.27,.63,.97],
      baskets:[8.93,1.15,1.17], carpet:[10.21,1.02,.85]
    }
  }
};

function layout({centre, worker, guard, upstairs, downstairs}) {
  const boxes = [];
  function box(kind, name, x, y, w, h, grey) {
    boxes.push({kind, name, x, y, w, h, grey});
  }
  const start = slab + px(centre) - shaft/2;
  box('stone','roof',0,pad,width,slab,67);
  box('stone','base',0,lower,width,slab,67);
  box('stone','west',0,top,slab,lower-top,67);
  box('stone','east',width-slab,top,slab,lower-top,67);
  box('stone','left floor',slab,upper,start-slab,slab,67);
  box('stone','right floor',start+shaft,upper,width-slab-start-shaft,slab,67);
  for (const [feet, props, at, type] of [[upper,upstairs,worker,'mara'],[lower,downstairs,guard,'armour']]) {
    box('room',type,slab,feet-clear,bay,clear,180);
    for (const [name,[x,w,h,lift=0]] of Object.entries(props)) {
      if (px(x+w)>bay || px(h+lift)>clear) throw Error(name);
      const tones = {bench:88, stools:88, chest:88, ingots:88, bellows:93,
        fungus:148, still:91, lantern:99, bucket:135};
      box('prop',name,slab+px(x),feet-px(h+lift),px(w),px(h),tones[name] ?? (lift ? 135 : 108));
    }
    const [w,h] = sizes[type].map(px);
    const x = slab+px(at)-w/2;
    if (x+w>start && x<start+shaft) throw Error('Blocked shaft');
    box('body',type,x,feet-h,w,h,248);
  }
  box('shaft','hatch',start,upper,shaft,slab,17);
  box('shaft','ladder',start,bottom,shaft,clear,96);
  return boxes;
}

for (const dir of ['layout', 'checks']) mkdirSync(join(import.meta.dirname, dir), {recursive:true});
const jobs = Object.entries(rooms).map(([id,room]) => ({
  file: 'layout/box-'+id+'.png', width, height, boxes: layout(room)
}));
// A second grey key for tracing, same rectangles. Indicate masonry joints
// and divide each figure into smaller boxes to discourage white backplates.
for (const job of jobs.slice()) jobs.push({...job, file:job.file.replace('box-','box-key-'), key:true});
const attempts = process.argv.length>2 ? process.argv.slice(2) :
  readdirSync(join(import.meta.dirname,'source')).filter(n => /^s[1-4](-v\d+)?\.png$/.test(n)).map(n => n.slice(0,-4));
for (const id of attempts) {
  if (!/^s[1-4](-v\d+)?$/.test(id)) throw Error(id);
  jobs.push({file:'checks/check-'+id+'.png', width, height,
    boxes: layout(rooms[id.slice(0,2)]), art: png('source/'+id+'.png')});
}
await render(jobs, async ({width,height,boxes,art,key}) => {
  const c = Object.assign(document.createElement('canvas'), {width,height}).getContext('2d');
  if (art) {
    const img = new Image();
    img.src = art;
    await img.decode();
    if (img.width!==width || img.height!==height) throw Error('Unexpected paint size');
    c.drawImage(img,0,0);
  } else {
    c.fillStyle = '#202020';
    c.fillRect(0,0,width,height);
  }
  for (const {kind,name,x,y,w,h,grey} of boxes) {
    if (art) {
      if (kind==='room') continue;
      c.setLineDash(kind==='prop' ? [6,5] : []);
      c.lineWidth = kind==='prop' ? 1 : 2;
      c.strokeStyle = {prop:'#ffffffab',body:'#ffed29',stone:'#00f4ff',shaft:'#ff60d3'}[kind];
      c.strokeRect(x,y,w,h);
    } else {
      const fill = (tone, l=x, t=y, a=w, b=h) => {
        c.fillStyle = 'rgb('+[tone,tone,tone].join(',')+')';
        c.fillRect(l,t,a,b);
      };
      if (key && kind==='body') {
        fill(45,x+24,y,w-48,52);
        fill(70,x+4,y+52,w-8,h-112);
        fill(45,x+10,y+h-60,31,60);
        fill(45,x+w-41,y+h-60,31,60);
        continue;
      }
      fill(grey);
      if (key && kind==='stone') {
        const vertical = h>w, n = Math.round((vertical?h:w)/155);
        for (let i=0;i<n;i++) {
          const a = Math.round(i*(vertical?h:w)/n), b = Math.round((i+1)*(vertical?h:w)/n);
          if (vertical) fill(120,x+2,y+a+2,w-4,b-a-4);
          else fill(120,x+a+2,y+2,b-a-4,h-4);
        }
        if (!vertical) fill(221,x,y,w,5);
      }
      // Inset grey rectangles distinguish the ladder box from the furniture.
      if (name==='ladder') {
        c.fillStyle = '#303030';
        for (let i=0;i<8;i++) c.fillRect(x+14,y+4+40*i,w-28,30);
      }
    }
  }
  return c.canvas.toDataURL().split(',')[1];
});
