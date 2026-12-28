import {gameCatalog,snapshot,type Catalog} from '../sim/catalog';
import {createGame,groupsAt,type GameState} from '../sim';
import {SAVE_VERSION} from '../saveVersion';
import {apply} from './tuning';
import type {Preset} from './exchange';
import {play,editor} from './words';

export interface Run extends Preset {catalog?:Catalog;reveal?:boolean;unsaved?:boolean}
const key='dungeon-broadcast-tuned-v1';
export function start(seed:number,run:Run) {
  const state=createGame(seed,apply(run.changes,run.catalog??gameCatalog).data);
  run.catalog=state.catalog;
  return state;
}
export function restore():{run:Run;state:GameState}|undefined {
  try {
    const raw=sessionStorage.getItem(key);
    if(!raw) return;
    const saved=JSON.parse(raw);
    if(saved.version!==SAVE_VERSION) {
      sessionStorage.removeItem(key);
      return;
    }
    if(!saved.state?.gifts||!saved.state.viewers||!Array.isArray(saved.state.rooms)||!saved.run) return;
    saved.state.catalog=snapshot(saved.state.catalog??gameCatalog);
    apply(saved.run.changes,saved.state.catalog);
    saved.run.catalog=saved.state.catalog;
    return saved;
  } catch {return;}
}
export function store(run:Run|undefined,state:GameState) {
  try {
    if(run) sessionStorage.setItem(key,JSON.stringify({run:{...run,catalog:undefined,reveal:undefined},state,version:SAVE_VERSION}));
    else sessionStorage.removeItem(key);
  } catch { /* A storage-disabled tab can still play in memory. */ }
}
export function display(state:GameState):GameState {
  return {...state,rooms:state.rooms.map(r=>{
    const parties=groupsAt(state,r.id);
    const foes=parties.flatMap(g=>g.foes.filter(f=>f.hp>0));
    const groups=parties.map(({home,from,behaviour,foes})=>({home,from,behaviour,count:foes.filter(f=>f.hp>0).length}));
    const levels=foes.map(f=>f.level);
    const first=foes[0];
    return {...r,knowledge:r.knowledge==='unknown'?'scouted':r.knowledge,
      memory:{foes,groups,present:!!first,kind:first?.kind??'',count:foes.length,
        lo:first?Math.min(...levels):0,hi:first?Math.max(...levels):0},
      scouted:true,inSight:true,wallKnown:true,visible:true};
  })};
}
export function footer(run:Run|undefined,leave:()=>void) {
  document.querySelector('.wb-leave')?.remove();
  if(!run) return;
  const build=document.getElementById('build')!;
  build.textContent+=' · '+play.tuned+' · '+run.name+(run.unsaved?' · '+editor.unsaved:'');
  const button=document.createElement('button');
  button.className='wb-leave';button.textContent=play.leave;button.onclick=()=>{document.getElementById('dev')?.click();leave();};document.getElementById('strip')!.append(button);
}
