// Operates every switch of the mock and measures what it claims to show.
const { chromium } = require('playwright');
const out = [];
const say = (...a) => { out.push(a.join(' ')); console.log(a.join(' ')); };
(async () => {
  const b = await chromium.launch();
  const errs = [];
  const pg = await b.newPage({ viewport: { width: 1440, height: 900 } });
  pg.on('pageerror', e => errs.push('PE ' + e.message));
  pg.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ' ' + m.text()); });
  await pg.goto('file:///home/user/mocks-space/index.html');
  await pg.waitForTimeout(600);
  await pg.screenshot({ path: 'a0-start.png' });
  await pg.click('#o-view-whole');
  const set = async (k, v) => { await pg.click('#o-' + k + '-' + v); await pg.waitForTimeout(80); };
  const walk = async (x, y) => {
    const pt = await pg.evaluate(([x, y]) => { const b = document.getElementById('c').getBoundingClientRect(); return { x: b.left + (x - cam.x) * cam.z / dpr, y: b.top + (y - cam.y) * cam.z / dpr }; }, [x, y]);
    await pg.mouse.click(pt.x, pt.y);
  };
  const info = () => pg.evaluate(() => ({ world: [W.w, W.h], canvas: [cv.width, cv.height], z: cam.z, n: W.ents.length, nodes: W.nodes.length, segs: W.segs.length }));
  // sample for some seconds: per-frame movement of Mara as drawn, closest pair of ground bodies at rest
  const sample = (secs) => pg.evaluate((secs) => new Promise(res => {
    const m = W.ents[0]; let px = m.dx, py = m.dy, frames = 0, moved = 0, maxJump = 0, minGap = 9, minPair = '', t0 = performance.now(), slow = 0, last = t0;
    const f = (now) => {
      frames++; if (now - last > 34) slow++; last = now;
      const d = Math.hypot(m.dx - px, m.dy - py); if (d > 1e-6) { moved++; maxJump = Math.max(maxJump, d); } px = m.dx; py = m.dy;
      const g = W.ents.filter(e => !KIND[e.kind].fly && !e.path.length && !e.down);
      for (let i = 0; i < g.length; i++) for (let j = i + 1; j < g.length; j++) if (Math.abs(g[i].y - g[j].y) < .9) {
        const gap = Math.abs(g[i].x - g[j].x) - (KIND[g[i].kind].w + KIND[g[j].kind].w) / 2;
        if (gap < minGap) { minGap = gap; minPair = g[i].kind + '/' + g[j].kind; }
      }
      if (now - t0 < secs * 1000) requestAnimationFrame(f); else res({ frames, moved, maxJump: +maxJump.toFixed(3), minGap: +minGap.toFixed(2), minPair, slow, x: +m.x.toFixed(2), y: +m.y.toFixed(2) });
    };
    requestAnimationFrame(f);
  }), secs);
  const foes = () => pg.evaluate(() => W.ents.slice(1).map(e => e.kind[0] + (e.kind === 'squatter' ? 'q' : '') + ':' + e.x.toFixed(1) + ',' + e.y.toFixed(1) + (e.state !== 'idle' ? '(' + e.state + (e.clash ? '+touch' : '') + ')' : '')).join(' '));
  const cap = () => pg.$eval('#cap', e => e.textContent.split('·').pop().trim());

  say('INFO big', JSON.stringify(await info()));
  const gy = await pg.evaluate(() => W.rooms[1].y + W.rooms[1].h);

  // 1. free movement through the doorway into the hall, 1x
  await set('speed', 1); await walk(24, gy - .3);
  say('1 free, through the door 1x', JSON.stringify(await sample(5)));
  await pg.screenshot({ path: 'a1-free-door.png' });

  // 2. the same in today's movement
  await set('move', 'today'); await set('speed', 1); await walk(24, gy - .3);
  say('2 today, through the door 1x', JSON.stringify(await sample(5)));
  say('2 group spots today', await pg.evaluate(() => W.ents.filter(e => e.group === 's1').map(e => e.dx.toFixed(2)).join(' ')));
  await pg.screenshot({ path: 'a2-today-move.png' });

  // 3. free, nobody passes: walk into the rats' round and stand; do they stop and turn?
  await set('move', 'free'); await set('pass', 'none'); await set('cones', 'off'); await set('speed', 4);
  await walk(27, gy - .3); const s3 = await sample(9);
  say('3 nobody passes', JSON.stringify(s3), '|', await foes(), '|', await cap());
  await pg.screenshot({ path: 'a3-none.png' });

  // 4. friends pass, foes block: walk to the dais; the queue behind her
  await set('pass', 'friends'); await set('move', 'today'); await set('move', 'free'); await set('speed', 4);
  await walk(40, gy - .3); const s4 = await sample(8);
  say('4 friends pass', JSON.stringify(s4), '|', await foes(), '|', await cap());
  await pg.screenshot({ path: 'a4-friends.png' });

  // 5. everybody passes
  await set('pass', 'all'); await set('move', 'today'); await set('move', 'free'); await set('speed', 4);
  await walk(40, gy - .3); const s5 = await sample(8);
  say('5 everybody passes', JSON.stringify(s5), '|', await foes(), '|', await cap());
  await pg.screenshot({ path: 'a5-all.png' });

  // 6. sight modes, same place, paused pictures
  await set('pass', 'friends'); await set('move', 'today'); await set('move', 'free'); await set('cones', 'on'); await set('speed', 4);
  await walk(34, gy - .3); await pg.waitForTimeout(3200); await set('speed', 0);
  for (const s of ['room', 'round', 'cone']) { await set('sight', s); await pg.waitForTimeout(250); say('6 sight', s, await cap()); await pg.screenshot({ path: 'a6-sight-' + s + '.png' }); }
  await set('view', 'close'); await pg.waitForTimeout(400); await pg.screenshot({ path: 'a6-close-cone.png' }); await set('view', 'whole');
  say('6 view', JSON.stringify(await info()));

  // 7. climb: up the stairs to the balcony, then the gallery by the dais ladder
  await set('speed', 4);
  await walk(23, gy - 2.7 - .3); const s7 = await sample(6); say('7 balcony', JSON.stringify(s7), 'want y', (gy - 2.7).toFixed(2));
  await pg.screenshot({ path: 'a7-balcony.png' });
  await walk(55, gy - 5.4 - .3); const s8 = await sample(14); say('7 gallery', JSON.stringify(s8), 'want y', (gy - 5.4).toFixed(2), '|', await foes());
  await set('view', 'close'); await pg.waitForTimeout(300); await pg.screenshot({ path: 'a7-gallery.png' }); await set('view', 'whole');

  // 8. doors: shut door to the tower opens when she walks through; a press shuts the store door
  await set('move', 'today'); await set('move', 'free'); await set('speed', 4);
  const doors0 = await pg.evaluate(() => W.doors.map(d => d.shut));
  await walk(70, gy - .3); const s9 = await sample(16);
  say('8 tower', JSON.stringify(s9), 'doors', JSON.stringify(doors0), JSON.stringify(await pg.evaluate(() => W.doors.map(d => d.shut))));
  const d0 = await pg.evaluate(() => ({ x: W.doors[0].x, y: W.doors[0].y2 - 1 })); await walk(d0.x, d0.y);
  say('8 press door', JSON.stringify(await pg.evaluate(() => W.doors.map(d => d.shut))));
  await pg.screenshot({ path: 'a8-tower.png' });

  // 9. today's layout: both movements, cone
  await set('size', 'today'); await set('speed', 4); say('INFO today', JSON.stringify(await info()));
  const fy = await pg.evaluate(() => W.rooms[4].y + W.rooms[4].h);
  await walk(22, fy - .3); const s10 = await sample(7); say('9 today layout', JSON.stringify(s10), '|', await foes(), '|', await cap());
  await pg.screenshot({ path: 'a9-today-layout.png' });
  await walk(20, fy + 3.3 - .3); const s11 = await sample(7); say('9 down the hatch', JSON.stringify(s11), 'want y', (fy + 3.3).toFixed(2));

  // 10. slider and reset
  await pg.fill('#range', '24'); await pg.waitForTimeout(100); say('10 range', await pg.evaluate(() => OPT.range), await pg.$eval('#rv', e => e.textContent));
  await pg.click('#reset'); await pg.waitForTimeout(200); say('10 reset mara', await pg.evaluate(() => W.ents[0].x + ',' + W.ents[0].path.length));

  // 11. phone width
  await pg.setViewportSize({ width: 390, height: 800 }); await pg.waitForTimeout(500); await pg.screenshot({ path: 'a11-phone.png', fullPage: true });
  say('11 phone', JSON.stringify(await info()), 'scrollW', await pg.evaluate(() => document.documentElement.scrollWidth));
  say('ERRORS', errs.length, errs.slice(0, 6).join(' || '));
  require('fs').writeFileSync('t2.log', out.join('\n') + '\n');
  await b.close();
})();
