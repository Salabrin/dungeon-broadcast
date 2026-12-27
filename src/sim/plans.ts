import {even,type Weight} from './weighted';

type Range=[number,number];
export interface Kind {
  name:string; width:Range; height:Range; weight?:Weight;
  min?:number; max?:number; away?:number; deadEnd?:boolean; fallback?:boolean;
  where?:'start'|'farthest'|'detour'|'shaft';
}
export const kinds:Kind[]=[
  {name:'start room',width:[2,4],height:[2,3],min:1,max:1,where:'start'},
  {name:'gate hall',width:[4,6],height:[2,4],min:1,max:1,where:'farthest'},
  {name:'store room',width:[2,4],height:[2,2],min:2,max:2,away:2,where:'detour'},
  {name:'sealed room',width:[2,3],height:[1,2],min:2,max:3,away:3,deadEnd:true},
  {name:'shaft',width:[1,1],height:[4,12],where:'shaft'},
  {name:'plain room',width:[1,6],height:[1,12],weight:'common',fallback:true},
  {name:'closet',width:[2,2],height:[1,2],weight:'common'},
  {name:'bunk room',width:[3,5],height:[2,2],weight:'common'},
  {name:'crawlspace',width:[3,6],height:[1,1],weight:'common'},
  {name:'workshop',width:[3,4],height:[2,2],weight:'uncommon'},
  {name:'kitchen',width:[2,4],height:[2,2],weight:'uncommon',max:2},
  {name:'pantry',width:[2,2],height:[1,2],weight:'uncommon',max:2},
  {name:'cells',width:[2,3],height:[2,2],weight:'uncommon',max:3},
  {name:'guard post',width:[2,3],height:[2,2],weight:'uncommon',max:2},
  {name:'dining hall',width:[4,6],height:[2,3],weight:'uncommon',max:1},
  {name:'great hall',width:[4,6],height:[3,4],weight:'uncommon',max:1},
  {name:'cistern',width:[3,4],height:[3,4],weight:'uncommon',max:1},
];
export type Pair=[string,string,number|'never'];
export const pairs:Pair[]=[
  ['kitchen','dining hall',6],['pantry','kitchen',6],['guard post','cells',3],
  ['bunk room','bunk room',.3],['closet','closet',.3],['crawlspace','crawlspace',.2],
  ['kitchen','kitchen','never'],['cells','dining hall','never'],['great hall','dining hall','never'],
];
export function multiplier(a:string,b:string,rules=pairs) {
  const m=rules.find(([x,y])=>a===x && b===y || a===y && b===x)?.[2];
  return m==='never'?0:m??1;
}

const sizes=(start:number,weights:number[])=>weights.map((weight,i)=>({give:start+i,weight}));
function plan(name:string,stacks:number[],depths:number[],widths:number[],heights:number[],shaft:number) {
  return {name,stacks:even(stacks),depths:even(depths),widths:sizes(2,widths),heights:sizes(1,heights),
    shaft:[{give:true,weight:shaft},{give:false,weight:1-shaft}]};
}
export const plans=even([
  plan('long',[9,10,11],[5,6],[3,6,5,3,2],[4,10,3,1],.35),
  plan('deep',[5,6],[10,11,12],[5,9,3,2,1],[3,10,5,2],1),
  plan('block',[6,7,8],[7,8,9],[5,8,6,3,2],[4,10,4,2],.55),
  plan('warren',[8,9],[6,7],[12,6,2,1,1],[8,10,2,1],.3),
]);
export const packTables={
  rooms:sizes(21,[1,2,3,4,4,3,2,2,1,1,1,1]),mirror:even([false,true]),rock:sizes(0,[6,3,1]),top:even([false,true]),
  extra:[{give:true,weight:1},{give:false,weight:7}],
  ways:[{give:'door',weight:1},{give:'ladder',weight:1},{give:'stairs',weight:1},
    {give:'wall ladder',weight:1},{give:'shaft',weight:1}],
} as const;
