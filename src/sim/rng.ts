/** Seeded random numbers. The simulation never calls Math.random, so a seed replays exactly. */
export interface Rng {
  /** State is a plain number so it can be saved with the game. */
  s: number;
}

export function next(r: Rng): number {
  r.s = (r.s + 0x6d2b79f5) | 0;
  let t = r.s;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export const int = (r: Rng, lo: number, hi: number): number => lo + Math.floor(next(r) * (hi - lo + 1));
export const chance = (r: Rng, p: number): boolean => next(r) < p;
export const pick = <T>(r: Rng, list: readonly T[]): T => list[Math.floor(next(r) * list.length)]!;
