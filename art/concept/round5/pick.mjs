// From the repo root with Node 24 after npm ci: node art/concept/round5/pick.mjs
import './blockout.mjs';
import { png, render } from './canvas.mjs';

const rooms = ['s1-v7','s2-v8','s3-v10','s4-v6'];
const sheets = [
  { file:'pick-noscarf.png', letter:'P', title:'The veteran without his scarf', size:[2040,2484],
    hint:'Round 4 on the left    /    Round 5 on the right',
    ids:['j2-v2','p1','k2','p2','l3-v2','p3','l4-v3','p4'] },
  { file:'pick-mark.png', letter:'R', title:'Four ways to recognise him', size:[1704,930],
    hint:'Starting clothes    /    All four at the same scale', ids:['r1','l3-v2'] },
  { file:'pick-rooms3.png', letter:'S', title:'Four rooms at one scale', size:[2040,2960],
    hint:'120 pixels per step in the source paintings',
    ids:['m3-v3', ...rooms, ...rooms.map(id=>'box-'+id.slice(0,2)), ...rooms.map(id=>'check-'+id)] },
  { file:'pick-place2.png', letter:'T', title:'The veteran in place', size:[1608,2308],
    hint:'Both paintings at original size', ids:['t2-v7','t1-v3'] }
];
function src(id) {
  const dir = /^[jklm]/.test(id) ? '../round4/source/' :
    id.startsWith('box-') ? 'layout/' : id.startsWith('check-') ? 'checks/' : 'source/';
  return png(dir+id+'.png');
}
await render(sheets.map(({ids,...sheet}) => ({...sheet, images:ids.map(src)})), compose);

async function compose({images, letter, title, size, hint}) {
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
  label('DUNGEON BROADCAST    /    ART.C1    /    ROUND 5', w-36, 47, 16, red, 'right');
  label(hint, w-36, 75, 18, ink, 'right');
  rect(36, 100, w-72, 2, ink);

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

  function caption(id, text, x, y) {
    label(id, x, y, 26, red);
    label(text, x+60, y, 27);
  }
  function samples(tiles, names, x, y, width) {
    const step = Math.floor(width/tiles.length);
    rect(x, y, width, 76, stone);
    tiles.forEach((tile,j) => {
      const l = x+j*step, r = l+step;
      if (j) rect(l,y+14,1,48,'#636470');
      label(names[j], l+14, y+34, 17, paper);
      label('12 px     /     4×', l+14, y+55, 14, '#c6c6c7');
      board.imageSmoothingEnabled = false;
      board.drawImage(tile, r-96-Math.floor(tile.width/2), y+32);
      board.drawImage(tile, r-46-2*tile.width, y+14, 4*tile.width, 48);
      board.imageSmoothingEnabled = true;
    });
  }
  if (letter==='P') {
    const actions = ['Actions','Expressions','Kits 1–4','Kits 5–8'];
    const gear = [['Base','Heavy fighter','Caster','Chicken'],
                  ['Sneak','Archer','Alchemist','Tinkerer']];
    const notes = ['Idle, walk, climb    /    Swing, flinch, rest',
                   'Amusement, alarm, anger    /    Exhaustion, concentration, delight',
                   'See at 100% for true size', 'See at 100% for true size'];
    art.forEach((img,i) => {
      const row = Math.floor(i/2), x = 36+i%2*996;
      const y = [164,876,1588,2048][row];
      const id = i%2 ? 'P'+(row+1) : ['J2','K2','L3','L4'][row];
      caption(id,actions[row]+(i%2 ? ' without scarf' : ' with scarf'),x,y-18);
      label(notes[row],x+972,y-18,17,ink,'right');
      picture(img,x,y,972,row<2?648:324);
      if (row>=2) samples(splitKits(img),gear[row-2],x,y+324,972);
    });
  } else if (letter==='R') {
    const names = ['A    Original','B    White shock','C    Wild hair and stoop','D    Turquoise patch'];
    names.forEach((name,j) => label(name,36+j*408,150,23));
    picture(art[0],36,170,1632,544);
    label('Silhouette and colour at 12 pixels',36,767,26,red);
    label('The last sample is the Round 4 walker from L3',w-36,767,18,ink,'right');
    samples([...splitKits(art[0]), splitKits(art[1])[0]],[...names,'L3    Scarf'],36,785,1632);
    label('View at 100% for true size. The larger copies repeat each pixel four times across and down.',36,900,18);
  } else if (letter==='S') {
    const names = ['Stone hall  /  Round 4','Stone hall','Lava forge','Fungus cellar','Market hall'];
    for (const [cell,i] of [1,0,2,3,4].entries()) {
      const x = cell===4 ? 540 : 36+cell%2*1008;
      const y = 168+Math.floor(cell/2)*936;
      caption(i===0?'M3':'S'+i,names[i],x,y-18);
      picture(art[i],x,y,960,640);
      picture(art[i],x+360,y+678,240,160);
      label('¼ size',x+480,y+870,17,ink,'center');
      if (i) {
        picture(art[i+4],x,y+654,312,208);
        picture(art[i+8],x+648,y+654,312,208);
        label('Block-out',x+156,y+885,17,ink,'center');
        label('Edge check',x+804,y+885,17,ink,'center');
      } else {
        label('Overlay key',x+4,y+692,23,red);
        rect(x+4,y+710,290,121,stone);
        ['Walls and floors','Ladder and hatch','Standing bodies','Major props'].forEach((s,j) =>
          label(s,x+20,y+736+j*27,17,['#00f4ff','#ff60d3','#ffed29',paper][j]));
        label('Proving floor',x+650,y+692,23,red);
        ['2.7 steps of headroom','0.6 step slabs','1.1 step opening','Bodies 1.95 and 1.6 steps tall'].forEach((s,j) =>
          label(s,x+650,y+734+j*29,18));
      }
    }
  } else if (letter==='T') {
    // Give the distant figure the first look without a location cue.
    caption('T2','Three storeys',36,149);
    picture(art[0],36,169,1536,1024);
    caption('T1','In the stone hall',36,1242);
    picture(art[1],36,1260,1536,1024);
  }
  return board.canvas.toDataURL().split(',')[1];
}
