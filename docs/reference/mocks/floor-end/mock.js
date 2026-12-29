// Mock of the floor's end screen. Numbers and moments are invented; nothing here is the game's code.
const D = {
  floor: 'Floor 1 cleared', sub: 'The Undercroft · 14:05',
  viewers: 342, peak: 410, start: 100, rooms: [18, 21], level: 3,
  line: [100, 108, 104, 131, 127, 150, 171, 166, 160, 204, 198, 236, 229, 290, 284, 262, 301, 410, 371, 342],
  moments: [[+109, 'Gatekeeper defeated', 'under 25% health'], [+61, 'Fight won', 'two or more levels above'], [-39, 'Knocked out', '']],
  rows: [['Rooms cleared', '18 of 21'], ['Scouted before entering', '9'], ['Walked in blind', '4'], ['Fights won', '12'], ['Knocked out', '1'], ['Draughts drunk', '3'], ['Hidden passages found', '2']],
  carry: [['cap', '#d9b45a'], ['axe', '#d98c5a'], ['vest', '#7fa6c9'], ['boots', '#b08a6a'], ['ring', '#e0b060'], ['ribbon', '#c2c9d1', 'Common'], ['gloves', '#82dc9e', 'Uncommon'], ['charm', '#79b9ff', 'Rare']],
  crates: 2,
};
const ICON = {
  cap: '<path d="M4 20Q4 7 17 7Q30 7 30 20Z"/><rect x="2" y="19" width="30" height="4" rx="2"/>', axe: '<rect x="9" y="5" width="3" height="26" rx="1"/><path d="M12 5H19Q27 7 26 15Q19 12 12 14Z"/>',
  vest: '<path d="M4 5H12L15 11H19L22 5H30V29H4Z"/>', boots: '<path d="M8 4H17V21H27Q30 23 29 30H8Z"/>', ring: '<circle cx="17" cy="19" r="8" fill="none" stroke="currentColor" stroke-width="4"/>',
  ribbon: '<path d="M10 4Q17 20 24 4" fill="none" stroke="currentColor" stroke-width="3"/><path d="M17 16L23 24L17 32L11 24Z"/>', gloves: '<path d="M8 30V14Q8 9 12 9V17V7Q17 4 18 9V17V9Q24 8 24 13V30Z"/>', charm: '<path d="M17 3L28 12L17 31L6 12Z"/>',
};
let motion = true, crates = D.crates, timer = [];
const $ = id => document.getElementById(id);
function graph() {
  const lo = Math.min(...D.line), hi = Math.max(...D.line), n = D.line.length;
  const pts = D.line.map((v, i) => `${(i / (n - 1) * 296 + 2).toFixed(1)},${(48 - (v - lo) / (hi - lo) * 42).toFixed(1)}`).join(' ');
  const pk = D.line.indexOf(hi);
  return `<svg class="graph" viewBox="0 0 300 54" preserveAspectRatio="none"><polyline points="${pts}" fill="none" stroke="#f2b84b" stroke-width="1.6" vector-effect="non-scaling-stroke"/><circle cx="${pk / (n - 1) * 296 + 2}" cy="6" r="2.4" fill="#f2b84b"/></svg>`;
}
function draw() {
  timer.forEach(clearTimeout); timer = [];
  $('end').innerHTML = `
    <h3 class="rv">${D.floor}</h3><p class="sub rv">${D.sub}</p>
    <div class="trio rv"><div class="v"><span>Viewers</span><b id="vc">${motion ? D.start : D.viewers}</b><small>peak ${D.peak}</small></div><div><span>Rooms</span><b>${D.rooms[0]}</b><small>of ${D.rooms[1]}</small></div><div><span>Mara</span><b>Level ${D.level}</b></div></div>
    <div class="cols"><div>
      <h4 class="rv">The broadcast</h4><div class="rv">${graph()}</div>
      <ol class="mom">${D.moments.map(([n, a, b]) => `<li class="rv"><span>${a}${b ? ` <small style="color:var(--dim)">· ${b}</small>` : ''}</span><b class="${n > 0 ? 'up' : 'down'}">${n > 0 ? '+' : '−'}${Math.abs(n)}</b></li>`).join('')}</ol>
      <h4 class="rv">She carries out</h4>
      <div class="carry rv">${D.carry.map(([k, c, tier]) => `<div class="${tier ? 'gift' : ''}" style="--c:${c}" title="${tier ? tier + ' gift' : ''}"><svg viewBox="0 0 34 34" fill="${c}" color="${c}">${ICON[k]}</svg>${tier ? `<i>${tier[0]}</i>` : ''}</div>`).join('')}</div>
      ${crates ? `<div class="crates rv"><span>${crates} gift crates are still unopened.</span><button data-open>Open them</button></div>` : ''}
    </div><div>
      <h4 class="rv">The floor</h4><table class="fl">${D.rows.map(([k, v]) => `<tr class="rv"><td>${k}</td><td>${v}</td></tr>`).join('')}</table>
    </div></div>
    <div class="foot rv"><em>Floor 2 is not built yet.</em><button data-look>Look around</button><button class="pri" data-next>New floor</button></div>`;
  const els = [...document.querySelectorAll('#end .rv')];
  if (!motion) { els.forEach(e => e.classList.add('in')); return; }
  els.forEach((e, i) => timer.push(setTimeout(() => e.classList.add('in'), 120 + i * 110)));
  const t0 = performance.now(), dur = 1600, el = $('vc');
  const tick = t => { const k = Math.min(1, (t - t0 - 400) / dur); if (!document.body.contains(el)) return; el.textContent = Math.round(D.start + (D.viewers - D.start) * Math.max(0, 1 - Math.pow(1 - Math.max(0, k), 3))); if (k < 1) requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
}
function skip() { timer.forEach(clearTimeout); timer = []; document.querySelectorAll('#end .rv').forEach(e => e.classList.add('in')); }
function setSize(s) { const [w, h] = s.split('x').map(Number), st = $('stage'); st.style.width = w + 'px'; st.style.height = h + 'px'; st.style.setProperty('--k', h / 900); st.style.zoom = Math.min(1, $('wrap').clientWidth / w); }
document.addEventListener('click', e => {
  const t = e.target.closest('button'); if (!t) { if (e.target.closest('#end')) skip(); return; }
  if (t.dataset.lay) { document.querySelectorAll('[data-lay]').forEach(b => b.classList.toggle('on', b === t)); $('stage').classList.toggle('side', t.dataset.lay === 'side'); $('stage').classList.remove('away'); draw(); }
  else if (t.dataset.size) { document.querySelectorAll('[data-size]').forEach(b => b.classList.toggle('on', b === t)); setSize(t.dataset.size); }
  else if ('replay' in t.dataset) { crates = D.crates; $('stage').classList.remove('away'); draw(); }
  else if ('motion' in t.dataset) { motion = !motion; t.classList.toggle('on', motion); t.textContent = motion ? 'Counts up' : 'Appears at once'; draw(); }
  else if ('open' in t.dataset) { crates = 0; const m = motion; motion = false; draw(); motion = m; }
  else if ('look' in t.dataset) $('stage').classList.add('away');
  else if (t.id === 'back') { $('stage').classList.remove('away'); }
  else if ('next' in t.dataset) { crates = D.crates; draw(); }
});
addEventListener('resize', () => setSize(document.querySelector('[data-size].on').dataset.size));
setSize('1440x900'); draw();
