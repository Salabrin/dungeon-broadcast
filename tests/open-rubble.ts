import { edgeStep, advance, issue, observe, RULES, type GameState } from '../src/sim';
import { expect } from 'vitest';

// Earlier topology and perception contracts describe open corridors. Prepare
// that layout through real hand clears, retaining the original clock and actors.
export function openRubble(s: GameState) {
  const setup = structuredClone(s);
  setup.groups = [];
  for (const e of setup.edges.filter(e => e.obstacle)) {
    setup.hero.at = e.a;
    setup.hero.step=edgeStep(setup.rooms[e.a],setup.rooms[e.b]);
    setup.hero.stamina = RULES.handRubble.stamina;
    expect(issue(setup,{type:'edge',from:e.a,to:e.b,method:'hands'})).toBeNull();
    advance(setup,RULES.handRubble.time);
    expect(e.obstacle).toBeUndefined();
  }
  s.edges = setup.edges;
  observe(s);
}
