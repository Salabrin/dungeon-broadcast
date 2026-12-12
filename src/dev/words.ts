import {defaults as d} from '../sim/floorData';

export type Setting=number|string|boolean;
export interface Description {
  id:string; label:string; group:string; help:string; unit:string;
  min:number; max:number; step:number; choices?:Setting[]; row?:string;
}
export const descriptions:Description[]=[];
export const kindsGroup='Room kinds',pairsGroup='Neighbour rules';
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

group='Ways between rooms';
add('roomTarget','Reference floor size','Scales rubble, hidden passages and sealed rooms.',60,16,1,'rooms');
add('sealedRooms','Sealed rooms and rubble','Target of each per reference floor.',8,0,1,'sites');
add('shortcutSaving','Shortcut threshold','A hidden way must bypass more than this many joins.',10,1,1,'joins');
d.passageNeeds.forEach((_,i)=>add('passageNeeds.'+i,'Hidden passage '+(i+1),'Perception needed to discover it.',10,0,1,'perception'));
d.pack.ways.forEach(({give},i)=>add('pack.ways.'+i+'.weight',give,'Chance to keep a matching connection as a candidate.',1,0,.05,'chance'));

group='Weight words';
for(const word in d.weights) add('weights.'+word,word,'Relative weight of room kinds using this word.',50,0,.1);

group=kindsGroup;
d.kinds.forEach((k,i)=>{
  const base='kinds.'+i+'.';
  for(const axis of ['width','height'] as const) for(const j of [0,1])
    add(base+axis+'.'+j,(j?'Max ':'Min ')+axis,'Allowed '+axis+' for '+k.name+'.',axis==='width'?6:12,1,1,axis==='width'?'cells (4 steps)':'half-storeys',k.name);
  if(k.weight!==undefined) add(base+'weight','Frequency','Weight word for the random cast.',4,0,1,'',k.name,Object.keys(d.weights));
  for(const key of ['min','max','away'] as const) if(k[key]!==undefined)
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
  start:'Room starts with',enemy:'Group kind',bonusFind:'Bonus find',bonusSupplies:'Bonus supplies',
  mark:'Room clutter',draught:'Draught type',loot:'Loose draught',search:'Hidden draught',shut:'Shut door',hatch:'Shut hatch'
};
function table(prefix:string,key:string,entries:readonly {give:unknown;weight:number}[]) {
  entries.forEach(({give},i)=>{
    const base=prefix+key+'.'+i+'.',outcome=outcomes[key];
    const option=typeof give==='boolean'?(give?'yes':'no'):typeof give==='object'?(give as {kind:string}).kind:give;
    const label=outcome?outcome[0]+' #'+(i+1):labels[key]+' · '+option;
    if(outcome) add(base+'give',label,'Result when this entry is picked.',outcome[2],outcome[1],1,outcome[3]);
    add(base+'weight',label+(outcome?' weight':''),'Relative chance among eligible '+(outcome?.[0]??labels[key]).toLowerCase()+' entries.',100,0,typeof give==='boolean'?.01:1);
  });
}
group='Packing';
for(const [key,entries] of Object.entries(d.pack)) if(key!=='ways') table('pack.',key,entries);
d.plans.forEach(({give:p},i)=>{
  group='Plan · '+p.name;
  for(const [key,entries] of Object.entries(p)) if(typeof entries!=='string') table('plans.'+i+'.give.',key,entries);
});
group='Room contents';
for(const [key,entries] of Object.entries(d.fill)) table('fill.',key,entries);
add('campSupplies','Store room supplies','Supplies in each store room.',10,0,1,'supplies');
add('levelsPerGearTier','Levels per gear tier','How quickly better finds appear.',8,1,1,'levels');
group='Levels by depth';
add('gateDepth','Depth at the gate','Reference depth for the walk to the gate.',30,1,1,'depth');
add('levelPerDepth','Level gain','Levels per unit of depth.',2,0,.05,'levels');
add('maxLevel','Highest enemy level','Cap for rooms and the gatekeeper.',8,1,1,'levels');
group='Containers by width';
add('containerLimit','Container limit','Upper bound after scaling by width.',20,0,1,'containers');
for(const key in d.containers) add('containers.'+key,key,'Container count per eight steps of width.',12,0,1,'containers');

export const invalid='Outside the allowed range or step';
export const unknown='Unknown setting';
export const noFloor='No valid building within the attempt limit';


export const words={
  layers:['Room kinds','Levels','Enemies','Finds','Gate walk','Distance'],
  legend:['Door','Stairs','Hatch & ladder','Wall ladder','Shaft','Shut','Rubble','Hidden','Sealed'],
  source:{cast:'Weighted cast',count:'Required by count',shaft:'Reserved shaft',fallback:'Fallback'},
  inspect:'Select a room for its contents, connections and casting weights. Drag to move · wheel or pinch to zoom.',
  steps:'steps',storey:'storey',storeys:'storeys',level:'Level',containers:'containers',supplies:'supplies',rooms:'rooms',
  walk:'steps to gate',attempt:'try',tries:'tries',emergency:'Emergency floor',joins:'Connects to',why:'Why this room',holds:'Contents',
  hidden:'hidden',sealed:'sealed',shut:'shut',rubble:'rubble',fit:'Fit',pouch:'pouch',none:'None',
  find:'F',supply:'S',container:'C',key:'F finds · S supplies · C containers',
};


export const ui={
  dev:'Dev',title:'Floor workbench',back:'Back to game',reset:'Reset all',was:'was',changed:'changed',resetOne:'Reset',
  search:'Find a value, room or rule…',defaults:"The game’s defaults",none:'No matching values',
  edit:'Changes make a new set automatically.',tune:'Tune',yes:'Yes',no:'No'
};

export const nav={seed:'Seed',random:'Random',many:'12 floors',one:'One floor',passes:['Packed','Joined','Cast','Filled']};

export const measures={
  title:'Census',defaults:'Default',current:'Current',delta:'Change',overview:'Generation · seeds 1–200',
  kinds:'Room kinds · share of floors',bars:'Gold tick marks the default',first:'First 30 floors',
  stats:['Floors with ≥1','Mean','Minimum','Maximum','Total'],
  sample:['Plan','Width','Storeys','Rooms','Gate walk','Groups','XP','Tries'],
  summary:['Mean tries','Rebuilt','Emergency','Forced fallback','All boxes','Fallback share']
};

export const sets={
  copy:'Copy changes',paste:'Paste changes',create:'Create set',duplicate:'Duplicate',rename:'Rename',remove:'Delete',
  close:'Close',name:'Set name',scratch:'Experiment',copyName:'copy',removeAsk:'Delete this set?',ok:'Save',
  manual:'Select and copy the text if clipboard access is blocked.',copied:'Copied to clipboard.',
  format:'Floor tuning',line:'Line',storage:'Storage unavailable. Copy changes before leaving.',bad:'Cannot read this set.',
  reading:'Paste the build line, name and changes.',duplicateLine:'Repeated value'
};

export const play={start:'Play this floor',reveal:'Reveal floor',tuned:'tuned',leave:'Leave tuned run'};
