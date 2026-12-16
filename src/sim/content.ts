/** Content tables. Names are ids for now; display text lives in src/ui/strings.ts. */
import { RULES } from './rules';

export interface WorkCost { time: number; stamina: number }
export const OBSTACLES = {
  rubble: { hands: RULES.handRubble, pickaxe: RULES.pickRubble },
  cracked: { pickaxe: { time: RULES.digTime, stamina: RULES.digCost } },
  wall: { pickaxe: RULES.pickWall },
} satisfies Record<string, Record<string, WorkCost>>;
export type ObstacleKind = keyof typeof OBSTACLES;
export const methodsFor = (kind: ObstacleKind): Readonly<Record<string, WorkCost>> => OBSTACLES[kind];

export const slots = ['head','neck','body','belt','legs','feet','hands','weapon','shield','ring1','ring2'] as const;
export type Slot = typeof slots[number];
export type Cell = readonly [number,number];

export const giftTiers = ['common','uncommon','rare','epic','legendary'] as const;
export type GiftTier = typeof giftTiers[number];

export interface ItemDef {
  name?:string;
  art?:string;
  id: string;
  slot: Slot | 'tool' | 'draught' | 'pouch';
  shape: Cell[];
  giftTier?: GiftTier;
  hands?: number;
  stamina?: number;
  sight?: number;
  uses?: number;
  restore?: 'hp' | 'stamina';
  tier: number;
  atk?: number;
  def?: number;
}

export const ITEMS: Record<string, ItemDef> = Object.fromEntries(
  (
    [
      { id: 'pouch', shape: [[0,0]], slot: 'pouch', tier: 0 },
      { id: 'ladle', shape: [[0,0],[1,0],[1,1]], hands: 1, slot: 'weapon', tier: 0, atk: 1 },
      { id: 'cleaver', shape: [[0,0],[1,0],[1,1]], hands: 1, slot: 'weapon', tier: 1, atk: 3 },
      { id: 'shovel', shape: [[0,0],[1,0],[1,1],[1,2]], hands: 1, slot: 'weapon', tier: 2, atk: 5 },
      { id: 'fireaxe', shape: [[0,0],[1,0],[0,1],[0,2]], hands: 2, slot: 'weapon', tier: 3, atk: 7 },
      { id: 'halberd', shape: [[0,0],[1,0],[0,1],[0,2],[0,3]], hands: 2, slot: 'weapon', tier: 4, atk: 10 },
      { id: 'pot', shape: [[0,0],[1,0],[0,1]], slot: 'head', tier: 1, def: 1 },
      { id: 'lampcap', shape: [[0,0],[1,0],[2,0],[1,1]], sight:1, slot: 'head', tier: 2, def: 2 },
      { id: 'colander', shape: [[0,0],[1,0],[2,0],[0,1],[2,1]], slot: 'head', tier: 3, def: 3 },
      { id: 'vest', shape: [[0,0],[2,0],[0,1],[1,1],[2,1]], slot: 'body', tier: 1, def: 1 },
      { id: 'apron', shape: [[0,0],[1,0],[0,1],[1,1],[1,2]], slot: 'body', tier: 2, def: 2 },
      { id: 'plate', shape: [[0,0],[2,0],[0,1],[1,1],[2,1]], slot: 'body', tier: 3, def: 3 },
      { id: 'boilersuit', shape: [[0,0],[1,0],[2,0],[0,1],[2,1]], slot: 'body', tier: 4, def: 4 },
      { id: 'gloves', shape: [[0,0],[1,0]], slot: 'hands', tier: 1, def: 1 },
      { id: 'mitts', shape: [[0,0],[1,0],[1,1]], slot: 'hands', tier: 2, def: 2 },
      { id: 'gauntlets', shape: [[0,0],[1,0],[0,1],[1,1]], slot: 'hands', tier: 3, def: 3 },
      { id: 'shield', shape: [[0,0],[1,0],[0,1],[1,1],[0,2]], slot:'shield', tier:1, def:2 },
      { id: 'trousers', shape: [[0,0],[1,0],[0,1],[1,1]], slot:'legs', tier:2, def:1 },
      { id: 'boots', shape: [[0,0],[0,1],[1,1]], slot:'feet', tier:1, def:1 },
      { id: 'belt', shape: [[0,0],[1,0],[2,0]], slot:'belt', tier:1, def:1 },
      { id: 'ring', shape: [[0,0]], slot:'ring1', tier:2, stamina:10 },
      { id: 'pendant', shape: [[0,0],[0,1]], slot:'neck', tier:2, sight:1 },
      { id: 'health', shape: [[0,0]], slot:'draught', tier:0, restore:'hp' },
      { id: 'tonic', shape: [[0,0]], slot:'draught', tier:0, restore:'stamina' },
      { id: 'pickaxe', shape: [[0,0],[1,0],[2,0],[1,1]], slot: 'tool', uses: RULES.pickaxeUses, tier: 0 },
      { id:'ribbon', shape:[[0,0],[0,1]], slot:'neck', tier:0, giftTier:'common' },
      { id:'paintedPot', shape:[[0,0],[1,0],[0,1]], slot:'head', tier:0, giftTier:'common', def:1 },
      { id:'showGloves', shape:[[0,0],[1,0]], slot:'hands', tier:0, giftTier:'uncommon', def:1 },
      { id:'bellBoots', shape:[[0,0],[0,1],[1,1]], slot:'feet', tier:0, giftTier:'uncommon', def:1 },
      { id:'sequinVest', shape:[[0,0],[2,0],[0,1],[1,1],[2,1]], slot:'body', tier:0, giftTier:'rare', def:2 },
      { id:'crowdCleaver', shape:[[0,0],[1,0],[1,1]], slot:'weapon', tier:0, giftTier:'rare', hands:1, atk:4 },
      { id:'dareBuckle', shape:[[0,0],[1,0],[2,0]], slot:'belt', tier:0, giftTier:'epic', def:1 },
      { id:'encoreRing', shape:[[0,0]], slot:'ring1', tier:0, giftTier:'epic', stamina:10 },
      { id:'headlineHalberd', shape:[[0,0],[1,0],[0,1],[0,2],[0,3]], slot:'weapon', tier:0, giftTier:'legendary', hands:2, atk:12 },
      { id:'gildedPick', shape:[[0,0],[1,0],[2,0],[1,1]], slot:'tool', tier:0, giftTier:'legendary', uses:RULES.gifts.gildedUses },
    ] satisfies ItemDef[]
  ).map((i) => [i.id, i]),
);

export interface FoeDef {
  flies?:boolean;
  dropsAnyway?:boolean;
  drops?:string;
  name?:string;
  art?:string;
  behaviour: 'sit' | 'patrol' | 'hunt';
  kind: string;
  reach:number;
  opensDoors:boolean;
  difficulty: number;
  minLevel: number;
  maxLevel: number;
  hp: number; // multiplier on the level baseline
  atk: number;
}

export const FOES: FoeDef[] = [
  { kind: 'rat', dropsAnyway:true, reach:8, opensDoors:false, difficulty: 1, behaviour: 'patrol', minLevel: 1, maxLevel: 2, hp: 0.8, atk: 0.8 },
  { kind: 'squatter', reach:16, opensDoors:true, difficulty: 1, behaviour: 'sit', minLevel: 1, maxLevel: 3, hp: 1, atk: 1 },
  { kind: 'bat', flies:true, reach:24, opensDoors:false, difficulty: 2, behaviour: 'patrol', minLevel: 2, maxLevel: 4, hp: 0.7, atk: 1.2 },
  { kind: 'slime', reach:0, opensDoors:false, difficulty: 2, behaviour: 'sit', minLevel: 2, maxLevel: 5, hp: 1.5, atk: 0.7 },
  { kind: 'armour', reach:8, opensDoors:true, difficulty: 3, behaviour: 'sit', minLevel: 3, maxLevel: 6, hp: 1.4, atk: 1 },
  { kind: 'imp', reach:24, opensDoors:true, difficulty: 4, behaviour: 'hunt', minLevel: 4, maxLevel: 7, hp: 0.9, atk: 1.3 },
  { kind: 'hound', dropsAnyway:true, reach:32, opensDoors:false, difficulty: 4, behaviour: 'hunt', minLevel: 5, maxLevel: 8, hp: 1.1, atk: 1.2 },
  { kind: 'warden', reach:16, opensDoors:true, difficulty: 5, behaviour: 'sit', minLevel: 6, maxLevel: 8, hp: 1.6, atk: 1.1 },
];
export const BOSS: FoeDef = { kind: 'gatekeeper', reach:0, opensDoors:true, difficulty: 5, behaviour: 'sit', minLevel: 1, maxLevel: 99, hp: 2.4, atk: 1.15 };

export const enemyDefaults={hp:12,hpStep:7,atk:2,atkStep:1.5,xp:10,xpStep:6,groupShare:RULES.groupShare as number};
export const foeHp = (level:number,b=enemyDefaults) => b.hp+b.hpStep*level;
export const foeAtk = (level:number,b=enemyDefaults) => b.atk+b.atkStep*level;
export const foeXp = (level:number,b=enemyDefaults) => b.xp+b.xpStep*level;

/** Room name ids, drawn without repeats until the pool runs out. */
export const ROOM_NAMES = [
  'guardpost', 'mess', 'store', 'barracks', 'armoury', 'cistern', 'shaft', 'boiler', 'vault', 'laundry',
  'workshop', 'kennel', 'archive', 'pumphall', 'coalbunker', 'chapel', 'larder', 'washroom', 'forge', 'cells',
  'gallery', 'drain', 'switchroom', 'tannery', 'brewery', 'dormitory', 'lockup', 'furnace', 'icehouse', 'loading',
  'sorting', 'stables', 'kiln', 'ossuary',
] as const;

export type Family = 'fire' | 'water' | 'stores' | 'living' | 'work' | 'holding';
export const FAMILY = {
  boiler:'fire', forge:'fire', furnace:'fire', kiln:'fire', coalbunker:'fire',
  cistern:'water', pumphall:'water', drain:'water', laundry:'water', washroom:'water', brewery:'water',
  store:'stores', armoury:'stores', archive:'stores', larder:'stores', icehouse:'stores', loading:'stores',
  mess:'living', barracks:'living', chapel:'living', gallery:'living', dormitory:'living',
  shaft:'work', workshop:'work', switchroom:'work', tannery:'work', sorting:'work',
  guardpost:'holding', vault:'holding', kennel:'holding', cells:'holding', lockup:'holding', stables:'holding', ossuary:'holding',
} satisfies Record<typeof ROOM_NAMES[number], Family>;
