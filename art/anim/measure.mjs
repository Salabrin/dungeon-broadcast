// node art/anim/measure.mjs  •  Exercise the exact solver in the offline page.
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
const html = readFileSync(new URL('bench.html', import.meta.url), 'utf8');
const channels='project,figure,sample,moves,rig,H,step,fps,rung,timing,before,dressed,hit,release,freeze,recovery,target,clip,scene,solve,hang,onPath,defaults,interrupt,rigLinks,descriptor';
const solver=html.split('<script id="motion">')[1].split('</script>')[0];
const api=runInNewContext(solver+'\n;({'+channels+',tracks:[timing,grounded,walk,run,climb,before.climb,before.planted,before.strike,descriptor,oneHand.attack,oneHand.exchange,sample]})');
const {moves,rig,H,step,fps,rung,timing,before,dressed,hit,release,freeze,recovery,target,clip,scene,solve,defaults,interrupt,rigLinks,descriptor}=api;

const epsilon = 1e-6;
const dist = ([x,y],[u,v]) => Math.hypot(x-u,y-v);
const sides = ['near','far'];
const fmt = n => Number(n.toFixed(6));
let failures = 0;
function check(ok, message) {
  if (ok) return;
  if (failures++ < 12) console.error(message);
}
console.log(`Height ${fmt(H)} units = ${fmt(H/step)} steps, ${fps} Hz. Distances in steps unless marked %.`);
check(Math.abs(H/step - 1.95) < epsilon, 'scale');
check(Math.abs(api.sample('idle',0).p.head[1]+rig.radius-H) < epsilon, 'idle height');
check(moves.walk.speed===1 && moves.run.speed===2, 'pace');
check(Math.abs(6*rung/step*fps/moves.climb.frames*3-2.7)<epsilon, 'storey');
// Check the actual geometry too. Reversing a solver sign must fail even
// if its scalar flexion channel still reports a positive number.
function bend([x,y],[u,v],[a,b]) {
  return Math.atan2((u-x)*(b-v)-(v-y)*(a-u),(u-x)*(a-u)+(v-y)*(b-v))*180/Math.PI;
}
// Exercise all paces and both strike clocks against the same physical checks.
const cases=Object.keys(moves).map(name=>[name,3,true,false]);
cases.push(['run',2,true],['run',4,true],['swing',3,false]);
for(const name of ['idle','walk','run','flinch','turn','pivot']) {
  for(const pace of name==='run'?[2,3,4]:[3]) cases.push([name,pace,true,true]);
}
let tests=0;
for (const [name, pace, effects, armed] of cases) {
  const move=timing(name,pace,effects);
  const sample=(id,f)=>api.sample(id,f,pace,effects,armed);
  const label=(armed?'armed ':'')+(name==='run'?name+' '+pace+'x':effects?name:name+' bare');
  const n = move.frames, first = sample(name,0), end = sample(name,n);
  const points = Object.keys(first.p);
  const maxGap = (a,b) => Math.max(...points.map(k => dist(a.p[k],b.p[k]))) / step;
  const seam = maxGap(first,end), last = maxGap(sample(name,n-1),first);
  if(!move.once) check(seam < epsilon && first.face === end.face, `${name} open endpoint`);
  const prior=Math.max(...Array.from({length:n-1},(_,j)=>maxGap(sample(name,j),sample(name,j+1))));
  if(!move.once) check(last<=prior+epsilon, `${name} jumps on wrap`);
  let drift = 0, flight = 0, maxAir = 0, minHolds = 4, misses = 0, stretch = 0, low = Infinity;
  let biggest=0, handGap=Infinity;
  const flagged=[];
  const ranges = {}, gripFrames = {}, plants = new Map(), stance={near:0,far:0}, airFrames=[];
  // Repeat to follow planted points across frame zero. Compare actual soles
  // in floor space, never the ankle during a heel roll or a toe push.
  for (let i=0; i<n*8; i++) {
    const f = (i/4) % n, pose = sample(name,f), { p } = pose;
    if (i<n*4) {
      for (const s of sides) {
        const elbow=bend(p[s+'Shoulder'],p[s+'Elbow'],p[s+'Wrist']);
        const knee=-bend(p[s+'Hip'],p[s+'Knee'],p[s+'Ankle']);
        check(Math.abs(elbow-pose.angles[s+'Elbow'])<epsilon,`${name} ${f} ${s} elbow geometry`);
        check(Math.abs(knee-pose.angles[s+'Knee'])<epsilon,`${name} ${f} ${s} knee geometry`);
      }
      for (const [joint,[min,max]] of Object.entries(rig.limits)) {
        tests++;
        const a = pose.angles[joint];
        const range = ranges[joint] ??= [Infinity,-Infinity];
        range[0] = Math.min(range[0],a);
        range[1] = Math.max(range[1],a);
        if (!(a>=min-epsilon && a<=max+epsilon)) {
          misses++;
          check(false, `${name} ${f} ${joint} ${fmt(a)} outside [${min},${max}]`);
        }
      }
      if (name==='swing') {
        const ratio=dist(p.nearGrip,p.tip)/rig.stick;
        biggest=Math.max(biggest,ratio-1);
        check(ratio>=1-epsilon && ratio<=1.15+epsilon, 'stick length '+f);
        if(pose.stretch) {
          check(f>release && f<hit, 'stretch outside strike');
          if (Number.isInteger(f)) flagged.push(f);
        } else check(Math.abs(1-ratio)<epsilon, 'unflagged stretch '+f);
      }
      for (const [a,b,len] of rigLinks) {
        stretch = Math.max(stretch, Math.abs(dist(p[a],p[b])-len));
      }
    }
    if (name==='climb') {
      handGap=Math.min(handGap,dist(p.nearGrip,p.farGrip));
      const fixed=[];
      for (const side of sides) for (const part of ['Grip','Ball']) {
        const k = side+part, [x,y] = p[k], h = y + pose.lift;
        const on = Math.abs(x-rig.rail)<epsilon && Math.abs(h-Math.round(h/rung)*rung)<epsilon;
        if (on) fixed.push(k);
        if (i<n*4 && i%4===0) gripFrames[k] = (gripFrames[k]||0) + Number(on);
      }
      minHolds = Math.min(minHolds,fixed.length);
      check(fixed.length>0,`lost ladder at ${f}`);
      check((fixed.includes('nearGrip') && fixed.includes('farBall')) ||
        (fixed.includes('farGrip') && fixed.includes('nearBall')), `lost diagonal at ${f}`);
      continue;
    }
    let support = 0;
    for (const side of sides) {
      const floor = ['Heel','Ball','Toe'].map(part => {
        const k = side+part, [x,y] = p[k], world = x + move.speed*step*i/(4*fps);
        if (Math.abs(y)<epsilon) {
          if (!plants.has(k)) plants.set(k,world);
          drift = Math.max(drift, Math.abs(world-plants.get(k)));
        } else plants.delete(k);
        return y;
      });
      const height = Math.min(...floor);
      low = Math.min(low,height);
      if (height < epsilon) support++;
      if (height < epsilon && i<n*4 && i%4===0) stance[side]++;
    }
    if (!support) {
      check(name==='run',`${name} airborne at ${f}`);
      if (i<n*4 && i%4===0) {flight++; airFrames.push(f)}
      maxAir = Math.max(maxAir,Math.min(...sides.flatMap(s=>['Heel','Ball','Toe'].map(k=>p[s+k][1]))));
    }
  }
  check(stretch<epsilon, `${name} bone length error ${stretch}`);
  check(low>=-epsilon, `${name} floor penetration ${low}`);
  check(drift/H < .02, `${name} slide`);
  if (name==='run') check(flight>0,'no flight');
  if (move.speed) check(sides.every(s=>stance[s]>1 && stance[s]<n), `${name} missing stride`);
  if (name==='climb') {
    check(Object.values(gripFrames).every(nHeld => nHeld>0 && nHeld<n), 'ladder alternation');
    check(handGap>2*13,'ladder hands overlap');
    console.log('Climb minimum hand separation',fmt(handGap),'rig units');
  }
  const frames=Array.from({length:n},(_,f)=>sample(name,f));
  const jointNames=Object.keys(rig.limits);
  function variation(from,count) {
    return Math.max(...jointNames.map(j=>{
      const a=frames.slice(from,from+count).map(p=>p.angles[j]);
      return Math.max(...a)-Math.min(...a);
    }));
  }
  let start=0,len=0;
  for(let f=0;f<n;f++) {
    let count=1;
    while(f+count<n && variation(f,count+1)<1) count++;
    if(count>len) {start=f;len=count}
  }
  check(len>=6,label+' missing hold');
  console.log(label+' longest hold '+start+'–'+(start+len-1)+' ('+len+'f, '+fmt(variation(start,len))+'° range)');
  if(name==='walk') {
    const drops=[0,50].map(f=>(frames[f].p.hip[1]-frames[f+8].p.hip[1])/step);
    check(Math.abs(drops[0]-drops[1])>.01,'even steps');
    check(frames[0].p.nearHeel[1]===0 && frames[0].p.nearToe[1]>0 &&
          frames[50].p.farHeel[1]===0 && frames[50].p.farToe[1]>0,'heel strikes');
    console.log('Walk hip drops in steps',drops.map(fmt));
  }
  if(name==='turn') {
    const swaps=frames.flatMap((a,i)=>a.face==='quarter'?[i]:[]);
    const starts=['eyes','turn','thorax','hips','pivotFoot'].map(k=>frames.findIndex(a=>a.q[k]>0));
    check(starts.every((v,i)=>!i || v>starts[i-1]),'turn order');
    check(swaps.length && frames.some(a=>a.face==='reverse'),'head never turns');
    console.log('Eyes, neck, chest, hip, heel start',starts);
    console.log('Middle shape',swaps);
  }
  if (name==='swing') {
    const bearing=([x,y],[u,v])=>Math.atan2(v-y,u-x)*180/Math.PI;
    // Read back actual point motion. Unwrap the stick at 180 degrees.
    const tracks=frames.map(({p})=>[bearing(p.hip,p.belt),bearing(p.waist,p.shoulder),
      bearing(p.nearShoulder,p.nearElbow),bearing(p.nearGrip,p.tip)]);
    const peaks=tracks[0].map((_,j)=>{
      const speed=tracks.slice(1).map((row,i)=>Math.abs((row[j]-tracks[i][j]+540)%360-180));
      return speed.indexOf(Math.max(...speed))+1;
    });
    check(peaks.every((v,i)=>!i || v>peaks[i-1]),'swing turning order');
    const contact=frames.findIndex(({p})=>p.tip[0]+6>=target && p.tip[1]>=268 && p.tip[1]<=308);
    let held=1;
    while(contact>=0 && contact+held<n && maxGap(frames[contact],frames[contact+held])<epsilon) held++;
    check(contact===hit && contact-release>0 && contact-release<=4,'strike length');
    check(effects?held>=4 && held<=6:held===1,'contact exposures');
    check(variation(40,6)<1,'wind-up hold');
    const rest=n-(recovery-(effects?0:freeze-1));
    check(rest>=n/2,'short recovery');
    check(flagged.length<=3,'too many stretch frames');
    console.log('Peak frames',peaks,'release',release,'contact',contact,'exposures',held,
      'recovery',rest+'/'+n,'stick stretch',flagged,fmt(100*biggest)+'% max');
  }
  const limits = ['Elbow','Knee'].map(part => {
    const r = sides.map(s=>ranges[s+part]);
    return `${part} ${Math.min(...r.flat()).toFixed(1)}..${Math.max(...r.flat()).toFixed(1)}°`;
  });
  console.log(`${label} ${n}f: closure ${move.once?'one-shot':fmt(seam)}, last→0 ${move.once?'one-shot':fmt(last)}, length error ${fmt(stretch/step)}, violations ${misses}, ${limits.join(', ')},`,
    name==='climb' ? `min holds ${minHolds}, frames ${JSON.stringify(gripFrames)}` :
    `slide ${fmt(100*drift/H)}%, stance ${stance.near}/${stance.far}, flight ${flight}/${n} [${airFrames}], max clearance ${fmt(maxAir/step)}`);
  if (process.argv.includes('--ranges')) console.log(Object.entries(ranges).map(([k,v])=>k+' '+v.map(x=>x.toFixed(1)).join('..')).join(' '));
}
// Both comparison tracks and the actual key sources must be clothing free.
const inputs=[JSON.stringify(moves),...api.tracks.map(fn=>fn.toString())];
const forbidden=/coat|cape|garment|cloth|hem|skirt|wind(?!ow)|tail|hair/i;
let mentions=inputs.filter(text=>forbidden.test(text)).length;
let comparisons=0, maxChange=0, pairs=0;
for (const [name,pace,effects,armed] of cases) {
  const m=timing(name,pace,effects);
  for(let f=0;f<m.frames;f++) {
    const a=dressed(name,f,pace,effects,true,armed), b=dressed(name,f,pace,effects,false,armed);
    pairs++;
    check(a.layer && !b.layer && JSON.stringify(a.hair)===JSON.stringify(b.hair),'worn layer '+name);
    check(JSON.stringify(a.angles)===JSON.stringify(b.angles),'changed angles');
    if(a.q && Object.keys(a.q).some(k=>forbidden.test(k))) mentions++;
    for(const key of Object.keys(a.p)) {
      maxChange=Math.max(maxChange,dist(a.p[key],b.p[key]));
      comparisons++;
    }
  }
}
check(mentions===0,'clothing data in move keys');
check(maxChange===0,'clothing moved a body joint');
// Removing hit stop must only remove duplicate exposures, including all
// secondary motion. A jump in the history on the first moving frame fails.
for(let f=0;f<moves.swing.frames;f++) {
  const a=dressed('swing',f);
  const b=dressed('swing',f<=hit?f:Math.max(hit,f-freeze+1),2,false);
  const visible=p=>JSON.stringify([p.p,p.layer,p.hair]);
  check(visible(a)===visible(b),'impact clock mismatch '+f);
}
console.log('Clothing mentions in move data',mentions,'| paired frames',pairs,'| points',comparisons,'| maximum change',maxChange);
// Dempster segment shares from Winter, Biomechanics and Motor Control
// of Human Movement, table 4.1. Proximal fractions. The ear is represented
// by head, knuckle by grip and metatarsal by ball. No equipment mass.
// https://holmeslab.ca/csb-scb/Archives/dempster.pdf
function com({p}) {
  const sum=[0,0];
  function weigh(a,b,m,f) {
    for(let i=0;i<2;i++) sum[i]+=m*(p[a][i]+(p[b][i]-p[a][i])*f);
  }
  weigh('hip','shoulder',.497,.5);
  weigh('nape','head',.081,1);
  for(const s of ['near','far']) {
    weigh(s+'Shoulder',s+'Elbow',.028,.436);
    weigh(s+'Elbow',s+'Wrist',.016,.430);
    weigh(s+'Wrist',s+'Grip',.006,.506);
    weigh(s+'Hip',s+'Knee',.100,.433);
    weigh(s+'Knee',s+'Ankle',.0465,.433);
    weigh(s+'Ankle',s+'Ball',.0145,.5);
  }
  return sum;
}
function support(a) {
  const contacts=a.q.feet.filter(f=>Math.abs(f.y)<1e-6);
  return [Math.min(...contacts.map(k=>k.Heel[0])),Math.max(...contacts.map(k=>k.Toe[0]))];
}

function peaks(poses) {
 const peak={};
 for(let i=1;i<poses.length;i++){
 let {p:a}=poses[i-1],{p:b}=poses[i];
 for(let k in a)peak[k]=Math.max(peak[k]||0,Math.hypot(a[k][0]-b[k][0],a[k][1]-b[k][1]));
 }
 return peak;
}
let balanced=0,caught=0,longest=0,ladderSamples=0,neck=0,continuity=0;
let lag=0,lift=0,sway=0,settled=0,sling=0,hand=0,exchanges=0;
// Capture the paths submitted by figure() before rasterisation. Keep the
// head in its own (unpitched) plane. Its outline and the two ink strokes
// at the end of each sole are under the same canvas mirror as the lapels.
// These landmarks must exist even if an angle on the rig is still valid.
const degrees=x=>Math.acos(Math.abs(Math.abs(x)-1)<1e-9?Math.sign(x):Math.max(-1,Math.min(1,x)))*180/Math.PI;
function drawn(a) {
  const image=api.project(api.hang({...a,p:{...a.p}},()=>a.q,true));
  const {p,q}=image;
  const world=v=>q.facing===-1?180-v:v;
  let path,tip,opening;
  const lapels=[],soles=[];
  const pen={
    save(){},restore(){},translate(){},rotate(){},rect(){},clip(){},
    arc(){},ellipse(){},bezierCurveTo(){},quadraticCurveTo(){},closePath(){},
    beginPath(){path=[]},lineTo(x,y){path.push([x,y])},moveTo(x,y){path.push([x,y])},
    stroke(){
      if(this.strokeStyle==='#899196') tip=path[1];
      if(this.strokeStyle==='#595f68' && this.lineWidth===5) opening=path[0];
    },
    fill(){
      if(this.fillStyle==='#a6afb6') lapels.push(path[1][0]);
      if(path.length===6 && ['#90989e','#5b636a'].includes(this.fillStyle))
        soles.push(path[1][0]-path[0][0]);
    }
  };
  api.figure(pen,image,false);
  if(!tip || !opening || lapels.length!==2 || soles.length!==4)
    throw Error('Missing drawing landmark at '+q.name+' '+q.f);
  const head=world(degrees(tip[0]/52));
  const chest=world(Math.atan2((lapels[1]-lapels[0])/62,(opening[0]-p.shoulder[0])/36)*180/Math.PI);
  const boots=sides.map((s,i)=>{
    // Two parallel sole edges per boot, far boot painted first. Divide
    // out the pitched length to isolate the horizontal swivel.
    const span=a.p[s+'Ball'][0]-a.p[s+'Heel'][0];
    const index=i?0:2;
    check(Math.abs(span)>epsilon && Math.abs(soles[index]-soles[index+1])<epsilon,'invalid sole');
    return world(degrees(soles[index]/span));
  });
  return {head,chest,boots};
}
const readings=new Map();
function directions(poses,label) {
  let previous,arrived=0;
  if(!readings.has(label)) readings.set(label,{count:0,h:-1,b:-1,back:0});
  const row=readings.get(label);
  const path=[];
  for(const [i,a] of poses.entries()) {
    const v=drawn(a),{head,chest,boots}=v;
    path.push(v);
    const h=Math.abs(head-chest),b=Math.max(...boots.map(u=>Math.abs(chest-u)));
    row.count++;
    if(h>row.h+epsilon) Object.assign(row,{h,hf:i});
    if(b>row.b+epsilon) Object.assign(row,{b,bf:i});
    check(h<=60+epsilon,label+' F'+i+' head/chest '+fmt(h));
    check(b<=45+epsilon,label+' F'+i+' chest/boot '+fmt(b));
    if(previous) {
      const step=chest-previous.chest;
      check(Math.abs(head-previous.head)<=20+epsilon,label+' head pop F'+i+' '+fmt(head-previous.head));
      if(Math.abs(step)>epsilon) arrived=0;
      if(Math.abs(step)>epsilon && (Math.abs(chest)<epsilon||Math.abs(chest-180)<epsilon))
        arrived=Math.sign(step);
      // A fresh deliberate look may start after the previous movement
      // settled. The old action ends on the first frame of the next one.
      if(!a.q.join && a.q.f===0 && ['turn','pivot'].includes(a.q.name)) arrived=0;
      if(arrived && (head-previous.head)*arrived < -epsilon) {
        row.back++;
        row.firstBack??=i;
        check(false,label+' F'+i+' head reversed after landing');
      }
    }
    previous=v;
    if(process.argv.includes('--headings')) console.log('frame',label,i,...[head,chest,...boots].map(fmt));
  }
  if(label==='turn' || label==='pivot') {
    const pivot=label==='pivot';
    const starts=[poses.findIndex(a=>a.q.eyes>0),path.findIndex(a=>a.head>epsilon),
      path.findIndex(a=>a.chest>epsilon),poses.findIndex(a=>a.q.hips>0),
      path.findIndex(a=>Math.max(...a.boots)>epsilon)];
    check(starts[0]>=0 && starts.every((v,i)=>!i||v>starts[i-1]),label+' visible lead order');
    const arrival=k=>path.findIndex(a=>Math.abs(a[k]-180)<epsilon);
    const high=Math.max(...path.map(v=>v.head));
    if(pivot) {
      check(arrival('head')>=0 && arrival('head')<arrival('chest'),'head must arrive first');
      check(path.every((v,i)=>!i || v.head+epsilon>=path[i-1].head),'pivot head doubles back');
      for(const [index,side] of sides.entries()) {
        const raised=poses.map(a=>a.q.feet[index].y>epsilon);
        check(raised.some(Boolean) && !raised[0] && !raised.at(-1),side+' needs step');
        const balls=poses.map(a=>api.project(a).p[side+'Ball']);
        for(let i=1;i<balls.length;i++) if(!raised[i]&&!raised[i-1])
          check(dist(balls[i-1],balls[i])<epsilon,side+' swivel slid at '+i);
      }
    } else check(high>105 && high<150,'missing three-quarter look');
    console.log('Visible',label,'starts',starts,'peak',fmt(high),
      pivot?'head and chest land '+arrival('head')+' '+arrival('chest'):'');
  }
}
function physics(a) {
  const {q,p,mount,anchor}=a;
  neck=Math.max(neck,Math.abs(q.turn));
  check(Math.abs(q.turn)<=60,'neck yaw '+q.name);
  check(dist(anchor,q.inHand?p.nearGrip:mount)<epsilon,q.name+' detached');
  check(Math.abs(dist(p.butt,anchor)-23)<epsilon && Math.abs(dist(anchor,p.tip)-rig.stick*(1+q.stretch))<epsilon,q.name+' prop length');
  check(q.stretch===0 || (q.name==='swing' && q.t>49 && q.t<52 && q.stretch<=.15),'unflagged stretch');
  continuity++;
  if(q.inHand) hand++; else sling++;
}
function balance(frames,i,label,held=false) {
  const a=frames[i],q=a.q,[x,y]=com(a);
  if(q.ladder) {
    ladderSamples++;
    const rail=rig.rail;
    // A bent arm can reach a rung on either rail. For the actual climb
    // the stronger opposite-contact assertion is checked above as well.
    check(Math.abs(x-rail)<rig.upperArm+rig.forearm+rig.hand,label+' beyond ladder at '+i);
    if(!q.join) {
      const fixed=sides.flatMap(s=>['Grip','Ball'].map(k=>a.p[s+k])).filter(([u,v])=>
        Math.abs(u-rail)<epsilon && Math.abs((v+q.lift)/rung-Math.round((v+q.lift)/rung))<epsilon);
      check(fixed.length>=2 && y>Math.min(...fixed.map(k=>k[1])) && y<Math.max(...fixed.map(k=>k[1])),label+' outside ladder holds '+i);
    }
    return;
  }
  const [l,r]=support(a);
  if(x>=l && x<=r) {balanced++;return}
  check(!held,label+' unstable hold '+i);
  for(let j=i+1;j<frames.length && j<=i+12;j++) {
    const b=frames[j].q,old=frames[j-1].q;
    const ahead=b.floor-q.floor;
    if(b.feet.some((v,s)=>Math.abs(v.y)<epsilon && old.feet[s].y>epsilon &&
        (x<l && l!==Infinity?v.Heel[0]+ahead<=x:v.Toe[0]+ahead>=x))) {
      caught++; longest=Math.max(longest,j-i); return;
    }
  }
  check(false,label+' uncaught at '+i+' '+[l,x,r].map(fmt));
}
function secondary(a) {
  const {hair,layer,skull,body}=a;
  const d=-hair.drag,h=hair.rise;
  lag=Math.max(lag,Math.abs(d));lift=Math.max(lift,Math.abs(h));sway=Math.max(sway,Math.abs(a.sway));
  check(d*skull[0]>=0 && h*skull[1]>=0 && a.sway*body[0]>=0,'lag direction');
  check(Math.abs(d)<=14 && Math.abs(h)<=13 && Math.abs(a.sway)<=25,'unbounded lag');
  check(Math.abs(layer.rear)<=74 && Math.abs(layer.front)<=59,'panel angle');
}
for(const [name,pace,effects,armed] of cases) {
  const opts={pace,effects,armed};
  const motion=clip(name,opts);
  const n=motion.length,poses=motion.map(solve);
  directions(poses,name);
  const test=poses.concat(clip(name,opts,n,12).map(solve));
  const label=name+' '+pace+' '+!!armed;
  const held=new Set();
  for(let j=0;j+6<=n;j++) {
    if(Object.keys(rig.limits).every(key=>{
      const values=poses.slice(j,j+6).map(p=>p.angles[key]);
      return Math.max(...values)-Math.min(...values)<1;
    })) for(let k=j;k<j+6;k++) held.add(k);
  }
  for(let i=0;i<n;i++) {
    const a=dressed(name,i,pace,effects,true,armed);
    physics(a);balance(test,i,label,held.has(i));secondary(a);
    if(name==='swing'||armed) check(a.q.inHand,label+' put away at '+i);
    if(!armed && !['swing','draw','stow'].includes(name)) check(!a.q.inHand,label+' unexpected carry');
    if(armed) {
      const unarmed=api.sample(name,i,pace,effects);
      for(const k in a.p) if(!['nearElbow','nearWrist','nearGrip','butt','tip'].includes(k))
        check(dist(a.p[k],unarmed.p[k])===0,'duplicate body '+label);
    }
    if(i && a.q.inHand!==poses[i-1].q.inHand) {
      check(['draw','stow'].includes(name) && dist(a.p.nearGrip,a.mount)<epsilon,'bad exchange '+label);
      exchanges++;
    }
    if(name==='run' && a.q.feet.every(v=>v.y>0)) {
      const prev=dressed(name,i-1,pace,effects,true,armed);
      check(dist(a.p.nearGrip,prev.p.nearGrip)>epsilon && dist(a.layer.backHem,prev.layer.backHem)>epsilon &&
        dist(a.p.nearAnkle,prev.p.nearAnkle)>epsilon && dist(a.p.farAnkle,prev.p.farAnkle)>epsilon,'frozen flight '+i);
    }
  }
  const rest=api.hang(solve(motion[0]),()=>motion[0],true);
  check(rest.hair.rise===0 && rest.hair.drag===0 && rest.layer.rear===6 && rest.layer.front===-6,'failed to settle');
  settled++;
}
check(exchanges===2,'must draw and stow once each');
const stance=api.sample('idle',0,3,true,true);
for(const [name,f] of [['draw',53],['swing',0],['swing',155],['stow',0]]) {
  const a=api.sample(name,f);
  for(const k of Object.keys(a.p)) check(dist(a.p[k],stance.p[k])<epsilon,'armed stance seam '+name+' '+k);
}
check(dist(api.sample('swing',52).p.farGrip,api.sample('swing',52).p.hip)>75,'no counterweight');
console.log('Loose layers | max horizontal and vertical hair lag',fmt(lag),fmt(lift),'| max panel lag °',fmt(sway),'| rest tests',settled);

let slip=0,ratio=0,joins=0,joined=0,interrupts=0,reactions=0,latency=0;
const rates=new Map();
function speed(q,opts) {
  const key=[q.name,opts.pace,opts.effects,q.inHand].join('-');
  if(!rates.has(key)) rates.set(key,peaks(clip(q.name,{...opts,armed:q.inHand}).map(solve)));
  return rates.get(key);
}
function checkJoin(P,i,j,opts,label) {
  joins++;
  const mx=speed(P[i].q,opts),my=speed(P[j].q,opts);
  const actual=peaks(P.slice(i,j+1));
  for(const k in actual) {
    const bound=Math.max(mx[k],my[k]);
    const factor=bound>epsilon?actual[k]/bound:actual[k]<epsilon?0:Infinity;
    ratio=Math.max(ratio,factor);
    check(factor<=1.5+epsilon,label+' speed '+k+' '+fmt(factor));
  }
  for(let f=i+1;f<=j;f++) {
    const a=P[f-1],b=P[f];
    joined++;
    for(const k in rig.limits) {
      const [lo,hi]=rig.limits[k];
      check(b.angles[k]>=lo-epsilon && b.angles[k]<=hi+epsilon,label+' '+f+' '+k);
    }
    for(const [x,y,d] of rigLinks) check(Math.abs(dist(b.p[x],b.p[y])-d)<epsilon,label+' link '+x);
    for(const s of sides) for(const part of ['Heel','Ball','Toe']) {
      const k=s+part, [x,u]=a.p[k],[y,v]=b.p[k];
      if(Math.abs(u+(a.q.level||0))<epsilon && Math.abs(v+(b.q.level||0))<epsilon) {
        const delta=Math.abs(x+a.q.floor-y-b.q.floor)/step;
        slip=Math.max(slip,delta);
        check(delta<epsilon,label+' floor mismatch '+f);
      }
    }
  }
}
function inspect(P,opts,label) {
  for(let i=1;i<P.length;i++) {
    if(!P[i].q.join) continue;
    let j=i;
    while(j<P.length && P[j].q.join) j++;
    if(j<P.length) checkJoin(P,i-1,j,opts,label+' '+P[i].q.label);
    i=j;
  }
}
for(const pace of [2,3,4]) for(const effects of [false,true]) {
  const opts={...defaults,pace,effects};
  const {frames,spans}=scene(opts);
  const poses=frames.map(solve);
  directions(poses,'sequence');
  let switches=0,swings=0;
  for(let i=0;i<poses.length;i++) {
    const a=poses[i];
    physics(a);balance(poses,i,'scene '+pace);secondary(api.onPath(frames,i,true));
    if(i && a.q.inHand!==frames[i-1].inHand) {
      check(['draw','stow'].includes(a.q.name) && dist(a.anchor,a.p.nearGrip)<epsilon,'sequence exchange');
      switches++;
    }
    if(a.q.name==='swing') {
      check(a.q.inHand,'unarmed swing '+i);
      if(a.q.f===0 && !a.q.join) swings++;
    }
  }
  const turnEnd=frames.findLastIndex(q=>q.name==='pivot' && !q.join);
  check(frames.slice(turnEnd+1).every(q=>q.facing===-1 && !q.rotation),'lost exit heading');
  const exit=frames.slice(turnEnd+1);
  check(exit.every((q,i)=>!i || Math.abs(q.railX-exit[i-1].railX+q.floor-exit[i-1].floor)<epsilon),'exit ladder drift');
  check(switches===2 && swings===2,'combat sequence');
  inspect(poses,opts,'sequence '+pace);
  if(pace===3 && effects) console.log('Sequence',frames.length,spans.map(k=>k.join(' ')).join(' | '));
}
const names=Object.keys(moves);
for(const src of names) for(const dst of names) {
  // Interrupt at a pose inside each source. Include transient exchanges,
  // a mid-step, high hand on the ladder and the actual impact.
  const opts={...defaults};
  const f=({walk:36,run:18,idle:142,climb:54,flinch:25,draw:25,stow:32,swing:52,turn:49,pivot:30})[src];
  const a=clip(src,opts)[f];
  opts.armed=a.inHand;
  const result=interrupt(a,dst,opts);
  const {path,then,armed,offset}=result;
  const next=clip(then,{...opts,armed},0,14);
  const start=offset??path.at(-1)?.floor??0;
  const frames=[a,...path,...next.map(q=>({...q,facing:result.facing,floor:q.floor+start}))];
  const poses=frames.map(solve),label=src+' '+f+' to '+dst;
  directions(poses,'interrupts');
  inspect(poses,opts,label);
  for(let i=1;i<=path.length;i++) {
    const b=poses[i];
    physics(b);balance(poses,i,label);
    if(frames[i-1].inHand!==frames[i].inHand)
      check(['draw','stow'].includes(b.q.name)&&dist(b.p.nearGrip,b.mount)<epsilon,label+' lost prop');
  }
  interrupts++;
  if(dst==='flinch') {
    const reacted=frames.findIndex((q,j)=>j>0 && Math.abs(q.skull-a.skull)>.01);
    latency=Math.max(latency,reacted);
    check(reacted>0 && reacted<=2,label+' delayed flinch');
    reactions++;
  }
}
// The first bridge out of a turn is shared by the other destinations.
// Sweep both possible exits from *each* exposure, also while carrying.
// The complete destination-specific paths are exercised above.
for(const src of ['turn','pivot']) for(const armed of [false,true]) {
  const opts={...defaults,armed};
  for(const a of clip(src,opts)) for(const dst of ['flinch','idle']) {
    const {path,then,facing,offset}=interrupt(a,dst,opts);
    const end=clip(then,opts,0,1)[0];
    const poses=[a,...path,{...end,facing,floor:offset??path.at(-1).floor}].map(solve);
    const before=failures;
    directions(poses,'turn exits');
    if(dst==='flinch') check(Math.abs(poses[1].q.skull-a.skull)>.01 ||
      Math.abs(poses[2].q.skull-a.skull)>.01,'turn flinch latency');
    if(failures>before && before<12) console.error(src,a.f,'armed',armed,'to',dst);
  }
}
check(slip<=.02,'excess join slide');
for(const [name,r] of readings) console.log('Drawn',name,r.count,'head/chest',fmt(r.h),'F'+r.hf,
  'chest/boot',fmt(r.b),'F'+r.bf,'reversals',r.back,r.back?'first F'+r.firstBack:'');
console.log('Balance | supported',balanced,'caught',caught,'longest',longest,'ladder',ladderSamples,'neck max',fmt(neck));
console.log('Weapon checks',continuity,'hand',hand,'slung',sling);
console.log('Joins',joins,'samples',joined,'peak speed ratio',fmt(ratio),'slide',fmt(slip),'interrupts',interrupts,'flinches',reactions,'latency',latency);

console.log(`${tests} joint limit checks at ${fps*4} samples/s, ${failures} total failures`);
if (failures) {
  console.error(`${failures} failed checks`);
  process.exitCode = 1;
}
// The pixel threshold is tested on real canvas pixels, never an estimated box.
if(process.argv.includes('--browser')) await import('./sheets.mjs');
else console.log('Add --browser to run the 12-pixel idle check and capture the bench.');
