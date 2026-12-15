import type {Hidden,Room} from '../src/sim/types';

// A hand-built search uses the same boxes and positions as a generated room.
// Historical eight-step rooms kept the first two steps of the five-box fixture.
export function boxes(room:Room,steps:number[],contents:(Hidden|undefined)[]=[]){
  room.containerSteps=steps;
  room.containers=steps.map((_,i)=>({spot:i+1,drawing:'crate',holds:contents[i]}));
}
export const five=[1,2,4,6,7];
export const pouch:Hidden={kind:'pouch',item:'pouch'};
export const health:Hidden={kind:'draught',item:'health'};
export const belt:Hidden={kind:'find',item:'belt',tier:1,table:'gear'};
