import {it,expect} from 'vitest';
import {advance,atTop,createGame,edgeStep,issue,lineDistance,observe,RULES} from '../src/sim';
import {emptyRoom} from '../src/sim/fill';
import {link,type Way} from '../src/sim/geometry';

function pair(kind:Way) {
  const s=createGame(1),g=s.groups[0];
  const a=emptyRoom(0,0,2,kind==='shaft'?6:3,kind==='shaft'?4:12);
  const b=emptyRoom(1,kind==='ladder'?0:a.wallSteps.right/8,
    kind==='door'?2:kind==='stairs'?1.5:kind==='ladder'?.5:kind==='shaft'?0:1,2,8);
  const e=link(a,b);
  expect(e.way).toBe(kind);
  e.door={state:'open',hp:10};
  s.edges=[e];s.rooms=[a,b];s.passages=[];s.groups=[];
  a.knowledge=b.knowledge='cleared';
  s.hero.at=0;s.hero.step=edgeStep(a,b);
  Object.assign(g,{at:1,home:1,from:1,behaviour:'sit'});
  g.foes=[{...g.foes[0],step:edgeStep(b,a),kind:'rat',atk:5,hp:100,maxHp:100}];
  return {s,g,a,b,e};
}
it.each([['door',0],['stairs',4],['ladder',12],['wall ladder',8],['shaft',16]] as const)(
  'crosses a %s in either direction paying exactly %i steps',(kind,n)=>{
    const {s,a,b}=pair(kind);
    for(const [from,to] of [[a,b],[b,a]]) {
      const stamina=s.hero.stamina;
      expect(issue(s,{type:'go',room:to.id,step:edgeStep(to,from)})).toBeNull();
      if(n) {advance(s,n*RULES.walkTime/8-.1);expect(s.hero.at).toBe(from.id);}
      advance(s,.1);
      expect([s.hero.at,s.hero.stamina]).toEqual([to.id,stamina-n/2]);
    }
  });
it.each(['stairs','wall ladder','shaft','ladder'] as const)('requires a clear %s and a target aligned with the climb',kind=>{
  const {s,g,b,e}=pair(kind);
  const rise=(s.rooms[0].row-b.row)*8;
  expect(lineDistance(s,g)).toBe(rise);
  s.hero.step++;expect(lineDistance(s,g)).toBe(Infinity);s.hero.step--;
  s.hero.ladder={to:1,rung:1.5,travelled:.5};
  expect(lineDistance(s,g)).toBe(rise-1.5);
  e.door!.state='shut';observe(s);
  expect([lineDistance(s,g),b.inSight]).toEqual([Infinity,false]);
  e.door!.state='open';expect(lineDistance(s,g)).toBe(rise-1.5);
});
it('stops at a stair door, peeps through, opens, closes and boards it',()=>{
  const {s,e}=pair('stairs');
  e.door!.state='shut';
  s.rooms[1].knowledge='detected';issue(s,{type:'go',room:1});advance(s,2);expect(atTop(s,1)).toBe(true);
  expect(issue(s,{type:'scout',from:0,room:1})).toBeNull();
  expect([e.door!.state,s.stats.peeps]).toEqual(['shut',1]);
  for(const method of ['open','close','build']) {
    expect(issue(s,{type:'edge',from:0,to:1,method})).toBeNull();
    advance(s,method==='build'?8:1);
    if(method==='build') expect(e.barricade).toBeDefined();
    else expect(e.door!.state).toBe(method==='open'?'open':'shut');
  }
});
it('lets a pursuer break a shut stair door',()=>{
  const {s,e,g}=pair('stairs');
  e.door!.state='shut';s.groups=[g];
  Object.assign(g,{hunting:true,trail:0,due:0});
  advance(s,10.2);expect(e.door!.state).toBe('broken');
});
