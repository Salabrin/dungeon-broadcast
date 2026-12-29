// node art/anim/measure.mjs  •  Exercise the exact solver in the offline page.
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
const html = readFileSync(new URL('bench.html', import.meta.url), 'utf8');
const { sample, moves, rig, H, step, fps, rung } =
  runInNewContext(html.split('<script id="motion">')[1].split('</script>')[0] + '\n;({sample,moves,rig,H,step,fps,rung})');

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
check(Math.abs(sample('idle',0).p.head[1]+rig.radius-H) < epsilon, 'idle height');
for (const [name, move] of Object.entries(moves)) {
  const n = move.frames, first = sample(name,0), end = sample(name,n);
  const points = Object.keys(first.p);
  const maxGap = (a,b) => Math.max(...points.map(k => dist(a.p[k],b.p[k]))) / step;
  const seam = maxGap(first,end), last = maxGap(sample(name,n-1),first);
  check(seam < epsilon && first.face === end.face, `${name} open endpoint`);
  let drift = 0, flight = 0, maxAir = 0, minHolds = 4, misses = 0, stretch = 0, low = Infinity;
  const ranges = {}, gripFrames = {}, plants = new Map();
  // Repeat to follow planted points across frame zero. Compare actual soles
  // in floor space, never the ankle during a heel roll or a toe push.
  for (let i=0; i<n*8; i++) {
    const f = (i/4) % n, pose = sample(name,f), { p } = pose;
    if (i<n*4) {
      for (const [joint,[min,max]] of Object.entries(rig.limits)) {
        const a = pose.angles[joint];
        const range = ranges[joint] ??= [Infinity,-Infinity];
        range[0] = Math.min(range[0],a);
        range[1] = Math.max(range[1],a);
        if (!(a>=min-epsilon && a<=max+epsilon)) {
          misses++;
          check(false, `${name} ${f} ${joint} ${fmt(a)} outside [${min},${max}]`);
        }
      }
      for (const [a,b,len] of rig.links) {
        stretch = Math.max(stretch, Math.abs(dist(p[a],p[b])-len));
      }
    }
    if (name==='climb') {
      let holds = 0;
      for (const side of sides) for (const part of ['Grip','Ball']) {
        const k = side+part, [x,y] = p[k], h = y + pose.lift;
        const on = Math.abs(x-rig.rail)<epsilon && Math.abs(h-Math.round(h/rung)*rung)<epsilon;
        if (on) holds++;
        if (i<n*4 && i%4===0) gripFrames[k] = (gripFrames[k]||0) + Number(on);
      }
      minHolds = Math.min(minHolds,holds);
      check(holds>0,`lost ladder at ${f}`);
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
    }
    if (!support) {
      check(name==='run',`${name} airborne at ${f}`);
      if (i<n*4 && i%4===0) flight++;
      maxAir = Math.max(maxAir,Math.min(...sides.flatMap(s=>['Heel','Ball','Toe'].map(k=>p[s+k][1]))));
    }
  }
  check(stretch<epsilon, `${name} bone length error ${stretch}`);
  check(low>=-epsilon, `${name} floor penetration ${low}`);
  check(drift/H < .02, `${name} slide`);
  if (name==='run') check(flight>0,'no flight');
  if (name==='climb') check(Object.values(gripFrames).every(nHeld => nHeld>0 && nHeld<n), 'ladder alternation');
  const limits = ['Elbow','Knee'].map(part => {
    const r = sides.map(s=>ranges[s+part]);
    return `${part} ${Math.min(...r.flat()).toFixed(1)}..${Math.max(...r.flat()).toFixed(1)}°`;
  });
  console.log(`${name} ${n}f: closure ${fmt(seam)}, last→0 ${fmt(last)}, length error ${fmt(stretch/step)}, violations ${misses}, ${limits.join(', ')},`,
    name==='climb' ? `min holds ${minHolds}, frames ${JSON.stringify(gripFrames)}` :
    `slide ${fmt(100*drift/H)}%, flight ${flight}/${n}, max clearance ${fmt(maxAir/step)}`);
  if (process.argv.includes('--ranges')) console.log(Object.entries(ranges).map(([k,v])=>k+' '+v.map(x=>x.toFixed(1)).join('..')).join(' '));
}
if (failures) {
  console.error(`${failures} failed checks`);
  process.exitCode = 1;
}
