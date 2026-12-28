// Grey-box mock of the player's screen. Nothing here is the game's rules: it only makes the moments operable.
const $=id=>document.getElementById(id);
const stage=$('stage'), scene=$('scene'), world=$('world');
const NS='http://www.w3.org/2000/svg';
const el=(n,a={},t)=>{const e=document.createElementNS(NS,n);for(const k in a)e.setAttribute(k,a[k]);if(t!=null)e.textContent=t;return e;};

// ---- the floor: three storeys of large rooms -------------------------------------------------
const H=420, GAP=40, rows=[[700,520,900,640],[520,820,620,800],[900,520,700,640]];
const names=[['Store room','Wash house','Great hall','Armoury'],['Lift landing','Bunk room','Pantry','Cistern'],['Boiler room','Coal hole','Workshop','Gate room']];
const rooms=[];
rows.forEach((ws,r)=>{let x=0;ws.forEach((w,c)=>{rooms.push({id:rooms.length,r,c,x,y:r*(H+GAP),w,h:H,name:names[r][c],state:'unknown',things:[]});x+=w+GAP;});});
const R=(r,c)=>rooms.find(o=>o.r===r&&o.c===c);
R(1,0).state='cleared';R(1,1).state='cleared';R(0,0).state='seen';R(1,2).state='seen';R(2,0).state='seen';
R(1,0).things.push({kind:'lift',x:80,label:'The lift she came down in'});
R(1,1).things.push({kind:'bed',x:200,label:'Bunks'},{kind:'crate',x:520,label:'A crate, not searched'},{kind:'barrel',x:660,label:'A barrel, searched'});
R(1,2).things.push({kind:'foe',x:360,label:'Something moves in here',lvl:'2'},{kind:'crate',x:140,label:'A crate'});
R(0,0).things.push({kind:'crate',x:300,label:'A crate'},{kind:'sack',x:520,label:'A sack'});
R(2,0).things.push({kind:'foe',x:600,label:'Two shapes by the boiler',lvl:'1–3'},{kind:'barrel',x:240,label:'A barrel'});
R(1,2).barricade=true;
const doors=[];
rooms.forEach(a=>{const b=R(a.r,a.c+1);if(b)doors.push({a:a.id,b:b.id,x:a.x+a.w,y:a.y+a.h-150,open:a.r===1&&a.c===0});});
const ladders=[{x:R(1,1).x+90,r0:0},{x:R(1,0).x+400,r0:1},{x:R(1,3).x+300,r0:0},{x:R(1,2).x+500,r0:1}];
const WORLD={w:rooms.reduce((m,o)=>Math.max(m,o.x+o.w),0),h:3*H+2*GAP};

// ---- state ------------------------------------------------------------------------------------
const S={dev:false,layout:'A',size:'desk',paused:false,speed:1,follow:true,aim:false,fog:true,free:false,
  cam:{x:0,y:0,z:.62},t:0,
  hero:{room:R(1,1).id,x:R(1,1).x+340,y:0,hp:38,hpMax:38,st:100,xp:6,sup:2,uses:3},
  act:{type:'idle'},viewers:101,vhist:[],hist:[],cleared:2};
const hero=S.hero;
const floorY=o=>o.y+o.h-12;
hero.y=floorY(rooms[hero.room]);
try{const p=JSON.parse(localStorage.getItem('screen-mock-v1')||'{}');if('ABC'.includes(p.layout||'A'))S.layout=p.layout||'A';if(p.size==='phone')S.size='phone';}catch{}

// ---- drawing ----------------------------------------------------------------------------------
function drawWorld(){
  world.replaceChildren();
  world.append(el('rect',{x:-600,y:-500,width:WORLD.w+1200,height:WORLD.h+1000,fill:'#141516'}));
  for(const o of rooms){
    const known=o.state!=='unknown'||!S.fog;
    const g=el('g',{class:'room','data-room':o.id});
    g.append(el('rect',{x:o.x,y:o.y,width:o.w,height:o.h,fill:!known?'#1b1c1e':o.state==='cleared'?'#3b3f44':'#2c2f33',stroke:'#55595f','stroke-width':3}));
    if(known){
      g.append(el('rect',{x:o.x,y:o.y+o.h-12,width:o.w,height:12,fill:'#5d636a'}));
      for(const th of o.things) g.append(thing(o,th));
      if(o.camp) g.append(el('path',{d:`M${o.x+o.w/2-50} ${floorY(o)} l50 -70 l50 70 z`,fill:'#6f8f77',class:'thing','data-tip':'Camp'}));
    }
    if(o.id===hero.room&&S.act.type!=='walk') g.append(el('rect',{x:o.x+5,y:o.y+5,width:o.w-10,height:o.h-10,fill:'none',stroke:'#e8b84a','stroke-width':3,'pointer-events':'none'}));
    world.append(g);
  }
  for(const l of ladders){const y0=l.r0*(H+GAP)+H-12;const g=el('g',{'pointer-events':'none'});
    g.append(el('rect',{x:l.x,y:y0-40,width:46,height:GAP+H+40-150,fill:'none',stroke:'#7b8289','stroke-width':5,'stroke-dasharray':'2 22'}),el('rect',{x:l.x,y:y0,width:46,height:GAP+12,fill:'#141516'}));world.append(g);}
  for(const [i,d] of doors.entries()){
    const g=el('g',{class:'door','data-door':i});
    g.append(el('rect',{x:d.x-4,y:d.y,width:GAP+8,height:138,fill:d.open?'#141516':'#6b5f4d',stroke:'#8a8f96','stroke-width':3}));
    if(rooms[d.b].barricade&&!d.open) g.append(el('path',{d:`M${d.x-10} ${d.y+30} h${GAP+20} M${d.x-10} ${d.y+80} h${GAP+20}`,stroke:'#a58d5e','stroke-width':10}));
    world.append(g);
  }
  const m=el('g',{id:'heroG',transform:`translate(${hero.x} ${hero.y})`,'pointer-events':'none'});
  m.append(el('circle',{cx:0,cy:-118,r:20,fill:'#d9dde1'}),el('rect',{x:-24,y:-96,width:48,height:60,rx:8,fill:'#b6bcc2'}),el('rect',{x:-20,y:-36,width:16,height:36,fill:'#8f959b'}),el('rect',{x:4,y:-36,width:16,height:36,fill:'#8f959b'}));
  world.append(m);
}
function thing(o,th){
  const x=o.x+th.x,y=floorY(o);let n;
  if(th.kind==='crate') n=el('rect',{x:x-32,y:y-64,width:64,height:64,fill:'#7a756b',stroke:'#a39d90','stroke-width':3});
  else if(th.kind==='barrel') n=el('rect',{x:x-26,y:y-80,width:52,height:80,rx:16,fill:'#6d6a66',stroke:'#98948d','stroke-width':3});
  else if(th.kind==='sack') n=el('path',{d:`M${x-30} ${y} q30 -90 60 0 z`,fill:'#77726a'});
  else if(th.kind==='bed') n=el('rect',{x:x-110,y:y-70,width:220,height:70,fill:'#50555b',stroke:'#7b8289','stroke-width':3});
  else if(th.kind==='lift') n=el('rect',{x:x-60,y:y-260,width:120,height:260,fill:'#25272a',stroke:'#7b8289','stroke-width':4});
  else {n=el('g');n.append(el('ellipse',{cx:x,cy:y-50,rx:44,ry:50,fill:'#8a5f58'}),el('rect',{x:x-30,y:y-142,width:60,height:30,rx:4,fill:'#111'}),el('text',{x,y:y-120,'text-anchor':'middle',fill:'#e8eaec','font-size':22,'font-weight':700},th.lvl));}
  n.setAttribute('class','thing');n.setAttribute('data-tip',th.label);if(th.kind!=='foe'&&th.kind!=='lift'&&th.kind!=='bed')n.setAttribute('data-search',o.id);
  return n;
}
function applyCam(){world.setAttribute('transform',`translate(${-S.cam.x*S.cam.z+vw()/2} ${-S.cam.y*S.cam.z+vh()/2}) scale(${S.cam.z})`);}
const vw=()=>scene.clientWidth, vh=()=>scene.clientHeight;
const toScreen=(x,y)=>[(x-S.cam.x)*S.cam.z+vw()/2,(y-S.cam.y)*S.cam.z+vh()/2];

// ---- what she is doing -------------------------------------------------------------------------
const secs=n=>Math.max(0,Math.ceil(n))+' s';
function doingText(){
  const a=S.act, tired=hero.st<25?'Tired':'', hurt=hero.hp<hero.hpMax*.4?'Hurt':'';
  const state=[tired,hurt].filter(Boolean).join(' · ');
  const line={idle:'Waiting',walk:()=>'Walking to the '+rooms[a.to].name.toLowerCase()+' · '+secs(a.left),search:()=>'Searching a crate · '+secs(a.left),
    rest:'Resting',camp:()=>'Making camp · '+secs(a.left),fight:'Fighting a cellar rat',ko:()=>'Out cold · wakes in '+secs(a.left),open:()=>'Opening a door · '+secs(a.left),dig:()=>'Knocking through a wall · '+secs(a.left)}[a.type];
  return [typeof line==='function'?line():line,state];
}
function refresh(){
  const [line,state]=doingText();
  $('doing').innerHTML=line+(state?`<small>${state}</small>`:'');
  $('doing').classList.toggle('badstate',S.act.type==='ko'||S.act.type==='fight');
  $('stop').hidden=['idle','ko','fight'].includes(S.act.type);
  $('hp').firstChild.style.width=100*hero.hp/hero.hpMax+'%';$('hp').title='Health '+Math.round(hero.hp)+' of '+hero.hpMax;
  $('st').firstChild.style.width=hero.st+'%';$('st').title='Stamina '+Math.round(hero.st)+' of 100';
  $('xp').firstChild.style.width=100*hero.xp/40+'%';$('xp').title='Experience '+hero.xp+' of 40';
  $('sup').textContent=hero.sup;$('uses').textContent=hero.uses;$('tool').hidden=hero.uses<=0;
  $('rooms').textContent=S.cleared+' of '+rooms.length+' rooms';
  $('vcount').textContent=Math.round(S.viewers);
  $('pause').setAttribute('aria-pressed',S.paused);$('pausedtag').style.display=S.paused?'block':'none';
  $('follow').setAttribute('aria-pressed',S.follow);
  $('aimbar').style.display=S.aim?'block':'none';scene.classList.toggle('aim',S.aim);
  $('clock').textContent=Math.floor(S.t/60)+':'+String(Math.floor(S.t%60)).padStart(2,'0');
}
function note(text){S.hist.unshift(text);S.hist.length=Math.min(S.hist.length,30);$('history').innerHTML=S.hist.map(t=>`<li>${t}</li>`).join('');}
function setAct(a){S.act=a;drawWorld();refresh();}

// ---- alerts -------------------------------------------------------------------------------------
function alertUser(text,{urgent=false,action,label}={}){
  note(text);
  const d=document.createElement('div');d.className='alert'+(urgent?' urgent':'');
  d.innerHTML=`<span>${text}</span>`;
  if(action){const b=document.createElement('button');b.textContent=label;b.onclick=()=>{action();d.remove();};d.append(b);}
  const x=document.createElement('button');x.className='x';x.textContent='×';x.title='Dismiss';x.onclick=()=>d.remove();d.append(x);
  $('alerts').prepend(d);while($('alerts').children.length>4)$('alerts').lastChild.remove();
  if(!urgent&&!action)setTimeout(()=>d.remove(),9000);
}
function lookAt(o){S.follow=false;S.cam.x=o.x+o.w/2;S.cam.y=o.y+o.h/2;applyCam();refresh();}

// ---- orders (mock) -------------------------------------------------------------------------------
function go(o,then){closePop();const from=rooms[hero.room];const tx=Math.min(o.x+o.w-120,Math.max(o.x+120,hero.x)),ty=floorY(o);
  const dist=Math.abs(tx-hero.x)+Math.abs(ty-hero.y)*1.5+(o.id!==from.id?400:0);
  setAct({type:'walk',to:o.id,x0:hero.x,y0:hero.y,x1:o.id===from.id?tx:o.x+o.w/2,y1:ty,dur:dist/260,left:dist/260,then});}
function arrive(o){hero.room=o.id;if(o.state!=='cleared'){o.state='cleared';S.cleared++;hero.xp=Math.min(40,hero.xp+8);note('Mara cleared the '+o.name.toLowerCase()+'.');}}
function tick(dt){
  S.t+=dt;const a=S.act;
  if('left' in a){a.left-=dt;
    if(a.type==='walk'){const k=1-Math.max(0,a.left)/a.dur;hero.x=a.x0+(a.x1-a.x0)*k;hero.y=a.y0+(a.y1-a.y0)*k;hero.st=Math.max(0,hero.st-dt*2.2);$('heroG').setAttribute('transform',`translate(${hero.x} ${hero.y})`);}
    if(a.left<=0){
      if(a.type==='walk'){arrive(rooms[a.to]);const then=a.then;setAct({type:'idle'});then&&then();}
      else if(a.type==='search'){hero.sup++;alertUser('Mara found a crate of supplies.');setAct({type:'idle'});}
      else if(a.type==='camp'){rooms[hero.room].camp=true;hero.sup-=2;note('Mara made camp.');setAct({type:'rest'});}
      else if(a.type==='ko'){hero.hp=10;setAct({type:'rest'});}
      else if(a.type==='open'){doors[a.door].open=true;const d=doors[a.door];const o=rooms[d.a].id===hero.room?rooms[d.b]:rooms[d.a];if(o.state==='unknown')o.state='seen';setAct({type:'idle'});}
      else if(a.type==='dig'){hero.uses--;S.viewers+=30;alertUser('Mara knocked through a wall. The audience liked that.');setAct({type:'idle'});}
    }
  }
  if(a.type==='rest'){hero.st=Math.min(100,hero.st+dt*(rooms[hero.room].camp?9:4));hero.hp=Math.min(hero.hpMax,hero.hp+dt*(rooms[hero.room].camp?1.5:.4));}
  if(a.type==='fight'){hero.hp-=dt*2.4;a.foe-=dt*3;hero.st=Math.max(0,hero.st-dt*3);S.viewers+=dt*4;
    if(hero.hp<=6){hero.hp=1;S.viewers-=20;alertUser('Mara is knocked out.',{urgent:true,action:()=>{S.follow=true;},label:'Show me'});setAct({type:'ko',left:12});}
    else if(a.foe<=0){hero.xp=Math.min(40,hero.xp+10);note('Mara beat the cellar rat.');setAct({type:'idle'});}}
  S.viewers=Math.max(20,S.viewers+(Math.sin(S.t/7)*.6-.05)*dt);
  if(S.follow&&!S.free){S.cam.x+=(hero.x-S.cam.x)*Math.min(1,dt*3);S.cam.y+=(hero.y-150-S.cam.y)*Math.min(1,dt*3);applyCam();}
  if(Math.floor(S.t)!==Math.floor(S.t-dt)){if(Math.floor(S.t)%15===0){S.vhist.unshift(Math.round(S.viewers)+' viewers at '+$('clock').textContent);S.vhist.length=Math.min(8,S.vhist.length);}refresh();}
  else if('left' in a) refresh();
}
let last=performance.now();
function frame(now){const dt=Math.min(.1,(now-last)/1000);last=now;if(!S.paused&&!document.querySelector('.win.on'))tick(dt*S.speed);requestAnimationFrame(frame);}

// ---- choices on a place -------------------------------------------------------------------------
const pop=$('pop');
function closePop(){pop.style.display='none';}
function openPop(title,items,sx,sy){
  pop.innerHTML=`<div class="t">${title}</div>`;
  for(const [label,cost,fn,off] of items){const b=document.createElement('button');b.innerHTML=`<span>${label}</span><small>${cost||''}</small>`;b.disabled=!!off;b.onclick=()=>{closePop();fn();};pop.append(b);}
  pop.style.display='flex';tip.style.display='none';
  const r=scene.getBoundingClientRect(),k=r.width/scene.clientWidth;
  pop.style.left=Math.max(6,Math.min(stage.clientWidth-pop.offsetWidth-6,sx/k+10))+'px';
  pop.style.top=Math.max(6,Math.min(stage.clientHeight-pop.offsetHeight-6,sy/k-10))+'px';
}
function roomChoices(o,sx,sy){
  const here=o.id===hero.room, busy=S.act.type==='ko';
  if(S.act.type==='fight'){openPop(o.name,[['Retreat here','',()=>{note('Mara backs out of the fight.');go(o);},o.state!=='cleared'||here]],sx,sy);return;}
  if(here) openPop(o.name+' · she is here',[['Rest','',()=>setAct({type:'rest'}),busy],['Make camp','2 crates',()=>setAct({type:'camp',left:8}),busy||hero.sup<2||o.camp]],sx,sy);
  else if(o.state==='unknown'&&S.fog) openPop('Not seen yet',[['Go in blind','',()=>go(o),busy]],sx,sy);
  else openPop(o.name+(o.state==='seen'?' · seen, not cleared':''),[['Go here','',()=>go(o),busy],['Scout it first','6 stamina',()=>{hero.st=Math.max(0,hero.st-6);o.state=o.state==='unknown'?'seen':o.state;alertUser('Mara scouted the '+o.name.toLowerCase()+'.');drawWorld();refresh();},busy||o.state==='cleared']],sx,sy);
}
function doorChoices(i,sx,sy){const d=doors[i],near=[d.a,d.b].includes(hero.room);
  openPop(d.open?'An open door':rooms[d.b].barricade?'A barricaded door':'A shut door',d.open?[['Close it','',()=>{d.open=false;drawWorld();},!near]]:
    [['Open it','',()=>setAct({type:'open',door:i,left:2}),!near],['Listen at it','3 stamina',()=>alertUser('Mara hears scratching behind the door.'),!near]],sx,sy);}

// ---- pointer on the scene ------------------------------------------------------------------------
let drag=null;const tip=$('tip');
const local=e=>{const r=scene.getBoundingClientRect(),k=r.width/scene.clientWidth;return [(e.clientX-r.left)/k,(e.clientY-r.top)/k,k];};
scene.addEventListener('pointerdown',e=>{closePop();drag={x:e.clientX,y:e.clientY,cx:S.cam.x,cy:S.cam.y,moved:false,target:e.target};scene.setPointerCapture(e.pointerId);});
scene.addEventListener('pointermove',e=>{
  if(pop.style.display==='flex'){tip.style.display='none';return;}
  if(drag){const k=local(e)[2];const dx=(e.clientX-drag.x)/k,dy=(e.clientY-drag.y)/k;if(Math.abs(dx)+Math.abs(dy)>5){drag.moved=true;S.follow=false;scene.classList.add('drag');S.cam.x=drag.cx-dx/S.cam.z;S.cam.y=drag.cy-dy/S.cam.z;applyCam();refresh();tip.style.display='none';}return;}
  const t=e.target.closest?.('.thing,.door,.room');let text='';
  if(t?.classList.contains('thing'))text=t.dataset.tip;
  else if(t?.classList.contains('door'))text=doors[t.dataset.door].open?'An open door':'A shut door';
  else if(t){const o=rooms[t.dataset.room];text=o.state==='unknown'&&S.fog?'Not seen yet':o.name+(o.state==='cleared'?' · cleared':' · seen, not cleared');}
  if(S.layout==='C'&&S.size==='desk'){$('hoverpanel').innerHTML=text?`<b>${text}</b><p class="muted" style="margin:6px 0 0">In this layout the words about whatever is under the pointer are read here, in one fixed place.</p>`:'<span class="muted">Point at a thing or a room to read about it here.</span>';tip.style.display='none';}
  else if(text&&e.pointerType==='mouse'){const [x,y]=local(e);const r=scene.getBoundingClientRect(),sr=stage.getBoundingClientRect();tip.textContent=text;tip.style.display='block';tip.style.left=x+(r.left-sr.left)/local(e)[2]+14+'px';tip.style.top=y+16+'px';}
  else tip.style.display='none';
});
scene.addEventListener('pointerleave',()=>tip.style.display='none');
scene.addEventListener('pointerup',e=>{
  const d=drag;drag=null;scene.classList.remove('drag');if(!d||d.moved)return;
  const [sx,sy]=local(e);const t=d.target.closest?.('.thing,.door,.room');if(!t)return;
  if(S.aim){S.aim=false;if(t.classList.contains('room')||t.classList.contains('door')){note('Mara starts on a wall.');setAct({type:'dig',left:6});}else refresh();return;}
  if(t.classList.contains('door'))return doorChoices(+t.dataset.door,sx,sy);
  if(t.dataset.search!=null){const o=rooms[t.dataset.search];
    return openPop(t.dataset.tip,[['Search it','',()=>{const s=()=>setAct({type:'search',left:5});o.id===hero.room?s():go(o,s);},S.act.type==='ko'||S.act.type==='fight']],sx,sy);}
  roomChoices(rooms[t.closest('.room').dataset.room],sx,sy);
});
scene.addEventListener('wheel',e=>{e.preventDefault();zoom(e.deltaY<0?1.12:1/1.12);},{passive:false});
function zoom(f){S.cam.z=Math.max(.2,Math.min(1.3,S.cam.z*f));applyCam();closePop();}

// ---- controls --------------------------------------------------------------------------------------
const win=id=>{closePop();document.querySelectorAll('.win.on').forEach(w=>w.classList.remove('on'));if(id)$(id).classList.add('on');};
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>win());
document.querySelectorAll('.win').forEach(w=>w.addEventListener('pointerdown',e=>{if(e.target===w)win();}));
function tab(n){$('tPack').hidden=n!=='pack';$('tSheet').hidden=n!=='sheet';document.querySelectorAll('[data-tab]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tab===n));}
document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>tab(b.dataset.tab));
$('packgrid').innerHTML='<i></i>'.repeat(48);
$('bpack').onclick=$('portrait').onclick=()=>{tab('pack');win('wPack');};
$('bsheet').onclick=()=>{tab('sheet');win('wPack');};
$('menu').onclick=()=>{refresh();win('wMenu');};$('floorchip').onclick=()=>{refresh();win('wMenu');};
$('viewers').onclick=()=>{$('vhist').innerHTML=(S.vhist.length?S.vhist:['Nothing yet. A line is added every 15 seconds.']).map(t=>`<li>${t}</li>`).join('');win('wViewers');};
$('pause').onclick=()=>{S.paused=!S.paused;refresh();};
$('zin').onclick=()=>zoom(1.2);$('zout').onclick=()=>zoom(1/1.2);
$('follow').onclick=()=>{S.follow=true;refresh();};
$('stop').onclick=()=>{note('Mara stops.');setAct({type:'idle'});};
$('tool').onclick=()=>{S.aim=!S.aim;refresh();};
const dev=()=>{S.dev=!S.dev;$('devstrip').classList.toggle('on',S.dev);stage.classList.toggle('dev',S.dev);};
$('devmark').onclick=dev;
document.querySelectorAll('[data-speed]').forEach(b=>b.onclick=()=>{S.speed=+b.dataset.speed;document.querySelectorAll('[data-speed]').forEach(x=>x.setAttribute('aria-pressed',x===b));});
$('dFog').onclick=()=>{S.fog=!S.fog;$('dFog').setAttribute('aria-pressed',S.fog);drawWorld();};
$('dFree').onclick=()=>{S.free=!S.free;$('dFree').setAttribute('aria-pressed',S.free);};
$('dWhole').onclick=()=>{S.follow=false;S.cam.z=Math.min(vw()/(WORLD.w+200),vh()/(WORLD.h+200));S.cam.x=WORLD.w/2;S.cam.y=WORLD.h/2;applyCam();refresh();};
$('dWork').onclick=()=>win('wWork');
$('newfloor').onclick=$('next').onclick=()=>location.reload();
addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key.toLowerCase();
  if(k==='escape'){if(document.querySelector('.win.on'))win();else if(pop.style.display==='flex')closePop();else if(S.aim){S.aim=false;refresh();}return;}
  if(k==='`'){dev();return;}
  if(document.querySelector('.win.on'))return;
  if(k===' '&&!(e.target instanceof HTMLButtonElement)){e.preventDefault();S.paused=!S.paused;refresh();}
  else if(k==='i'){tab('pack');win('wPack');}
  else if(k==='p'&&hero.uses>0){S.aim=!S.aim;refresh();}
  else if(k==='c'){const o=rooms[hero.room];const [x,y]=toScreen(hero.x,hero.y-160);S.act.type==='walk'||roomChoices(o,x,y);}
  else if(k==='+'||k==='=')zoom(1.2);else if(k==='-')zoom(1/1.2);
});

// ---- moments ----------------------------------------------------------------------------------------
const moments={
  fight(){win();if(S.act.type==='ko')return;S.follow=true;alertUser('A cellar rat catches Mara.',{urgent:true,action:()=>{S.follow=true;refresh();},label:'Show me'});setAct({type:'fight',foe:18});},
  tired(){win();hero.st=14;alertUser('Mara is tired. She walks slowly until she rests.');refresh();},
  gift(){alertUser('A gift arrived from the audience.',{action:()=>win('wGift'),label:'Open'});},
  breach(){const o=R(1,2);alertUser('A hunter is at the pantry barricade.',{urgent:true,action:()=>lookAt(o),label:'Show me'});},
  ko(){win();hero.hp=1;S.viewers=Math.max(20,S.viewers-20);alertUser('Mara is knocked out.',{urgent:true,action:()=>{S.follow=true;refresh();},label:'Show me'});setAct({type:'ko',left:12});},
  end(){win('wEnd');},
  back(){win('wBack');},
};
document.querySelectorAll('[data-moment]').forEach(b=>b.onclick=()=>moments[b.dataset.moment]());

// ---- layout and size ---------------------------------------------------------------------------------
const NOTES={
 A:['A · Corners','After This War of Mine and Sheltered. The scene runs to every edge.',['Top left: the floor and its progress; under it pause, zoom, follow, menu','Top right: viewers, with alerts stacking under them','Bottom right: Mara, what she is doing, her bars, supplies, her tool, the pack','Risk: little room once there are several parties']],
 B:['B · Bottom strip','After Craft The World and RimWorld. Everything about Mara is one strip along the bottom.',['Same top corners as A','Bottom: portrait, what she is doing with Stop beside it, bars, supplies and tool, pack and sheet','Grows sideways when parties arrive','Risk: costs height on a wide, low dungeon']],
 C:['C · Slim column','After Loop Hero, closest to today. One column on the right, no top bar.',['Column: floor, viewers, Mara, then a fixed place for words about whatever is pointed at','Pause, zoom and follow float over the map, top left; alerts under them','Risk: the column is mostly empty at rest, and it has no phone form: on a phone it folds to the same strip as B']],
};
const SHARED=['In every layout','Press a room, a door or a crate for its choices: Go, Scout, Search, Open, Rest, Make camp (press the room she is in, or C). Press her tool, or P, to aim the pickaxe. Space pauses. Drag to pan, wheel or + and − to zoom, ◎ follows her again.',['The log is gone from the screen: ≡ or the floor chip opens the history and the clock','Backquote or the small "dev" mark, bottom left, shows the strip with speeds, New floor and the dev tools','Numbers on her bars appear on hover']];
function layout(){
  stage.className=S.layout+(S.size==='phone'?' phone':'')+(S.dev?' dev':'');
  document.querySelectorAll('[data-layout]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.layout===S.layout));
  document.querySelectorAll('[data-size]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.size===S.size));
  const sw=S.size==='phone'?390:1440, avail=document.documentElement.clientWidth-32;
  const k=Math.min(1,avail/sw);$('scaler').style.transform=`scale(${k})`;$('scaler').style.width=sw+'px';$('scaler').style.height=(S.size==='phone'?780:810)*k+2+'px';$('fit').style.height=(S.size==='phone'?780:810)*k+16+'px';
  $('scaler').style.marginLeft=Math.max(0,(avail-sw*k)/2)+'px';$('fit').style.justifyContent='flex-start';
  if(S.size==='phone')S.cam.z=Math.min(S.cam.z,.5);
  $('notes').innerHTML=[NOTES[S.layout],SHARED].map(([h,p,l])=>`<div><h3>${h}</h3><p>${p}</p><ul style="margin-top:6px">${l.map(x=>`<li>${x}</li>`).join('')}</ul></div>`).join('');
  try{localStorage.setItem('screen-mock-v1',JSON.stringify({layout:S.layout,size:S.size}));}catch{}
  closePop();applyCam();
}
document.querySelectorAll('[data-layout]').forEach(b=>b.onclick=()=>{S.layout=b.dataset.layout;layout();});
document.querySelectorAll('[data-size]').forEach(b=>b.onclick=()=>{S.size=b.dataset.size;layout();});
addEventListener('resize',layout);

S.cam.x=hero.x;S.cam.y=hero.y-150;
note('Mara steps out of the lift into the Undercroft.');
drawWorld();layout();refresh();requestAnimationFrame(frame);
