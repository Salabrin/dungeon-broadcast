/** Content tables. Names are ids for now; display text lives in src/ui/strings.ts. */
export type Slot = 'head' | 'body' | 'hands' | 'weapon';

export interface ItemDef {
  id: string;
  slot: Slot | 'tool';
  tier: number;
  atk?: number;
  def?: number;
}

export const ITEMS: Record<string, ItemDef> = Object.fromEntries(
  (
    [
      { id: 'ladle', slot: 'weapon', tier: 0, atk: 1 },
      { id: 'cleaver', slot: 'weapon', tier: 1, atk: 3 },
      { id: 'shovel', slot: 'weapon', tier: 2, atk: 5 },
      { id: 'fireaxe', slot: 'weapon', tier: 3, atk: 7 },
      { id: 'halberd', slot: 'weapon', tier: 4, atk: 10 },
      { id: 'pot', slot: 'head', tier: 1, def: 1 },
      { id: 'lampcap', slot: 'head', tier: 2, def: 2 },
      { id: 'colander', slot: 'head', tier: 3, def: 3 },
      { id: 'vest', slot: 'body', tier: 1, def: 1 },
      { id: 'apron', slot: 'body', tier: 2, def: 2 },
      { id: 'plate', slot: 'body', tier: 3, def: 3 },
      { id: 'boilersuit', slot: 'body', tier: 4, def: 4 },
      { id: 'gloves', slot: 'hands', tier: 1, def: 1 },
      { id: 'mitts', slot: 'hands', tier: 2, def: 2 },
      { id: 'gauntlets', slot: 'hands', tier: 3, def: 3 },
      { id: 'pickaxe', slot: 'tool', tier: 0 },
    ] satisfies ItemDef[]
  ).map((i) => [i.id, i]),
);

export interface FoeDef {
  behaviour: 'sit' | 'patrol' | 'hunt';
  kind: string;
  minLevel: number;
  maxLevel: number;
  hp: number; // multiplier on the level baseline
  atk: number;
}

export const FOES: FoeDef[] = [
  { kind: 'rat', behaviour: 'patrol', minLevel: 1, maxLevel: 2, hp: 0.8, atk: 0.8 },
  { kind: 'squatter', behaviour: 'sit', minLevel: 1, maxLevel: 3, hp: 1, atk: 1 },
  { kind: 'bat', behaviour: 'patrol', minLevel: 2, maxLevel: 4, hp: 0.7, atk: 1.2 },
  { kind: 'slime', behaviour: 'sit', minLevel: 2, maxLevel: 5, hp: 1.5, atk: 0.7 },
  { kind: 'armour', behaviour: 'sit', minLevel: 3, maxLevel: 6, hp: 1.4, atk: 1 },
  { kind: 'imp', behaviour: 'hunt', minLevel: 4, maxLevel: 7, hp: 0.9, atk: 1.3 },
  { kind: 'hound', behaviour: 'hunt', minLevel: 5, maxLevel: 8, hp: 1.1, atk: 1.2 },
  { kind: 'warden', behaviour: 'sit', minLevel: 6, maxLevel: 8, hp: 1.6, atk: 1.1 },
];
export const BOSS: FoeDef = { kind: 'gatekeeper', behaviour: 'sit', minLevel: 1, maxLevel: 99, hp: 2.4, atk: 1.15 };

export const foeHp = (level: number): number => 12 + 7 * level;
export const foeAtk = (level: number): number => 2 + 1.5 * level;
export const foeXp = (level: number): number => 10 + 6 * level;

/** Room name ids, drawn without repeats until the pool runs out. */
export const ROOM_NAMES = [
  'guardpost', 'mess', 'store', 'barracks', 'armoury', 'cistern', 'shaft', 'boiler', 'vault', 'laundry',
  'workshop', 'kennel', 'archive', 'pumphall', 'coalbunker', 'chapel', 'larder', 'washroom', 'forge', 'cells',
  'gallery', 'drain', 'switchroom', 'tannery', 'brewery', 'dormitory', 'lockup', 'furnace', 'icehouse', 'loading',
  'sorting', 'stables', 'kiln', 'ossuary',
] as const;
