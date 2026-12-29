// Frame ranges are separated by coat and carry state. Rebuild after both audits.
import {readFileSync,writeFileSync} from 'node:fs';
const current=process.argv.includes('fix5')?5:process.argv.includes('fix4')?4:process.argv.includes('fix3')?3:2;
const dir='../../artifacts/fix'+current+'/';
const read=n=>JSON.parse(readFileSync(dir+n+'.json'));
const before=read('baseline');
const range=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i);
const marked=current===5?{
  sequence:{swap:[1430],curl:[1430]},draw:{swap:[21],curl:[21],seat:range(11,16),purple:[14]},
  stow:{swap:[36],curl:[36]},pivot:{swap:[14,27],shoulder:[17,20]},turn:{shoulder:[64]},
  walk:{push:[15,65]},run:{stub:[...range(18,21),...range(39,42)]},swing:{seat:range(34,70)},
  climb:{curl:[18,41,48,63,68,84,97,116,123,139,144,161]}
}:current===4?{
  swing:{13:[53],copy:[49],cuff:[0]},walk:{heel:[82],feet:[12],seam:[87]},
  flinch:{14:[28]},sequence:{13:[1395],arrival:[1411]},
  turn:{sockets:[64],carry:[64]},pivot:{steps:[25],sockets:[17]}
}:current===3?{
  walk:{10:[2],stack:[82],collar:[0],weight:[0]},
  run:{wrist:[12],panel:[14]},climb:{grip:[50]},
  swing:{depth:[37],grip:[49],wrist:[46],collar:[49]},stow:{depth:[27]},pivot:{12:[25]}
}:{
  idle:{1:[0],2:[118],4:[0],5:[0],6:[0],7:[0]},
  walk:{1:[0],8:[6,12,18,82]},run:{3:[18,19,20],5:[12,18],8:[0,8]},
  flinch:{5:[16,24]},swing:{3:[49,52,64],5:[54,60,66]},draw:{2:[7],5:[12,28]},
  sequence:{2:[232,233,234],3:[234]}
};
let missed=0;
for(const [name,tests] of Object.entries(marked))for(const [rule,frames] of Object.entries(tests)){
  const fails=before[name].bad[rule];
  const [layer,carry]=current>=4?[0,0]:current===3&&name==='walk'&&rule==='collar'?[0,1]:[1,0];
  for(const f of frames)if(!fails.some(([i,coat,armed])=>i===f&&coat===layer&&armed===carry)){
    console.log('inspect baseline',name,rule,f);missed++;
  }
}
if(current===5)for(const id of ['insideOpen','insideFist','insideStick','insideHook']){
 const {delta,lines}=before.idle.skins[id];
 console.log(id,delta,lines);
 if(!(delta>12||lines<.9||lines>1.1))missed++;
}
if(missed)process.exitCode=1;
if(process.argv.includes('base'))process.exit();
const after=read('after');
const names=Object.keys(before),rules=Object.keys(before.idle.bad);
const rows=x=>'| '+x.join(' | ')+' |';
const table=[rows(['Rule',...names]),rows(Array(names.length+1).fill('---'))];
const ranges=['# FIX-'+current+' pixel audit ranges','','Zero-based, inclusive. Each column is one render state. Sequence uses its own carry state. An empty cell means zero failures. See NOTE for the visual review boundary.',''];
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
   ranges.push(rows(['FIX-'+(current-1+i),name,...[[1,0],[0,0],[1,1],[0,1]].map(([c,a])=>
      compact(data.filter(x=>x[1]===c&&x[2]===a).map(x=>x[0])))]));
 }
 ranges.push('');
}
writeFileSync(dir+'table.md',table.join('\n')+'\n');
writeFileSync('sheets/fix'+current+'/ranges.md',ranges.join('\n').trimEnd()+'\n');
