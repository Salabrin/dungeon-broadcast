/** Exercise a built floor in Chrome using real pointer/buttons and the opt-in debug clock. */
import assert from 'node:assert/strict';
import { preview } from 'vite';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import puppeteer from 'puppeteer-core';
import { tsImport } from 'tsx/esm/api';

const { createGame, advance, check, issue } = await tsImport('../src/sim/index.ts', import.meta.url);
const { chooseCareful, equipBest } = await tsImport('./botlib.ts', import.meta.url);
const out = `artifacts/shots/${new Date().toISOString().replace(/[:.]/g, '-')}`;
mkdirSync(out, { recursive: true });
const server = await preview({configFile:false, preview:{host:'127.0.0.1', port:0}});
const url = `http://127.0.0.1:${server.httpServer.address().port}/#debug`;
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const errors = [];
const summary = {};
let browser;
try {
  browser = await puppeteer.launch({
    executablePath: process.env.CHROME ?? '/usr/bin/google-chrome',
    args: ['--no-sandbox', '--disable-gpu-sandbox', '--enable-unsafe-swiftshader'],
    defaultViewport: { width: 1440, height: 900 },
  });
  async function openSave(raw) {
    const page = await browser.newPage();
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('pageerror', e => errors.push(String(e)));
    await page.evaluateOnNewDocument(save => {
      if (sessionStorage.getItem('injected')) return;
      sessionStorage.setItem('injected', '1');
      localStorage.setItem('dungeon-broadcast-save-v1', save);
    }, raw);
    await page.goto(url, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => document.querySelector('#map canvas') && window.__game?.state().time > 0);
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    return page;
  }

  const legacy = process.env.P0_SAVE ? readFileSync(process.env.P0_SAVE, 'utf8') :
    JSON.stringify({v:1,state:{rooms:[],hero:{tools:['pickaxe']}}});
  const oldPage = await openSave(legacy);
  summary.oldSave = await oldPage.evaluate(() => {
    const stored = JSON.parse(localStorage.getItem('dungeon-broadcast-save-v1'));
    return {version:stored.v, rooms:stored.state.rooms.length, cleared:stored.state.stats.cleared, tools:stored.state.hero.tools};
  });
  assert.deepEqual(summary.oldSave, {version:2,rooms:32,cleared:0,tools:[]});
  await oldPage.close();

  let page = await openSave(JSON.stringify({v:2,state:createGame(3)}));
  const shot = label => page.screenshot({path:out + '/' + label + '.png'});
  const point = async id => {
    const box = await (await page.$('#map canvas')).boundingBox();
    const pos = await page.evaluate(id => window.__game.roomPoint(id), id);
    return {x:box.x + pos.x, y:box.y + pos.y};
  };
  const clickRoom = async id => {
    const p = await point(id);
    await page.mouse.click(p.x, p.y);
    await page.waitForSelector('#room button[data-room="' + id + '"]');
  };
  const act = async order => page.click('#room button[data-order="' + order + '"]:enabled');
  const waitAct = type => page.waitForFunction(type => window.__game.state().act.type === type, {}, type);
  const tick = async t => { await page.evaluate(t => window.__game.advance(t),t); await sleep(120); };

  summary.stamp = await page.$eval('#build', e => e.textContent);
  await shot('1-start');
  summary.rate = await page.evaluate(async () => {
    // Sample on animation frames and include received time banked for the next fixed step.
    const sample = () => new Promise(resolve => requestAnimationFrame(wall => {
      const s = window.__game.state();
      resolve({wall, sim:s.time + s.carry, stepped:s.time});
    }));
    const start = await sample();
    await new Promise(r => setTimeout(r, 5000));
    const end = await sample();
    const elapsed = (end.wall - start.wall) / 1000;
    const steppedRate = (end.stepped - start.stepped) / elapsed;
    if (steppedRate < 0.7 || steppedRate > 1.15) throw new Error('fixed-step clock at ' + steppedRate + 'x');
    return (end.sim - start.sim) / elapsed;
  });
  if (summary.rate < 0.7 || summary.rate > 1.15) errors.push('game clock at ' + summary.rate.toFixed(2) + 'x');
  const first = await page.evaluate(() => window.__game.state().rooms.find(r => r.knowledge === 'detected').id);
  await clickRoom(first);
  await act('scout');
  await waitAct('idle');
  await shot('2-scouted');
  await act('go');
  await waitAct('fight');
  await shot('3-fight');
  await waitAct('idle');
  await clickRoom(first);
  await shot('4-after');
  await act('search');
  await waitAct('idle');
  const searched = await page.evaluate(() => {
    window.__game.setSpeed(0);
    const s = window.__game.state();
    return {hero:s.hero, room:s.rooms[s.hero.at], rng:s.rng};
  });
  await page.reload({waitUntil:'domcontentloaded'});
  const restored = await page.evaluate(() => {
    window.__game.setSpeed(0);
    const s = window.__game.state();
    return {hero:s.hero, room:s.rooms[s.hero.at], rng:s.rng};
  });
  assert.deepEqual(restored,searched);
  assert.equal(restored.room.searched,true);
  summary.searchReload = true;

  // The first fork has a ladder. Choose the room at its far end by clicking its drawing.
  const ladder = await page.evaluate(() => {
    const s = window.__game.state(), id = s.hero.at;
    const e = s.edges.find(e => e.kind === 'ladder' && (e.a === id || e.b === id));
    return e.a === id ? e.b : e.a;
  });
  await clickRoom(ladder);
  await act('go');
  await tick(1.5);
  await sleep(800);
  assert.equal(await page.evaluate(() => window.__game.state().act.type),'walk');
  await shot('4b-mid-climb');
  await tick(20);

  // Play on from the climb. Every action goes through issue; stop at a cleared non-camp room.
  summary.midgame = await page.evaluate(() => {
    const g = window.__game, s = g.state();
    const home = s.rooms.find(r => r.entrance);
    for (let n = 0; n < 3000; n++) {
      const here = s.rooms[s.hero.at];
      if (s.act.type === 'idle') {
        if (s.stats.cleared >= 10 && !here.camp && s.hero.stamina > 10) break;
        const low = s.hero.hp < 30 || s.hero.stamina < 32;
        if (here.camp && (s.hero.hp < 30 + 8*s.hero.level || s.hero.stamina < 90)) {
          g.advance(2); continue;
        }
        if (low && !here.camp) g.issue({type:'go',room:home.id});
        else {
          const targets = s.rooms.filter(r => ['detected','scouted'].includes(r.knowledge) && !r.sealed)
            .sort((a,b) => a.depth-b.depth);
          g.issue({type:'go',room:targets[0].id});
        }
      }
      g.advance(0.5);
    }
    return {cleared:s.stats.cleared, level:s.hero.level, knockouts:s.stats.knockouts};
  });
  assert.ok(summary.midgame.cleared >= 10);
  await page.click('#find');
  await sleep(1600);
  const here = await page.evaluate(() => window.__game.state().hero.at);
  await clickRoom(here);
  await shot('5-midgame');

  // Real wheel, in both directions. A room under the cursor stays there between free zoom levels.
  await page.mouse.move(...Object.values(await point(here)));
  await page.mouse.wheel({deltaY:150});
  await sleep(400);
  // At this zoom, height can be fully fitted. The middle storey is free of vertical edge clamping.
  const anchor = await page.evaluate(() => {
    const s = window.__game.state();
    return s.rooms.find(r => r.row === 1 && r.col === s.rooms[s.hero.at].col - 1).id;
  });
  const before = await point(anchor);
  const witness = await point(here);
  await page.mouse.move(before.x,before.y);
  await page.mouse.wheel({deltaY:-80});
  await sleep(400);
  const after = await point(anchor);
  const magnified = await point(here);
  assert.ok(Math.abs(magnified.x-after.x) > Math.abs(witness.x-before.x)*1.08, 'wheel must magnify');
  assert.ok(Math.hypot(after.x-before.x,after.y-before.y) < 4, 'wheel anchor drift ' + JSON.stringify({before,after}));
  await page.mouse.wheel({deltaY:-3000});
  await sleep(400);
  const drag = await point(here);
  await page.mouse.move(drag.x,drag.y);
  await page.mouse.down();
  await page.mouse.move(drag.x-70,drag.y+40,{steps:8});
  await page.mouse.up();
  await sleep(200);
  const moved = await point(here);
  assert.ok(Math.abs(moved.x-drag.x)>30 && Math.abs(moved.y-drag.y)>10,'two-axis drag');
  await page.mouse.wheel({deltaY:4000});
  await sleep(400);
  const bounds = await (await page.$('#map canvas')).boundingBox();
  const ends = await page.evaluate(() => {
    const s = window.__game.state();
    return [s.rooms.find(r => r.entrance).id, s.rooms.find(r => r.exit).id];
  });
  const left = await point(ends[0]), right = await point(ends[1]);
  const halfCell = (right.x - left.x) / 26;
  assert.ok(left.x-halfCell >= bounds.x && right.x+halfCell <= bounds.x+bounds.width, 'floor fits horizontally');
  await shot('5a-whole-floor');
  await clickRoom(here);
  await page.click('#pack button[data-item]:enabled');
  await act('camp');
  await tick(8.2);
  assert.equal(await page.evaluate(() => window.__game.state().rooms[window.__game.state().hero.at].camp),true);
  await shot('5b-gear-camp');
  await page.setViewport({width:420,height:800});
  await page.click('#find');
  await sleep(600);
  const phone = await point(here);
  await page.mouse.move(phone.x,phone.y);
  await page.mouse.wheel({deltaY:-720});
  await sleep(400);
  await clickRoom(here);
  await shot('6-phone');
  await page.setViewport({width:1440,height:900});
  // Only the end overlay is staged. Floor completion is covered by normal bot play.
  await page.evaluate(() => { window.__game.state().won = true; });
  await sleep(300);
  await shot('7-end-screen');
  await page.close();

  // Capture the failure paths from natural-play states, without editing the rooms or inventory.
  let spottedSeed;
  for (let seed = 1; seed <= 30; seed++) {
    const s = createGame(seed);
    const first = s.rooms.find(r => r.knowledge === 'detected' && !r.sealed);
    issue(s, {type:'scout',room:first.id});
    if (advance(s,4).some(e => e.type === 'noticed')) { spottedSeed = seed; break; }
  }
  assert.ok(spottedSeed, 'no opening ambush in 30 seeds');
  page = await openSave(JSON.stringify({v:2,state:createGame(spottedSeed)}));
  const unseen = await page.evaluate(() => window.__game.state().rooms.find(r => r.knowledge === 'detected').id);
  await clickRoom(unseen);
  await act('scout');
  await waitAct('fight');
  await shot('8-noticed');
  assert.match(await page.$eval('#log', e => e.textContent), /strike first/);
  const lift = await page.evaluate(() => window.__game.state().rooms.find(r => r.entrance).id);
  await clickRoom(lift);
  await act('go');
  await waitAct('walk');
  summary.ambushRetreat = true;
  await page.close();

  const s = createGame(3);
  const spentWall = () => s.rooms.find(r => r.sealed && check(s,{type:'dig',room:r.id}) === 'pickaxeBroken');
  while (!s.won && s.time < 3600 && !(s.act.type === 'idle' && spentWall())) {
    if (s.act.type === 'idle') { equipBest(s); chooseCareful(s); }
    advance(s,0.5);
  }
  const wall = spentWall();
  assert.ok(wall, 'careful play must discover a third wall with a spent pickaxe');
  page = await openSave(JSON.stringify({v:2,state:s}));
  const map = await (await page.$('#map canvas')).boundingBox();
  await page.mouse.move(map.x + map.width / 2, map.y + map.height / 2);
  await page.mouse.wheel({deltaY:4000});
  await sleep(400);
  await clickRoom(wall.id);
  const refusal = await page.$eval('#room button[data-order="dig"]', b => ({disabled:b.disabled,text:b.textContent}));
  assert.equal(refusal.disabled,true);
  assert.match(refusal.text,/broken \(0 uses left\)/i);
  summary.thirdWall = refusal.text;
  await shot('9-third-wall');
} catch (err) {
  errors.push(String(err));
  process.exitCode = 1;
} finally {
  writeFileSync(out + '/result.json', JSON.stringify({errors,summary}, null, 2));
  console.log(JSON.stringify({out,errors,summary}));
  await browser?.close();
  await server.close();
}
if (errors.length) process.exitCode = 1;
