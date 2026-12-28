// Only the proving floor uses these paces (steps/s), spacing and pause.
export const provingPace={walk:1,brute:2,fly:2.5,file:1.6,gap:.3,pause:1};

export const provingSight={reach:3,range:14,half:60};
export const thinFloor={
  floor:false,door:false,ladder:false,hatch:false,stairs:false,
  platform:true,bridge:true,ledge:true
};

// Index by height in half storeys, capped at five.
export const falls=[
  {share:0,stun:0},{share:0,stun:0},{share:.1,stun:0},
  {share:.3,stun:2},{share:.6,stun:4},{share:1,stun:0},
] as const;
export const floorBudget={
  hiddenFinds:[2,4],hiddenSupplies:[6,8],hiddenDraughts:[2,4],sparePickaxe:35,
  groups:[13,16],finds:[13,15],supplies:[14,18],carried:75,repeatDivisor:4,
  near:['cleaver','pot','vest'],lootTable:'gear',enemyTable:'locals'
};

/** Tuning. Fixed numbers live here, never in state and never in the view. */
export const RULES = {
  weights:{common:10,uncommon:4,rare:1.5,'very rare':.4,never:0},
  groupShare:.65, cell:4, floor:{tries:50,minRooms:20,maxRooms:34,minWidth:64,maxWidth:160,minDepth:5,maxDepth:12,minWalk:72},
  gifts: {
    threshold:30, tierBounds:[150,250,500,1000], quick:90, upgradeChance:.12,
    surgeGains:3, surgeWindow:60, surgeDuration:60, surgeExtension:20, surgeRest:300, marks:[10,25,50],
    ribbonDelay:20, potBonus:1, gloveBonus:0.5, vestBonus:2, cleaverBonus:2, buckleMultiplier:2,
    halberdMultiplier:1.5, gildedWall:5, gildedUses:6, spike:[1,2,4,6],
  },
  viewers: {
    entry: 100, win: 0.5, gatekeeper: 10, blind: 3, above: 3, farAbove: 6,
    lowHp: 0.25, criticalHp: 0.10, lowWin: 4, criticalWin: 8,
    levelGap: 2, easyWin: -1, streakStarts: 3, streak: 0.5,
    firstKind: 1, levelUp: 1, passage: 3, firstWall: 2, laterWall: 1,
    attack: 2, spotted: 1, search: 0.5, ko: -10, retreat: -3, lowRetreat: -1,
    quietDelay: 15, quietInterval: 5, quietLoss: -0.5, quietCap: 10,
    bigPercent: 5, minute: 60, trendWindow: 300, recent: 8, highlights: 3,
  },
  packWidth: 6, packHeight: 6, pouchWidth: 2,
  stackCap: 3, mergeCap: 3, healthDrink: 40, staminaDrink: 50, beltPockets: 3,
  draughtLootChance: 0.24,
  perception: 2,
  hearingBonus: 2,
  passageNeeds: [2, 3],
  shortcutSaving: 3,
  lampBonus: 1,
  strollStep: 1,
  patrolTime: 10,
  huntTime: 8,
  huntRange: 2, excavationNoiseRange: 3,
  giveUpRange: 4,
  hunchRangeBonus: 2,
  hunchChance: [0.25, 0.40, 0.55, 0.70],
  dieSides: 20, hunchWindow: 1, dieVerdict: 1.2, dieRipple: .08,
  hunchSpread: 4, hunchesPerSkill: 4,
  cols: 14,
  rows: 3,
  roomTarget: 32,
  sealedRooms: 3,
  forkMinSpan: 4, // three interior rooms on the direct path
  forkLevelPremium: 1,
  pickaxeUses: 3,
  handRubble: { time: 40, stamina: 40 }, pickRubble: { time: 10, stamina: 20 },
  dropTime:.4,
  pickWall: { time: 20, stamina: 30 },
  barricadeCost: 1, barricadeTime: 8, dismantleTime: 4, boardHp: 20, doorHp: 10, doorTime: 0.75, breachDamagePerSecond: 1, shutChance: 0.5,
  scoutNotice: [0.20, 0.15, 0.10, 0.05],

  step: 0.1, // seconds per simulation step
  steps: 8,
  engage: 3,
  noticeBase: 6, noticePerStep: .5, noticeFall: 10, chaseStep: .5, lostSign: 1,
  walkTime: 3, // seconds to cross into the next room
  searchTime: 6,
  searchCost: 8,
  levelsPerGearTier: 2,
  digTime: 10,
  campTime: 8,
  roundTime: 1.5, // seconds per exchange of blows
  koTime: 12,

  walkCost: 4,
  scoutCost: 6,
  digCost: 20,
  campCost: 10,
  roundCost: 2,
  campSupplies: 2,
  startSupplies: 2,

  campStaminaPerSec: 9,
  campHealPerSec: 1 / 12, // share of max health
  exhaustedWalkHp: 1,
  wakeHp: 0.5,
  wakeStamina: 0.4,

  scoutsPerSkill: 4,
  maxScoutSkill: 3,
  gateDepth: 11,
  levelPerDepth: 0.45,
  maxLevel: 8,
} as const;

export const maraDefaults={
  searchLimit:10,containersPerLevel:10,searchSaving:3,upgradeEvery:5,upgradeChance:15,
  hp:30,hpStep:8,stamina:100,staminaStep:5,xp:0,xpStep:40,
  supplies:RULES.startSupplies as number,weapon:'ladle'
};
type Source={mara:typeof maraDefaults};
export const maxHp = (level:number,{mara:m}=builtin) => m.hp + m.hpStep * level;
export const maxStamina = (level:number,{mara:m}=builtin) => m.stamina + m.staminaStep * (level - 1);
export const xpNeed = (level:number,{mara:m}=builtin) => m.xp + m.xpStep * level;
const builtin:Source={mara:maraDefaults};
