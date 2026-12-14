import {RULES} from './rules';
import {even, type Context} from './weighted';
import {gameCatalog,type Catalog} from './catalog';
export const enemyRows=(catalog:Catalog,weights:Record<string,number>={})=>catalog.foes.map(give=>({
  give,weight:weights[give.kind]??1,when:({level}:Context)=>level>=give.minLevel && level<=give.maxLevel
}));

const yes=(p:number)=>[{give:true,weight:p},{give:false,weight:1-p}];
export const fillTables={
  enemy:enemyRows(gameCatalog,gameCatalog.enemyTables[0].entries),
  size:[{give:1,weight:1},{give:2,weight:1,when:({level}:Context)=>level>1}],
  mark:even(['bare','ordinary','cluttered'] as const),
  patrol:even([2,3,4]), draught:even(['health','tonic'] as const),
  loot:yes(RULES.draughtLootChance), search:yes(RULES.draughtSearchChance),
  shut:yes(RULES.shutChance), hatch:yes(1),
  tier:even([0,1]),

} as const;
