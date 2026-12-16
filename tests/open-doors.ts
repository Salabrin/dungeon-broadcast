import {fixedFloor as createGame} from './fixed-floor';
import { observe} from '../src/sim';

// Pre-door room, sight and combat fixtures exercise a clear approach.
export function openDoorFloor(seed:number) {
  const s=createGame(seed);
  for(const edge of s.edges) if(edge.door) edge.door.state='open';
  observe(s);
  return s;
}
