import {expect,it} from 'vitest';
import {encode,decode} from '../src/dev/exchange';
import {gameCatalog} from '../src/sim/catalog';
import {library} from '../src/dev/sets';
import {ref} from '../src/dev/libraryContent';
import {apply} from '../src/dev/tuning';
import {generate} from '../src/sim/floorgen';
import {measure} from '../src/dev/measure';
import {table} from '../src/dev/contentTable';

function setup(){
  let data:string|null=null;
  const read=()=>library({getItem:()=>data,setItem:(_,v)=>data=v});
  return {book:read(),read};
}
it('keeps the three owners separate, replaces dependents atomically and undoes',()=>{
  const {book,read}=setup();
  const loot=book.duplicate(ref(6,'gear'),'Winter');
  const rat=ref(2,'rat');
  book.editThing(loot,{entries:{boots:2,plate:0}});
  book.edit('budget.lootTable',loot.key);
  book.editThing(rat,{drops:loot.key});
  book.saveThing(loot);
  expect(book.pending).toEqual([rat]);
  expect(book.current().changes).toEqual({});
  expect(book.content.foes[0].drops).toBeUndefined();
  expect(read().live.foes[0].drops).toEqual(loot.key);
  expect(()=>book.editThing(loot,{entries:{boots:-1}})).toThrow();
  expect(book.live.lootTables[1].entries.boots).toBe(2);
  book.renameThing(loot,'Frost');
  expect(table(book.live,6,1,-1,1,book.types).rows[1].cells[0]).toBe('Frost');
  book.saveThing(rat);book.save();
  book.deleteThing(loot,'gear');
  expect(read().live.foes[0].drops).toBe('gear');
  expect(book.current().changes).toEqual({});
  expect(()=>book.deleteThing(ref(6,'gear'))).toThrow();
  book.undo();expect(book.live.foes[0].drops).toBe(loot.key);
  expect(book.current().changes['budget.lootTable']).toBe(loot.key);
});
it('measures all floor controls and table choices over 200 seeds',()=>{
  const {book}=setup();
  const loot=book.duplicate(ref(6,'gear'),'Only boots');
  const enemies=book.duplicate(ref(7,'locals'),'Only rats');
  book.editThing(loot,{entries:{boots:1}});
  book.editThing(enemies,{entries:{rat:1}});
  const sample=()=>{
    const data=apply(book.current().draft,book.live).data;
    const floors=Array.from({length:200},(_,i)=>generate({s:i+1},data));
    return {floors,...measure(floors,book.live).budget};
  };
  const a=sample();
  book.edit('budget.repeatDivisor',1);expect(sample().copies).toBeGreaterThan(a.copies);
  book.edit('budget.carried',0);expect(sample().carried).toBeLessThan(a.carried);
  book.edit('budget.near','');expect(sample().near).toBe(0);
  for(const [key,n] of [['groups',10],['finds',11],['supplies',12]] as const){
    book.edit('budget.'+key+'.0',n);book.edit('budget.'+key+'.1',n);
  }
  const b=sample();
  expect(Object.values(b.ranges).map(r=>[r.lo,r.hi])).toEqual([[10,10],[11,11],[12,12]]);
  book.edit('budget.lootTable',loot.key);
  book.edit('budget.enemyTable',enemies.key);
  const d=sample();
  expect(d.floors.every(f=>f.deal.pieces.every(p=>p.piece==='boots')&&f.groups.every(g=>f.rooms[g.home].exit||g.foes[0].kind==='rat'))).toBe(true);
  book.editThing(ref(2,'rat'),{drops:'gear'});book.edit('budget.carried',100);
  expect(sample().drawn.get('gear')!.held).toBeGreaterThan(0);
},30000);

it('preserves P1.13 enemy shares and draws, exposes retired rolls and exchanges saved tables',()=>{
  const {lootTables,enemyTables,...old}=gameCatalog;
  const changes={'enemy.rat.weight':9,'enemy.bat.weight':0};
  const data={content:{...old,version:2},active:1,saved:[{id:0,name:'Default',changes:{}},
    {id:1,name:'Old words',changes:{...changes,'fill.bonusFind.0.weight':.6,'fill.start.2.weight':78}}]};
  const book=library({getItem:k=>k==='floor-workbench-v4'?JSON.stringify(data):null,setItem(){}});
  expect(book.problem).toBe('');
  expect(book.current().stale).toEqual(['Bonus find · yes = 0.6','Room starts with enemies = 78']);
  expect(book.content.enemyTables.at(-1)!.name).toBe('Old words · enemies');
  const oldData=apply(changes).data;
  const encoded=encode(book.current(),'test',book.content);
  const parsed=decode(encoded);
  const after=apply(parsed.changes,parsed.catalog).data;
  expect(after.fill.enemy.map(e=>e.weight)).toEqual(oldData.fill.enemy.map(e=>e.weight));
  for(let seed=1;seed<=200;seed++)
    expect(JSON.stringify(generate({s:seed},after))).toBe(JSON.stringify(generate({s:seed},oldData)));
  const legacy=decode('Floor tuning · old · catalog v2\n"Old"\nfill.bonusSupplies.1.weight = 0.8\nenemy.rat.weight = 5');
  const target=setup().book;
  target.importType('Older',legacy);
  expect(target.live.enemyTables.at(-1)!.entries.rat).toBe(5);
  expect(target.current().stale).toContain('Bonus supplies · no = 0.8');
},20000);

it('migrates one enemy table per floor without publishing recovered weights',()=>{
  const {lootTables,enemyTables,...old}=gameCatalog;
  const data={content:{...old,version:2},active:0,saved:[{id:0,name:'Standard',changes:{'enemy.rat.weight':5}}],
    recovery:{0:{'enemy.rat.weight':17}}};
  const book=library({getItem:k=>k==='floor-workbench-v4'?JSON.stringify(data):null,setItem(){}});
  expect(book.problem).toBe('');
  expect(book.pending).toHaveLength(1);
  expect(book.live.enemyTables).toHaveLength(2);
  expect(book.live.enemyTables[1].entries.rat).toBe(17);
  const copied=decode(encode(book.current(),'test',book.content));
  expect(copied.catalog!.enemyTables[1].entries.rat).toBe(5);
  book.discardThing(book.pending[0]);
  expect(book.live.enemyTables[1].entries.rat).toBe(5);
});

it('removes a deleted piece from guarantees and weights and restores both on undo',()=>{
  const {book,read}=setup();
  const item=book.duplicate(ref(3,'cleaver'),'Coin');
  book.edit('budget.near',item.key);book.save();
  book.deleteThing(item);
  expect(read().current().changes['budget.near']).toBe('');
  expect(read().content.lootTables[0].entries[item.key]).toBeUndefined();
  book.undo();
  expect(read().current().changes['budget.near']).toBe(item.key);
  expect(read().content.lootTables[0].entries[item.key]).toBe(1);
});
