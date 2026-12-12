/** `npm run bot [seeds]` prints how automated players fare, for balance checks. */
import { play, type Policy } from './botlib';

const seeds = Number(process.argv[2] ?? 20);
for (const policy of ['hands', 'tool', 'builder', 'rush', 'careful', 'bold'] as Policy[]) {
  const runs = Array.from({ length: seeds }, (_, i) => play(i + 1, policy));
  for(const r of runs) {
    const f=r.floor;
    console.log('floor',policy,r.seed,f.plan,'rooms',f.rooms,'width',f.width,'storeys',f.storeys,'walk',f.walk,
      'groups',f.groups,'XP',f.xp,'level at gate',f.gateLevel??'-',r.won?'won':'unfinished','minutes',r.minutes,'KO',r.knockouts);
  }
  const avg = (f: (r: (typeof runs)[number]) => number): string => (runs.reduce((n, r) => n + f(r), 0) / runs.length).toFixed(1);
  const total=(key:keyof typeof runs[number]['doors'])=>runs.reduce((sum,r)=>sum+r.doors[key],0);
  console.log(`doors ${policy}: patrol runs cut ${total('cutPatrols')} | doors broken ${total('broken')} | hatches broken ${total('hatches')} | chases lost at a shut door ${total('lostChases')} | peeps ${total('peeps')} / ${seeds} floors`);
  console.log(`intuition ${policy}: hunches/floor ${avg(r=>r.hunches)} | blind entries/floor ${avg(r=>r.blind)}`);
  console.log(`sight ${policy}: groups noticed/floor ${avg(r=>r.sight.notices)} | chases reached/floor ${avg(r=>r.sight.reached)} | joined fights/floor ${avg(r=>r.sight.joined)} | broken rests/floor ${avg(r=>r.sight.brokenRests)}`);
  const wins = runs.filter((r) => r.won).length;
  if (policy !== 'careful' && policy !== 'bold') {
    console.log(`${policy}: ${wins}/${seeds} finished | minutes ${avg((r) => r.minutes)} | knockouts ${avg((r) => r.knockouts)} | cleared ${avg((r) => r.cleared)}/${avg((r) => r.rooms)} | scouted ${avg(r=>r.scouted)} | blind ${avg(r=>r.blind)} | hand ${avg(r=>r.hand)} | pick ${avg(r=>r.pick)} | knock-throughs ${avg(r=>r.knocks)} | barricades ${avg(r=>r.barricades)}`);
    const worst = runs.filter((r) => !r.won).slice(0, 3);
    for (const {viewers: _viewers, gifts: _gifts, ...legacy} of worst) console.log('  not finished:', JSON.stringify(legacy));
  }
  if (policy === 'careful' || policy === 'bold' || policy === 'rush')
    console.log(`viewers ${policy}: end ${avg(r=>r.viewers.end)} | peak ${avg(r=>r.viewers.peak)} | big gains ${avg(r=>r.viewers.gains)} | big losses ${avg(r=>r.viewers.losses)} | knockouts ${avg(r=>r.knockouts)} | finished ${wins}/${seeds}`);
  if (['careful','bold','rush'].includes(policy))
    console.log(`gifts ${policy}: crates/floor ${avg(r=>r.gifts.tiers.reduce((a,b)=>a+b,0))} | `+
      ['common','uncommon','rare','epic','legendary'].map((t,i)=>t+' '+runs.reduce((n,r)=>n+r.gifts.tiers[i]!,0)+'/'+seeds).join(' | ')+
      ` | surges ${runs.reduce((n,r)=>n+r.gifts.surges,0)}/${seeds} | wall spikes ${runs.reduce((n,r)=>n+r.gifts.spikes,0)}/${seeds}`);
}
