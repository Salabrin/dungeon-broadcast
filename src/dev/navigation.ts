import type {Room} from '../sim/types';
import {editor as t} from './words';

export type Selection=Pick<Room,'id'|'name'>;
export type Sheet={category:number;key:string;level:number;width?:number;height?:number;spot?:number};
export type Position={cx:number;cy:number;ratio:number};
export interface Place {
  owner:number; seed:number; selected?:Selection; sheet?:Sheet;
  view:number; pass:number; layers:boolean[]; camera?:Position; query:string; total:number; filter:string;
}
export function resolveRoom(rooms:Selection[],old?:Selection) {
  if(!old)return {selected:undefined,message:''};
  const same=rooms.find(r=>r.id===old.id&&r.name===old.name);
  const match=same??rooms.find(r=>r.name===old.name);
  return {selected:match&&{id:match.id,name:match.name},
    message:same?'':match?t.moved+' '+old.name+'.':old.name+' · '+t.removed};
}
export function locationHistory() {
  const before:Place[]=[],after:Place[]=[];
  function push(list:Place[],place:Place) {
    list.push(structuredClone(place));if(list.length>100)list.shift();
  }
  return {
    visit(place:Place){push(before,place);after.length=0;},
    travel(place:Place,back:boolean) {
      const target=(back?before:after).pop();
      if(target)push(back?after:before,place);
      return target;
    },
    get canBack(){return !!before.length;},get canForward(){return !!after.length;}
  };
}
