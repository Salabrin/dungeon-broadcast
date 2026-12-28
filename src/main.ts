declare const __WORKBENCH__:boolean;
let workbenchOpen=false;
import * as Phaser from 'phaser';
import { SAVE_VERSION } from './saveVersion';
import { usablePickaxe, observe,RULES,advance, createGame, issue, resumeRoomSave, type GameEvent, type GameState, type Order, type RoomId } from './sim';
import { giftText, shellText, seedLabel, winText, mapHelp } from './ui/strings';
import { createOpening } from './ui/gifts';
import { createPack } from './ui/packView';
import { createViewerChip, floorViewers } from './ui/viewers';
import { createHud } from './ui/hud';
import { FloorScene } from './view/FloorScene';

declare const __BUILD__: string;
const bench=__WORKBENCH__?await import('./dev/workbench'):undefined;
let proving=__WORKBENCH__ && location.hash==='#proving';
const resumed=bench?.restore();
let run=resumed?.run;
const SAVE_KEY = 'dungeon-broadcast-save-v1';
const $ = (id: string): HTMLElement => document.getElementById(id)!;

function load(): GameState | null {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    const saved = raw ? (JSON.parse(raw) as { v: number; roomFix?:number; state: GameState }) : null;
    if (saved?.v!==SAVE_VERSION || !saved.state?.gifts || !saved.state.viewers || !Array.isArray(saved.state.rooms)) return null;
    delete saved.state.catalog;
    if(!saved.roomFix) resumeRoomSave(saved.state);
    if((saved.roomFix ?? 0)<2 && saved.state.act.type==='camp') {
      saved.state.hero.stamina+=RULES.campCost;
    }
    if((saved.roomFix ?? 0)<2) observe(saved.state);
    return saved.state;
  } catch { return null; }
}
function save(state: GameState): void {
  if(proving)return;
  if(run) return bench!.store(run,state);
  try { localStorage.setItem(SAVE_KEY, JSON.stringify({ v: SAVE_VERSION, roomFix:2, state })); } catch { /* storage can be missing; the game still runs */ }
}
window.addEventListener('pagehide', () => save(state));
for (const el of document.querySelectorAll<HTMLElement>('[data-copy]')) {
  el.textContent = shellText[el.dataset.copy as keyof typeof shellText];
}
$('map').setAttribute('aria-label', mapHelp);
document.querySelector('.speed')!.setAttribute('aria-label', shellText.speed);
const freshSeed = (): number => Math.floor(Math.random() * 1e9) + 1;

let normal=load()??createGame(freshSeed());
let state=resumed?.state??normal;
let normalSpeed=1,normalPending:GameEvent[]=[],normalSelection:RoomId|null=null,normalTimer=0;
const opening=createOpening(id=>pack.showItem(id));
let selected: RoomId | null = null;
let speed = 1;
let sinceSave = 0;
let pending: GameEvent[] = [];

const refreshViewers = createViewerChip();
const hud = createHud({state:()=>state});
const pick=$('pickaxe');
function pickMode(on:boolean){
  pick.hidden=!usablePickaxe(state);
  $('aiming').hidden=!on||pick.hidden;
  pick.setAttribute('aria-pressed',String(!$('aiming').hidden));
}
const aiming=()=>pick.getAttribute('aria-pressed')==='true';
pick.onclick=()=>pickMode(!aiming());
pickMode(false);

function mapOrder(order:Order) {
  pickMode(false);
  const why=issue(state,order,pending);
  if(!why && !(__WORKBENCH__ && watch?.free)) scene.followHero();
  hud.refresh();
  return why;
}

$('stop').onclick=()=>mapOrder({type:'stop'});
const pack = createPack({state:()=>state,order:o=>{
  pickMode(false);
  const why=issue(state,o,pending);
  hud.refresh();
  return why;
}});

const scene:FloorScene = new FloorScene({
  order: mapOrder, aiming, gift:hud.gift,
  ...(__WORKBENCH__ && {
    free:()=>!!watch?.free,
    display:()=>watch && !watch.fog?bench!.display(state):state,
  }),
  state: () => state,
  selected: () => selected,
  select: (id) => { selected = id; hud.refresh(); },
  frame: (seconds) => {
    if(proving)return [];
    if(__WORKBENCH__) watch?.frame(seconds);
    if (workbenchOpen || opening.active() || document.querySelector('.window[open]')) return [];
    const events = [...pending, ...(speed ? advance(state, seconds * speed) : [])];
    pending = [];
    for(const e of events) if(e.type==='crateOpened') {
      opening.open(state,state.gifts.crates[e.crate]!,state.hero.items.find(i=>i.id===e.item)!);
      save(state);
    }
    refreshViewers(state);
    hud.log(events);
    hud.refresh();
    if(pick.hidden===!!usablePickaxe(state))pickMode(false);
    pack.refresh();
    sinceSave += seconds;
    if (sinceSave > 5 || events.some((e) => e.type === 'win')) { sinceSave = 0; save(state); }
    if (state.won && scene.giftsSettled()) showWin();
    return events;
  },
});

save(state);
function showWin(): void {
  if ($('win').classList.contains('on')) return;
  $('win-viewers').innerHTML = floorViewers(state);
  $('ws').textContent = winText(state);
  for(const c of state.gifts.crates.filter(c=>!c.opened && c.room===state.hero.at)) {
    const button=document.createElement('button');
    button.textContent=giftText.open+' · '+giftText.tiers[c.tier]+' '+giftText.crate;
    button.onclick=()=>{mapOrder({type:'openCrate',crate:c.id});button.remove();};
    $('win-viewers').append(button);
  }
  $('win').classList.add('on');
}
function newFloor(): void {
  state = run?bench!.start(freshSeed(),run):createGame(freshSeed());
  showFloor();
  save(state);
}
function showFloor() {
  selected = null;
  $('win').classList.remove('on');
  pending=[];
  pickMode(false);
  if(scene.sys.isActive()) scene.reset();
  hud.clearLog();
  hud.refresh();
  refreshViewers(state);
  stamp();
}
const strip=$('strip'),mark=$('mark');
mark.title=shellText.toggle;
function sizeStrip(){
  strip.parentElement!.style.setProperty('--strip',strip.offsetHeight+'px');
}
new ResizeObserver(sizeStrip).observe(strip);
mark.onclick=()=>{
  strip.hidden=!strip.hidden;
  mark.setAttribute('aria-expanded',String(!strip.hidden));
  sizeStrip();
};
let resumeSpeed=1;
$('pause').onclick=()=>setSpeed(speed?0:resumeSpeed);
function setSpeed(n: number): void {
  if(n) resumeSpeed=n;
  $('pause').textContent=n?shellText.pause:shellText.resume;
  $('pause').setAttribute('aria-pressed',String(!n));
  speed = n;
  document.querySelectorAll<HTMLButtonElement>('.speed button').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.speed) === n)));
}
window.addEventListener('keydown',e=>{
  if(e.key===' ' && e.repeat && !document.querySelector('dialog[open]')) e.preventDefault();
  if(e.repeat || e.ctrlKey || e.altKey || e.metaKey || document.querySelector('dialog[open],#win.on')) return;
  if(workbenchOpen||opening.active())return;
  if(e.key==='Escape')pickMode(false);
  if(e.key.toLowerCase()==='p')pickMode(!aiming());
  if(e.key===' '){e.preventDefault();$('pause').click();}
  if(e.code==='Backquote'){e.preventDefault();mark.click();}
  if(strip.hidden) return;
  if(e.key==='+' || e.key==='=') setSpeed(speed===0?1:Math.min(4,speed*2));
  if(e.key==='-') setSpeed(speed<=1?0:speed/2);
});
const stamp = (): void => { $('build').textContent = __BUILD__; $('floor-seed').textContent=seedLabel(state.seed);bench?.footer(run,leave); };
function leave() {
  watch!.leave();
  run=undefined;bench!.store(undefined,state);
  state=normal;showFloor();
  setSpeed(normalSpeed);pending=normalPending;selected=normalSelection;sinceSave=normalTimer;
}

document.querySelectorAll<HTMLButtonElement>('.speed button').forEach((b) => b.addEventListener('click', () => setSpeed(Number(b.dataset.speed))));
$('find').addEventListener('click', () => scene.followHero());
$('newfloor').addEventListener('click', newFloor);
$('again').addEventListener('click', newFloor);
setSpeed(1);
refreshViewers(state);
hud.clearLog();
hud.refresh();
stamp();

async function start(): Promise<void> {
  try { await Promise.race([document.fonts.load("600 14px 'IBM Plex Sans'"), new Promise((r) => setTimeout(r, 1500))]); } catch { /* fall back to system font */ }
  new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'map',
    transparent: true,
    scale: { mode: Phaser.Scale.RESIZE, width: '100%', height: '100%' },
    banner: false,
    audio: { noAudio: true },
    disableContextMenu: true,
    scene,
  });
}
void start();
bench?.mount(state.seed,open=>{workbenchOpen=open;},(seed,next)=>{
  if(!run) {
    normal=state;normalSpeed=speed;normalPending=pending;normalSelection=selected;normalTimer=sinceSave;
  }
  watch!.begin(!!next.reveal);
  run=next;state=bench.start(seed,run);sinceSave=0;
  showFloor();setSpeed(1);save(state);
  if(next.reveal)scene.fitCamera('whole');
});
const watch=bench?.watchFloor(scene);
bench?.mountGifts(()=>state,save);
bench?.mountProving(active=>{proving=active;});

// Opt-in handle for tooling (`#debug` in the address). It never acts by itself.
if (location.hash === '#debug') {
  (window as unknown as Record<string, unknown>).__game = {
    state: () => state, issue: (o: Order) => issue(state, o, pending), advance: (t: number) => { pending.push(...advance(state, t)); },
    select: (id: RoomId | null) => { selected = id; }, setSpeed,
    heroPoint: () => scene.heroPoint(state),
    roomPoint: (id: RoomId) => scene.roomPoint(state.rooms[id]!),
  };
}
