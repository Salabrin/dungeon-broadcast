const $=selector=>document.querySelector(selector);
function layer(w,h) {
  const canvas=document.createElement('canvas');
  canvas.width=w; canvas.height=h;
  return canvas.getContext('2d');
}
function paintHall(img,on) {
  const c=layer(960,520);
  c.drawImage(img,0,0,960,520);
  c.fillStyle=on?'#11172740':'#11172ba0';
  c.fillRect(0,0,960,520);
  c.save();
  c.beginPath(); c.rect(0,0,960,402); c.clip();
  c.fillStyle=on?'#b9dfff20':'#b9dfff50';
  c.beginPath(); c.moveTo(890,100); c.lineTo(930,100);
  c.lineTo(760,402); c.lineTo(590,402); c.fill();
  if(on) {
    const glow=c.createRadialGradient(250,283,4,250,283,257);
    glow.addColorStop(0,'#ffc36ca0'); glow.addColorStop(1,'#ffbb6000');
    c.fillStyle=glow; c.fillRect(0,0,960,520);
    c.fillStyle='#ffe7a8'; c.fillRect(244,278,12,11);
  }
  c.restore();
  return c.canvas;
}

// Dilate only the assembled alpha. No source part receives a stroke.
function ink(c,raw,atlas,p) {
  raw.clearRect(0,0,512,544);
  raw.save(); raw.translate(0,32);
  assemble(raw,atlas,p);
  raw.restore();
  c.clearRect(0,0,512,544);
  for(let i=0;i<16;i++) {
    const a=i*tau/16;
    c.drawImage(raw.canvas,Math.round(6*Math.cos(a)),Math.round(6*Math.sin(a)));
  }
  c.globalCompositeOperation='source-in';
  c.fillStyle='#141522'; c.fillRect(0,0,512,544);
  c.globalCompositeOperation='source-over';
  c.drawImage(raw.canvas,0,0);
}

async function start() {
  const names=['Mara','Goblin guard','Armoured guard'];
  const ids=Object.keys(checks), images={};
  await Promise.all(['hall','lit','unlit','slime',...ids,...ids.map(id=>id+'-small')].map(async id=>{
    const img=images[id]=new Image();
    img.src=(id==='hall'?'source/':'built/')+id+'.png';
    await img.decode();
  }));
  const cards=ids.map((id,i)=>{
    const card=document.createElement('article');
    card.innerHTML='<canvas width="512" height="512"></canvas><div><h3>'+names[i]+'</h3><output>'+
      (checks[id].rate*100).toFixed(3)+'%</output></div>';
    $('#people').append(card);
    return card.firstChild.getContext('2d');
  });
  const a=$('#a').getContext('2d'), d=$('#d').getContext('2d');
  const sets=[paintHall(images.hall,false),paintHall(images.hall,true)];
  const raw=layer(512,544), sprite=layer(512,544);
  const slider=$('input');
  let time=0, on=true, playing=true, bind=false, prev=performance.now();
  function render() {
    const {p,walk,direction,offset}=animate(time);
    a.drawImage(sets[+on],0,0);
    d.drawImage(images[on?'lit':'unlit'],0,0);
    d.drawImage(images.slime,125,151);
    ids.forEach((id,i)=>{
      const x=480+(i-1)*227+offset*0.274;
      ink(sprite,raw,images[id],p);
      a.save();
      a.translate(x,395); a.scale(direction*0.274,0.274);
      a.drawImage(sprite.canvas,-226,-494);
      a.restore();
      d.save(); d.translate(Math.round(x*0.4),158); d.scale(direction,1);
      tiny(d,images[id+'-small'],p);
      d.restore();
      if(bind) ink(sprite,raw,images[id],bindPose());
      const card=cards[i];
      card.clearRect(0,0,512,512);
      card.save();
      card.translate(256,256); card.scale(0.91,0.91); card.translate(-256,-256);
      if(!bind) {
        card.translate(256,0); card.scale(direction,1); card.translate(-226,0);
      }
      card.drawImage(sprite.canvas,0,-32);
      card.restore();
    });
    if(!on) {
      a.fillStyle='#101a3b49'; a.fillRect(0,0,960,520);
    }
    slider.value=time;
    $('#phase').textContent=walk?'Walk':'Idle';
  }
  function light(value) {
    on=value;
    $('#lit').setAttribute('aria-pressed',on);
    $('#unlit').setAttribute('aria-pressed',!on);
    render();
  }
  $('#lit').onclick=()=>light(true);
  $('#unlit').onclick=()=>light(false);
  function run(value) {
    playing=value; $('#play').textContent=value?'Pause':'Play';
  }
  $('#play').onclick=()=>run(!playing);
  $('#bind').onclick=()=>{
    bind=!bind; $('#bind').setAttribute('aria-pressed',bind);
    $('#bind').textContent=bind?'Show motion':'Show start pose';
    render();
  };
  slider.oninput=()=>{ run(false); time=+slider.value; render(); };
  const zoom=document.querySelectorAll('#rooms button');
  for(const button of zoom) button.onclick=()=>{
    const scale=parseInt(button.textContent);
    for(const other of zoom) other.setAttribute('aria-pressed',other===button);
    $('#rooms').classList.toggle('wide',scale!==1);
    $('#d').style.width=384*scale+'px';
    $('#d').parentElement.scrollLeft=0;
  };
  function tick(now) {
    if(playing) {
      time=(time+Math.min(100,now-prev)/1000)%12;
      render();
    }
    prev=now;
    requestAnimationFrame(tick);
  }
  render(); document.body.dataset.ready='true'; requestAnimationFrame(tick);
}
start();
