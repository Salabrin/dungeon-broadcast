import {expect,it} from 'vitest';
import {generateFloor,checkFloor,fits} from '../src/sim/floorgen';
import {type Kind,kinds,plans,pairs,multiplier} from '../src/sim/plans';
import {distances,width,top,left,bottom,way} from '../src/sim/geometry';
import {RULES} from '../src/sim/rules';

const floors=Array.from({length:200},(_,i)=>generateFloor({s:i+1}));
it('satisfies the floor contract including actual steps, fit, placement and openings on seeds 1–200',()=>{
  for(const [i,f] of floors.entries()) {
    const {rooms,edges}=f;
    expect(f.passages).toHaveLength(Math.round(rooms.length/16));
    expect(edges.filter(e=>e.obstacle)).toHaveLength(Math.round(rooms.length*3/32));
    expect(f.emergency).toBe(false);
    expect(checkFloor(rooms,edges),String(i+1)).toBeUndefined();
    const routes=distances(rooms,edges);
    const gate=rooms.find(r=>r.exit)!;
    const main=routes[gate.id].path;
    expect(f.walk).toBeGreaterThanOrEqual(72);
    expect(f.walk).toBe(Math.max(...rooms.filter(r=>fits(r,kinds[1])).map(r=>routes[r.id].distance)));
    expect(distances(rooms,edges.filter(e=>!e.obstacle && e.kind!=='wall'))[gate.id].distance).toBe(f.walk);
    if(f.plan==='deep') {
      expect(top(rooms[0])).toBe(0);
      expect(bottom(gate)).toBe(f.depth*4);
    }
    const occupied=new Set<string>();
    for(const r of rooms) {
      const k=kinds.find(k=>k.name===r.name)!;
      expect(fits(r,k)).toBe(true);
      expect(r.depth).toBeGreaterThanOrEqual(k.away??0);
      if(k.where==='detour') expect(main).not.toContain(r.id);
      if(r.sealed) expect(edges.filter(e=>e.a===r.id||e.b===r.id).map(e=>e.kind)).toEqual(['wall']);
      if(r.name==='shaft') expect([r.containers.length,f.groups.some(g=>g.home===r.id)]).toEqual([0,false]);
      if(r.loot.includes('pickaxe')) expect(routes[r.id].distance).toBeLessThanOrEqual(f.walk/2);
      expect(r.level).toBe(Math.min(RULES.maxLevel,1+Math.floor(routes[r.id].distance/routes[gate.id].distance*11*.45)+Number(r.exit)));
      for(let x=left(r);x<left(r)+width(r);x+=4) for(let y=top(r);y<bottom(r);y+=4) {
        const key=x+','+y;
        if(occupied.has(key)) throw Error('Overlap '+key);
        occupied.add(key);
      }
    }
    for(const item of ['cleaver','pot','vest']) expect(rooms.some(r=>r.depth<=3 && r.loot.includes(item))).toBe(true);
    for(const p of f.passages) {
      expect(way(rooms[p.a],rooms[p.b])).toBeTruthy();
      expect(multiplier(rooms[p.a].name,rooms[p.b].name,pairs)).toBeGreaterThan(0);
    }
    for(const e of edges) {
      expect(e.way).toBeTruthy();
      expect(e.way).toBe(way(rooms[e.a],rooms[e.b]));
      expect(multiplier(rooms[e.a].name,rooms[e.b].name,pairs)).toBeGreaterThan(0);
    }
  }
});
it('replays every draw and stays inside the two retry limits',()=>{
  floors.forEach((floor,i)=>expect(generateFloor({s:i+1})).toEqual(floor));
  expect(floors.filter(f=>f.rejected.length).length).toBeLessThan(20);
  expect(floors.reduce((n,f)=>n+f.fallback,0)*50).toBeLessThan(floors.flatMap(f=>f.rooms).length);
});
it('packs thirty different outlines and boxes, including every plan',()=>{
  const first=floors.slice(0,30);
  expect(new Set(first.map(f=>f.plan))).toEqual(new Set(plans.map(p=>p.give.name)));
  expect(new Set(first.map(f=>JSON.stringify(f.rooms.map(r=>[r.col,r.row,width(r),r.height]).sort()))).size).toBe(30);
});
it('casts new content without generator changes',()=>{
  const data:Kind[]=[...kinds,{name:'library',width:[2,5],height:[2,3],weight:'rare'}];
  expect(floors.slice(0,30).some((_,i)=>generateFloor({s:i+1},data)
    .rooms.some(r=>r.name==='library'))).toBe(true);
});
