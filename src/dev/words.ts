import {mix,mixId,editorId} from './mix';
import {defaults as d} from '../sim/floorData';

export type Setting=number|string|boolean;
export interface Description {
  id:string; label:string; group:string; help:string; unit:string;
  min:number; max:number; step:number; choices?:Setting[]; row?:string;
}
export const descriptions:Description[]=[];
export const mixGroup='Room mix',kindsGroup='Room types',pairsGroup='Neighbour rules';
let group='Building';
function add(id:string,label:string,help:string,max=100,min=0,step=1,unit='weight',row?:string,choices?:Setting[]) {
  descriptions.push({id,label,group,help,min,max,step,unit,row,choices});
}
const plansHelp=['Wide and low','Narrow, many storeys','A compact building','Many small rooms'];
d.plans.forEach(({give:p},i)=>add('plans.'+i+'.weight',p.name+' building',plansHelp[i]+'. Relative chance of this plan.',20));
for(const [key,label,max,unit] of [
  ['minRooms','Fewest rooms',50,'rooms'],['maxRooms','Most rooms',60,'rooms'],
  ['minWidth','Narrowest floor',160,'steps'],['maxWidth','Widest floor',200,'steps'],
  ['minDepth','Shallowest floor',12,'half-storeys'],['maxDepth','Deepest floor',16,'half-storeys'],
  ['minWalk','Shortest walk to gate',400,'steps'],['tries','Attempts',100,'tries']
] as const) add('floor.'+key,label,key==='tries'?'Limit before the emergency floor.':'Reject a building outside this limit.',max,1,1,unit);

group=mixGroup;
for(const [name,k] of mix){
  add(mixId(name),'Weight','Relative weight among rooms that fit.',50,0,.1,'',name);
  if(k.min!==undefined)add(mixId(name,'min'),'At least','Minimum per floor.',34,1,1,'rooms',name);
  if(k.max!==undefined)add(mixId(name,'max'),'At most','Maximum per floor.',34,0,1,'rooms',name);
}
group='Ways between rooms';
add('roomTarget','Reference floor size','Scales rubble, hidden passages and sealed rooms.',60,16,1,'rooms');
add('sealedRooms','Sealed rooms and rubble','Target of each per reference floor.',8,0,1,'sites');
add('shortcutSaving','Shortcut threshold','A hidden way must bypass more than this many joins.',10,1,1,'joins');
d.passageNeeds.forEach((_,i)=>add('passageNeeds.'+i,'Hidden passage '+(i+1),'Perception needed to discover it.',10,0,1,'perception'));
d.pack.ways.forEach(({give},i)=>add('pack.ways.'+i+'.weight',give,'Chance to keep a matching connection as a candidate.',1,0,.05,'chance'));

group=kindsGroup;
d.kinds.forEach((k,i)=>{
  const base='kinds.'+i+'.';
  for(const axis of ['width','height'] as const) for(const j of [0,1])
    add(base+axis+'.'+j,(j?'Max ':'Min ')+axis,'Allowed '+axis+' for '+k.name+'.',axis==='width'?6:12,1,1,axis==='width'?'cells (4 steps)':'half-storeys',k.name);
  for(const key of ['min','max','away'] as const) if(k[key]!==undefined&&(key==='away'||k.weight===undefined))
    add(base+key,{min:'At least',max:'At most',away:'From start'}[key],key==='away'?'Fewest joins from the entrance.':'Count required or allowed on a floor.',34,key==='min'?1:0,1,key==='away'?'joins':'rooms',k.name);
  if(k.deadEnd!==undefined) add(base+'deadEnd','Dead end','Require exactly one opening.',1,0,1,'',k.name,[false,true]);
});
group=pairsGroup;
d.pairs.forEach(([a,b],i)=>add('pairs.'+i+'.2','Multiplier','Multiply the cast weight next to this kind. Zero forbids the pair.',20,0,.1,'×',a+' + '+b));

const outcomes:Record<string,[string,number,number,string]>={
  stacks:['Stacks',5,11,'stacks'],depths:['Depth',5,12,'half-storeys'],widths:['Width',2,6,'cells (4 steps)'],
  heights:['Height',1,4,'half-storeys'],rooms:['Room target',16,40,'rooms'],rock:['Solid rock',0,3,'half-storeys'],
  size:['Group size',1,4,'enemies'],patrol:['Patrol',2,10,'rooms'],tier:['Gear tier bonus',0,3,'tiers']
};
const labels:Record<string,string>={
  shaft:'Include shaft',mirror:'Mirror floor',top:'Rock above stack',extra:'Extra opening',
  start:'Room starts with',enemy:'Group enemy',bonusFind:'Bonus find',bonusSupplies:'Bonus supplies',
  draught:'Draught type',loot:'Loose draught',shut:'Shut door',hatch:'Shut hatch'
};
function table(prefix:string,key:string,entries:readonly {give:unknown;weight:number}[]) {
  entries.forEach(({give},i)=>{
    const base=prefix+key+'.'+i+'.',outcome=outcomes[key];
    const option=typeof give==='boolean'?(give?'yes':'no'):typeof give==='object'?(give as {kind:string}).kind:give;
    const label=outcome?outcome[0]+' #'+(i+1):labels[key]+' · '+option;
    if(outcome) add(base+'give',label,'Result when this entry is picked.',outcome[2],outcome[1],1,outcome[3]);
    add(editorId(base+'weight'),label+(outcome?' weight':''),'Relative chance among eligible '+(outcome?.[0]??labels[key]).toLowerCase()+' entries.',100,0,typeof give==='boolean'?.01:1);
  });
}
group='Building layout';
for(const [key,entries] of Object.entries(d.pack)) if(key!=='ways') table('pack.',key,entries);
d.plans.forEach(({give:p},i)=>{
  group='Layout · '+p.name;
  for(const [key,entries] of Object.entries(p)) if(typeof entries!=='string') table('plans.'+i+'.give.',key,entries);
});
group='Budgets';
for(const [key,label] of [['groups','Enemy groups'],['finds','Finds'],['supplies','Supplies'],['hiddenFinds','Hidden finds'],['hiddenSupplies','Hidden supplies'],['hiddenDraughts','Hidden draughts']])
  for(let i=0;i<2;i++)add('budget.'+key+'.'+i,label+(i?' to':' from'),'Draw once for the whole floor.',120,0,1,'');
add('budget.repeatDivisor','A piece already on the floor','Divide its weight again for every copy placed.',16,1,1,'');
add('budget.carried','Carried by enemies','Share of remaining finds assigned to groups.',100,0,1,'%');
add('budget.sparePickaxe','🔍 Spare pickaxe','In the far half of the floor.',100,0,1,'%');
group='Room contents';
for(const [key,entries] of Object.entries(d.fill)) table('fill.',key,entries);
add('levelsPerGearTier','Levels per gear tier','How quickly better finds appear.',8,1,1,'levels');
group='Levels by depth';
add('gateDepth','Depth at the gate','Reference depth for the walk to the gate.',30,1,1,'depth');
add('levelPerDepth','Level gain','Levels per unit of depth.',2,0,.05,'levels');
add('maxLevel','Highest enemy level','Cap for rooms and the gatekeeper.',8,1,1,'levels');

export const invalid='Outside the allowed range or step';
export const unknown='Unknown setting';
export const noFloor='No valid building within the attempt limit';


export const words={
  layers:['Room types','Levels','Enemies','Finds','Gate walk','Distance'],
  legend:['Door','Stairs','Hatch & ladder','Wall ladder','Shaft','Shut','Rubble','Hidden','Sealed'],
  source:{cast:'Weighted cast',count:'Required by count',shaft:'Reserved shaft',fallback:'Fallback'},
  inspect:'Select a room for its contents, connections and casting weights. Drag or use arrows to move · wheel or pinch to zoom.',
  steps:'steps',storey:'storey',storeys:'storeys',level:'Level',containers:'containers',supplies:'supplies',rooms:'rooms',
  walk:'steps to gate',attempt:'try',tries:'tries',emergency:'Emergency floor',joins:'Connects to',why:'Why this room',holds:'Contents',
  hidden:'hidden',sealed:'sealed',shut:'shut',rubble:'rubble',fit:'Fit',pouch:'pouch',none:'None',
  key:'Key',find:'Find',supply:'Supply',container:'Container',
};


export const ui={
  strip:'DEV',dev:'Dev',title:'Floor workbench',back:'Back to the game',reset:'Reset all',was:'was',changed:'changed',resetOne:'Reset',
  search:'Find a value, room or rule…',defaults:'Standard floor',none:'No matching values',
  tune:'Tune',yes:'Yes',no:'No'
};

export const nav={seed:'Seed',random:'Random',many:'12 seeds',one:'Map',passes:['Packed','Joined','Cast','Filled']};

export const measures={
  title:'Census',defaults:'Default',current:'Current',delta:'Change',overview:'Generation · seeds 1–200',
  kinds:'Room types · share of floors',bars:'Gold tick marks the comparison',first:'First 30 floors',
  stats:['Floors with ≥1','Mean','Minimum','Maximum','Total'],
  sample:['Plan','Width','Storeys','Rooms','Gate walk','Groups','XP','Tries'],
  summary:['Mean tries','Rebuilt','Emergency','Forced fallback','All boxes','Fallback share']
};

export const sets={
  copy:'Copy changes',paste:'Paste changes',create:'Create floor type',duplicate:'Duplicate',rename:'Rename',remove:'Delete',
  close:'Close',name:'Floor type name',copyName:'copy',removeAsk:'Delete this floor type?',ok:'Save',
  manual:'Select and copy the text if clipboard access is blocked.',copied:'Copied to clipboard.',
  format:'Floor tuning',line:'Line',storage:'Storage unavailable. Copy changes before leaving.',bad:'Cannot read floor types. Storage left unchanged.',
  reading:'Paste the build line, name and changes.',duplicateLine:'Repeated value'
};

export const play={start:'Play this floor',reveal:'Reveal floor',tuned:'tuned',leave:'Leave tuned run'};
export const watchText={fog:'Fog',free:'Free camera',whole:'Whole floor',on:'On',off:'Off'};

export const editor={
  addRoom:'Add room type…',removeRoom:'Remove from mix',off:'Not on this floor type',always:'Always placed',
  fallback:'Fills what nothing else fits, even at zero weight',missingRoom:'never turns up on 200 seeds',
  addHint:'Choose a room to restore its game weight.',shaft:'Where packed',onMap:'on this seed',
  mixHelp:'Bar = share of weights. Figures from 200 seeds.',weightValue:'Weight',
  viewing:'Viewing',editing:'Editing',floor:'Floor type',room:'This room',on:'on',of:'of',frame:'Frame room',
  removed:'No longer on this floor. Selection cleared.',moved:'Selection moved to another',missing:'Floor type deleted. Showing Standard floor.',
  back:'Back',forward:'Forward',undo:'Undo',redo:'Redo',save:'Save',saveAs:'Save as new',discard:'Throw away edits',
  saved:'Saved in this browser',draft:'Preview',different:'Different from the game',same:'Same as the game',
  unsaved:'unsaved',problem:'problem',problems:'problems',compare:['Compared with the game','Compared with saved'],
  game:'Game',savedValue:'Saved',preview:'Preview',reset:'Reset to game',browse:'Browser',new:'New',use:'Use here',
  only:'From the game\'s code. Editable in a later build.',sheet:"Read only · from the game's code",filter:'Find here',all:'All rooms',
  totals:['Rooms','Enemy groups','Finds','Supplies','Containers'],categories:['Floor types','Room types','Enemies','Equipment','Mara','Enemy base lines','Loot tables','Enemy tables'],
  empty:'Empty',noRoom:'No matching rooms',nearest:'Nearest the start',open:'Open',allValues:'Floor settings',onSeed:'On this seed',
  copyHint:'Preview has unsaved edits. Copy uses saved values only.',saveFirst:'Save first',copySaved:'Copy saved',
  lost:'That name is already used.',name:'Enter a name.',refused:'Refused',limit:'Check the limits for this floor type.',
  range:'The minimum cannot exceed the maximum.',fit:'This room type fits no building.',weight:'At least one eligible weight must be positive.',
  raw:'Share of weights before placement rules',share:'of floors',per:'per floor',recount:'Counting',levels:'Levels',
  frequency:'Frequency',deadEnd:'Dead end',fixed:'Placed by rules',hero:'Mara',hp:'Health',atk:'Attack',xp:'Experience',stamina:'Stamina',next:'Next level',reach:'Reach',difficulty:'Difficulty',
  doors:'Opens doors',flies:'Flies',harmfulDrop:'At a drop that would hurt it',avoid:'Avoids it',drop:'Drops anyway',def:'Defence',sight:'Sight',slot:'Slot',tier:'Tier',uses:'Uses',hands:'Hands',cells:'Pack cells',
  behaviour:'Movement',group:'In a pair',base:'Alone',choice:'Select a level',restore:'Restores',count:'Room count',
  health:'Health',tonic:'Stamina',added:'Created',yes:'Yes',no:'No',gameFloor:'Game floor',branches:'Floor types',
  findHint:'Budget finds · 🎒 carried · ↓ lying · 🔒 sealed · 🔍 hidden extras',dismiss:'Dismiss',width:'Width',height:'Height',depth:'Depth',distance:'From start',
  min:'Minimum',max:'Maximum',show:'Show',go:'Go to',title:'Workbench',nav:'Navigation',close:'Close',nextSeed:'Next seed',
  prevSeed:'Previous seed',zoomIn:'Zoom in',zoomOut:'Zoom out',key:'Key',emptyList:'No matches',names:'Names'
};
