// The floor of areas: can every area be reached, do bodies keep apart, does the chain hold, how long do frames take.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const errs = [];
  const pg = await b.newPage({ viewport: { width: 1440, height: 900 } });
  pg.on('pageerror', e => errs.push('PE ' + e.message));
  pg.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ' ' + m.text()); });
  await pg.goto('file:///home/user/mocks-space/index.html');
  await pg.waitForTimeout(800);
  console.log('start', await pg.evaluate(() => JSON.stringify({ size: OPT.size, view: OPT.view, fog: OPT.fog, world: [W.w, W.h], canvas: [cv.width, cv.height], z: cam.z, ents: W.ents.length, rooms: W.rooms.length, nodes: W.nodes.length, segs: W.segs.length })));
  await pg.screenshot({ path: 'd0-start.png' });
  await pg.click('#o-view-whole'); await pg.waitForTimeout(300); await pg.screenshot({ path: 'd1-whole.png' });
  await pg.click('#o-speed-4'); await pg.waitForTimeout(100);
  const r = await pg.evaluate(async () => {
    const m = W.ents[0], log = [], R = i => W.rooms[i], boss = W.ents.find(e => e.kind === 'boss');
    let frames = 0, slow = 0, worst = 0, bad = 0, last = performance.now(), bossMax = 0; const seen = new Set();
    let on = true; const loop = (now) => { if (!on) return; frames++; const d = now - last; last = now; if (d > 34) slow++; worst = Math.max(worst, d);
      bossMax = Math.max(bossMax, Math.abs(boss.x - boss.tether.x));
      const g = W.ents.filter(e => !KIND[e.kind].fly && !e.path.length && !e.down);
      for (let i = 0; i < g.length; i++) for (let j = i + 1; j < g.length; j++) if (Math.abs(g[i].y - g[j].y) < .9) { const gap = Math.abs(g[i].x - g[j].x) - (KIND[g[i].kind].w + KIND[g[j].kind].w) / 2; if (gap < -.1) { bad++; const k = W.ents.indexOf(g[i]) + '/' + W.ents.indexOf(g[j]); if (!seen.has(k)) { seen.add(k); log.push('overlap ' + g[i].kind + ' ' + g[i].x.toFixed(1) + ',' + g[i].y.toFixed(1) + ' ' + g[i].state + ' & ' + g[j].kind + ' ' + g[j].x.toFixed(1) + ' ' + g[j].state + ' gap ' + gap.toFixed(2)); } } }
      requestAnimationFrame(loop); }; requestAnimationFrame(loop);
    const floor = i => R(i).y + R(i).h, mid = i => R(i).x + R(i).w / 2;
    const stops = [['barracks, top right room', mid(5), floor(5)], ['barracks, top left room', mid(1), floor(1)], ['warren under the barracks', mid(17), floor(17)], ['clan hall bridge', mid(16), floor(16) - 3 * 2.7], ['clan hall floor', mid(16) + 8, floor(16)],
      ['boss chamber, foot of the stairs', R(19).x + 23.5, floor(19)], ['boss chamber gallery', mid(19), floor(16) - 3 * 2.7], ['way out', mid(20), floor(20)]];
    for (const [name, x, y] of stops) {
      const g = nearestWalk(x, y - .3); m.path = route(m, g); m.settled = false; const t0 = time, n = m.path.length;
      for (let i = 0; i < 500 && (m.path.length || m.wait > 0); i++) { await new Promise(r => setTimeout(r, 100)); if (m.blocked > 12) break; }
      log.push(name + ': ' + n + ' route points, at ' + m.x.toFixed(1) + ',' + m.y.toFixed(1) + ' want ' + g.x.toFixed(1) + ',' + g.y.toFixed(1) + ', took ' + (time - t0).toFixed(0) + ' s' + (m.blocked > 12 ? ' BLOCKED by ' + (m.touch && m.touch.kind) : '') + ', down ' + W.ents.filter(e => e.down).length + (name.startsWith('boss chamber, foot') ? ', boss ' + boss.state + ' at ' + (boss.x - boss.tether.x).toFixed(1) + ' from its post' : ''));
      if (name.startsWith('boss chamber, foot')) { await new Promise(r => setTimeout(r, 3000)); log.push('  after 12 s more: boss ' + boss.state + ' at ' + (boss.x - boss.tether.x).toFixed(1) + ' from its post, notice ' + boss.notice.toFixed(2)); }
    }
    on = false;
    return { frames, slow, worst: worst.toFixed(0), bad, bossMax: bossMax.toFixed(2), log };
  });
  console.log('frames', r.frames, 'over 34 ms', r.slow, 'worst', r.worst, 'overlap frames', r.bad, 'boss farthest from post', r.bossMax); console.log(r.log.join('\n'));
  await pg.click('#o-view-wide'); await pg.waitForTimeout(400); await pg.screenshot({ path: 'd3-end-wide.png' });
  await pg.click('#reset'); await pg.click('#o-fog-on'); await pg.click('#o-view-wide'); await pg.waitForTimeout(500); await pg.screenshot({ path: 'd4-fog-on.png' });
  await pg.setViewportSize({ width: 390, height: 800 }); await pg.waitForTimeout(500);
  console.log('phone scrollW', await pg.evaluate(() => document.documentElement.scrollWidth), 'ERRORS', errs.length, errs.slice(0, 5).join(' || '));
  await b.close();
})();
