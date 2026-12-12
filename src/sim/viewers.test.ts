import {openDoorFloor} from '../../tests/open-doors';
import {edgeStep} from './positions';
import { describe, expect, it } from 'vitest';
import { issue, advance } from './game';
import { grant } from './pack';
import { maxHp } from './rules';
import type { GameEvent, GameState } from './types';
import { updateViewers } from './viewers';

function arena() {
  const s = openDoorFloor(7);
  const g = s.groups[0]!;
  s.groups = [g];
  g.at = 1; g.behaviour = 'sit'; g.estimate = null;
  g.foes = [{...g.foes[0]!, kind:'rat', hp:1, maxHp:1, atk:1, xp:0}];
  s.viewers.count = s.viewers.peak = 200;
  return {s,g};
}
const changes = (events:GameEvent[]) => events.filter(e=>e.type === 'viewers');

describe('win table', () => {
  const cases = [
    // kind, gap, blind, ending health, preceding wins, expected summed percentage
    ['rat',0,false,1,0,0.5], ['gatekeeper',0,false,1,0,10], ['rat',0,true,1,0,3.5],
    ['rat',1,false,1,0,3.5], ['rat',2,false,1,0,6.5], ['rat',4,false,1,0,6.5],
    ['rat',0,false,0.25,0,0.5], ['rat',0,false,0.24,0,4.5], ['rat',0,false,0.10,0,4.5],
    ['rat',0,false,0.09,0,8.5], ['rat',0,false,1,1,0.5], ['rat',0,false,1,2,1],
    ['rat',0,false,1,3,1], ['rat',1,true,0.24,0,10.5], ['gatekeeper',-2,true,0.09,3,-1],
    ['rat',-1,false,1,0,0.5],
  ] as const;
  for (const [kind,gap,blind,health,streak,percent] of cases) {
    it(`${kind}, gap ${gap}, blind ${blind}, health ${health}, prior wins ${streak}`, () => {
      const {s,g} = arena();
      s.hero.level = 3;
      s.hero.hp = maxHp(3)*health;
      Object.assign(g.foes[0]!,{kind,level:3+gap});
      g.estimate = blind ? null : [3,3];
      s.viewers.kinds = [kind];
      s.viewers.streak = streak;
      expect(issue(s,{type:'go',room:1})).toBeNull();
      expect(changes(advance(s,3))).toHaveLength(0);
      expect(s.viewers.fight?.blind).toBe(blind);
      expect(changes(advance(s,2))).toEqual([expect.objectContaining({room:1,amount:percent*2})]);
      expect(changes(advance(s,1))).toHaveLength(0);
    });
  }
  it('keeps the starting level gap through a level gain on the finishing blow', () => {
    const {s,g} = arena();
    Object.assign(g.foes[0]!,{level:3,xp:40});
    issue(s,{type:'go',room:1}); advance(s,3);
    expect(changes(advance(s,2)).map(c=>c.reasons)).toEqual([['levelUp'],['win','blind','farAbove']]);
  });
});

describe('other changes and the quiet clock', () => {
  const rows: [GameEvent,number][] = [
    [{type:'levelup',level:2},2], [{type:'passage',room:1},6],
    [{type:'edgeOpened',room:1,wall:true},4], [{type:'edgeOpened',room:1},0],
    [{type:'attackStart',room:1},4], [{type:'noticed',room:1},2],
    [{type:'searched',room:1,found:true},1], [{type:'searched',room:1,found:false},0],
    [{type:'ko'},-20], [{type:'clear',room:1,empty:true},0], [{type:'pickedUp',room:1},0],
    [{type:'scouted',room:1,lo:1,hi:1,foes:0,kind:''},0], [{type:'campBuilt',room:1},0],
    [{type:'enter',room:1,foes:1,kind:'rat',blind:true},0],
  ];
  it.each(rows)('applies %j once and restarts quiet', (e,amount) => {
    const {s} = arena();
    s.viewers.kinds = ['rat'];
    s.viewers.quietSteps = 149;
    const events = [e];
    updateViewers(s,events,0,false);
    expect(changes(events).map(c=>c.amount)).toEqual(amount ? [amount] : []);
    expect(s.viewers.quietSteps).toBe(0);
    if (e.type === 'edgeOpened' && e.wall) {
      const next = [e] as GameEvent[];
      updateViewers(s,next,0,false);
      expect(changes(next).map(c=>c.amount)).toEqual([2]);
    }
  });
  it('knocking through a cracked wall uses the same floor allowance as a solid wall', () => {
    const s = openDoorFloor(7); s.groups = [];
    const wall = s.edges.find(e=>e.kind === 'wall')!;
    const from = s.rooms[wall.a]!.sealed ? wall.b : wall.a;
    const to = from === wall.a ? wall.b : wall.a;
    s.hero.at = from;s.hero.step=edgeStep(s.rooms[from],s.rooms[to]);
    issue(s,{type:'pickUp',item:grant(s,'pickaxe').id});
    expect(issue(s,{type:'edge',from,to,method:'pickaxe'})).toBeNull();
    expect(changes(advance(s,10)).map(c=>[c.reasons,c.amount])).toEqual([[['firstWall'],2]]);
    const events:GameEvent[] = [{type:'edgeOpened',room:from,wall:true}];
    updateViewers(s,events,0,false);
    expect(changes(events).map(c=>[c.reasons,c.amount])).toEqual([[['laterWall'],1]]);
  });
  it('starts at 15 seconds, repeats on 5 seconds, stops at 10% including rounding', () => {
    const s = openDoorFloor(1); s.groups = [];
    s.viewers.count = s.viewers.peak = 179;
    expect(changes(advance(s,14.9))).toHaveLength(0);
    expect(changes(advance(s,0.1)).map(c=>c.amount)).toEqual([-1]);
    expect(changes(advance(s,4.9))).toHaveLength(0);
    expect(changes(advance(s,0.1)).map(c=>c.amount)).toEqual([-1]);
    advance(s,500);
    expect(s.viewers.count).toBe(162);
    expect(s.viewers.quietLost).toBe(17);
    expect(changes(advance(s,100))).toHaveLength(0);
  });
  it('only records actual losses above the floor and classifies big changes after clamping', () => {
    const {s} = arena(); s.viewers.count = 102;
    const ko:GameEvent[] = [{type:'ko'}];
    updateViewers(s,ko,0,false);
    expect(changes(ko)).toMatchObject([{amount:-2,total:100,big:false}]);
    updateViewers(s,ko,0,false);
    expect(s.viewers.changes).toHaveLength(1);
  });
  it('a stop preserves quiet; a successful pickup resets it immediately', () => {
    const {s} = arena();
    expect(issue(s,{type:'search',room:0})).toBeNull();
    advance(s,2);
    expect(issue(s,{type:'stop'})).toBeNull();
    expect(s.viewers.quietSteps).toBe(20);
    const item = grant(s,'health');
    expect(issue(s,{type:'pickUp',item:item.id})).toBeNull();
    expect(s.viewers.quietSteps).toBe(0);
  });
  it('camp rest and building a camp each end the win streak', () => {
    const {s} = arena(); s.viewers.streak = 2;
    s.hero.step=s.rooms[0].campStep;issue(s,{type:'rest',room:0});
    advance(s,0.1); expect(s.viewers.streak).toBe(0);
    s.rooms[0]!.camp = false; s.viewers.streak = 2;
    issue(s,{type:'camp',room:0}); advance(s,9);
    expect(s.viewers.streak).toBe(0);
  });
});

describe('interrupted and saved fights', () => {
  for (const outcome of ['retreat','low retreat','ko'] as const) {
    it(outcome + ' pays no win, retries once across reload, and remembers each kind', () => {
      const {s,g} = arena();
      const first = g.foes[0]!;
      g.foes = [first,{...first,kind:'bat'},{...first,kind:'bat'}];
      // Keep the injured group beyond rat sight during recovery.
      s.rooms[0].campStep=2;
      s.viewers.streak = 2;
      issue(s,{type:'go',room:1});
      expect(changes(advance(s,3)).map(c=>[c.kind,c.amount])).toEqual([['rat',2],['bat',2]]);
      let events:GameEvent[] = [];
      if (outcome === 'ko') {
        s.hero.hp = 1;
        events = advance(s,2);
        expect(s.act.type).toBe('ko');
        advance(s,13);
      } else {
        s.hero.hp = outcome === 'retreat' ? maxHp(1) : 1;
        expect(issue(s,{type:'go',room:0},events)).toBeNull();
        advance(s,3);
      }
      expect(changes(events).map(c=>c.amount)).toEqual([outcome === 'ko' ? -20 : outcome === 'retreat' ? -6 : -2]);
      expect(s.viewers.streak).toBe(0);
      expect(s.viewers.quietSteps).toBeLessThan(150);
      expect(issue(s,{type:'edge',from:0,to:1,method:'close'})).toBeNull();advance(s,4);
      expect(issue(s,{type:'rest',room:s.hero.at})).toBeNull();advance(s,14);
      expect(issue(s,{type:'edge',from:0,to:1,method:'open'})).toBeNull();advance(s,3.1);
      expect(s.groups[0].opening).toBe('read');advance(s,.5);
      expect(s.act.type).toBe('fight');
      expect(changes(advance(s,1))).toHaveLength(0);
      const copy:GameState = JSON.parse(JSON.stringify(s));
      const pay = changes(advance(copy,8));
      expect(pay).toHaveLength(1);
      expect(pay[0]!.reasons).toContain('win');
      advance(s,8);
      expect(s.viewers).toEqual(copy.viewers);
      expect(changes(advance(copy,1))).toHaveLength(0);
    });
  }
  it('replays a seeded order stream in different frame sizes, including quiet after a win', () => {
    function run(dt:number) {
      const {s} = arena();
      issue(s,{type:'go',room:1});
      for (let i=0;i<40/dt;i++) advance(s,dt);
      return s.viewers;
    }
    expect(run(0.1)).toEqual(run(0.5));
  });
});
