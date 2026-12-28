// The chamber: can every part be reached, do bodies keep apart, how long do frames take.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const errs = [];
  const pg = await b.newPage({ viewport: { width: 1440, height: 900 } });
  pg.on('pageerror', e => errs.push('PE ' + e.message));
  pg.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ' ' + m.text()); });
  await pg.goto('file:///home/user/mocks-space/index.html');
  await pg.waitForTimeout(800);
  console.log('start', await pg.evaluate(() => JSON.stringify({ size: OPT.size, view: OPT.view, world: [W.w, W.h], canvas: [cv.width, cv.height], z: cam.z, ents: W.ents.length, nodes: W.nodes.length, edges: W.edges.length, segs: W.segs.length })));
  await pg.screenshot({ path: 'c0-start.png' });
  await pg.click('#o-fog-off'); await pg.waitForTimeout(300); await pg.screenshot({ path: 'c1-wide-lifted.png' });
  await pg.click('#o-view-whole'); await pg.waitForTimeout(300); await pg.screenshot({ path: 'c2-whole-lifted.png' });
  await pg.click('#o-fog-on'); await pg.click('#o-speed-4'); await pg.waitForTimeout(100);
  const r = await pg.evaluate(async () => {
    const m = W.ents[0], G = 1 + 9 * 2.7, cx = 13.6, kx = cx + 46, tx = cx + 130, log = [];
    let frames = 0, slow = 0, worst = 0, bad = 0, last = performance.now(); const seen = new Set();
    let on = true; const loop = (now) => { if (!on) return; frames++; const d = now - last; last = now; if (d > 34) slow++; worst = Math.max(worst, d);
      const g = W.ents.filter(e => !KIND[e.kind].fly && !e.path.length && !e.down);
      for (let i = 0; i < g.length; i++) for (let j = i + 1; j < g.length; j++) if (Math.abs(g[i].y - g[j].y) < .9) { const gap = Math.abs(g[i].x - g[j].x) - (KIND[g[i].kind].w + KIND[g[j].kind].w) / 2; if (gap < -.1) { bad++; const k = W.ents.indexOf(g[i]) + '/' + W.ents.indexOf(g[j]); if (!seen.has(k)) { seen.add(k); log.push('overlap ' + g[i].kind + ' ' + g[i].x.toFixed(1) + ',' + g[i].y.toFixed(1) + ' ' + g[i].state + ' & ' + g[j].kind + ' ' + g[j].x.toFixed(1) + ' ' + g[j].state + ' gap ' + gap.toFixed(2)); } } }
      requestAnimationFrame(loop); }; requestAnimationFrame(loop);
    const stops = [['top terrace', cx + 6, G - 4 * 2.7], ['keep, second floor', kx + 12, G - 2 * 2.7], ['bridge', cx + 100, G - 3 * 2.7], ['tower top', tx + 4, G - 5 * 2.7], ['chasm', cx + 100, G + 2 * 2.7], ['camp', cx + 150, G], ['way out', cx + 200 + .6 + 6, G - 6 * 2.7]];
    for (const [name, x, y] of stops) {
      const g = nearestWalk(x, y - .3); const p = route(m, g); m.path = p; m.settled = false; const t0 = time;
      for (let i = 0; i < 400 && (m.path.length || m.wait > 0); i++) { await new Promise(r => setTimeout(r, 100)); if (m.blocked > 6) break; }
      log.push(name + ': route points ' + p.length + ', at ' + m.x.toFixed(1) + ',' + m.y.toFixed(1) + ' want ' + g.x.toFixed(1) + ',' + g.y.toFixed(1) + ', took ' + (time - t0).toFixed(0) + ' s' + (m.blocked > 6 ? ' BLOCKED by ' + (m.touch && m.touch.kind) : '') + ', down ' + W.ents.filter(e => e.down).length);
    }
    on = false;
    return { frames, slow, worst: worst.toFixed(0), bad, log };
  });
  console.log('frames', r.frames, 'over 34 ms', r.slow, 'worst', r.worst, 'overlap frames', r.bad); console.log(r.log.join('\n'));
  await pg.click('#o-view-wide'); await pg.waitForTimeout(400); await pg.screenshot({ path: 'c3-end-wide.png' });
  await pg.click('#o-view-whole'); await pg.waitForTimeout(300); await pg.screenshot({ path: 'c4-end-whole.png' });
  await pg.click('#o-sight-room'); await pg.waitForTimeout(300); console.log('by room:', await pg.$eval('#cap', e => e.textContent.split('·').pop().trim()));
  await pg.click('#o-sight-cone'); await pg.fill('#range', '40'); await pg.click('#o-view-wide'); await pg.click('#o-speed-0'); await pg.waitForTimeout(400); await pg.screenshot({ path: 'c5-range40.png' });
  for (const s of ['today', 'big']) { await pg.click('#o-size-' + s); await pg.click('#o-view-whole'); await pg.waitForTimeout(400); await pg.screenshot({ path: 'c6-' + s + '-whole.png' }); await pg.click('#o-view-wide'); await pg.waitForTimeout(300); await pg.screenshot({ path: 'c6-' + s + '-wide.png' }); }
  await pg.setViewportSize({ width: 390, height: 800 }); await pg.click('#o-size-huge'); await pg.waitForTimeout(500); await pg.screenshot({ path: 'c7-phone.png' });
  console.log('phone scrollW', await pg.evaluate(() => document.documentElement.scrollWidth), 'ERRORS', errs.length, errs.slice(0, 5).join(' || '));
  await b.close();
})();
