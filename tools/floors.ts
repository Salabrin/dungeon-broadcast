import {readFileSync} from 'node:fs';
import {decode} from '../src/dev/exchange';
import {apply} from '../src/dev/tuning';
import {generate} from '../src/sim/floorgen';
import {measure,report} from '../src/dev/measure';

const args=process.argv.slice(2),index=args.indexOf('--set');
const file=index<0?undefined:args.splice(index,2)[1];
if(index>=0&&!file) throw Error('Use --set path or --set - for stdin');
const preset=file?decode(readFileSync(file==='-'?0:file,'utf8')):undefined;
for(const value of preset?.stale??[])console.log('No longer applies · '+value);
const {data}=apply(preset?.changes??{},preset?.catalog);
const count=Number(args[0]??200);
if(!Number.isInteger(count) || count<1) throw Error('Use a positive number of seeds');
const floors=Array.from({length:count},(_,i)=>generate({s:i+1},data));
console.log(report(measure(floors,data.catalog),data.catalog));
