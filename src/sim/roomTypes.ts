import {kinds,plans,type Kind,type Pair} from './plans';

export interface RoomType {
  id:string; name:string; art:string;
  width:Kind['width']; height:Kind['height']; away:number; deadEnd:boolean;
}
export const originalRooms:RoomType[]=kinds.map(k=>({
  id:k.name,name:k.name,art:k.name,width:k.width,height:k.height,away:k.away??0,deadEnd:k.deadEnd??false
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
