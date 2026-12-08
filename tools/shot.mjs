/**
 * `npm run shot` plays the built game in a real browser and saves screenshots to artifacts/shots/<stamp>/.
 * It is how an agent looks at its own work: read the PNGs, do not trust the exit code alone.
 * It drives the game only through the opt-in #debug handle and real clicks.
 */
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import puppeteer from 'puppeteer-core';

const out = `artifacts/shots/${new Date().toISOString().replace(/[:.]/g, '-')}`;
mkdirSync(out, { recursive: true });
const port = 4173 + Math.floor(Math.random() * 500);
// Run Vite's own script with node, so that kill() stops the server itself and not just a wrapper.
const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--port', String(port), '--strictPort'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const errors = [];
let browser;
try {
  await sleep(2500);
  browser = await puppeteer.launch({
    executablePath: process.env.CHROME ?? '/usr/bin/google-chrome',
    args: ['--no-sandbox', '--disable-gpu-sandbox', '--enable-unsafe-swiftshader', '--window-size=1440,900'],
    defaultViewport: { width: 1440, height: 900 },
  });
  const page = await browser.newPage();
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.evaluateOnNewDocument(() => { try { localStorage.clear(); } catch {} });
  await page.goto(`http://localhost:${port}/#debug`, { waitUntil: 'networkidle0' });
  await sleep(1500);
  await page.screenshot({ path: `${out}/1-start.png` });

  // The game clock must keep real time at 1x. A fast clock here means the frame loop is double-counting.
  const rate = await page.evaluate(async () => {
    const s = window.__game.state(); const t0 = s.time, r0 = performance.now();
    await new Promise((r) => setTimeout(r, 3000));
    return (s.time - t0) / ((performance.now() - r0) / 1000);
  });
  if (rate < 0.7 || rate > 1.15) errors.push(`game clock runs at ${rate.toFixed(2)}x real time at 1x speed`);

  // Scout the first room, then walk in, using the real buttons.
  const canvas = await page.$('#map canvas');
  const box = await canvas.boundingBox();
  const first = await page.evaluate(() => { const s = window.__game.state(); return s.rooms.find((r) => r.knowledge === 'detected' && !r.sealed).id; });
  await page.evaluate((id) => window.__game.select(id), first);
  await sleep(300);
  await page.click('#room button[data-order="scout"]');
  await page.evaluate(() => window.__game.setSpeed(4));
  await sleep(2500);
  await page.screenshot({ path: `${out}/2-scouted.png` });
  await page.click('#room button[data-order="go"]');
  await sleep(1800);
  await page.screenshot({ path: `${out}/3-fight.png` });
  await sleep(6000);
  // A real click on the map: the middle of the canvas, to prove clicks select rooms.
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await sleep(300);
  await page.screenshot({ path: `${out}/4-after.png` });
  // Jump far ahead through the debug handle to see a mid-game screen.
  const summary = await page.evaluate(() => {
    const g = window.__game; const s = g.state();
    for (let i = 0; i < 400 && !s.won; i++) {
      if (s.act.type === 'idle') {
        const here = s.rooms[s.hero.at];
        if (!(here.camp && s.hero.hp < 40)) {
          const t = s.rooms.filter((r) => (r.knowledge === 'detected' || r.knowledge === 'scouted') && !r.sealed).sort((a, b) => a.level - b.level)[0];
          if (t && g.issue({ type: 'go', room: t.id })) g.issue({ type: 'go', room: s.rooms.find((r) => r.entrance).id });
        }
      }
      g.advance(2);
      if (s.stats.cleared >= 9) break;
    }
    return { cleared: s.stats.cleared, level: s.hero.level, ko: s.stats.knockouts, time: Math.round(s.time) };
  });
  await sleep(1200);
  await page.screenshot({ path: `${out}/5-midgame.png` });
  // Gear and camp through the real buttons: wear the first pack item, then set up camp where Mara stands.
  const wore = await page.evaluate(() => { const b = document.querySelector('#pack button[data-item]:not([disabled])'); if (b) b.click(); return !!b; });
  await page.evaluate(() => { const g = window.__game; g.select(g.state().hero.at); });
  await sleep(400);
  const camped = await page.evaluate(() => { const b = document.querySelector('#room button[data-order="camp"]:not([disabled])'); if (b) b.click(); return !!b; });
  await sleep(3500);
  await page.screenshot({ path: `${out}/5b-gear-camp.png` });
  Object.assign(summary, { wore, camped, campsAfter: await page.evaluate(() => window.__game.state().rooms.filter((r) => r.camp).length) });
  await page.setViewport({ width: 420, height: 800 });
  await sleep(800);
  await page.screenshot({ path: `${out}/6-phone.png` });
  // The end screen, forced: this checks the overlay only, not that the floor can be won (the bot tests cover that).
  await page.setViewport({ width: 1440, height: 900 });
  await page.evaluate(() => { window.__game.state().won = true; });
  await sleep(600);
  await page.screenshot({ path: `${out}/7-end-screen.png` });
  writeFileSync(`${out}/result.json`, JSON.stringify({ errors, summary, rate }, null, 1));
  console.log(`shots: ${out}  errors: ${errors.length}  clock ${rate.toFixed(2)}x  ${JSON.stringify(summary)}`);
  for (const e of errors.slice(0, 5)) console.log('  error:', e.slice(0, 300));
} finally {
  await browser?.close();
  server.kill();
}
process.exit(errors.length ? 1 : 0);
