import {expect,it} from 'vitest';
import {arrive,containerCount,createGame,roomThought,RULES,searchHunch,type GameEvent} from '../src/sim';
import {int} from '../src/sim/rng';
import {logLine} from '../src/ui/strings';

it('draws the face first, then difficulties by index, independent of the arrival step and main stream',()=>{
  for(let seed=1;seed<=30;seed++) {
    const s=createGame(seed), r=s.rooms[1];
    r.mark='cluttered';
    const other=structuredClone(s),rng=s.rng.s;
    s.hero.step=0;other.hero.step=8;
    roomThought(s,r,[]);roomThought(other,other.rooms[1],[]);
    const {face,containers}=r.containerChecks!;
    expect(other.rooms[1].containerChecks).toMatchObject({face,containers});
    expect(s.rng.s).toBe(rng);
    const local={s:(seed^Math.imul(r.id+1,0x9e3779b1))|0};
    expect(face).toBe(int(local,1,20));
    expect(containers.map(c=>c.need)).toEqual(containers.map(()=>16+int(local,-4,4)));
  }
});

it.each([25,40,55,70])('reads within three points of %i percent across all containers on 30 floors',percent=>{
  const skill=[25,40,55,70].indexOf(percent),base=[16,13,10,7][skill];
  let n=0,hits=0;
  for(let seed=1;seed<=30;seed++) {
    const s=createGame(seed);
    for(const r of s.rooms) {
      if(!containerCount(r)) continue;
      delete r.containerChecks;
      s.hero.intuition=skill;
      s.hero.hunches=5*skill;
      const events:GameEvent[]=[];
      roomThought(s,r,events);
      const {face,containers}=r.containerChecks!;
      expect(containers.length).toBe(containerCount(r));
      let read=0;
      for(const c of containers) {
        expect(Number.isInteger(c.need) && Math.abs(c.need-base)<=4).toBe(true);
        n++;
        if(face>=c.need) {hits++;read++;}
        else expect(c.mark).toBeNull();
      }
      expect(events).toEqual([{type:'hunchRoll',room:r.id,face,read,total:containers.length}]);
      expect(s.hero.hunches).toBe(skill*5+Number(read>0));
      expect(logLine(events[0],String)?.[0]).toBe('Hunch '+face+': '+(read?'read '+read+' of '+containers.length:'nothing stands out'));
    }
  }
  expect(Math.abs(100*hits/n-percent)).toBeLessThanOrEqual(3);
});

it.each([[0,'worth'],[1,'empty'],[.63,null]] as const)('marks only conclusive reads at search roll %s', (searchRoll,mark)=>{
  let passed=0,failed=0;
  for(let seed=1;seed<=30;seed++){
    const s=createGame(seed),r=s.rooms[1];
    Object.assign(r,{mark:'cluttered',searchRoll,pouchCache:false,searchDraught:null});
    roomThought(s,r,[]);
    const {face,containers}=r.containerChecks!;
    for(const c of containers) {
      const hit=face>=c.need;
      const reward=c.index===r.id%containers.length;
      if(reward) {if(hit) passed++;else failed++;}
      expect(searchHunch(r,c.index)).toBe(hit?(reward?mark:'empty'):null);
      r.openOrder=[c.index];
      expect(searchHunch(r,c.index)).toBeNull();
      r.openOrder=[];
    }
  }
  expect(Math.min(passed,failed)).toBeGreaterThan(0);
});

it('rolls on first arrival even before combat clears the room, and gives one practice per successful room',()=>{
  const s=createGame(7);
  s.hero.hunches=s.hero.intuition=0;
  for(const r of s.rooms.slice(1)) {
    r.mark='cluttered';s.hero.at=r.id;
    s.edges=[]; // isolate the room from direction hunches
    const events:GameEvent[]=[];
    arrive(s,r,events);
    expect(events).toHaveLength(1);
    const before=s.hero.hunches;
    expect(s.hero.intuition).toBe(Math.min(3,Math.floor(before/5)));
    arrive(s,r,events);
    expect(events).toHaveLength(1);
    expect(s.hero.hunches).toBe(before);
  }
  expect(s.hero.hunches).toBeGreaterThanOrEqual(5);
  expect(RULES.hunchesPerSkill).toBe(5);
});

it('keeps a bare room free of container rolls',()=>{
  const s=createGame(1),r=s.rooms[1],events:GameEvent[]=[];
  r.mark='bare';
  arrive(s,r,events);roomThought(s,r,events);
  expect(r.containerChecks).toBeUndefined();
  expect(events.every(e=>e.type!=='hunchRoll')).toBe(true);
});
