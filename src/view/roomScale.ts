import type {Room} from '../sim/types';

export const roomWidth=(r:Room)=>r.wallSteps.right*30.75-16;
export const roomHeight=(r:Room)=>(r.height??2)*83-16;
// Preserve the old eight-step fixture anchors. On the grid, inset the
// end steps while keeping hatches on the same cell centre at either end.
export function stepX(step:number,r?:Room) {
  if(!r?.height) return 27+step*22;
  const span=r.wallSteps.right;
  if(step<2) return 18+step*17.75;
  if(span-step<2) return roomWidth(r)-18-(span-step)*17.75;
  return step*30.75-8;
}
export function stepAt(x:number,r:Room) {
  let n=0;
  while(n<r.wallSteps.right && x>=(stepX(n,r)+stepX(n+1,r))/2) n++;
  return n;
}
