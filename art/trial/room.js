// Reuse scene.js geometry helpers, PAL and lights. These dressing sections
// follow drawScene, omitting the mock actors and furniture under test.
function dressing(ctx, pixel, on) {
  const style = pixel ? 'pixel' : 'ink', lightOn = on;
  const { shape, line } = makePen(ctx, style, on, new Set()), R = rect;
  // back wall dressing: banner, shelf with jars, pipe, grate
  shape([[176, 104], [222, 104], [222, 196], [199, 178], [176, 196]], PAL.banner, { w: 0.5 });
  shape(ell(199, 138, 9, 9, 8), PAL.gold, { w: 0.2, round: true });
  shape(R(440, 286, 112, 8), PAL.woodDark, { w: 0.4 });
  shape(R(446, 294, 6, 20), PAL.woodDark, { w: 0.2 }); shape(R(540, 294, 6, 20), PAL.woodDark, { w: 0.2 });
  shape([[452, 286], [452, 262], [458, 256], [468, 256], [474, 262], [474, 286]], PAL.jarBlue, { w: 0.4 });
  shape([[482, 286], [482, 270], [500, 270], [500, 286]], PAL.jarRed, { w: 0.4 });
  shape([[510, 286], [510, 258], [516, 250], [524, 250], [530, 258], [530, 286]], PAL.bone, { w: 0.4 });
  line([[430, 78], [900, 78]], PAL.iron, 9); line([[600, 78], [600, 130], [640, 130]], PAL.iron, 9);
  shape(ell(640, 130, 9, 9, 8), PAL.ironLight, { w: 0.3, round: true });
  shape(R(852, 92, 44, 40), lightOn ? PAL.rock : PAL.sky, { w: 0.6, flat: true });
  for (let i = 1; i < 4; i++) line([[852 + i * 11, 92], [852 + i * 11, 132]], PAL.iron, 3.2, { bare: true });
  shape([[18,450],[18,356],[28,338],[50,334],[60,340],[60,450]], PAL.void, {w:0,flat:true});
  // support post
  shape(R(392, 50, 20, 400), PAL.woodDark, { w: 0.8 });
  shape([[392, 86], [362, 50], [378, 50], [392, 68]], PAL.woodDark, { w: 0.6 });
  shape([[412, 86], [442, 50], [426, 50], [412, 68]], PAL.woodDark, { w: 0.6 });
  // hatch and ladder
  shape(R(790, 14, 56, 40), PAL.void, { w: 0, flat: true });
  line([[802, 16], [802, 450]], PAL.woodLight, 6); line([[834, 16], [834, 450]], PAL.woodLight, 6);
  for (let y = 40; y < 446; y += 24) line([[802, y], [834, y]], PAL.woodLight, 5);
  // slabs and the cut walls
  shape(R(0, 450, W, 40), PAL.slab, { w: 0, still: true, round: false, flat: true });
  ctx.fillStyle = PAL.slabTop; ctx.fillRect(0, 450, W, 6);
  ctx.fillStyle = PAL.rock; ctx.fillRect(0, 484, W, 36); ctx.fillRect(0, 0, 790, 50); ctx.fillRect(846, 0, 114, 50); ctx.fillRect(0, 0, 60, 334); ctx.fillRect(900, 0, 60, 450); ctx.fillRect(0, 334, 18, 116);
  ctx.fillStyle = PAL.rockEdge; ctx.fillRect(60, 47, 730, 3); ctx.fillRect(846, 47, 54, 3); ctx.fillRect(57, 50, 3, 284); ctx.fillRect(900, 50, 3, 400); ctx.fillRect(0, 484, W, 3);
  if (style === 'ink') { ctx.strokeStyle = PAL.ink; ctx.lineWidth = 5; ctx.strokeRect(60, 50, 840, 400); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 487); ctx.lineTo(W, 487); ctx.stroke(); }
  // the lantern
  line([[330, 50], [330, 164]], PAL.iron, 3, { bare: true });
  shape([[320, 166], [340, 166], [344, 172], [316, 172]], PAL.iron, { w: 0.6 });
  shape([[318, 172], [342, 172], [338, 196], [322, 196]], lightOn ? PAL.glass : PAL.iron, { w: 0.6 });
  if (lightOn) shape(ell(330, 185, 4, 7, 8), PAL.flame, { w: 0, round: true });
  shape(R(320, 196, 20, 5), PAL.iron, { w: 0.6 });
}


// Cache the mock's light field independently of the room. This lets the
// local page multiply the PNGs without reading a file:// canvas back.
function lightField(pixel, lightOn) {
  if (!pixel) {
    const S = 1, canvas = {width:W,height:H};
    const dark = layer(canvas.width, canvas.height), d = dark.getContext('2d');
    d.setTransform(S, 0, 0, S, 0, 0);
    const L = lightOn ? LANTERN : GRATE, r = lightOn ? L.r : 150;
    d.fillStyle = '#3f4676'; d.fillRect(0, 0, W, H);
    d.fillStyle = lightOn ? '#9a94b4' : '#6c79a6'; wobbleCircle(d, L.x, L.y + 40, r * 0.98, 1); d.fill();
    if (lightOn) { d.fillStyle = '#fff6e6'; wobbleCircle(d, L.x, L.y + 30, r * 0.62, 2); d.fill(); }
    return dark;
  }
  const lw = W/3, lh = Math.ceil(H/3), field = layer(lw,lh);
  const ctx = field.getContext('2d');
  const img = ctx.createImageData(lw,lh), px=img.data;
  const band = [0.34, 0.5, 0.68, 0.86, 1.04], tint = [[0.7, 0.82, 1.3], [0.78, 0.86, 1.2], [0.92, 0.94, 1.04], [1.04, 1, 0.92], [1.1, 1.02, 0.86]];
  const cold = [[0.7, 0.82, 1.3], [0.76, 0.88, 1.28], [0.84, 0.94, 1.22], [0.9, 0.98, 1.18], [0.95, 1, 1.15]];
  for (let y = 0; y < lh; y++) for (let x = 0; x < lw; x++) {

    const i = (y*lw+x)*4;
    const X = x * 3, Y = y * 3; let l = 0.1, t = tint;
    if (lightOn) l += Math.max(0, 1 - Math.hypot(X - LANTERN.x, (Y - LANTERN.y - 20) * 1.1) / (LANTERN.r * 1.2)) * 1.3;
    else { l += Math.max(0, 1 - Math.hypot(X - GRATE.x, Y - GRATE.y) / 330) * 0.62; t = cold; }
    let b = Math.min(4, Math.max(0, Math.floor(l * 5 + (BAYER[(y % 4) * 4 + (x % 4)] / 16 - 0.5) * 0.3)));

    for (let k=0; k<3; k++) px[i+k] = 255*band[b]*t[b][k];
    px[i+3]=255;
  }
  ctx.putImageData(img,0,0);
  return field;
}

async function setup(dir, far) {
  const pixel = dir==='b', unit = pixel ? 3 : 1;
  const assets = ['wall','door','crate','slime','goblin','eye', ...(
    pixel ? ['walk1','walk2','walk3','walk4','idle1','idle2'] :
      ['head','coat','sleeve','hand','pack','boot','thigh','staff'])];
  const s = {};
  await Promise.all(assets.map(async name => {
    const image = s[name] = new Image();
    image.src = dir+'/'+name+'.png';
    await image.decode();
  }));
  const output = document.getElementById(dir).getContext('2d');
  output.imageSmoothingEnabled = !pixel;
  const frame = layer(W/unit,Math.ceil(H/unit)), ctx = frame.getContext('2d');
  const miniature = far.getContext('2d');
  miniature.imageSmoothingQuality = 'high';
  function sprite(c, name, x, bottom) {
    const img=s[name], k=pixel ? 1 : 1/3;
    c.drawImage(img,Math.round(x/unit),Math.round(bottom/unit-img.height*k),img.width*k,img.height*k);
  }
  function stage(on) {
    const set = layer(frame.width,frame.height), c=set.getContext('2d');
    c.fillStyle=PAL.rock;
    c.fillRect(0,0,set.width,set.height);
    c.save();
    c.beginPath();
    c.rect(60/unit,50/unit,840/unit,400/unit);
    c.clip();
    const tw=pixel ? 64 : 192, th=pixel ? 56 : 160;
    for (let y=Math.floor(50/unit); y<450/unit; y+=th)
      for (let x=60/unit; x<900/unit; x+=tw) c.drawImage(s.wall,x,y,tw,th);
    c.restore();
    c.save();
    c.scale(1/unit,1/unit);
    dressing(c,pixel,on);
    c.restore();
    sprite(c,'door',57,450);
    sprite(c,'crate',566,450);
    sprite(c,'slime',432,450);
    sprite(c,'goblin',723,450);
    return {set, lighting:lightField(pixel,on)};
  }
  const sets=[stage(false),stage(true)];
  return (on, seconds) => {
    const {set,lighting}=sets[Number(on)];
    ctx.drawImage(set,0,0);
    // Two six-second traversals with two seconds of rest at each end.
    const local=seconds%8, forward=seconds<8, walking=local>=2;
    const distance=Math.max(0,local-2)*65;
    const x=forward ? 274+distance : 664-distance;
    const cycles=distance/52;
    ctx.save();
    ctx.translate(Math.round(x/unit),450/unit);
    ctx.scale(forward ? 1 : -1,1);
    if (pixel) {
      // Register each frame by the coat centre, independent of stride width.
      const pose=walking ? Math.floor(cycles*4)%4 : Math.floor(local*2)%2+4;
      const img=s[['walk1','walk2','walk3','walk4','idle1','idle2'][pose]];
      ctx.drawImage(img,-[15,13,18,13,13,13][pose],-img.height);
    } else puppet(ctx,s,cycles*2*Math.PI,walking,seconds);
    ctx.restore();
    ctx.globalCompositeOperation='multiply';
    ctx.drawImage(lighting,0,0);
    ctx.globalCompositeOperation='source-over';
    sprite(ctx,'eye',723,450);
    if (on) {
      ctx.save();
      ctx.scale(1/unit,1/unit);
      ctx.fillStyle=PAL.flame;
      ctx.beginPath();
      ctx.ellipse(330,185,4,7,0,0,7);
      ctx.fill();
      if (!pixel) {
        const glow=ctx.createRadialGradient(330,185,2,330,185,92);
        glow.addColorStop(0,'#ffd98a99');
        glow.addColorStop(1,'#ffd98a00');
        ctx.fillStyle=glow;
        ctx.fillRect(238,93,184,184);
      }
      ctx.restore();
    }
    output.drawImage(frame,0,0,W,frame.height*unit);
    miniature.drawImage(output.canvas,0,0,W/5,H/5);
  };
}

async function start() {
  const [lit,unlit,play,size]=document.querySelectorAll('button');
  size.onclick=()=>{
    const stacked=document.getElementById('rooms').classList.toggle('stacked');
    size.setAttribute('aria-pressed',String(stacked));
  };
  const slider=document.querySelector('input');
  const strips=document.querySelectorAll('#far canvas');
  const rooms=await Promise.all([setup('a',strips[0]),setup('b',strips[1])]);
  let on=true, seconds=0, last=performance.now(), running=true;
  function draw() {
    for (const render of rooms) render(on,seconds);
    slider.value=seconds;
  }
  function light(value) {
    on=value;
    lit.setAttribute('aria-pressed',String(on));
    unlit.setAttribute('aria-pressed',String(!on));
    draw();
  }
  function run(value) {
    running=value;
    play.textContent=running ? 'Pause' : 'Play';
  }
  lit.onclick=()=>light(true);
  unlit.onclick=()=>light(false);
  play.onclick=()=>run(!running);
  slider.oninput=()=>{
    run(false);
    seconds=Number(slider.value)%16;
    draw();
  };
  function tick(now) {
    if (running) {
      seconds=(seconds+Math.min(100,now-last)/1000)%16;
      draw();
    }
    last=now;
    requestAnimationFrame(tick);
  }
  draw();
  document.body.dataset.ready='true';
  requestAnimationFrame(tick);
}
start();

