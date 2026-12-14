import {useOf} from './roomUse';
import type {FloorType} from './sets';
import {enemyById,gameCatalog,type Catalog} from '../sim/catalog';
import {makeFoe} from '../sim/fill';
import {bonus,statKeys} from '../sim/pack';
import {changed,isMade,ref,title} from './libraryContent';

export function table(c:Catalog,category:number,level:number,column=-1,direction=1,types:FloorType[]=[]){
  const enemies=category===2;
  const headings=category===1?['Name','Width','Height','Place','Floor types']:enemies?['Name','Levels','HP','Attack','XP','Movement','Reach']:
    ['Name','Slot','Tier','Attack','Defence','Sight','Stamina','Uses'];
  const ids=category===1?c.rooms.map(r=>r.id):enemies?[...c.foes,c.boss].map(f=>f.kind):Object.keys(c.items);
  const rows=ids.map(key=>{
    const sheet={...ref(category,key),level};
    const mark=isMade(sheet)?'Made':changed(c,gameCatalog,sheet).length?'Changed':'';
    const name=title(c,sheet);
    const cells:(string|number)[]=[name];
    let outside=false;
    if(category===1){
      const r=c.rooms.find(r=>r.id===key)!;
      const place=key==='shaft'?'Shaft':(r.deadEnd?'Dead end':'Any end')+(r.away?' · ≥ '+r.away+' away':'');
      cells.push(r.width.join('–'),r.height.join('–'),place,types.filter(f=>useOf(f.draft,key).used).length);
    }else if(enemies){
      const f=enemyById(key,c)!;
      outside=level<f.minLevel||level>f.maxLevel;
      const foe=makeFoe(f,level,1,c);
      cells.push(f.minLevel+'–'+Math.min(8,f.maxLevel),foe.hp,foe.atk,foe.xp,f.behaviour,f.reach);
    }else{
      const item=c.items[key];
      const piece={id:0,def:key,level,count:1,turn:0,usesLeft:0,place:{type:'pack' as const,x:0,y:0}};
      cells.push(item.slot,item.giftTier??item.tier,...statKeys.map(k=>bonus(piece,k,c)),item.uses?item.uses+level:'–');
    }
    return {sheet,mark,cells,outside};
  });
  if(column>=0)rows.sort((a,b)=>{
    const x=a.cells[column],y=b.cells[column];
    return direction*(typeof x==='number'&&typeof y==='number'?x-y:String(x).localeCompare(String(y),'en',{numeric:true}));
  });
  return {headings,rows};
}
