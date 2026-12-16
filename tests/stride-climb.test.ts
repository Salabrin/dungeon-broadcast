import {expect,it} from 'vitest';
import {advance,createGame,edgeBetween,edgeStep,heroFoot,issue,RULES} from '../src/sim';
import {resumeRoomSave} from '../src/sim/game';
import {climb} from '../src/sim/geometry';

it('returns an interrupted stride to the ladder before spending time on the first rung',()=>{
  const s=createGame(1),h=s.hero,a=s.rooms[4],b=s.rooms[5];
  s.groups=[];
  edgeBetween(s,4,5)!.door!.state='open';
  b.knowledge='cleared';
  h.at=a.id;
  const step=h.step=edgeStep(a,b),stamina=h.stamina;
  const speed=RULES.steps/RULES.walkTime,partial=3*RULES.step*speed;
  h.stride={to:step-1,fraction:partial,travelled:partial};
  expect(issue(s,{type:'go',room:b.id,step:edgeStep(b,a)},[])).toBeNull();
  const loaded=structuredClone(s);
  resumeRoomSave(loaded);
  expect(loaded.hero.ladder).toBeUndefined();
  for(let i=1;i<=3;i++){
    advance(s,RULES.step);
    expect(heroFoot(s)).toBeCloseTo(step-partial+i*RULES.step*speed);
    expect(h.ladder?.rung??0).toBe(0);
  }
  expect(h.stride).toBeUndefined();
  // The interrupted step had not been charged yet. Pay both directions.
  const cost=RULES.walkCost/RULES.steps;
  expect(stamina-h.stamina).toBeCloseTo(2*partial*cost);
  advance(s,RULES.step);
  expect(heroFoot(s)).toBe(step);
  expect(h.ladder!.rung).toBeCloseTo(RULES.step*speed);
  const height=climb(a,b);
  advance(s,height/speed-2*RULES.step);
  expect(h.at).toBe(a.id);
  advance(s,RULES.step);
  expect(h.at).toBe(b.id);
  expect(h.ladder).toBeUndefined();
  expect(s.time).toBeCloseTo((partial+height)/speed);
  expect(stamina-h.stamina).toBeCloseTo((2*partial+height)*cost);
});
