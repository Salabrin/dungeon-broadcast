/** Fails when a live document outgrows its cap or links to a file that is not there. */
import { existsSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, normalize } from 'node:path';

const caps = { 'AGENTS.md': 8, 'docs/STATUS.md': 4, 'docs/DESIGN.md': 6, 'docs/ROADMAP.md': 8, 'docs/DECISIONS.md': 12, 'docs/WORKFLOW.md': 8, 'docs/LEARNINGS.md': 12 };
let bad = 0;
for (const [file, kb] of Object.entries(caps)) {
  if (!existsSync(file)) { console.log(`missing: ${file}`); bad++; continue; }
  const size = statSync(file).size / 1024;
  const flag = size > kb ? 'OVER' : size > kb * 0.85 ? 'near' : 'ok';
  if (size > kb) bad++;
  console.log(`${flag.padEnd(5)} ${file} ${size.toFixed(1)} of ${kb} KB`);
  for (const [, target] of readFileSync(file, 'utf8').matchAll(/\]\((?!https?:|#)([^)#\s]+)(?:#[^)]*)?\)/g)) {
    if (!existsSync(normalize(join(dirname(file), target)))) { console.log(`  broken link in ${file}: ${target}`); bad++; }
  }
}
process.exit(bad ? 1 : 0);
