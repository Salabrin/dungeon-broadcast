import type { Slot } from './content';
import type { Rng } from './rng';

export type RoomId = number;

/** What the player knows about a room. Unknown rooms are not drawn at all. */
export type Knowledge = 'unknown' | 'detected' | 'scouted' | 'cleared';

export interface Foe {
  kind: string;
  level: number;
  hp: number;
  maxHp: number;
  atk: number;
  xp: number;
}

export type SearchMark = 'bare' | 'ordinary' | 'cluttered';

export interface Room {
  mark: SearchMark;
  searched: boolean;
  id: RoomId;
  col: number;
  row: number;
  name: string;
  depth: number;
  level: number;
  foes: Foe[];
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

export interface Edge {
  a: RoomId;
  b: RoomId;
  kind: 'door' | 'ladder' | 'wall';
}

export type After = { type: 'scout'; room: RoomId } | { type: 'dig'; room: RoomId } | { type: 'camp' } | { type: 'search' } | null;

export type Activity =
  | { type: 'idle' }
  | { type: 'walk'; path: RoomId[]; t: number; after: After }
  | { type: 'scout'; room: RoomId; t: number }
  | { type: 'dig'; room: RoomId; t: number }
  | { type: 'search'; t: number }
  | { type: 'camp'; t: number }
  | { type: 'fight'; t: number }
  | { type: 'ko'; t: number };

export interface Tool {
  kind: 'pickaxe';
  usesLeft: number;
}

export interface Hero {
  level: number;
  xp: number;
  hp: number;
  stamina: number;
  at: RoomId;
  gear: Record<Slot, string | null>;
  pack: string[];
  tools: Tool[];
  supplies: number;
  scoutSkill: number;
  scoutUses: number;
  searchSkill: number;
  searchUses: number;
  foundSparePickaxe: boolean;
}

export interface GameState {
  seed: number;
  rng: Rng;
  time: number;
  /** Seconds received but not yet simulated (less than one step). */
  carry: number;
  rooms: Room[];
  edges: Edge[];
  hero: Hero;
  act: Activity;
  won: boolean;
  stats: { kills: number; knockouts: number; cleared: number; scouted: number; blind: number };
}

export type Order =
  | { type: 'go'; room: RoomId }
  | { type: 'scout'; room: RoomId }
  | { type: 'dig'; room: RoomId }
  | { type: 'search'; room: RoomId }
  | { type: 'camp'; room: RoomId }
  | { type: 'equip'; item: string };

/** Why an order was refused. The UI turns these into sentences. */
export type Refusal =
  | 'won' | 'knockedOut' | 'unknownRoom' | 'alreadyThere' | 'noRoute' | 'sealed' | 'fightFirst' | 'committed'
  | 'alreadyCleared' | 'tooTired' | 'noPickaxe' | 'pickaxeBroken' | 'notSealed' | 'notCleared' | 'alreadyCamp' | 'noSupplies'
  | 'alreadySearched' | 'searchUnderway' | 'searchStamina'
  | 'notInPack' | 'busyFighting';

export type GameEvent =
  | { type: 'enter'; room: RoomId; foes: number; kind: string; blind: boolean }
  | { type: 'hit'; kind: string; dmg: number; index: number }
  | { type: 'kill'; kind: string; dmg: number; xp: number; index: number }
  | { type: 'hurt'; dmg: number }
  | { type: 'clear'; room: RoomId; empty: boolean }
  | { type: 'loot'; item: string }
  | { type: 'supplies'; n: number }
  | { type: 'levelup'; level: number }
  | { type: 'scouted'; room: RoomId; lo: number; hi: number; foes: number; kind: string }
  | { type: 'noticed'; room: RoomId }
  | { type: 'pickaxeBroke' }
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
