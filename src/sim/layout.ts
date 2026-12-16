import {next} from './rng';
import type {Spot} from './roomTypes';

// With no stream (the editor sample), show every spot that fits.
export function resolveSpots(spots:Spot[],steps:number,seed?:number){
  const free=Array.from({length:steps-1},(_,i)=>i+1);
  const result:{step:number;spot:Spot}[]=[];
  for(const spot of spots){
    if(spot.minWidth*4>steps)continue;
    if(seed!==undefined && next({s:seed^Math.imul(spot.id,0x85ebca6b)})*100>=spot.chance)continue;
    const want=steps*spot.place;
    const step=free.reduce((a,b)=>Math.abs(b-want)<=Math.abs(a-want)?b:a);
    free.splice(free.indexOf(step),1);
    result.push({step,spot});
  }
  return result.sort((a,b)=>a.step-b.step);
}
