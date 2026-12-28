// Find when two standing bodies overlap in the free modes. Arg: passing rule.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const pg = await b.newPage({ viewport: { width: 1440, height: 900 } });
  pg.on('pageerror', e => console.log('PE ' + e.message));
  await pg.goto('file:///home/user/mocks-space/index.html');
  for (const pass of ['friends', 'none', 'all']) {
    await pg.click('#o-pass-' + pass); await pg.click('#reset'); await pg.click('#o-view-whole'); await pg.click('#o-speed-4'); await pg.waitForTimeout(200);
    const r = await pg.evaluate(async () => {
      const m = W.ents[0]; const gy = W.rooms[1].y + W.rooms[1].h; const seen = new Set(), log = [];
      const go = (x, y) => { const g = nearestWalk(x, y); m.path = route(m, g); m.settled = false; };
      const plan = [[40, gy - .3, 9], [23, gy - 2.7 - .3, 8], [55, gy - 5.4 - .3, 14], [70, gy - .3, 14], [50, gy + .6 + 2.7 - .3, 14]];
      let frames = 0, bad = 0;
      const watch = () => {
        frames++;
        const g = W.ents.filter(e => !KIND[e.kind].fly && !e.path.length && !e.down);
        for (let i = 0; i < g.length; i++) for (let j = i + 1; j < g.length; j++) if (Math.abs(g[i].y - g[j].y) < .9) {
          const gap = Math.abs(g[i].x - g[j].x) - (KIND[g[i].kind].w + KIND[g[j].kind].w) / 2;
          if (gap < -.1) { bad++; const key = W.ents.indexOf(g[i]) + '/' + W.ents.indexOf(g[j]); if (!seen.has(key)) { seen.add(key); log.push(time.toFixed(1) + 's ' + [g[i], g[j]].map(e => e.kind + '#' + W.ents.indexOf(e) + ' ' + e.x.toFixed(2) + ',' + e.y.toFixed(2) + ' ' + e.state + (e.clash ? '+touch' : '')).join(' & ') + ' gap ' + gap.toFixed(2) + ' mara ' + m.x.toFixed(2) + ',' + m.y.toFixed(2)); } }
        }
      };
      let on = true; const loop = () => { if (on) { watch(); requestAnimationFrame(loop); } }; requestAnimationFrame(loop);
      for (const [x, y, s] of plan) { go(x, y); await new Promise(r => setTimeout(r, s * 250)); }
      on = false;
      return { frames, bad, log, mara: m.x.toFixed(1) + ',' + m.y.toFixed(1), down: W.ents.filter(e => e.down).length };
    });
    console.log(pass, 'frames', r.frames, 'overlap frames', r.bad, 'mara', r.mara, 'down', r.down); console.log(r.log.slice(0, 8).join('\n'));
  }
  await b.close();
})();
