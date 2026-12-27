import {enemyById} from './catalog';
import {edgeStep,left,other,way,width} from './geometry';
import {falls} from './rules';
import type {Foe,GameState,Group,Hero,Room} from './types';

type Mover=Foe|Hero;
function trait(s:GameState,f:Foe,key:'flies'|'dropsAnyway'){
  const def=enemyById(f.kind,s.catalog),kind=def?.art??f.kind;
  return def?.[key]??(key==='flies'?kind==='bat':kind==='hound'||kind==='rat');
}

export function flies(s:GameState,m:Mover){
  return 'kind' in m && trait(s,m,'flies');
}

export function fallCost(height:number,full:number,flying=false){
  const {share,stun}=falls[flying?0:Math.min(height,falls.length-1)];
  return {damage:share?Math.max(1,Math.round(full*share)):0,stun};
}

export function canPass(s:GameState,m:Mover,from:Room,to:Room,pursuing:boolean){
  if(flies(s,m))return true;
  if(from.row>=to.row)return false;
  return !('kind' in m)||!fallCost(to.height??2,m.maxHp).damage||pursuing&&trait(s,m,'dropsAnyway');
}

export function groupPasses(s:GameState,g:Group,from:number,to:Room){
  return g.foes.every(f=>!f.hp||canPass(s,f,s.rooms[from],to,g.hunting||g.notice===1));
}

function occupied(s:GameState,r:Room,step:number){
  return r.containerSteps.includes(step)||r.camp&&r.campStep===step||
    s.hero.items.some(i=>i.place.type==='floor'&&i.place.room===r.id&&(i.step??4)===step)||
    s.gifts.crates.some(c=>!c.opened&&!c.pending&&c.room===r.id&&c.step===step)||
    s.edges.some(e=>other(e,r.id)>=0&&e.kind!=='wall'&&edgeStep(r,s.rooms[other(e,r.id)])===step);
}

// Only interior steps belong to both rooms. Return local steps on the striking side.
export function breakSteps(s:GameState,a:Room,b:Room){
  const steps:number[]=[];
  if(way(a,b)!=='ladder'||a.row>b.row&&(a.height??2)>2)return steps;
  const end=Math.min(left(a)+width(a),left(b)+width(b));
  for(let x=Math.max(left(a),left(b))+1;x<end;x++){
    if(!occupied(s,a,x-left(a))&&!occupied(s,b,x-left(b)))steps.push(x-left(a));
  }
  return steps;
}

export function cutFloor(s:GameState,breaker:Hero|Group,to:Room,step:number){
  const from=s.rooms[breaker.at];
  (from.landings??={})[to.id]=step;
  (to.landings??={})[from.id]=left(from)+step-left(to);
}
