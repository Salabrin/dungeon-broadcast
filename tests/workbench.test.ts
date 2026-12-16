import {expect,it} from 'vitest';
import {defaults,type FloorData} from '../src/sim/floorData';
import {generate,generateFloor} from '../src/sim/floorgen';
import {editorId,wireId,word} from '../src/dev/mix';
import {apply,original,byId,accepts} from '../src/dev/tuning';
import {descriptions} from '../src/dev/words';

it('covers every number, weight word, dead end and neighbour rule in the generation inputs',()=>{
  function visit(v:unknown,path:string) {
    if(/^fill\.enemy\.\d+\.give$/.test(path)) return; // Enemy definitions belong to the next stage.
    if(v && typeof v==='object') for(const [key,child] of Object.entries(v)) visit(child,path?path+'.'+key:key);
    else if(typeof v==='number'||/\.(weight|deadEnd)$|^pairs\.\d+\.2$/.test(path)) {
      if(path.startsWith('weights.'))expect(accepts(path,v as number),path).toBe(true);
      else expect(byId.has(editorId(path)),path).toBe(true);
    }
  }
  visit(defaults,'');
  for(const key of ['hiddenFinds','hiddenSupplies','hiddenDraughts'])
    for(const i of [0,1])expect(byId.has('budget.'+key+'.'+i)).toBe(true);
  expect(byId.has('budget.sparePickaxe')).toBe(true);
  expect(byId.size).toBe(descriptions.length);
  for(const d of descriptions) {
    expect(d.label && d.group && d.help,d.id).toBeTruthy();
    expect(apply({[d.id]:original(d.id)}).data).toBe(defaults);
  }
});

it('observes a changed value at the actual generator read for every description',()=>{
  const missing:string[]=[];
  // Probe the five legacy word inputs as well as every numeric editor control.
  const legacy=Object.keys(defaults.weights).map(w=>({id:'weights.'+w,choices:undefined,max:50,step:.1}));
  for(const d of [...descriptions,...legacy]) {
    const before=original(d.id);
    const after=d.choices?.find(v=>v!==before)??Number(((before as number)+(before===d.max?-d.step:d.step)).toFixed(3));
    expect(after).not.toBe(before);
    let seen=false;
    // Install one getter, never on the real tables. This also probes combinations
    // rejected by validation (e.g. two starts) without counting validator reads.
    function probe(obj:any,[key,...rest]:string[]):any {
      const copy=Array.isArray(obj)?obj.slice():{...obj};
      if(rest.length) copy[key]=probe(obj[key],rest);
      else Object.defineProperty(copy,key,{get(){seen=true;return after;}});
      return copy;
    }
    const data:FloorData=probe(defaults,wireId(d.id).split('.'));
    if(d.id.startsWith('mix.')&&d.id.endsWith('.weight')){
      expect(typeof before).toBe('number');
      expect(word(after)).toBe(false);
    }
    if(d.id.startsWith('weights.')) data.kinds=defaults.kinds.map(k=>k.name==='plain room'?{...k,weight:d.id.slice(8) as keyof typeof defaults.weights}:k);
    for(let seed=1;seed<=200 && !seen;seed++) generate({s:seed},data);
    if(!seen) missing.push(d.id);
  }
  expect(missing).toEqual([]);
  for(const d of descriptions)expect(d.id).not.toMatch(/^(containers\.|containerLimit|fill\.(mark|search)\.)/);
});

it('keeps only differences, restores exact defaults and replays without leaking',()=>{
  const base=generateFloor({s:7}), id='plans.0.weight';
  const {changes,data}=apply({[id]:0,'floor.minRooms':20});
  expect(changes).toEqual({[id]:0});
  expect(generate({s:7},data)).not.toEqual(base);
  expect(generate({s:7},data)).toEqual(generate({s:7},data));
  expect(apply({...changes,[id]:original(id)}).data).toBe(defaults);
  expect(generateFloor({s:7})).toEqual(base);
});
it('refuses invalid edits with the data check message',()=>{
  expect(()=>apply({'floor.minRooms':35})).toThrow('floor.minRooms exceeds maxRooms');
  expect(()=>apply({'kinds.2.min':3})).toThrow('kinds[2] cannot place store room');
  expect(()=>apply(Object.fromEntries(defaults.plans.map((_,i)=>['plans.'+i+'.weight',0])))).toThrow('plans empty at level 1, depth 0, start room');
});

it('records cast-time neighbours and required placements without changing draws',()=>{
  const trace:import('../src/sim/floorgen').Trace={why:{}};
  const f=generate({s:7},defaults,trace);
  expect(f).toEqual(generateFloor({s:7}));
  expect(trace.why[0].source).toBe('count');
  expect(Object.keys(trace.why)).toHaveLength(f.rooms.length);
  for(const r of f.rooms) if(trace.why[r.id].source==='cast')
    expect(trace.why[r.id].options?.find(o=>o.name===r.name)?.weight).toBeGreaterThan(0);
});

it('takes detached pass snapshots only on request, retaining the winning attempt',()=>{
  const trace:import('../src/sim/floorgen').Trace={why:{},passes:[]};
  const f=generate({s:10},defaults,trace);
  expect(f).toEqual(generateFloor({s:10}));
  const [packed,joined,cast]=trace.passes!;
  expect(trace.passes).toHaveLength(3);
  expect(packed.edges).toHaveLength(0);
  expect(joined.edges.length).toBeGreaterThan(0);
  expect(joined.rooms.some(r=>r.name)).toBe(false);
  expect(cast.rooms.every(r=>r.name && !r.loot.length)).toBe(true);
  expect(f.rooms.some(r=>r.loot.length)).toBe(true);
});

it('prints the workbench default measurements verbatim from the floors command',async()=>{
  const {measure,report}=await import('../src/dev/measure');
  const {execFileSync}=await import('node:child_process');
  const figures=measure(Array.from({length:200},(_,i)=>generate({s:i+1},defaults)));
  const cli=execFileSync(process.execPath,['--import','tsx','tools/floors.ts'],{encoding:'utf8'});
  expect(cli.trimEnd()).toBe(report(figures));
});

it('exchanges sparse sets with the CLI and names all malformed lines',async()=>{
  const {encode,decode}=await import('../src/dev/exchange');
  const {execFileSync}=await import('node:child_process');
  const {measure,report}=await import('../src/dev/measure');
  const set={name:'A "wide" plan',changes:{'plans.0.weight':0,'kinds.6.weight':'very rare','kinds.3.deadEnd':false}};
  const text=encode(set,'abc');
  expect(decode(text)).toEqual({name:set.name,changes:{'plans.0.weight':0,'mix.closet.weight':.4,'kinds.3.deadEnd':false}});
  expect(text).toContain('kinds.6.weight = 0.4  #');
  expect(()=>decode(text+'\nwrong\nfloor.tries = -1')).toThrow(/Line 6.*wrong\nLine 7.*tries/);
  const cli=execFileSync(process.execPath,['--import','tsx','tools/floors.ts','7','--set','-'],{input:text,encoding:'utf8'});
  const {data}=apply(set.changes);
  expect(cli.trimEnd()).toBe(report(measure(Array.from({length:7},(_,i)=>generate({s:i+1},data)))));
});

it('plays the chosen seed and tables, revealing only a view copy',async()=>{
  const {start,display}=await import('../src/dev/run');
  const {createGame}=await import('../src/sim/game');
  const state=start(7,{name:'Deep',changes:{'plans.0.weight':0},reveal:true});
  expect(state.building!.plan).not.toBe(createGame(7).building!.plan);
  const before=structuredClone(state);
  expect(display(state).rooms.every(r=>r.inSight)).toBe(true);
  expect(display(state).rooms.filter(r=>r.memory.present)).toHaveLength(state.groups.length);
  expect(state).toEqual(before);
  expect(state.rooms.some(r=>!r.inSight)).toBe(true);
});

it('draws every living party and its full level range without changing the run',async()=>{
  const {display}=await import('../src/dev/run');
  const {createGame}=await import('../src/sim');
  const state=createGame(13);
  const [a,b,dead]=state.groups;
  state.groups=[a,b,dead];
  b.at=dead.at=a.at;
  const foe=a.foes[0];
  a.foes=[{...foe,level:5},{...foe,level:2}];
  b.foes=[{...foe,level:9},{...foe,level:11,hp:0}];
  dead.foes=[{...foe,level:1,hp:0}];
  const before=structuredClone(state);
  const view=display(state);
  expect(view.rooms[a.at].memory).toMatchObject({
    present:true,count:3,lo:2,hi:9,
    groups:[{home:a.home,from:a.from,behaviour:a.behaviour,count:2},
      {home:b.home,from:b.from,behaviour:b.behaviour,count:1}],
  });
  expect(view.rooms[b.home].memory).toMatchObject({present:false,count:0,lo:0,hi:0,groups:[]});
  expect(state).toStrictEqual(before);
});
