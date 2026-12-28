// From the repo root after npm ci: node art/concept/round1/pick.mjs
import {readFileSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
import puppeteer from 'puppeteer-core';

const people = ['Lift mechanic', 'Courier', 'Lantern bearer', 'Grandmother', 'Runner', 'Cook'];
const rooms = ['b1', 'b2', 'b3', 'b4-v2', 'b5', 'b6-v3', 'b7', 'b8'];
const poses = ['a1-ink', 'a2-ink', 'a3-ink-v3', 'a4-ink-v2', 'a5-ink-v3', 'a6-ink-v2'];
const sketches = poses.flatMap((sheet, i) => ['a' + (i+1), sheet]);
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME ?? (process.platform === 'win32'
    ? 'C:/Program Files/Google/Chrome/Application/chrome.exe' : '/usr/bin/google-chrome')
});
try {
  const page = await browser.newPage();
  for (const [name, ids] of [['mara', sketches], ['place', rooms]]) {
    const images = ids.map(id => 'data:image/png;base64,' +
      readFileSync(join(import.meta.dirname, 'source', id + '.png'), 'base64'));
    const png = await page.evaluate(compose, {images, people: name === 'mara' ? people : null});
    writeFileSync(join(import.meta.dirname, 'pick-' + name + '.png'), Buffer.from(png, 'base64'));
  }
} finally {
  await browser.close();
}

async function compose({images, people}) {
  const art = await Promise.all(images.map(async src => {
    const img = new Image();
    img.src = src;
    await img.decode();
    return img;
  }));
  function canvas(width, height) {
    return Object.assign(document.createElement('canvas'), {width, height}).getContext('2d');
  }
  const stone = '#30323b', paper = '#efece3', ink = '#202128', red = '#a03721';
  const board = people ? canvas(1500, 1740) : canvas(1752, 1944);
  const w = board.canvas.width;
  board.imageSmoothingQuality = 'high';
  function rect(x, y, width, height, colour) {
    board.fillStyle = colour;
    board.fillRect(x, y, width, height);
  }
  function label(text, x, y, size, colour = ink, align = 'left', face = 'Arial') {
    board.fillStyle = colour;
    board.font = 'bold ' + size + 'px ' + face;
    board.textAlign = align;
    board.fillText(text, x, y);
  }
  rect(0, 0, w, board.canvas.height, paper);
  label(people ? 'A' : 'B', 36, 72, 54, red, 'left', 'Georgia');
  label(people ? 'Who is Mara?' : 'One barracks, eight ways', 108, 72, 54, ink, 'left', 'Georgia');
  label('DUNGEON BROADCAST    /    ART.C1    /    ROUND 1', w-36, 47, 16, red, 'right');
  label(people ? 'View at 100% for true size' : 'Each small view is ¼ width and height', w-36, 75, 18, ink, 'right');
  rect(36, 100, w-72, 2, ink);

  // Use the entire outline, equipment included. Key the grey only on the distance strip.
  // Average all source samples in each bin over the stone, including partial coverage.
  function reduce(img) {
    const {width, height} = img;
    const c = canvas(width, height);
    c.drawImage(img, 0, 0);
    const p = c.getImageData(0, 0, width, height).data;
    let l = width, t = height, r = -1, b = -1;
    for (let y = 0, i = 0; y < height; y++) for (let x = 0; x < width; x++, i += 4) {
      if (Math.max(Math.abs(p[i]-128), Math.abs(p[i+1]-128), Math.abs(p[i+2]-128)) <= 18) {
        p[i+3] = 0;
      } else {
        l = Math.min(l,x); r = Math.max(r,x); t = Math.min(t,y); b = Math.max(b,y);
      }
    }
    if (b < t || r < l) throw Error('No figure on grey');
    const h = 12, w = Math.round(h * (r-l+1) / (b-t+1));
    const small = canvas(w,h), data = small.createImageData(w,h);
    const sx = u => l + Math.round(u * (r-l+1) / w);
    const sy = v => t + Math.round(v * (b-t+1) / h);
    for (let v = 0; v < h; v++) for (let u = 0; u < w; u++) {
      let cr = 0, cg = 0, cb = 0, count = 0;
      for (let y = sy(v); y < sy(v+1); y++) for (let x = sx(u); x < sx(u+1); x++) {
        const i = (width*y+x)*4;
        if (!p[i+3]) continue;
        cr += p[i]; cg += p[i+1]; cb += p[i+2]; count++;
      }
      const area = (sx(u+1)-sx(u)) * (sy(v+1)-sy(v));
      if (count) data.data.set([cr/count, cg/count, cb/count, 255*count/area], (v*w+u)*4);
    }
    small.putImageData(data,0,0);
    return small.canvas;
  }

  if (people) {
    rect(36, 1602, w-72, 102, stone);
    label('ALL SIX     /     12 PX', 62, 1660, 18, paper);
    people.forEach((name,i) => {
      const x = 36 + i%3 * 486, y = 116 + Math.floor(i/3) * 742;
      const colour = art[2*i], poses = art[2*i+1];
      label('0' + (i+1), x, y+34, 26, red);
      label(name, x+54, y+34, 28);
      const cw = Math.round(304 * colour.width / colour.height);
      rect(x, y+50, 456, 304, '#7e7e7e');
      board.drawImage(colour, x+(456-cw)/2, y+50, cw, 304);
      board.drawImage(poses, x, y+354, 456, 304);
      rect(x, y+658, 456, 72, stone);
      label('12 px', x+45, y+700, 17, paper);
      label('4×', x+258, y+700, 17, paper);
      const tile = reduce(colour);
      const left = x+151 - Math.floor(tile.width/2), centre = 502 + 144*i;
      board.imageSmoothingEnabled = false;
      board.drawImage(tile, left, y+688);
      board.drawImage(tile, x+365-2*tile.width, y+670, 4*tile.width, 48);
      board.drawImage(tile, centre-Math.floor(tile.width/2), 1636);
      board.imageSmoothingEnabled = true;
      label('0' + (i+1), centre, 1681, 15, paper, 'center');
    });
  } else {
    art.forEach((img,i) => {
      const x = 36 + i%2 * 858, y = 126 + Math.floor(i/2) * 450;
      if (img.width*2 !== img.height*3) throw Error('Check room aspect ratio ' + (i+1));
      board.drawImage(img, x, y, 648, 432);
      label('0' + (i+1), x+664, y+46, 54, red, 'left', 'Georgia');
      board.drawImage(img, x+664, y+162, 162, 108);
      label('¼', x+664, y+298, 20);
    });
  }
  return board.canvas.toDataURL().split(',')[1];
}
