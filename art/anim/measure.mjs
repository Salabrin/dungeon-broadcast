// node art/anim/measure.mjs  •  Exercise the exact solver in the offline page.
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
const html = readFileSync(new URL('bench.html', import.meta.url), 'utf8');
const channels='sample,moves,rig,H,step,fps,rung,timing,before,dressed,hit,release,freeze,recovery,target';
const solver=html.split('<script id="motion">')[1].split('</script>')[0];
const api=runInNewContext(solver+'\n;({'+channels+',tracks:[timing,planted,walk,run,climb,strike,core,sample]})');
const {moves,rig,H,step,fps,rung,timing,before,dressed,hit,release,freeze,recovery,target}=api;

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
const cases=Object.keys(moves).map(name=>[name,2,true]);
cases.push(['run',3,true],['run',4,true],['swing',2,false]);
let tests=0;
for (const [name, pace, effects] of cases) {
  const move=timing(name,pace,effects);
  const sample=(id,f)=>api.sample(id,f,pace,effects);
  const label=name==='run'?name+' '+pace+'x':effects?name:name+' bare';
  const n = move.frames, first = sample(name,0), end = sample(name,n);
  const points = Object.keys(first.p);
  const maxGap = (a,b) => Math.max(...points.map(k => dist(a.p[k],b.p[k]))) / step;
  const seam = maxGap(first,end), last = maxGap(sample(name,n-1),first);
  check(seam < epsilon && first.face === end.face, `${name} open endpoint`);
  const prior=Math.max(...Array.from({length:n-1},(_,j)=>maxGap(sample(name,j),sample(name,j+1))));
  check(last<=prior+epsilon, `${name} jumps on wrap`);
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
      for (const [a,b,len] of rig.links) {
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
    check(swaps.length===4 && swaps[1]===swaps[0]+1 && swaps[3]===swaps[2]+1,'turn timing');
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
  console.log(`${label} ${n}f: closure ${fmt(seam)}, last→0 ${fmt(last)}, length error ${fmt(stretch/step)}, violations ${misses}, ${limits.join(', ')},`,
    name==='climb' ? `min holds ${minHolds}, frames ${JSON.stringify(gripFrames)}` :
    `slide ${fmt(100*drift/H)}%, stance ${stance.near}/${stance.far}, flight ${flight}/${n} [${airFrames}], max clearance ${fmt(maxAir/step)}`);
  if (process.argv.includes('--ranges')) console.log(Object.entries(ranges).map(([k,v])=>k+' '+v.map(x=>x.toFixed(1)).join('..')).join(' '));
}
// No keyed cloth channels, even in the retained Before pose arrays. Static
// tables, executable beat tracks and their returned channels are all checked.
const inputs=[JSON.stringify([moves,before.keyData]),...api.tracks.map(fn=>fn.toString())];
const forbidden=/coat|cape|garment|cloth|hem|skirt|wind(?!ow)|tail/i;
let mentions=inputs.filter(text=>forbidden.test(text)).length;
check(Object.values(before.keyData.trunk).flat().every(row=>row.length===10),'legacy trunk channel count');
let comparisons=0, maxChange=0, pairs=0;
for (const [name,pace,effects,legacy] of [...cases,...Object.keys(moves).map(k=>[k,2,true,true])]) {
  const m=legacy?before.moves[name]:timing(name,pace,effects);
  for(let f=0;f<m.frames;f++) {
    const a=dressed(name,f,pace,effects,true,legacy), b=dressed(name,f,pace,effects,false,legacy);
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
console.log(`${tests} joint limit checks at ${fps*4} samples/s, ${failures} total failures`);
if (failures) {
  console.error(`${failures} failed checks`);
  process.exitCode = 1;
}
// The pixel threshold is tested on real canvas pixels, never an estimated box.
if(process.argv.includes('--browser')) await import('./sheets.mjs');
else console.log('Add --browser to run the 12-pixel idle check and capture the bench.');
