import {expect,it} from 'vitest';
import {draw,rolls,type Table} from '../src/sim/weighted';
import {RULES} from '../src/sim/rules';

it('uses the same tickets for named and numeric weights',()=>{
  for(const [name,weight] of Object.entries(RULES.weights)) {
    const sample=(w:number|keyof typeof RULES.weights)=>rolls({s:4},[{give:'yes',weight:w},{give:'no',weight:1}],500);
    expect(sample(name as keyof typeof RULES.weights)).toEqual(sample(weight));
  }
});
it('filters before rolling and follows a nested table, including nothing',()=>{
  const table:Table<string|null>=[
    {weight:0,give:'zero'}, {weight:50,give:'failed',when:r=>r.level>1},
    {weight:1,table:[{weight:2,give:null},{weight:3,give:'A'},{weight:5,give:'B'}]},
  ];
  const sample=rolls({s:82},table,10000,{name:'plain room',level:1,depth:1});
  expect(new Set(sample)).toEqual(new Set([null,'A','B']));
  for(const [i,v] of [null,'A','B'].entries())
    expect(Math.abs(sample.filter(x=>x===v).length/10000-[.2,.3,.5][i])).toBeLessThan(.02);
  expect(()=>draw({s:1},table.slice(0,2))).toThrow('No eligible');
});
