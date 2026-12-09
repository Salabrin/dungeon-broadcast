import * as Phaser from 'phaser';
import { advance, createGame, issue, type GameEvent, type GameState, type Order, type RoomId } from './sim';
import { giftText, shellText, buildStamp, winText, mapHelp } from './ui/strings';
import { createOpening } from './ui/gifts';
import { createPack } from './ui/packView';
import { createViewerChip, floorViewers } from './ui/viewers';
import { createHud } from './ui/hud';
import { FloorScene } from './view/FloorScene';

declare const __BUILD__: string;
const SAVE_KEY = 'dungeon-broadcast-save-v1';
const $ = (id: string): HTMLElement => document.getElementById(id)!;

type FloorLayout=import('./ui/floorItems').FloorLayout;
let loadedLayout:FloorLayout=[];
function load(): GameState | null {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    const saved = raw ? (JSON.parse(raw) as { v: number; state: GameState; layout?:FloorLayout }) : null;
    if (saved?.v!==11 || !saved.state?.gifts || !saved.state.viewers || !Array.isArray(saved.state.rooms)) return null;
    loadedLayout=saved.layout??[];
    return saved.state;
  } catch { return null; }
}
function save(state: GameState): void {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify({ v: 11, state, layout: scene.floorLayout() })); } catch { /* storage can be missing; the game still runs */ }
}
window.addEventListener('pagehide', () => save(state));
for (const el of document.querySelectorAll<HTMLElement>('[data-copy]')) {
  el.textContent = shellText[el.dataset.copy as keyof typeof shellText];
}
$('map').setAttribute('aria-label', mapHelp);
document.querySelector('.speed')!.setAttribute('aria-label', shellText.speed);
const freshSeed = (): number => Math.floor(Math.random() * 1e9) + 1;

let state = load() ?? createGame(freshSeed());
const opening=createOpening();
let selected: RoomId | null = null;
let speed = 1;
let sinceSave = 0;
let pending: GameEvent[] = [];

const refreshViewers = createViewerChip();
const hud = createHud({state:()=>state});
function mapOrder(order:Order):void {
  if(!issue(state,order,pending)) scene.followHero();
  scene.invalidateActions();
  hud.refresh();
}

const pack = createPack({state:()=>state,order:o=>{
  const why=issue(state,o,pending);
  scene.invalidateActions();
  hud.refresh();
  return why;
}});

const scene = new FloorScene({
  order: mapOrder,
  layout:loadedLayout,
  openCrate:id=>{
    const next=state.hero.nextItem;
    if(issue(state,{type:'openCrate',crate:id},pending)) return;
    opening.open(state,state.gifts.crates[id]!,state.hero.items.find(i=>i.id===next)!);
    save(state);
  },
  collect: id => {
    const why=issue(state,{type:'pickUp',item:id},pending);
    scene.invalidateActions();
    if (!why && state.act.type==='walk') scene.followHero();
    return why;
  },
  state: () => state,
  selected: () => selected,
  select: (id) => { selected = id; hud.refresh(); },
  frame: (seconds) => {
    if (opening.active()) return [];
    const events = [...pending, ...(speed ? advance(state, seconds * speed) : [])];
    pending = [];
    refreshViewers(state);
    hud.log(events);
    hud.refresh();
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
    button.onclick=()=>{scene.openGift(c.id);button.remove();};
    $('win-viewers').append(button);
  }
  $('win').classList.add('on');
}
function newFloor(): void {
  state = createGame(freshSeed());
  selected = null;
  $('win').classList.remove('on');
  pending=[];
  scene.reset();
  hud.clearLog();
  hud.refresh();
  save(state);
  stamp();
}
function setSpeed(n: number): void {
  speed = n;
  document.querySelectorAll<HTMLButtonElement>('.speed button').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.speed) === n)));
}
const stamp = (): void => { $('build').textContent = buildStamp(__BUILD__, state.seed); };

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
    backgroundColor: '#16120f',
    scale: { mode: Phaser.Scale.RESIZE, width: '100%', height: '100%' },
    banner: false,
    audio: { noAudio: true },
    disableContextMenu: true,
    scene,
  });
}
void start();

// Opt-in handle for tooling (`#debug` in the address). It never acts by itself.
if (location.hash === '#debug') {
  (window as unknown as Record<string, unknown>).__game = {
    state: () => state, issue: (o: Order) => issue(state, o, pending), advance: (t: number) => { pending.push(...advance(state, t)); },
    select: (id: RoomId | null) => { selected = id; }, setSpeed,
    roomPoint: (id: RoomId) => scene.roomPoint(state.rooms[id]!),
  };
}
