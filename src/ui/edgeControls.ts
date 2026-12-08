import { check, edgeBetween, edgeCost, methodsFor, obstacleAt, type EdgeOrder, type GameState } from '../sim';
import { REFUSAL, walls } from './strings';

export function edgeOptions(s: GameState, from: number, to: number) {
  const edge = edgeBetween(s,from,to);
  const obstacle = obstacleAt(s,from,to);
  if (!obstacle && (!edge || edge.kind === 'wall')) return [];
  const methods = obstacle ? Object.keys(methodsFor(obstacle)) : [edge!.barricade ? 'remove' : 'build'];
  const a = s.rooms[from]!, b = s.rooms[to]!;
  return methods.map(method => {
    const order: EdgeOrder = {type:'edge',from,to,method};
    const cost = edgeCost(s,order)!;
    const why = check(s,order);
    return {order, why, label:walls.cost(method,cost.time,cost.stamina),
      direction:walls.direction(b.col-a.col,b.row-a.row)+(obstacle ? ' · '+walls.kindName(obstacle) : ''), refusal:why ? REFUSAL[why] : ''};
  });
}
