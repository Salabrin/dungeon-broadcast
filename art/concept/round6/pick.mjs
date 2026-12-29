// From the repo root on Node 24, run node art/concept/round6/pick.mjs
import './blockout.mjs';
import { png, render } from '../round5/canvas.mjs';
import { sizes } from '../../../src/sim/provingFloor.ts';

const model='u1-v4';
const places=['x1-v4','x2-v4','x3-v8'];
const sheets=[
  ['U','model','The veteran','Starting clothes    /    No scarf',2064,1940,[model]],
  ['V','enemies','Who lives down here?','Grey figure    /    Veteran, 0.85 × 1.95 steps',1980,2990,
    [model,'v1','v2','v3-v2','v4']],
  ['W','props','Fixtures and furnishings','Contact points    /    Stone hall',1616,2456,['w1','w2-v3']],
  ['X','places','Three cuts through the proving floor','Plan    /    Quarter view    /    Alignment',2000,3600,
    places.flatMap(id=>[id,'plan-'+id.slice(0,2),'check-'+id])]
];
const dir='../round6/';
const load=id=>png(dir+(id.startsWith('plan-')?'layout/':id.startsWith('check-')?'checks/':'source/')+id+'.png');
await render(sheets.map(([letter,stem,title,hint,width,height,ids])=>({
  file:dir+'pick-'+stem+'.png',letter,title,hint,width,height,sizes,images:ids.map(load)
})),compose);

async function compose({letter,title,hint,width,height,sizes,images}) {
  const art=await Promise.all(images.map(async src=>{
    const im=new Image(); im.src=src; await im.decode(); return im;
  }));
  const canvas=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h}).getContext('2d',{willReadFrequently:true});
  const c=canvas(width,height);
  const paper='#f3eee4', ink='#242531', red='#993820', slate='#30323b', pale='#d1d0ca', gold='#ffdb87';
  c.imageSmoothingQuality='high';
  function fill(x,y,w,h,col) { c.fillStyle=col; c.fillRect(x,y,w,h); }
  function text(s,x,y,sz=22,col=ink,align='left',font='Arial') {
    c.fillStyle=col; c.font='bold '+sz+'px '+font; c.textAlign=align;
    c.fillText(s,x,y);
  }
  function line(x,y,u,v,col=ink,w=2) {
    c.strokeStyle=col; c.lineWidth=w; c.beginPath(); c.moveTo(x,y); c.lineTo(u,v); c.stroke();
  }
  function heading(id,s,y,note='') {
    text(id,40,y,28,red); text(s,110,y,28);
    text(note,width-40,y,19,ink,'right');
  }
  function picture(img,x,y,w,h) {
    if(Math.abs(img.width/img.height-w/h)>.01) throw Error('Aspect ratio in '+letter);
    c.drawImage(img,x,y,w,h);
  }
  fill(0,0,width,height,paper);
  text(letter,40,74,55,red,'left','Georgia');
  text(title,119,74,55,ink,'left','Georgia');
  text('DUNGEON BROADCAST    /    ART.C1    /    ROUND 6',width-40,44,17,red,'right');
  text(hint,width-40,75,19,ink,'right');
  line(40,102,width-40,102);

  // Coordinates measured on the third view of U1. Sample the actual painting,
  // including the flyaway locks in the crown-to-chin measurement.
  const profile={x:990,w:485,top:32,chin:194,sole:765};
  if(letter==='U') {
    const a=art[0];
    if(a.width!==1983 || a.height!==793) throw Error('Check U1 landmarks');
    heading('U1','Turnaround',151,'Front    /    Three-quarter    /    Profile    /    Back');
    c.drawImage(a,40,172);
    const {top,chin,sole}=profile, unit=chin-top;
    const heads=((sole-top)/unit).toFixed(2);
    heading('U2','Construction',1028,'Head unit measured from the highest curl to the chin');
    const left=40, y=1052, x=387, w=1204;
    fill(left,y,w,a.height,slate);
    const face=canvas(profile.w,a.height);
    face.drawImage(a,profile.x,0,profile.w,a.height,0,0,profile.w,a.height);
    c.drawImage(face.canvas,x,y);
    text('HEIGHT',left+30,y+57,18,gold);
    text(heads+' heads',left+30,y+106,34,paper,'left','Georgia');
    line(x-50,y+top,x-50,y+sole,pale);
    for(let i=0;i<=Math.floor(+heads);i++) {
      const t=y+top+i*unit;
      line(x-70,t,x+36,t,gold);
      text(i.toString(),x-88,t+7,20,paper,'right');
    }
    line(x-70,y+sole,x+36,y+sole,gold);
    text(heads,x-88,y+sole+6,20,paper,'right');
    const points=[['Crown',208,top,44],['Chin',324,chin,152],
      ['Shoulder',194,201,235],['Elbow',155,305,300],['Wrist',209,372,364],
      ['Hip',183,418,429],['Knee',245,529,529],['Ankle',185,686,690],['Sole',237,sole,759]];
    for(const [name,u,v,ty] of points) {
      const dx=x+u,dy=y+v;
      line(dx,dy,x+414,y+ty,'#26222b',4);
      line(dx,dy,x+414,y+ty,gold,2);
      line(x+414,y+ty,x+515,y+ty,gold);
      c.beginPath(); c.arc(dx,dy,6,0,Math.PI*2); c.fillStyle=gold;c.fill();
      c.strokeStyle=ink;c.lineWidth=2;c.stroke();
      text(name,x+535,y+ty+7,22,paper);
      text(((v-top)/unit).toFixed(2),left+w-28,y+ty+7,20,gold,'right');
    }
    const samples=[['Hair',224,105],['Silver streak',294,96],['Cheek',322,150],
      ['Coat in light',133,423],['Coat in shade',169,288],['Waistcoat',253,360],
      ['Button',275,391],['Trousers',208,566],['Shoe leather',195,714]];
    text('Sampled colour',1296,y+33,32,ink,'left','Georgia');
    text('sRGB',width-40,y+33,19,red,'right');
    samples.forEach(([name,u,v],i)=>{
      const rgb=face.getImageData(u,v,1,1).data.slice(0,3);
      const hex='#'+Array.from(rgb,b=>b.toString(16).padStart(2,'0')).join('').toUpperCase();
      const sy=y+63+i*82;
      fill(1296,sy,198,70,hex);
      text(name,1520,sy+43,24); text(hex,width-40,sy+43,22,red,'right','monospace');
    });
    text('Joint centres are estimates under the clothes. The figures beside the joint names are distances from the crown in heads.',40,1900,21);
  }

  // Find the figure islands on the neutral background. Group by centroid so
  // a horn, hand or wing crossing a column edge still stays with its owner.
  function figures(img,cols=3,rows=1,grey=false) {
    const w=img.width,h=img.height,n=w*h;
    const temp=canvas(w,h);
    temp.drawImage(img,0,0);
    const pixels=temp.getImageData(0,0,w,h).data;
    const mask=new Uint8Array(n),queue=new Int32Array(n);
    const boxes=Array.from({length:rows*cols},()=>({l:w,r:0,t:h,b:0,area:0}));
    for(let i=0;i<n;i++) {
      const j=i*4;
      if(Math.max(...[0,1,2].map(k=>Math.abs(pixels[j+k]-128)))>20) mask[i]=1;
    }
    if(grey) {
      // A few highlights in the silver lock match the background. Keep tiny
      // enclosed islands solid when tracing the veteran's flat silhouette.
      for(let i=0;i<n;i++) if(mask[i]===0) {
        let end=0;
        function background(j) {
          if(mask[j]===0) { mask[j]=255; queue[end++]=j; }
        }
        background(i);
        for(let k=0;k<end;k++) {
          const j=queue[k],x=j%w;
          if(x) background(j-1);
          if(x<w-1) background(j+1);
          background(j-w); background(j+w);
        }
        if(end<128)for(let k=0;k<end;k++) mask[queue[k]]=1;
      }
    }
    for(let i=0;i<n;i++) {
      if(mask[i]!==1) continue;
      let end=0,sx=0,sy=0;
      function add(j) {
        if(mask[j]===1){ mask[j]=0; queue[end++]=j; }
      }
      add(i);
      for(let k=0;k<end;k++) {
        const j=queue[k],x=j%w;
        sx+=x; sy+=Math.floor(j/w);
        if(x) add(j-1);
        if(x<w-1) add(j+1);
        add(j-w); add(j+w);
      }
      if(end<38)continue;
      const owner=Math.floor(sy*rows/(end*h))*cols+Math.floor(sx*cols/(end*w));
      const box=boxes[owner];
      box.area+=end;
      for(let k=0;k<end;k++) {
        const j=queue[k],x=j%w,y=Math.floor(j/w);
        mask[j]=owner+2;
        box.l=Math.min(box.l,x); box.r=Math.max(box.r,x);
        box.t=Math.min(box.t,y); box.b=Math.max(box.b,y);
      }
    }
    return boxes.map(({l,t,r,b,area},index)=>{
      if(area<n/(cols*rows)*.13 || (b-t)>1.1*h/rows || (r-l)>1.15*w/cols)
        throw Error('Recheck silhouettes '+JSON.stringify(boxes));
      const sprite=canvas(r-l+1,b-t+1);
      const data=sprite.createImageData(r-l+1,b-t+1);
      for(let y=t;y<=b;y++) for(let x=l;x<=r;x++) {
        const j=w*y+x;
        if(mask[j]!==index+2)continue;
        data.data.set(grey?[75,75,81,255]:pixels.subarray(4*j,4*j+4),4*((y-t)*(r-l+1)+x-l));
      }
      sprite.putImageData(data,0,0);
      return sprite.canvas;
    });
  }
  if(letter==='V') {
    const hero=figures(art[0],4,1,true)[2];
    const [squat,guard,beasts,giant]=art.slice(1).map((a,i)=>figures(a,3,i===2?2:1));
    const tones=['#848484','#808080','#848484'];
    const dims=(id,scale)=>sizes[id].map(v=>Math.round(v*scale));
    const info=id=>sizes[id].join(' × ')+' steps';
    // The comparison has exact in-world footprints, including the held gear.
    // The full paintings on disk retain all their original proportions.
    function place(sprite,id,cx,base,scale) {
      const [w,h]=dims(id,scale);
      c.drawImage(sprite,Math.round(cx-w/2),base-h,w,h);
    }
    function pair(sprite,id,at,mid,mult) {
      const [w,h]=dims(id,12/sizes.mara[1]);
      const small=canvas(w,h);
      small.imageSmoothingQuality='high';
      small.drawImage(sprite,0,0,w,h);
      const left=at+21;
      c.imageSmoothingEnabled=false;
      c.drawImage(small.canvas,left,mid-Math.floor(h/2));
      c.drawImage(small.canvas,left+55,mid-Math.floor(h*mult/2),w*mult,h*mult);
      c.imageSmoothingEnabled=true;
      return [w,h];
    }
    function trio(y,boxH,barH,scale,group,id,names) {
      for(let j=0;j<3;j++) {
        const x=40+636*j,bas=y+boxH-24;
        fill(x,y,628,boxH,tones[j]);
        const span=dims('mara',scale)[0]+dims(id,scale)[0]+40;
        const start=x+(628-span)/2;
        place(hero,'mara',start+dims('mara',scale)[0]/2,bas,scale);
        place(group[j],id,start+span-dims(id,scale)[0]/2,bas,scale);
        const bar=y+boxH;
        fill(x,bar,628,barH,slate);
        const [w,h]=pair(group[j],id,x+14,bar+barH/2,4);
        const at=x+(id==='gatekeeper'?258:172);
        text('ABC'[j]+'    '+names[j],at,bar+barH/2-3,24,paper);
        text(w+' × '+h+' px       /       4×',at,bar+barH/2+25,18,pale);
      }
    }
    heading('V1','Squatters',150,info('squatter'));
    trio(170,480,100,220,squat,'squatter',['Shears','Skillet','Spoon thief']);
    heading('V2','Armoured guards',800,info('armour'));
    trio(820,480,100,220,guard,'armour',['Kettle helmet','Empty purse','Clock puncher']);
    heading('V3','Rats, slimes and bats',1450,'Two alternatives per kind');
    ['rat','slime','bat'].forEach((id,j)=>{
      const x=40+636*j,y=1526;
      text(['Rat','Slime','Bat'][j],x,1502,24,red);
      text(info(id),x+619,1502,20,ink,'right');
      fill(x,y,628,348,tones[j]);
      place(hero,'mara',x+314,y+322,150);
      fill(x,y+348,628,102,slate);
      for(let row=0;row<2;row++) {
        const i=row*3+j, at=x+314*row;
        place(beasts[i],id,x+122+384*row,y+(j===2?184:322),150);
        const [w,h]=pair(beasts[i],id,at,y+399,4);
        text('AB'[row]+'   '+['Rust','Helmet','Blue','Trap','Boot','Whiskers'][i],at+126,y+394,21,paper);
        text(w+' × '+h+' px   /   4×',at+126,y+420,17,pale);
      }
    });
    heading('V4','Gatekeepers',2027,info('gatekeeper'));
    trio(2047,630,182,94,giant,'gatekeeper',['Key breaker','Gatehouse','Tea drinker']);
    text('Every dark strip shows the enemy at 12 pixels per veteran, then the same pixels enlarged four times.',40,2915,23);
    text('View at 100%. Each group fits the drawings to the body dimensions above, including carried gear. Scale varies between groups.',40,2953,20);
  }

  if(letter==='W') {
    heading('W1','Passages and fittings',154,'Hatch and door shown shut and open');
    picture(art[0],40,174,1536,1024);
    text('Ladder hooks and shoes    /    Hatch hinges    /    Ceiling plate and chain    /    Door straps    /    Shelf brackets    /    Lever pivot',40,1236,21);
    line(40,1270,width-40,1270);
    heading('W2','Life in the barracks',1318,'Beds, stores and arms');
    picture(art[1],40,1338,1536,1024);
    text('Bunk and ladder    /    Table and bench    /    Banner rod and loops    /    Crate    /    Barrel    /    Chest    /    Polearm rack',40,2408,21);
  }
  if(letter==='X') {
    const notes=['Two rooms across, two storeys high','West end with both landings','Both ledges and the pit'];
    ['Barracks','Clan hall','Boss chamber'].forEach((name,i)=>{
      const y=[175,1160,2580][i], h=i===1?960:640;
      heading('X'+(i+1),name,y-20,notes[i]);
      const [a,guide,check]=art.slice(i*3,i*3+3);
      picture(a,40,y,1920,h);
      const sub=y+h+16;
      picture(guide,40,sub,690,h*690/1920);
      picture(a,760,sub+Math.round(h*105/1920),480,h/4);
      picture(check,1270,sub,690,h*690/1920);
      const yy=sub+Math.round(h*690/1920)+32;
      ['Walkable lines','¼ size','Alignment'].forEach((s,j)=>text(s,[385,1000,1615][j],yy,20,ink,'center'));
    });
    line(40,3526,width-40,3526);
    text('Cyan traces floors, platforms, steps and bridges. Pink marks ladders, hatches and doors. Yellow gives the two body sizes in the pit view.',40,3569,21);
  }
  return c.canvas.toDataURL().split(',')[1];
}
