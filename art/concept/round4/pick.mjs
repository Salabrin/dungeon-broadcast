// From the repo root after npm ci: node art/concept/round4/pick.mjs
import {readFileSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
import puppeteer from 'puppeteer-core';

const sheets = {
  poses: {
    letter: 'J', title: 'Six actions', size: [1368, 2020],
    hint: 'Read each row from left to right',
    names: ['F1  /  The tired professional', 'F3  /  The veteran'],
    guide: ['Idle    /    Walk    /    Climb', 'Swing    /    Flinch    /    Rest'],
    ids: ['j1-v3','j2-v2']
  },
  faces: {
    letter: 'K', title: 'Six expressions', size: [1368, 2020],
    hint: 'Read each row from left to right',
    names: ['F1  /  The tired professional', 'F3  /  The veteran'],
    guide: ['Dry amusement    /    Alarm    /    Anger', 'Exhaustion    /    Concentration    /    Delight'],
    ids: ['k1','k2']
  },
  kits: {
    letter: 'L', title: 'Eight kits apiece', size: [1512, 2646],
    hint: 'Each strip shows true size at 100% and a 4× enlargement',
    names: ['F1  /  The tired professional', 'F1  /  The tired professional',
            'F3  /  The veteran', 'F3  /  The veteran'],
    guide: [['Starting clothes', 'Heavy fighter', 'Caster', 'From the crate'],
            ['Sneak', 'Archer', 'Alchemist', 'Tinkerer']],
    ids: ['g1-v2','l2-v2','l3-v2','l4-v3']
  },
  rooms2: {
    letter: 'M', title: 'Four rooms in use', size: [1752, 1625],
    hint: 'Each small view is ¼ width and height',
    names: ['Frozen barracks  /  unchanged', 'Lava forge', 'Fungus cellar', 'Stone hall', 'Market hall'],
    ids: ['d1','m1-v3','m2-v3','m3-v3','m4-v3']
  },
  pair: {
    letter: 'N', title: 'F1 and F3 in the stone hall', size: [1608, 1184],
    hint: 'Under the lamp and at its edge',
    ids: ['n1-v3']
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

async function compose({images, letter, title, size, names, hint, guide}) {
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
  label('DUNGEON BROADCAST    /    ART.C1    /    ROUND 4', w-36, 47, 16, red, 'right');
  label(hint, w-36, 75, 18, ink, 'right');
  rect(36, 100, w-72, 2, ink);

  function caption(i, x, y) {
    label(letter === 'M' ? (i === 0 ? 'D1' : 'M'+i) : letter+(i+1), x, y, 26, red);
    label(names[i], x+54, y, 28);
  }
  function picture(img, x, y, width, height) {
    if (img.width * height !== img.height * width) throw Error('Check aspect ratio on ' + letter);
    board.drawImage(img, x, y, width, height);
  }

  // Only the 12 px samples need cutouts. A scarf can extend into the next
  // quarter, so keep connected shapes together instead of slicing at x/4.
  function splitKits(img) {
    const {width, height} = img, n = width*height;
    const c = canvas(width, height);
    c.drawImage(img, 0, 0);
    const p = c.getImageData(0, 0, width, height).data;
    const mask = new Uint8Array(n), queue = new Int32Array(n);
    for (let i = 0; i < n; i++) {
      const k = 4*i;
      mask[i] = Math.max(Math.abs(p[k]-128), Math.abs(p[k+1]-128),
                         Math.abs(p[k+2]-128)) > 18 ? 1 : 0;
    }
    const boxes = Array.from({length:4}, () => ({l:width,t:height,r:-1,b:-1,area:0}));
    for (let i = 0; i < n; i++) {
      if (mask[i] !== 1) continue;
      let end = 0, sum = 0;
      function add(j) {
        if (mask[j] !== 1) return;
        mask[j] = 0;
        queue[end++] = j;
      }
      add(i);
      for (let h = 0; h < end; h++) {
        const j = queue[h], x = j%width;
        sum += x;
        if (x) add(j-1);
        if (x+1 < width) add(j+1);
        add(j-width);
        add(j+width);
      }
      if (end < 32) continue; // Ignore stray specks in the grey field.
      const col = Math.floor(4*sum/end/width), box = boxes[col];
      box.area += end;
      for (let k = 0; k < end; k++) {
        const j = queue[k], x = j%width, y = Math.floor(j/width);
        mask[j] = col+2;
        box.l = Math.min(box.l,x); box.r = Math.max(box.r,x);
        box.t = Math.min(box.t,y); box.b = Math.max(box.b,y);
      }
    }
    return boxes.map(({l,t,r,b,area},col) => {
      if (area < 0.05*n || b-t < 0.65*height || r-l > 0.36*width) {
        throw Error('Check kit separation ' + JSON.stringify(boxes));
      }
      return reduce(p, width, mask, col+2, l,t,r,b);
    });
  }

  // Box average the visible colour. Partial coverage blends into the dark strip.
  function reduce(p, width, mask, id, l,t,r,b) {
    const h = 12, w = Math.round(h * (r-l+1) / (b-t+1));
    const small = canvas(w,h), data = small.createImageData(w,h);
    const sx = u => l + Math.round(u * (r-l+1) / w);
    const sy = v => t + Math.round(v * (b-t+1) / h);
    for (let v = 0; v < h; v++) for (let u = 0; u < w; u++) {
      let cr = 0, cg = 0, cb = 0, count = 0;
      for (let y = sy(v); y < sy(v+1); y++) for (let x = sx(u); x < sx(u+1); x++) {
        const i = (width*y+x)*4;
        if (mask[width*y+x] !== id) continue;
        cr += p[i]; cg += p[i+1]; cb += p[i+2]; count++;
      }
      const area = (sx(u+1)-sx(u)) * (sy(v+1)-sy(v));
      if (count) data.data.set([cr/count, cg/count, cb/count, 255*count/area], (v*w+u)*4);
    }
    small.putImageData(data,0,0);
    return small.canvas;
  }

  if (letter === 'J' || letter === 'K') {
    art.forEach((img, i) => {
      const y = 184 + i*936;
      caption(i, 36, y-26);
      guide.forEach((line, j) => label(line, w-36, y-39+23*j, 18, ink, 'right'));
      picture(img, 36, y, 1296, 864);
    });
  } else if (letter === 'L') {
    art.forEach((img, i) => {
      const y = 169 + i*629;
      caption(i, 36, y-18);
      if (i === 0) label('G1  /  unchanged', w-36, y-18, 18, red, 'right');
      picture(img, 36, y, 1440, 480);
      rect(36, y+480, 1440, 74, stone);
      const tiles = splitKits(img);
      tiles.forEach((tile, j) => {
        const x = 36 + j*360;
        if (j) rect(x, y+495, 1, 44, '#636470');
        label(guide[i%2][j], x+16, y+523, 18, paper);
        label('12 px', x+159, y+522, 15, paper);
        label('4×', x+251, y+522, 15, paper);
        board.imageSmoothingEnabled = false;
        board.drawImage(tile, x+221-Math.floor(tile.width/2), y+511);
        board.drawImage(tile, x+308-2*tile.width, y+493, 4*tile.width, 48);
        board.imageSmoothingEnabled = true;
      });
    });
  } else if (letter === 'M') {
    art.forEach((img,i) => {
      const x = i === 0 ? 465 : 36 + (i-1)%2 * 858;
      const y = 169 + Math.ceil(i/2) * 494;
      caption(i, x, y-18);
      picture(img, x, y, 648, 432);
      picture(img, x+664, y+162, 162, 108);
      label('¼', x+664, y+298, 20);
    });
  } else {
    picture(art[0], 36, 124, 1536, 1024);
  }
  return board.canvas.toDataURL().split(',')[1];
}
