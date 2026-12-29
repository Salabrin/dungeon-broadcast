// Frame ranges are separated by coat and carry state. Rebuild after both audits.
import {readFileSync,writeFileSync} from 'node:fs';
const read=n=>JSON.parse(readFileSync('../../artifacts/fix2/'+n+'.json'));
const before=read('baseline');
const marked={
  idle:{1:[0],2:[118],4:[0],5:[0],6:[0],7:[0]},
  walk:{1:[0],8:[6,12,18,82]},run:{3:[18,19,20],5:[12,18],8:[0,8]},
  flinch:{5:[16,24]},swing:{3:[49,52,64],5:[54,60,66]},draw:{2:[7],5:[12,28]},
  sequence:{2:[232,233,234],3:[234]}
};
let missed=0;
for(const [name,tests] of Object.entries(marked))for(const [rule,frames] of Object.entries(tests)){
  const fails=before[name].bad[rule];
  for(const f of frames)if(!fails.some(([i,coat,armed])=>i===f&&coat&&!armed)){
    console.log('inspect baseline',name,rule,f);missed++;
  }
}
if(missed)process.exitCode=1;
if(process.argv.includes('base'))process.exit();
const after=read('after');
const names=Object.keys(before),rules=Object.keys(before.idle.bad);
const rows=x=>'| '+x.join(' | ')+' |';
const table=[rows(['Rule',...names]),rows(Array(names.length+1).fill('---'))];
const ranges=['# FIX-2 pixel audit ranges','','Zero-based, inclusive. Each column is one render state. Sequence uses its own carry state. An empty cell means zero failures. See NOTE for the visual review boundary.',''];
function compact(values){
 const runs=[];
 for(const f of values){
   if(runs.at(-1)?.[1]===f-1)runs.at(-1)[1]=f;
   else runs.push([f,f]);
 }
 return runs.map(([s,e])=>s===e?s:s+'–'+e).join(', ');
}
for(const rule of rules){
 table.push(rows([rule,...names.map(n=>rule==='9'?'—/eye':[before,after].map(d=>d[n].bad[rule].length).join('/'))]));
 if(rule==='9')continue;
 ranges.push('## '+rule,'',rows(['Build','Move','Coat','Off','Armed coat','Armed off']),rows(Array(6).fill('---')));
 for(const [i,doc] of [before,after].entries())for(const name of names){
   const data=doc[name].bad[rule];if(!data.length)continue;
   ranges.push(rows(['FIX-'+(i+1),name,...[[1,0],[0,0],[1,1],[0,1]].map(([c,a])=>
      compact(data.filter(x=>x[1]===c&&x[2]===a).map(x=>x[0])))]));
 }
 ranges.push('');
}
writeFileSync('../../artifacts/fix2/table.md',table.join('\n')+'\n');
writeFileSync('sheets/fix2/ranges.md',ranges.join('\n').trimEnd()+'\n');
