import {catalogOf} from '../sim/catalog';
import {check, obstacleAt, perception, exhausted, heroAtk, heroDef, heroPower, maxHp, staminaLimit, outfit,
  toolsInPack, usablePickaxe, searchPrice, RULES, xpNeed, type GameEvent, type GameState} from '../sim';
import {drawParts2d, heroParts} from '../view/looks';
import {roomLabel, walls, living, TITLE, ui, toolName, shortName, searchText, logLine, alertByEvent, shellText, exhaustedHelp, timedActivity} from './strings';
import {alertLine} from './mapEdges';

const $ = (id: string): HTMLElement => document.getElementById(id)!;
const clock = (t: number): string => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');

function activity(s:GameState) {
  const a=s.act;
  const timed=(name:string,left:number)=>timedActivity(name,Math.ceil(Math.max(0,left-1e-8)));
  if(s.swing) return timed(s.swing.method==='open'?ui.openingDoor:ui.closingDoor,s.swing.end-s.time);
  switch(a.type) {
    case 'work': return timed(walls.working(a.order.method,obstacleAt(s,a.order.from,a.order.to)!=='rubble'),a.duration-a.t);
    case 'search': return timed(searchText.active,searchPrice(s).time-a.t);
    case 'camp': return timed(ui.settingCamp,RULES.campTime-a.t);
    case 'ko': return timed(ui.knockedOut,RULES.koTime-a.t);
    case 'dig': return timed(ui.dig,RULES.digTime-a.t);
    case 'fight': return a.removal?timed(walls.working('remove',false),a.removal.duration-a.removal.t):ui.fighting;
    case 'walk': return ui.walk;
    case 'idle': return ui.waiting;
    case 'scout': return ui.scout;
    case 'rest': return ui.rest;
  }
}

export function createHud(host:{state():GameState}) {
  const portrait=($('portrait') as HTMLCanvasElement).getContext('2d')!;
  const roomName=(id:number)=>roomLabel(host.state().rooms[id]!,host.state().catalog);
  const set=(id:string,value:string)=>{if($(id).textContent!==value) $(id).textContent=value;};
  const menu=$('session-window') as HTMLDialogElement;
  $('floor-chip').onclick=$('menu').onclick=()=>{menu.showModal();$('log').scrollTop=0;};
  $('sheet').onclick=()=>($('sheet-window') as HTMLDialogElement).showModal();
  $('portrait-pack').title=ui.portrait+' · '+ui.pack;
  $('portrait-pack').setAttribute('aria-label',$('portrait-pack').title);
  $('portrait-pack').onclick=()=>$('openPack').click();
  $('tired').title=exhaustedHelp;
  let gearKey='',toolKey='',statsKey='';

  function meter(id:string,label:string,value:number,max:number) {
    const bar=$(id);
    bar.title=label+' '+Math.floor(value)+' / '+max;
    bar.setAttribute('aria-label',bar.title);
    bar.querySelector('i')!.style.width=Math.max(0,Math.min(100,100*value/max))+'%';
  }

  function refreshSide(s:GameState) {
    const h=s.hero;
    set('doing',activity(s));
    $('doing').classList.toggle('danger',s.act.type==='fight'||s.act.type==='ko');
    $('tired').hidden=!exhausted(s);
    $('stop').hidden=!!check(s,{type:'stop'});
    meter('hp',ui.health,h.hp,maxHp(h.level,s.catalog));
    meter('st',ui.stamina,h.stamina,staminaLimit(s));
    meter('xp',ui.experience,h.xp,xpNeed(h.level,s.catalog));
    set('cls',ui.level+h.level+' '+(TITLE[h.level]??ui.floorBreaker));
    set('power',ui.power+heroPower(s));
    set('supplies',ui.supplies+' '+h.supplies);
    const stats=[
      [ui.attack,heroAtk(s)],[shellText.armour,heroDef(s)],[shellText.sight,perception(s)],
      [shellText.scout,h.scoutSkill+' / '+RULES.maxScoutSkill],
      [searchText.skill,h.searchSkill+' / '+catalogOf(s).mara.searchLimit],[living.intuition,h.intuition+' / 3'],
    ];
    const key=stats.join('|');
    if(key!==statsKey){
      statsKey=key;
      $('stats').innerHTML=stats.map(([label,value])=>`<dt>${label}</dt><dd>${value}</dd>`).join('');
    }
    const tools=toolsInPack(s), next=tools.map(t=>[t.id,t.def,t.usesLeft].join(':')).join('|');
    if(next!==toolKey){
      toolKey=next;
      const pick=$('pickaxe'),usable=usablePickaxe(s);
      $('tools').replaceChildren(pick);
      // The simulation chooses the active pick. Spares are readouts only.
      for(const t of tools){
        const node=t===usable?pick:document.createElement('span');
        node.textContent=shortName(t.def,s.catalog)+' · '+t.usesLeft;
        node.title=toolName(t.usesLeft,t.def,s.catalog)+(node===pick?' [P]':'');
        if(node!==pick) $('tools').append(node);
      }
    }
    const gear=outfit(s),g=Object.values(gear).join();
    if(g!==gearKey){
      gearKey=g;
      portrait.clearRect(0,0,184,236);
      drawParts2d(portrait,heroParts(gear,s.catalog),84,222,2.5);
    }
  }
  // A fight can outlast several fightWon events, one per group. Follow
  // the actual action so retreat, knockout and waking also clear its rows.
  const activityAlerts=new Map<Element,GameState['act']>();
  function history(text:string,kind:string) {
    const line=document.createElement('li'),log=$('log');
    line.textContent=text;line.className=kind;
    log.prepend(line);
    if(log.childElementCount>30) log.lastElementChild!.remove();
  }
  function record(event:GameEvent['type']|'gift',text:string,kind:string) {
    history(text,kind);
    const policy=alertByEvent[event];
    if(policy==='history'||policy==='breach') return;
    const act=host.state().act;
    if(policy==='fight'||policy==='ko'){
      if(act.type===policy) activityAlerts.set(alertLine(text,true),act);
    }else alertLine(text,policy==='red');
  }
  return {
    refresh(){
      const s=host.state();
      for(const [row,act] of activityAlerts) if(s.act!==act || !row.isConnected){
        row.remove();
        activityAlerts.delete(row);
      }
      refreshSide(s);
      set('clock',clock(s.time));
      set('count',ui.cleared(s.stats.cleared,s.rooms.length-1));
    },
    log(events:GameEvent[]){
      for(const [i,e] of events.entries()){
        const fallKO=e.type==='ko'?events[i-1]?.type==='fall':e.type==='fall'&&events[i+1]?.type==='ko';
        const line=logLine(e,roomName,host.state().catalog,fallKO);
        if(line) record(e.type,...line);
      }
    },
    gift(){record('gift',shellText.gift,'gold');},
    clearLog(){
      $('log').replaceChildren();
      $('alerts').replaceChildren();
      const s=host.state();
      history(s.time>0?ui.resumed:ui.opening(s.building?.direction),'');
      gearKey=statsKey='';
      toolKey='reset';
    },
  };
}
