// Step 1 regression and step 2 trial layouts, using the previous audit as read-only evidence.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {kit} from './layout.mjs';
import {pitchCheck,setOut,fit} from './order.mjs';
const previous=name=>JSON.parse(readFileSync(new URL('../round12/'+name+'.json',import.meta.url)));
const old=previous('kit'),hall=previous('checks/ae1').scene;
const measure=xs=>pitchCheck(xs,'equal',kit.arcade.relativeTolerance);
const ae1=measure(hall.parts.filter(p=>p.kind==='pier').map(p=>p.x+p.w/2));
const ae2=old.windows.ae2.bays.map(([xs])=>measure(xs));
assert.equal(ae1.good,false);
assert.deepEqual(ae1.widths.map(v=>v.toFixed(2)),['6.23','15.08','2.76']);
assert(measure([0,5,10.1]).good);
assert(!measure([0,5,10.101]).good);

const fixed=hall.parts;
const intercept=(x,w,p)=>p.x<x+w/2&&p.x+p.w>x-w/2;
const trials=[4,5,6].map(count=>{
  const trial=setOut({...kit.windows.af1,run:{order:'equal',count}},kit.arcade);
  const fixedConflicts=[],refit=[];
  for(const x of trial.xs){
    for(const p of fixed){
      if(!intercept(x,kit.arcade.width,p))continue;
      if(p.kind==='ladder')fixedConflicts.push({pier:x,ladder:p.x+p.w/2});
      if(['knee','banner','wash','recess','window','archway'].includes(p.kind))
        refit.push({pier:x,part:p.id,x:p.x,right:p.x+p.w});
      if(p.art==='bunk'&&kit.arcade.bunkPosts.some(([l,r])=>intercept(x,kit.arcade.width,{x:p.x+l*p.w,w:(r-l)*p.w})))
        refit.push({pier:x,part:'bunk upright'});
    }
  }
  const end=trial.centres.at(-1);
  const gate=hall.parts.find(p=>p.kind==='archway');
  const stair=hall.parts.find(p=>p.kind==='stringer');
  const edge=stair.x+stair.w;
  const openings=fit(kit.fitting.axes,trial);
  return {...trial,fixedConflicts,refit,openings,lastBay:{axis:end,stairEnd:edge,
    oldGateLeft:end-gate.w/2,doorHeightGateLeft:end-openings[1][3]/2}};
});
assert.deepEqual(trials.map(t=>t.fixedConflicts.length),[0,1,0]);
const summary={ae1,ae2,trials};
writeFileSync(new URL('checks/study.json',import.meta.url),JSON.stringify(summary,null,2)+'\n');

if(process.argv.includes('--test-ae1')){
  console.log('AE1 under the equal order:',ae1.widths.map(w=>w.toFixed(2)),ae1.good?'PASS':'FAIL');
  process.exitCode=ae1.good?0:1;
}
