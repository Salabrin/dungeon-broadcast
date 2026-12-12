import {FOES} from './content';
import {RULES} from './rules';
import {even, type Context} from './weighted';

const away=({depth}:Context)=>depth>1;
const yes=(p:number)=>[{give:true,weight:p},{give:false,weight:1-p}];
export const fillTables={
  start:[{give:'find',weight:12,when:away},{give:'supplies',weight:12,when:away},{give:'enemies',weight:76}],
  enemy:FOES.map(give=>({give,weight:1,when:({level}:Context)=>level>=give.minLevel && level<=give.maxLevel})),
  size:[{give:1,weight:1},{give:2,weight:1,when:({level}:Context)=>level>1}],
  bonusFind:yes(.5), bonusSupplies:yes(.2),
  mark:even(['bare','ordinary','cluttered'] as const),
  patrol:even([2,3,4]), draught:even(['health','tonic'] as const),
  loot:yes(RULES.draughtLootChance), search:yes(RULES.draughtSearchChance),
  shut:yes(RULES.shutChance), hatch:[{give:true,weight:1}],
  tier:even([0,1]),
  span:even([0,1]), side:even([-1,1]),
} as const;
