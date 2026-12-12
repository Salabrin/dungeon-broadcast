import {expect,it} from 'vitest';
import {generateFloor} from '../src/sim/floorgen';
import {kinds,packTables,pairs,plans,type Kind,type Pair} from '../src/sim/plans';
import {fillTables} from '../src/sim/floorContent';
import {FOES,ITEMS} from '../src/sim/content';
import {value,type Table} from '../src/sim/weighted';
import {RULES} from '../src/sim/rules';

function checkTable(label:string,t:Table<unknown>,data:Kind[]) {
  t.forEach((e,i)=>{
    if(!(value(e.weight)>=0)) throw Error(label+'['+i+'] weight');
    if('table' in e) checkTable(label+'['+i+']',e.table,data);
  });
  for(let level=1;level<=RULES.maxLevel;level++) for(let depth=0;depth<RULES.floor.maxRooms;depth++) for(const k of data) {
    if(!t.some(e=>value(e.weight)>0 && (!e.when || e.when({level,depth,name:k.name}))))
      throw Error(label+' empty at level '+level+', depth '+depth+', '+k.name);
  }
}
function checkData(data:Kind[]=kinds,rules:Pair[]=pairs,extra:Record<string,Table<unknown>>={}) {
  rules.forEach(([a,b],i)=>{
    for(const name of [a,b]) if(!data.some(k=>k.name===name)) throw Error('pairs['+i+'] unknown '+name);
  });
  for(const e of fillTables.enemy) if(!FOES.includes(e.give)) throw Error('enemy '+e.give.kind);
  for(const e of fillTables.draught) if(!ITEMS[e.give]) throw Error('draught '+e.give);
  for(const [name,t] of Object.entries({...fillTables,...packTables,plans,...extra})) checkTable(name,t,data);
  for(const {give:p} of plans) for(const [name,t] of Object.entries(p))
    if(typeof t!=='string') checkTable(p.name+'.'+name,t,data);
  data.forEach((k,i)=>{
    const contains=(v:number,[lo,hi]:number[])=>lo<=v && v<=hi;
    if(!plans.some(({give:p})=>
      p.widths.some(w=>w.weight && contains(w.give,k.width)) && p.heights.some(h=>h.weight && contains(h.give,k.height)) ||
      contains(1,k.width) && p.shaft.some(e=>e.give && e.weight) && p.depths.some(d=>contains(d.give,k.height))))
      throw Error('kinds['+i+'] '+k.name+' fits no box');
    if(k.weight!==undefined && !(value(k.weight)>=0)) throw Error('kinds['+i+'] '+k.name+' weight');
    if(k.min && ((k.away??0)>=RULES.floor.maxRooms || k.min>RULES.floor.maxRooms || k.min>(k.max??Infinity)))
      throw Error('kinds['+i+'] cannot place '+k.name);
  });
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
