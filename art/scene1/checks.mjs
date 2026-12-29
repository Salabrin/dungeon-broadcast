// Full floor, both projections. R14 stock and placement plus the two
// stair directions and a separate test for the backs of stone hatch frames.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {kit,build,data,lift} from './layout.mjs';
import {check} from './audit.mjs';
import {placement} from '../concept/round14/placement.mjs';
import {pitchCheck} from '../concept/round14/order.mjs';
import {measure,numbers,windowCheck} from '../concept/round14/measure.mjs';
import * as floor from '../../src/sim/provingFloor.ts';
const file=n=>new URL(n,import.meta.url);
const read=n=>JSON.parse(readFileSync(file('checks/'+n+'.json')));
const t=read('trace'),fields=read('fields'),ids=['s1','s2'];
for(const key of ['spaces','solids','lines','sizes','items','parties','orbits'])assert.deepEqual(data[key],JSON.parse(JSON.stringify(floor[key])));
const metrics=await measure(ids.map(id=>file(id+'.png')));
const hit=(a,b)=>a.x<b.x+b.w-1e-5&&a.x+a.w>b.x+1e-5&&a.y<b.y+b.h-1e-5&&a.y+a.h>b.y+1e-5;
const mid=p=>p.x+p.w/2,near=(x,y)=>Math.abs(x-y)<1e-5;
const failed=[];
for(const [i,id] of ids.entries()){
 const s=build(id),v=data.views[id],{parts,edges}=s,a=check(s),b=placement(s,a,t.feet);
 const of=(...ks)=>parts.filter(p=>ks.includes(p.kind)),by=id=>parts.find(p=>p.id===id);
 const counts={},residuals=[];
 const test=(k,pass,detail)=>{counts[k]=(counts[k]??0)+1;if(!pass)failed.push([id,k,detail])};
 const at=(x,y)=>[v.ox+x*v.scale,v.oy+y*v.scale];
 function mark(kind,name,point,screen){
   const px=at(...point),err=Math.hypot(Math.round(px[0]*2)/2-screen[0],Math.round(px[1]*2)/2-screen[1]);
   test('projection',err<=2,[kind,name,err]);residuals.push({kind,name,screen,px,err});
 }
 for(const j of a.joints)test('socket',j.good,j.from);
 test('roots',!a.failed.length&&!a.unsupported.length&&!a.doubles.length,[a.failed,a.unsupported,a.doubles]);
 for(const e of a.plan){
   test('plan',e.ok,e.i);
   const [l,r]=v.screen.lines[e.i],start=data.lines[e.i].a;
   mark(e.kind,e.i,[e.x,e.throat?start.y:e.y],l);mark(e.kind,e.i,[e.u,e.v],r);
 }
 assert.equal(edges.length,data.lines.filter(l=>l.a.x<data.boss-.001).length);
 for(const m of b.marks)test(m.test,m.good,m.part);
 // Compare the union in both directions. Test each rectangle on a grid
 // split at every corner so even narrow gaps or accidental plugs are seen.
 const expected=data.solids.filter(r=>r.x<data.boss-1e-5&&!(near(r.h,.6)&&r.x>=data.boss-.60001));
 const painted=s.blocks.flatMap(r=>r.arrival===undefined?[r]:
   [{...r,w:r.arrival-.55-r.x},{...r,x:r.arrival+.55,w:r.x+r.w-r.arrival-.55}]);
 const split=(k,w)=>[...new Set([...expected,...painted].flatMap(p=>[p[k],p[k]+p[w]]).map(n=>+n.toFixed(6)))].sort((a,b)=>a-b);
 const xs=split('x','w'),ys=split('y','h');
 for(let j=1;j<xs.length;j++)for(let k=1;k<ys.length;k++){
   const x=(xs[j-1]+xs[j])/2,y=(ys[k-1]+ys[k])/2;
   const inside=p=>x>=p.x&&x<p.x+p.w&&y>=p.y&&y<p.y+p.h;
   test('solid',expected.some(inside)===painted.some(inside),[x,y]);
 }
 for(const p of expected){
   const j=data.solids.indexOf(p),[l,r]=v.screen.solids[j];
   mark('solid',j,[p.x,p.y],l);mark('solid',j,[p.x+p.w,p.y+p.h],r);
 }
 for(const p of of('standing').filter(p=>p.body)){
   const q=t.objects.find(q=>q.id===p.id),[sole,head]=v.screen.actors[p.actor];
   mark(p.body,p.id,[mid(q),q.y+q.h],sole);mark(p.body,p.id,[mid(q),q.y],head);
   test('size and position',near(mid(q),mid(p))&&near(q.h,p.h)&&near(q.y,p.y),p.id);
 }
 for(const p of parts)test('stock and depth',kit.stock[p.material]&&Number.isFinite(p.depth),p.id);
 for(const {key,material,matrix:[a,b,c,d]} of t.draws){
   const u=Math.hypot(a+d,b-c),v=Math.hypot(a-d,b+c),lo=Math.abs(u-v),ratio=(u+v)/lo;
   test('stretch',lo>0&&ratio<=1+kit.craft.stretch.limit,key);
   test('material',kit.stock[material],key);
 }
 for(const r of fields)test('masonry',r.patches.length&&r.departure<=kit.wallTest.patchTolerance&&!r.holes&&
   Math.max(r.horizontal,r.vertical)<=kit.wallTest.maxRun,r.id);
 for(const p of of('slab','deck','bridge')){
   const core=t.cores.find(q=>q.id===p.id),cut=p.kind==='slab'&&p.arrival!=null;
   test('band',!p.slot&&core.missing===0&&core.span>=Math.floor((p.w-(cut?1.1:0))*61.5)-6,p.id);
   if(cut){
     const h=t.holes.find(q=>q.id===p.id);
     test('frame',h&&near(mid(h),p.arrival)&&near(h.y,p.y)&&near(h.w,1.1)&&near(h.h,.6),p.id);
   }
 }
 for(const p of of('ladder')){
   const hooks=a.joints.filter(j=>j.from===p.id&&j.at.startsWith('pin'));
   const carrier=by(hooks[0].target);
   test('pins',hooks.length===2&&hooks[1].target===carrier.id&&near(carrier.arrival,mid(p))&&
      (p.throat?carrier.kind==='slab':['deck','bridge'].includes(carrier.kind)),p.id);
   const rails=t.stiles.filter(q=>q.id===p.id);
   assert.equal(rails.length,2);
   for(const [side,q] of rails.entries()){
     const rise=q.walk-q.top;
     test('stile',rise>=0&&rise<.25*61.5&&!q.holes&&Math.abs(q.foot-q.bottom)<=2&&
       near((q.x-70)/61.5,p.x+p.w*side),q);
     const railX=(q.x-70)/61.5+(side?1:-1)*.01;
     mark('rail',p.id,[railX,(q.foot-1050)/61.5],at(mid(p)+(side?.44:-.44),p.y+p.h));
   }
 }
 for(const p of of('tread'))test('stair depth',t.tops.some(q=>q.id===p.id&&q.stair&&q.b<p.h&&q.b<lift),p.id);
 for(const [i,r] of s.runs.entries()){
   const ribs=of('rib').filter(p=>p.room===r.room&&p.x>=r.xs[0]-.001&&p.x<r.xs.at(-1)-.001);
   const xs=ribs.map(p=>mid(by(s.links.find(l=>l.from===p.id&&l.at==='springL').target)));
   xs.push(mid(by(s.links.find(l=>l.from===ribs.at(-1).id&&l.at==='springR').target)));
   test('rhythm',xs.length===r.xs.length&&xs.every((x,j)=>near(x,r.xs[j]))&&pitchCheck(xs,'equal',kit.arcade.relativeTolerance).good,i);
   for(const rib of ribs){
     const q=t.crowns.find(q=>q.id===rib.id);
     test('spring',near(q.w,r.pitch)&&near(q.x,rib.x)&&near(q.y+q.h-1/61.5,r.spring)&&q.maxGap<=kit.scale.tolerancePx,rib.id);
   }
 }
 for(const q of t.apertures){
   const p=by(q.id),door=p.kind==='doorway';
   test('axis',near(mid(q),mid(p))&&(door?of('masonry').some(r=>near(mid(r),mid(p))&&near(r.y+r.h,p.y)):
     of('rib').some(r=>near(mid(r),mid(p))&&r.y<=p.y)),p.id);
   test('view',door?q.key==='jambB':p.kind==='window'?q.key==='frost':p.kind==='archway'?q.key==='gate':q.key==='recess',p.id);
 }
 for(const p of of('banner','wash','sconce','recess','window','archway','knee')){
   const obstacles=[...of('pier','plinth','recess','window','archway','wash','banner','sconce'),...t.ribs];
   const blocked=obstacles.filter(q=>q.id!==p.id&&hit(p,q));
   test('wall attachment',!blocked.length,[p.id,blocked.map(b=>b.id).slice(0,2)]);
   if(p.kind==='knee')continue;
   const raised={...p,y:p.y-lift};
   for(const q of of('slab','bridge','deck','knee','chain','ladder')){
     const top=['deck','bridge'].includes(q.kind)?lift:0;
     test('headroom',!hit(raised,{...q,y:q.y-top,h:q.h+top}),[p.id,q.id]);
   }
 }
 for(const p of of('ladder','standing').filter(p=>p.kind==='ladder'||p.art==='bunk')){
   test('uprights',!of('pier').some(q=>hit(p,q)),p.id);
 }
 for(const q of t.shadows)test('shadow',Math.abs(q.sigma-kit.depth.softness*q.gap*61.5)<1e-5,q.id);
 const altered=structuredClone(s);altered.parts.find(p=>p.kind==='ladder').x+=6/s.scale;
 assert(check(altered).bad&&check(altered).plan.some(e=>!e.ok));
 const lost=structuredClone(s);lost.links.splice(lost.links.findIndex(l=>l.from.startsWith('bridge')),1);
 assert(check(lost).unsupported.length);
 const result={id,counts,metrics:numbers(metrics[i]),window:windowCheck(metrics[i]),roots:a.roots,walks:a.walks,contacts:a.contacts,
   placement:b.counts,maxPx:Math.max(...residuals.map(r=>r.err)),planes:t.planes,residuals};
 console.log(id,counts,result.metrics,result.maxPx);
 writeFileSync(file('checks/'+id+'.json'),JSON.stringify(result,(_,v)=>typeof v==='number'?+v.toFixed(6):v,2)+'\n');
}
if(failed.length)console.log(failed.slice(0,20));
assert.equal(failed.length,0);
