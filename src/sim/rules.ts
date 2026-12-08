/** Tuning. Fixed numbers live here, never in state and never in the view. */
export const RULES = {
  cols: 14,
  rows: 3,
  roomTarget: 32,
  sealedRooms: 3,

  step: 0.1, // seconds per simulation step
  walkTime: 3, // seconds to cross into the next room
  scoutTime: 4,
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

  campStaminaPerSec: 3,
  campHealPerSec: 0.025, // share of max health
  exhaustedWalkHp: 1,
  wakeHp: 0.5,
  wakeStamina: 0.4,

  scoutsPerSkill: 4,
  maxScoutSkill: 3,
  levelPerDepth: 0.45,
  maxLevel: 8,
} as const;

export const maxHp = (level: number): number => 30 + 8 * level;
export const maxStamina = (level: number): number => 100 + 5 * (level - 1);
export const xpNeed = (level: number): number => 40 * level;
