import type { Slot } from './content';
import type { Rng } from './rng';

export type RoomId = number;

/** What the player knows about a room. Unknown rooms are not drawn at all. */
export type Knowledge = 'unknown' | 'detected' | 'scouted' | 'cleared';

export interface Foe {
  stunnedUntil?:number;
  step?: number;
  kind: string;
  level: number;
  hp: number;
  maxHp: number;
  atk: number;
  xp: number;
}


export interface Group {
  fallen?:true;
  excursion?:{origin:number};
  notice?:number;
  noticed?:boolean;
  lostAt?:number;
  returning?:boolean;
  lastStep?:number;
  lastLadder?:{to:number;rung:number};
  ladder?:{to:number;rung:number;airborne?:true};
  engaged?:boolean;
  retreating?:boolean;
  payout?:{gap:number;boss:boolean;blind:boolean};
  blindEntry?: boolean;
  opening?:'peep'|'blind'|'read';
  stroll?:{to:RoomId;next:number;checked?:boolean};
  previous?:{at:RoomId;steps:number[];ladder?:{to:RoomId;rung:number};duration:number};
  home: RoomId;
  at: RoomId;
  foes: Foe[];
  behaviour: 'sit' | 'patrol' | 'hunt';
  run: RoomId[];
  direction: number;
  hunting: boolean;
  searchRoom?:RoomId;
  lostBehindDoor?:boolean;
  trail?: RoomId;
  due: number;
  from: RoomId;
  movedAt: number;
  estimate: [number, number] | null;
}

export interface Sighting {
  foes: Foe[];
  groups?: {home:number;from:number;count:number;behaviour:Group['behaviour']}[];

  present: boolean;
  kind: string;
  count: number;
  lo: number;
  hi: number;
}

export type Hidden =
  | {kind:'find';item:string;table:string;tier:number}
  | {kind:'supply'} | {kind:'pouch'|'pickaxe'|'draught';item:string};
export interface Container {
  spot:number; drawing:import('./roomTypes').Spot['drawing']; holds?:Hidden;
}
export interface Room {
  // Local step of a player-made opening, keyed by the room across it.
  landings?:Record<number,number>;
  containers:Container[];
  height?:number; // half storeys. col and row locate the left edge and floor in storeys.
  visible: boolean;
  containerSteps: number[];
  campStep: number;
  gateStep: number;
  stoodAt:number;
  wallSteps: {left:number;right:number;vertical:number};
  wallKnown: boolean;
  memory: Sighting;
  visited: boolean;
  readOnApproach?: boolean;
  hunchLogged?:boolean;
  containerChecks?: {index:number; face:number; need:number; mark:'worth'|'empty'|null; at:number; rank:number}[];
  hunch: 'worth' | 'empty' | null;
  direction: RoomId | null;
  directionTarget?: { room:RoomId; wall:boolean };
  openOrder?: number[];
  opened: number;
  searchFound: boolean | null;
  scouted: boolean;
  inSight: boolean;
  searched: boolean;
  draught: boolean;
  id: RoomId;
  col: number;
  row: number;
  name: string;
  depth: number;
  level: number;
  loot: string[];
  supplies: number;
  knowledge: Knowledge;
  /** Level estimate shown after scouting. Always contains the true level. */
  estLo: number;
  estHi: number;
  /** Behind a cracked wall until dug out. */
  sealed: boolean;
  camp: boolean;
  entrance: boolean;
  exit: boolean;
}

export interface Passage {
  a: RoomId;
  b: RoomId;
  need: number;
  found: boolean;
}

export interface BarrierAttack { started?:number; hunter:RoomId; from:RoomId; remaining:number }
export interface Door { state:'open'|'shut'|'broken'; hp:number; attack?:BarrierAttack }

export interface Edge {
  // Vertical connection without rungs. It becomes walkable only after building.
  hole?:true;
  way?:import('./geometry').Way;
  door?: Door;
  /** Display history. Absent on built passages and on saves from before P1.3. */
  brokenThrough?: true;
  obstacle?: import('./content').ObstacleKind;
  barricade?: { hp?:number; attack?:BarrierAttack };
  passage?: true;
  a: RoomId;
  b: RoomId;
  kind: 'door' | 'ladder' | 'wall';
}

export type After = EdgeOrder | { type:'openCrate'; crate:number } | { type: 'pickUp'; item: number } | { type: 'scout'; room: RoomId } | { type: 'dig'; room: RoomId } | { type: 'rest' } | { type: 'camp' } | { type: 'search'; container?:number } | null;

export type EdgeOrder = { type: 'edge'; from: RoomId; to: RoomId; method: string; step?:number; unreadGroup?:number; unreadHomes?:number[] };

export interface EdgeWork { type: 'work'; order: EdgeOrder; t: number; duration: number; toolId?:number }

export type Activity =
  | EdgeWork
  | { type: 'idle' } | { type: 'rest' }
  | { type: 'walk'; targetStep?:number; top?:RoomId; ladderProgress?:number; leavingFight?:boolean; blind?: boolean; path: RoomId[]; t: number; after: After; via: RoomId | null }
  | { type: 'scout'; room: RoomId; t: number }
  | { type: 'dig'; room: RoomId; t: number }
  | { type: 'search'; container?:number; t: number }
  | { type: 'camp'; t: number }
  | { type: 'fight'; t: number; backDown?:boolean; target?:{home:number;index:number}; joined?:boolean; removal?: EdgeWork }
  | { type: 'ko'; t: number };

export type Place =
  | {type:'pack'; x:number; y:number}
  | {type:'body'; slot:Slot}
  | {type:'pocket'; index:number}
  | {type:'floor'; room:RoomId};

export type DropSource = {kind:'container'|'foe'|'crate'; index:number} | {kind:'feet'};
export interface Item {
  step?:number;
  source?: DropSource;
  id: number;
  def: string;
  level: number;
  turn: number;
  place: Place;
  count: number;
  usesLeft: number;
}

export type ItemOrder =
  | {type:'move'; item:number; x:number; y:number; turn:number}
  | {type:'wear'; item:number; slot?:Slot; turn?:number}
  | {type:'pocket'; item:number; index?:number}
  | {type:'turn'; item:number; turn:number}
  | {type:'takeOff' | 'leave' | 'pickUp' | 'drink'; item:number}
  | {type:'merge'; item:number; target:number};

export interface Hero {
  stunnedUntil?:number;
  stride?: {to:number; fraction:number; travelled:number; across?:RoomId};
  ladder?: { to:RoomId; rung:number; travelled:number };
  step:number;
  level: number;
  xp: number;
  hp: number;
  stamina: number;
  at: RoomId;
  items: Item[];
  nextItem: number;
  pouch: boolean;
  supplies: number;
  intuition: number;
  hunches: number;
  scoutSkill: number;
  scoutUses: number;
  searchSkill: number;
  searchUses: number;
  foundSparePickaxe: boolean;
}

export type HunchSpot={room:RoomId;index:number};
export type HunchResult={type:'hunchRoll';face:number;read:number;total:number};
export interface HunchBatch {
  at:number;
  spots:HunchSpot[];
  result?:HunchResult;
  waiting:HunchSpot[];
}

export interface GameState {
  budget?:import('./floorData').FloorData['budget'];
  /** Absent from normal saves. A tuned run owns an immutable snapshot. */
  catalog?:import('./catalog').Catalog;
  hunchBatch?:HunchBatch;
  building?:{plan:string; width:number; depth:number; walk:number; direction:'left'|'right'|'below'};
  stoppedAtDoor?: RoomId;
  swing?:{from:RoomId; to:RoomId; method:'open'|'close'; blind?:boolean; unreadHomes?:number[]; end:number};
  gifts: import('./gifts').Gifts;
  viewers: import('./viewers').Viewers;
  seed: number;
  rng: Rng;
  time: number;
  /** Seconds received but not yet simulated (less than one step). */
  carry: number;
  groups: Group[];
  rooms: Room[];
  edges: Edge[];
  passages: Passage[];
  hero: Hero;
  act: Activity;
  won: boolean;
  stats: { notices?:number; reached?:number; joined?:number; brokenRests?:number; lostChases?:number; peeps?:number; drunk: number; kills: number; knockouts: number; cleared: number; scouted: number; blind: number };
}

export type Order =
  | { type:'openCrate'; crate:number }
  | { type: 'stop' }
  | EdgeOrder
  | { type: 'go'; room: RoomId; step?:number; hatch?:RoomId; through?:RoomId }
  | { type: 'scout'; room: RoomId; from?:RoomId }
  | { type: 'dig'; room: RoomId }
  | { type: 'search'; room: RoomId; container?:number }
  | { type: 'rest'; room: RoomId }
  | { type: 'camp'; room: RoomId }
  | ItemOrder;

/** Why an order was refused. The UI turns these into sentences. */
export type Refusal =
  | 'blockedStep' | 'highCeiling' | 'stunned'
  | 'nothingRunning'
  | 'sharperSenses' | 'invalidEdge' | 'wrongMethod' | 'needTool'
  | 'won' | 'knockedOut' | 'unknownRoom' | 'alreadyThere' | 'noRoute' | 'sealed' | 'fightFirst' | 'committed'
  | 'alreadyCleared' | 'tooTired' | 'noPickaxe' | 'pickaxeBroken' | 'notSealed' | 'notCleared' | 'alreadyCamp' | 'campAtOpening' | 'noSupplies'
  | 'alreadySearched' | 'searchUnderway' | 'searchStamina'
  | 'noFit' | 'wrongSlot' | 'outOfReach' | 'notTwins' | 'atCap' | 'notDraught' | 'packInFight' | 'toolBusy'
  | 'notInPack' | 'busyFighting';

export type GameEvent =
  | {type:'fall';room:number;kind?:string;damage:number;stun:number}
  | {type:'wayBuilt';room:number}
  | ({ type: 'viewers' } & import('./viewers').ViewerChange)
  | { type: 'fightWon'; room:RoomId; payout?:Group['payout'] }
  | { type:'alert'|'coming'|'lost'; kind:string }
  | { type:'joined'; room:RoomId }
  | { type: 'pickedUp'; room: RoomId }
  | { type: 'edgeOpened'; room: RoomId; wall?: boolean; gilded?:boolean }
  | {type:'doorStop'; room:RoomId}
  | { type: 'patrolTurn' | 'attackStart' | 'barricadeBroken' | 'barricadeBuilt' | 'barricadeRemoved'; room: RoomId; face?:'door'|'hatch' }
  | { type: 'enter'; room: RoomId; foes: number; kind: string; blind: boolean }
  | { type: 'hit'; kind: string; dmg: number; index: number }
  | { type: 'kill'; kind: string; dmg: number; xp: number; index: number }
  | { type: 'hurt'; dmg: number }
  | { type: 'clear'; room: RoomId; empty: boolean }
  | { type:'left'; item:string } | { type:'pouch' } | { type:'drank'; item:string }
  | { type: 'loot'; item: string; id: number; container?: number }
  | { type:'crateOpened'; crate:number; item:number }
  | { type:'floorDrop'; id:number }
  | { type: 'noRoom'; item: number }
  | { type: 'rustle' | 'passage' | 'draught'; room: RoomId }
  | { type: 'supplies'; n: number }
  | { type: 'levelup'; level: number }
  | { type: 'scouted'; room: RoomId; lo: number; hi: number; foes: number; kind: string; kinds?:string[] }
  | { type:'lookFailed'; room:RoomId }
  | { type: 'noticed'; room: RoomId }
  | HunchResult
  | { type: 'hunch'; room: number; thought: 'worth' | 'empty' | 'direction' }
  | { type: 'walkIn'; room: number }
  | { type: 'toolBroke'; tool: string }
  | { type: 'searched'; room: RoomId; found: boolean }
  | { type: 'searchSkill'; skill: number }
  | { type: 'scoutSkill'; skill: number }
  | { type: 'digStart'; room: RoomId }
  | { type: 'dug'; room: RoomId }
  | { type: 'campBuilt'; room: RoomId }
  | { type: 'retreat'; room: RoomId }
  | { type: 'exhausted' }
  | { type: 'ko' }
  | { type: 'wake'; room: RoomId }
  | { type: 'win' };
