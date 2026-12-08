/** `npm run bot [seeds]` prints how automated players fare, for balance checks. */
import { play, type Policy } from './botlib';

const seeds = Number(process.argv[2] ?? 20);
for (const policy of ['careful', 'rush'] as Policy[]) {
  const runs = Array.from({ length: seeds }, (_, i) => play(i + 1, policy));
  const avg = (f: (r: (typeof runs)[number]) => number): string => (runs.reduce((n, r) => n + f(r), 0) / runs.length).toFixed(1);
  const wins = runs.filter((r) => r.won).length;
  console.log(`${policy}: ${wins}/${seeds} finished | minutes ${avg((r) => r.minutes)} | level ${avg((r) => r.level)} | knockouts ${avg((r) => r.knockouts)} | cleared ${avg((r) => r.cleared)}/${avg((r) => r.rooms)} | scouted ${avg((r) => r.scouted)} | camps ${avg((r) => r.camps)} | left behind ${avg(r=>r.left)} | drunk ${avg(r=>r.drunk)} | passages found ${avg(r=>r.passages)}`);
  const worst = runs.filter((r) => !r.won).slice(0, 3);
  for (const r of worst) console.log('  not finished:', JSON.stringify(r));
}
