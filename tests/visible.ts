import type {generate} from '../src/sim/floorgen';

// Exclude only retired search data and the layout that replaces it.
export function visible(f:ReturnType<typeof generate>){
  const {plan,depth,width,walk,fallback,rejected,emergency,rooms,edges,groups,passages}=f;
  return JSON.stringify([plan,depth,width,walk,fallback,rejected,emergency,
    rooms.map(({mark,searchRoll,pouchCache,searchDraught,containers,containerSteps,...r})=>r),
    edges,groups,passages]);
}
