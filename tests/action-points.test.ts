import { describe, expect, it } from 'vitest';
import { actionPoints } from '../src/ui/actionPoints';
import { advance, check, createGame, grant, issue, RULES } from '../src/sim';

function storeroom() {
  const s=createGame(7);
  s.hero.at=1;
  s.groups=[]; s.passages=[];
  s.rooms=s.rooms.slice(0,5);
  const coords=[[0,0],[1,0],[2,0],[1,1],[3,0]];
  s.rooms.forEach((r,i)=>Object.assign(r,{col:coords[i][0],row:coords[i][1],knowledge:i===4?'detected':'cleared',
    camp:i===1,sealed:false,exit:false,mark:'ordinary',opened:1,searched:false,draught:false}));
  s.edges=[{a:0,b:1,kind:'door',obstacle:'rubble'},{a:1,b:2,kind:'door'},{a:2,b:4,kind:'door'}];
  return s;
}
describe('map action points',()=>{
  it('puts the remaining search and each physical edge on exactly one thing',()=>{
    const s=storeroom(); issue(s,{type:'pickUp',item:grant(s,'pickaxe').id});
    const before=structuredClone(s), points=actionPoints(s);
    expect(points.map(p=>[p.kind,p.to])).toEqual([['search',undefined],['rubble',0],['through',2],['wall',3]]);
    expect(points[2].order).toEqual({type:'go',room:2});
    expect(points[2].secondary?.order).toEqual({type:'edge',from:1,to:2,method:'build'});
    expect(points[0].seconds).toBe(RULES.searchTime/2);
    expect(points[0].choices[0].stamina).toBe(RULES.searchCost/2);
    expect(points[1].choices.map(c=>c.refusal)).toEqual(['','']);
    expect(s).toEqual(before);
  });
  it('omits a finished search and omits times from refused points and choices',()=>{
    const s=storeroom(); s.rooms[1].searched=true;
    const points=actionPoints(s);
    expect(points.some(p=>p.kind==='search')).toBe(false);
    const wall=points.find(p=>p.kind==='wall')!;
    expect(wall.seconds).toBeNull();
    expect(wall.choices[0].seconds).toBeNull();
    expect(wall.lines.join(' ')).not.toMatch(/\d+ s\b/);
  });
  it('keeps only the destination stop across the walk and never displays walking time',()=>{
    const s=storeroom();
    const walking=actionPoints(s,4).filter(p=>p.kind==='through' || p.kind==='go');
    expect(walking.length).toBeGreaterThan(1);
    for(const p of walking) {
      expect(p.seconds).toBeNull(); expect(p.choices[0].seconds).toBeNull();
      expect(p.lines.join(' ')).toMatch(/stamina/); expect(p.lines.join(' ')).not.toMatch(/\d+ s\b/);
    }
    issue(s,{type:'go',room:2});
    for(const dt of [0,.5]) {
      advance(s,dt);const points=actionPoints(s,4);
      expect(points).toHaveLength(1);
      expect(points[0]).toMatchObject({kind:'go',room:2,state:'running',order:{type:'stop'},seconds:null});
      expect(points[0].lines.join(' ')).toMatch(/stamina/);
    }
  });
  it('explains the slow way and refuses walls without a tool',()=>{
    const s=storeroom(), points=actionPoints(s);
    expect(points.find(p=>p.kind==='rubble')?.state).toBe('slow way');
    expect(points.find(p=>p.kind==='rubble')?.lines.join(' ')).toMatch(/pickaxe/i);
    expect(points.find(p=>p.kind==='wall')?.state).toBe('refused');
    for(const stamina of [100,0]) for(const supplies of [0,2]) {
      Object.assign(s.hero,{stamina,supplies}); s.rooms[1].camp=false;
      for(const p of actionPoints(s,4)) expect(check(s,p.order)===null).toBe(['can do','slow way'].includes(p.state));
    }
  });
  it('adds only go and scout on a selected distant room and includes the approach',()=>{
    const s=storeroom(), remote=actionPoints(s,4).filter(p=>p.room===4);
    expect(remote.map(p=>p.kind)).toEqual(['go','scout']);
    expect(remote.map(p=>p.seconds)).toEqual([null,RULES.scoutTime]);
    expect(remote[1].lines.join(' ')).toMatch(/chance to spot/);
    s.rooms[2].memory.present=true;
    expect(actionPoints(s,4).find(p=>p.kind==='go')?.lines).toContain('The route crosses a room last seen occupied.');
  });
  it('a fight offers only retreat, issued as a checked go order',()=>{
    const s=storeroom(); s.act={type:'fight',t:0};
    const ps=actionPoints(s,2);
    expect(ps.map(p=>p.kind)).toEqual(['retreat']); expect(check(s,ps[0].order)).toBe(null);
  });
  it('shows progress and stops in place without undoing opened containers',()=>{
    const s=storeroom();
    expect(issue(s,{type:'search',room:1})).toBeNull();
    advance(s,.5);
    const p=actionPoints(s).find(p=>p.kind==='search')!;
    expect(actionPoints(s,4)).toHaveLength(1); expect(p.state).toBe('running'); expect(p.progress).toBeGreaterThan(.5);
    expect(p.canStop).toBe(true);expect(p.order).toEqual({type:'stop'});
    expect(issue(s,p.order)).toBeNull(); expect(s.act.type).toBe('idle'); expect(s.hero.at).toBe(1);
    expect(s.rooms[1].opened).toBe(1);
  });
  it('shows only the running job even with another room selected',()=>{
    const s=storeroom(), from=s.hero.at;
    s.rooms[from].camp=false;
    s.rooms[4].knowledge='detected';
    const build={type:'edge',from,to:2,method:'build'} as const;
    const removal={type:'work',order:{...build,method:'remove'},duration:4,t:1} as const;
    for(const [act,kind] of [
      [{type:'camp',t:1},'camp'],[{type:'scout',room:4,t:1},'scout'],
      [{type:'work',order:build,duration:8,t:0},'build'],[{type:'fight',t:0,removal},'remove'],
      [{type:'work',order:{...build,to:0,method:'hands'},duration:40,t:3},'rubble'],
    ] as const) {
      s.act=act;
      const points=actionPoints(s,4);
      expect(points).toHaveLength(1);
      expect(points[0]).toMatchObject({kind,state:'running',order:{type:'stop'}});
      expect(points[0].seconds).toBeGreaterThan(0);
    }
  });
  it('a walk committed to entering an uncleared room has no interruption',()=>{
    const s=storeroom();s.rooms[2].knowledge='detected';
    issue(s,{type:'go',room:2});
    expect(actionPoints(s).find(p=>p.state==='running')?.canStop).toBe(false);
  });
});
