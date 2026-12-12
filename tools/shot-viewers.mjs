import {fixedFloor as createGame} from './capture.mjs';
import assert from 'node:assert/strict';
import {tsImport} from 'tsx/esm/api';
import {capture, frames} from './capture.mjs';

const {advance} = await tsImport('../src/sim/index.ts',import.meta.url);
const {chooseCareful,equipBest} = await tsImport('./botlib.ts',import.meta.url);
const wait = ms=>new Promise(r=>setTimeout(r,ms));

// Keep the step before a decisive blow so its ordinary presentation plays in the browser.
function playedStates() {
  const found = {};
  for (let seed=1;seed<=30;seed++) {
    const s = createGame(seed);
    while (!s.won && s.time < 1800) {
      if (s.act.type === 'idle' || s.act.type === 'rest') { equipBest(s); chooseCareful(s,true,'bold'); }
      const before = s.act.type === 'fight' && (!found.gain || !found.loss) ? structuredClone(s) : null;
      const events = advance(s,0.5);
      for (const e of events.filter(e=>e.type === 'viewers')) {
        if (before && e.big && e.amount > 0 && !s.won) found.gain ??= before;
        if (before && e.big && e.reasons.includes('ko')) found.loss ??= before;
        if (e.reasons.includes('quiet') && s.viewers.changes.length >= 8 && s.viewers.count>100)
          found.quiet ??= structuredClone(s);
      }
    }
    if (s.won) found.end ??= s;
    if (found.gain && found.loss && found.quiet && found.end) return found;
  }
  throw Error('Missing viewer state from played floors');
}
const previous = createGame(7);
delete previous.viewers;
await capture('p10-viewers',14,{v:9,state:previous},async({open,folder,summary,clock})=>{
  const states = playedStates();
  const shot = (p,name)=>p.screenshot({path:folder+'/'+name+'.png'});
  const fresh = await open(createGame(1));
  assert.equal(await fresh.$eval('#viewer-chip strong',n=>n.textContent),'100');
  await shot(fresh,'01-live'); await clock(fresh); await fresh.close();

  const p = await open(states.quiet);
  assert.equal(await p.$eval('#viewer-chip .live',n=>n.textContent),'Quiet');
  await shot(p,'02-quiet');
  await p.click('#viewer-chip'); await p.waitForSelector('#viewer-history:not([hidden])');
  assert.equal(await p.$$eval('#viewer-history li',list=>list.length),8);
  await shot(p,'03-recent');
  await p.mouse.move(0,0); await p.focus('#viewer-chip');
  await p.waitForSelector('#viewer-history:not([hidden])');
  await p.keyboard.press('Escape'); await p.waitForSelector('#viewer-history[hidden]');
  await p.evaluate(()=>window.__game.advance(0.7));
  const saved = await p.evaluate(()=>window.__game.state().viewers);
  await p.reload({waitUntil:'domcontentloaded'}); await p.waitForFunction(()=>window.__game);
  assert.deepEqual(await p.evaluate(()=>window.__game.state().viewers),saved);
  summary.roundTrip = {count:saved.count,peak:saved.peak,quietSteps:saved.quietSteps,changes:saved.changes.length};
  await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true}); await frames(p);
  await shot(p,'04-phone');
  await p.tap('#viewer-chip'); await p.waitForSelector('#viewer-history:not([hidden])');
  await shot(p,'05-phone-recent');
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth <= innerWidth),true);
  await p.tap('#viewer-chip'); await p.waitForSelector('#viewer-history[hidden]'); await p.close();

  for (const key of ['gain','loss']) {
    const page = await open(states[key]);
    await wait(450);
    await page.evaluate(()=>window.__game.advance(0.5));
    await page.waitForSelector('.viewer-pill.'+key);
    const eyeFits = await page.$eval('.viewer-pill',el=>{
      const icon = el.querySelector('svg').getBoundingClientRect();
      const pill = el.querySelector('rect').getBoundingClientRect();
      return icon.width > 0 && icon.left >= pill.left && icon.right <= pill.right &&
        icon.top >= pill.top && icon.bottom <= pill.bottom;
    });
    assert.ok(eyeFits,'eye fits inside the viewer pill');
    await shot(page,key === 'gain' ? '06-win-blow' : '07-knockout');
    summary[key] = await page.$eval('.viewer-pill',el=>el.textContent.trim());
    await page.waitForFunction(()=>!document.querySelector('.viewer-pill'));
    await page.close();
  }
  const end = await open(states.end);
  assert.equal(await end.$$eval('#win-viewers li',els=>els.length),3);
  await shot(end,'08-floor-end'); await end.close();
});
