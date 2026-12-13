import {gameWeight} from './mix';
import {BOSS,FOES,ITEMS} from '../sim/content';
import {makeFoe} from '../sim/fill';
import {bonus,statKeys} from '../sim/pack';
import {maxHp,maxStamina,RULES,xpNeed} from '../sim/rules';
import {kinds,pairs} from '../sim/plans';
import {ITEM} from '../ui/strings';
import {editor as t,words,ui} from './words';
import type {Sheet} from './navigation';

export const enemies=[...FOES,BOSS];
export function sheet(host:HTMLElement,s:Sheet,close:()=>void){
  const {category,key}=s;
  const foe=category===2?enemies.find(x=>x.kind===key):undefined;
  const item=category===3?ITEMS[key]:undefined;
  const kind=category===1?kinds.find(x=>x.name===key):undefined;
  const min=item?0:foe?.minLevel??1,max=item?RULES.mergeCap:Math.min(foe?.maxLevel??RULES.maxLevel,RULES.maxLevel);
  const level=s.level=Math.min(max,Math.max(min,s.level));
  const title=item?ITEM[key]:category===4?t.hero:key;
  const stat=(name:string,value:string|number)=>`<div><small>${name}</small><strong>${value}</strong></div>`;
  let stats='';
  if(kind){
    stats=stat(t.width,kind.width.join(' – '))+stat(t.height,kind.height.join(' – '))+
      stat(t.count,(kind.min??0)+' – '+(kind.max??'∞'))+stat(t.distance,kind.away??0)+stat(t.frequency,kind.weight===undefined?t.fixed:gameWeight(kind.name))+
      stat(t.deadEnd,kind.deadEnd?ui.yes:ui.no);
    for(const [a,b,w] of pairs)if(a===key||b===key)stats+=stat(a===key?b:a,'×'+(w==='never'?0:w));
  }else if(foe){
    for(const [title,share] of [[t.base,1],[t.group,RULES.groupShare]] as const){
      const f=makeFoe(foe,level,share);
      stats+=`<h3>${title}</h3>`+stat(t.hp,f.hp)+stat(t.atk,f.atk)+stat(t.xp,f.xp);
      if(foe===BOSS||level===1)break;
    }
    stats+=stat(t.behaviour,foe.behaviour)+stat(t.reach,foe.reach)+stat(t.doors,foe.opensDoors?ui.yes:ui.no)+stat(t.difficulty,foe.difficulty);
  }else if(item){
    stats=stat(t.slot,item.slot)+stat(t.tier,item.giftTier??item.tier)+stat(t.cells,item.shape.length);
    if(item.hands)stats+=stat(t.hands,item.hands);
    if(item.uses)stats+=stat(t.uses,item.uses+level);
    if(item.restore)stats+=stat(t.restore,item.restore==='hp'?t.hp:t.stamina);
    for(const k of statKeys)stats+=stat(t[k],bonus({id:0,def:key,level,turn:0,count:1,usesLeft:0,place:{type:'pack',x:0,y:0}},k));
  }else{
    stats=stat(t.hp,maxHp(level))+stat(t.stamina,maxStamina(level))+stat(t.next,xpNeed(level))+stat(words.supplies,RULES.startSupplies);
  }
  host.innerHTML=`<div class="wb-row"><h2>${title}</h2><span class="spacer"></span><button data-close>${t.close}</button></div>
    <p>${t.only}</p>${kind?'':`<label>${words.level} <select id="sheetLevel">${Array.from({length:max-min+1},(_,i)=>`<option ${i+min===level?'selected':''}>${i+min}</option>`).join('')}</select></label>`}
    <div class="stats">${stats}</div>`;
  host.querySelector('button')!.onclick=close;
  const choice=host.querySelector('select');
  if(choice)choice.onchange=()=>{s.level=+choice.value;sheet(host,s,close);host.querySelector('select')!.focus();};
}
