import {kinds,plans,type Kind,type Pair} from './plans';

export const drawings=['crate','sack','barrel','locker'] as const;
export interface Spot {
  id:number; drawing:typeof drawings[number]; place:number; minWidth:number;
  chance:number; lootTable?:string; always:boolean;
}
export const fixedGroup=(id:string)=>['start room','gate hall','sealed room','store room','shaft'].includes(id);
const first:Record<string,[number,number]>={
  'plain room':[5,45],closet:[5,80],workshop:[5,80],'store room':[5,80],pantry:[5,90],kitchen:[5,75],
  'bunk room':[4,50],'dining hall':[4,50],'guard post':[4,60],'great hall':[3,50],
  'gate hall':[2,60],'start room':[2,60],'sealed room':[2,70],cells:[2,40],cistern:[2,30],crawlspace:[2,25],shaft:[0,0]
};
export function firstLayout(art:string){
  const [density,chance]=first[art]??first['plain room'];
  const count=Math.min(10,density*3);
  // Fill the largest gaps first. Each prefix spans the room at its least width.
  const slots=Array.from({length:count},(_,i)=>(i+.5)/count);
  const spots:Spot[]=[];
  for(let id=1;id<=count;id++){
    const gap=(x:number)=>Math.min(x,1-x,...spots.map(s=>Math.abs(x-s.place)));
    slots.sort((a,b)=>gap(b)-gap(a));
    spots.push({id,place:slots.shift()!,drawing:'crate',minWidth:Math.ceil(2*id/density),chance,always:false});
  }
  spots.sort((a,b)=>a.place-b.place).forEach((s,i)=>s.drawing=drawings[i%4]);
  return {spots,canGroup:!fixedGroup(art),crates:art==='sealed room'||art==='store room'?2:0};
}
export interface RoomType {
  spots:Spot[]; canGroup:boolean; enemyTable?:string; crates:number;
  id:string; name:string; art:string;
  width:Kind['width']; height:Kind['height']; away:number; deadEnd:boolean;
}
export const originalRooms:RoomType[]=kinds.map(k=>({
  ...firstLayout(k.name),id:k.name,name:k.name,art:k.name,width:k.width,height:k.height,away:k.away??0,deadEnd:k.deadEnd??false
}));
const roles=new Map([
  ['start room','Mara starts here.'],['gate hall','The gate needs this room.'],
  ['store room','Stores provide supplies.'],['sealed room','Rubble placement uses sealed rooms.'],
  ['shaft','The building needs its shafts.'],['plain room','The cast needs a fallback room.']
]);
export const roomProtection=(id:string)=>roles.get(id)??'';
const contains=(v:number,[lo,hi]:number[])=>lo<=v&&v<=hi;
export function fitsPlan(k:Pick<RoomType,'width'|'height'>,layouts=plans){
  return layouts.some(({give:p})=>
    p.widths.some(w=>w.weight&&contains(w.give,k.width))&&p.heights.some(h=>h.weight&&contains(h.give,k.height))||
    contains(1,k.width)&&p.shaft.some(e=>e.give&&e.weight)&&p.depths.some(d=>contains(d.give,k.height)));
}
export function checkRooms(rooms:RoomType[],pairs:Pair[]){
  if(!Array.isArray(rooms)||!Array.isArray(pairs))throw Error('Missing room types or rules');
  const ids=new Set<string>();
  for(const r of rooms){
    if(typeof r.id!=='string'||!originalRooms.some(k=>k.id===r.id)&&!/^room[0-9]+$/.test(r.id)||ids.has(r.id))
      throw Error('Invalid room id '+r.id);
    ids.add(r.id);
    if(typeof r.name!=='string'||!r.name.trim()||r.name.length>100||/[<>\u0000-\u001f]/.test(r.name))throw Error('Invalid room name');
    if(!originalRooms.some(k=>k.id===r.art))throw Error('Unknown room drawing '+r.art);
    for(const axis of ['width','height'] as const){
      const a=r[axis];
      if(!Array.isArray(a)||a.length!==2||a.some(n=>!Number.isInteger(n)||n<1||n>(axis==='width'?6:12))||a[0]>a[1])
        throw Error(r.name+' · invalid '+axis);
    }
    if(typeof r.canGroup!=='boolean'||fixedGroup(r.id)&&r.canGroup||!Number.isInteger(r.crates)||r.crates<0||r.crates>120)
      throw Error(r.name+' · invalid group or crates');
    if(!Array.isArray(r.spots))throw Error('Missing layout');
    const keys=new Set<number>();
    for(const s of r.spots){
      if(!Number.isSafeInteger(s.id)||s.id<1||keys.has(s.id)||!drawings.includes(s.drawing)||
         !Number.isFinite(s.place)||s.place<0||s.place>1||!Number.isInteger(s.minWidth)||s.minWidth<1||s.minWidth>6||
         !Number.isInteger(s.chance)||s.chance<0||s.chance>100||typeof s.always!=='boolean')
        throw Error(r.name+' · invalid container spot');
      keys.add(s.id);
    }
    for(let w=1;w<=6;w++)if(r.spots.filter(s=>s.minWidth<=w).length>w*4-1)
      throw Error(r.name+' · too many containers at width '+w);
    if(!fitsPlan(r))throw Error(r.name+' fits no box');
    if(!Number.isInteger(r.away)||r.away<0||r.away>34||typeof r.deadEnd!=='boolean')throw Error(r.name+' · invalid placement');
  }
  for(const [id,reason] of roles)if(!ids.has(id))throw Error(id+' · '+reason);
  const seen=new Set<string>();
  for(const pair of pairs){
    if(!Array.isArray(pair)||pair.length!==3)throw Error('Bad neighbour rule');
    const [a,b,m]=pair;
    for(const id of [a,b])if(!ids.has(id))throw Error('Unknown neighbour '+id);
    const key=a<b?a+'|'+b:b+'|'+a;
    if(seen.has(key))throw Error('Duplicate rule '+key);
    seen.add(key);
    if(m!=='never'&&(!Number.isFinite(m)||m<0||m>20))throw Error('Neighbour multiplier outside 0–20');
  }
}
