import {expect,it} from 'vitest';
import {createGame,edgeStep,maxHp,staminaLimit,type GameState} from '../src/sim';
import {chooseCareful,playerTick} from '../tools/botlib';

function doorway(){
  const s=createGame(18);
  const here=s.rooms[0];
  s.rooms=s.rooms.slice(0,3);
  s.edges=[1,2].map(b=>({a:0,b,kind:'door',door:{state:'open',hp:10}}));
  s.hero.at=0;
  here.camp=true;here.knowledge='cleared';
  for(const r of s.rooms.slice(1)){
    r.knowledge='scouted';r.scouted=true;r.sealed=false;r.memory.present=false;
  }
  s.groups=s.groups.slice(0,1);
  const group=s.groups[0];
  group.at=group.home=1;group.engaged=true;
  playerTick(s,'bold',state=>{
    delete state.groups[0].engaged;
    return [{type:'ko'}];
  });
  return s;
}
function decision(s:GameState){
  chooseCareful(s,false,'bold');
  const a=s.act;
  return a.type==='walk'?(a.after??a.path.at(-1)):a.type==='work'?a.order:a.type;
}
it('prefers a different target and a different shut door after a fight across a doorway',()=>{
  const s=doorway();
  expect(decision(s)).toBe(2);
  for(const stronger of [false,true]){
    const d=doorway();
    for(const e of d.edges)e.door!.state='shut';
    for(const r of d.rooms.slice(1))r.knowledge='unknown';
    if(stronger){d.hero.level++;d.hero.hp=maxHp(d.hero.level);d.hero.stamina=staminaLimit(d);}
    expect(decision(d)).toMatchObject({method:'open',to:stronger?1:2});
  }
});
it('works by hand before retrying the only target when rubble cuts off a branch',()=>{
  const s=doorway();
  const e=s.edges[1];delete e.door;e.obstacle='rubble';
  s.rooms[2].knowledge='unknown';
  s.hero.step=edgeStep(s.rooms[0],s.rooms[2]);
  expect(decision(s)).toMatchObject({method:'hands',to:2});
});
it('takes the last target when no other way is left',()=>{
  const s=doorway();s.edges.pop();
  expect(decision(s)).toBe(1);
});
