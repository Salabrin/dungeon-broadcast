import {generateFloor} from '../src/sim/floorgen';
import {measure,report} from '../src/dev/measure';

const count=Number(process.argv[2]??200);
if(!Number.isInteger(count) || count<1) throw Error('Use a positive number of seeds');
const floors=Array.from({length:count},(_,i)=>generateFloor({s:i+1}));
console.log(report(measure(floors)));
