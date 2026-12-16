import {expect,it} from 'vitest';
import {generateFloor} from '../src/sim/floorgen';
import {kinds,pairs,type Kind,type Pair} from '../src/sim/plans';
import {defaults} from '../src/sim/floorData';
import {checkFloorData} from '../src/sim/checkFloorData';
import type {Table} from '../src/sim/weighted';

function checkData(data:Kind[]=kinds,rules:Pair[]=pairs,extra:Record<string,Table<unknown>>={}) {
  checkFloorData({...defaults,kinds:data,pairs:rules},extra);
  for(let seed=1;seed<=200;seed++) {
    const f=generateFloor({s:seed},data,rules);
    for(const [i,k] of data.entries()) if(k.min && f.rooms.filter(r=>r.name===k.name).length<k.min)
      throw Error('kinds['+i+'] cannot place '+k.name+' on seed '+seed);
  }
}
it('validates all generation data and required placements over 200 seeds',()=>checkData());
it('points to an undefined name',()=>expect(()=>checkData(kinds,[['kitchen','missing',1]])).toThrow('pairs[0] unknown missing'));
it('points to a kind with no suitable size',()=>expect(()=>checkData([...kinds,
  {name:'arena',width:[7,9],height:[1,2]}])).toThrow('arena fits no box'));
it('detects a required kind that cannot be placed on the sample',()=>expect(()=>checkData([...kinds,
  {name:'vault',width:[2,3],height:[1,2],min:1,away:33}])).toThrow('cannot place vault'));
it('points to a jointly empty table',()=>expect(()=>checkData(kinds,pairs,
  {dry:[{weight:0,give:1},{weight:1,give:2,when:r=>r.level>1 || r.depth!==17}]})).toThrow('dry empty at level 1, depth 17'));
