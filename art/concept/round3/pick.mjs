// From the repo root after npm ci: node art/concept/round3/pick.mjs
import {readFileSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
import puppeteer from 'puppeteer-core';

const sheets = {
  lead2: {
    title: 'Who would you follow?', letter: 'F', size: [1500, 2126],
    hint: 'View at 100% for true size',
    names: ['C2  /  The tired professional', 'C3  /  Out of her depth', 'The veteran',
            'The night shift', 'The careful one', 'The wide brim'],
    ids: ['f1','f1-ink-v2','f2-v2','f2-ink-v2','f3-v2','f3-ink',
          'f4-v3','f4-ink','f5','f5-ink','f6-v2','f6-ink']
  },
  gear: {
    title: 'Same face, different kit', letter: 'G', size: [1692, 1396],
    hint: 'Compare each row from left to right',
    names: ['C2  /  The tired professional', 'C3  /  Out of her depth'],
    ids: ['g1-v2','g2-v2']
  },
  rooms: {
    title: 'Light and materials', letter: 'H', size: [1752, 1625],
    hint: 'Each small view is ¼ width and height',
    names: ['Frozen barracks  /  unchanged', 'Lava forge', 'Fungus cellar', 'Stone hall', 'Market hall'],
    ids: ['d1','h1','h2','h3','h4-v2']
  },
  place: {
    title: 'The leads in place', letter: 'I', size: [1608, 1801],
    hint: 'Which figure do you see first?',
    names: ['Frozen barracks', 'Stone hall', 'Far view'],
    ids: ['i1','i2','i3-v5']
  }
};
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME ?? (process.platform === 'win32'
    ? 'C:/Program Files/Google/Chrome/Application/chrome.exe' : '/usr/bin/google-chrome')
});
try {
  const page = await browser.newPage();
  for (const [name, sheet] of Object.entries(sheets)) {
    const images = sheet.ids.map(id => 'data:image/png;base64,' +
      readFileSync(join(import.meta.dirname, 'source', id + '.png'), 'base64'));
    const png = await page.evaluate(compose, {...sheet, images});
    writeFileSync(join(import.meta.dirname, 'pick-' + name + '.png'), Buffer.from(png, 'base64'));
  }
} finally {
  await browser.close();
}

async function compose({images, letter, title, size, names, hint}) {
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
  const board = canvas(...size);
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
  label(letter, 36, 72, 54, red, 'left', 'Georgia');
  label(title, 108, 72, 54, ink, 'left', 'Georgia');
  label('DUNGEON BROADCAST    /    ART.C1    /    ROUND 3', w-36, 47, 16, red, 'right');
  label(hint, w-36, 75, 18, ink, 'right');
  rect(36, 100, w-72, 2, ink);

  function caption(i, x, y) {
    label(letter === 'H' ? (i === 0 ? 'D1' : 'H'+i) : letter+(i+1), x, y, 26, red);
    label(names[i], x+54, y, 28);
  }
  function picture(img, x, y, width, height) {
    if (img.width * height !== img.height * width) throw Error('Check aspect ratio on ' + letter);
    board.drawImage(img, x, y, width, height);
  }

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

  if (letter === 'F') {
    rect(36, 1988, w-72, 102, stone);
    label('ALL SIX     /     12 PX', 62, 2046, 18, paper);
    names.forEach((_,i) => {
      const x = 36 + i%3 * 486, y = 116 + Math.floor(i/3) * 936;
      const colour = art[2*i], poses = art[2*i+1];
      caption(i, x, y+34);
      picture(colour, x, y+50, 456, 456);
      picture(poses, x, y+506, 456, 304);
      rect(x, y+810, 456, 34, 'white');
      ['Armour', 'Robe + colander', 'Huge pack'].forEach((text,j) =>
        label(text, x+76+j*152, y+833, 16, ink, 'center'));
      rect(x, y+844, 456, 72, stone);
      label('12 px', x+45, y+886, 17, paper);
      label('4×', x+258, y+886, 17, paper);
      const tile = reduce(colour);
      const left = x+151 - Math.floor(tile.width/2), centre = 502 + 144*i;
      board.imageSmoothingEnabled = false;
      board.drawImage(tile, left, y+874);
      board.drawImage(tile, x+365-2*tile.width, y+856, 4*tile.width, 48);
      board.drawImage(tile, centre-Math.floor(tile.width/2), 2022);
      board.imageSmoothingEnabled = true;
      label(letter + (i+1), centre, 2067, 15, paper, 'center');
    });
  } else if (letter === 'G') {
    art.forEach((img,i) => {
      const y = 169 + i*629;
      caption(i, 36, y-18);
      picture(img, 36, y, 1620, 540);
      ['Starting clothes', 'Heavy fighter', 'Caster', 'From the crate'].forEach((text,j) =>
        label(text, 36+(j+0.5)*405, y+568, 22, ink, 'center'));
    });
  } else if (letter === 'H') {
    art.forEach((img,i) => {
      const x = i === 0 ? 465 : 36 + (i-1)%2 * 858;
      const y = 169 + Math.ceil(i/2) * 494;
      caption(i, x, y-18);
      picture(img, x, y, 648, 432);
      picture(img, x+664, y+162, 162, 108);
      label('¼', x+664, y+298, 20);
    });
  } else {
    // Give the director the far view at source resolution before either close-up.
    caption(2, 36, 151);
    picture(art[2], 36, 169, 1536, 1024);
    [0,1].forEach(i => {
      const x = 36 + i*780;
      caption(i, x, 1243);
      picture(art[i], x, 1261, 756, 504);
    });
  }
  return board.canvas.toDataURL().split(',')[1];
}
