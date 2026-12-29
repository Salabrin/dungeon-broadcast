// Mock of Mara's window, second pass. Nothing here is the game's code.
const U = 20; // drawing units per cell
const DEFS = {
  lampcap: {arm:2,sight:1,name:"Miner's lamp cap", kind:'Helm', slot:'head', shape:[[0,0],[1,0],[2,0],[1,1]], col:'#d9b45a', stat:'2 Armour · Sight +1',
    art:`<path d="M6 19Q6 4 30 4Q54 4 54 19Z" fill="#b9892f" stroke="#f1d38a" stroke-width="1.6"/><rect x="3" y="17" width="54" height="5" rx="2" fill="#8a6420" stroke="#f1d38a" stroke-width="1.2"/><rect x="23" y="20" width="14" height="16" rx="3" fill="#6b7480" stroke="#cfd6dd" stroke-width="1.4"/><circle cx="30" cy="29" r="4.5" fill="#ffe9a6"/>`},
  fireaxe: {atk:7,name:'Fire axe', kind:'Weapon · two hands', slot:'weapon', shape:[[0,0],[1,0],[0,1],[0,2]], col:'#d98c5a', stat:'7 Attack',
    art:`<rect x="8" y="6" width="5" height="50" rx="2" fill="#8a5a33" stroke="#e0b58c" stroke-width="1.2"/><path d="M12 4H24Q38 6 37 18Q26 14 12 17Z" fill="#b8413a" stroke="#f2b0a8" stroke-width="1.5"/><path d="M30 6Q38 9 37 18" fill="none" stroke="#e8edf2" stroke-width="2.4"/>`},
  tonic: {name:'Stamina tonic', kind:'Draught', slot:'draught', shape:[[0,0]], col:'#5fd0c0', stat:'Restores 50 stamina', count:3,
    art:`<path d="M8 3H12V8L16 15Q17 18 14 18H6Q3 18 4 15L8 8Z" fill="#2f8f86" stroke="#9af0e4" stroke-width="1.2"/><rect x="7.5" y="1.5" width="5" height="2.5" fill="#c9a36a"/>`},
  health: {name:'Health draught', kind:'Draught', slot:'draught', shape:[[0,0]], col:'#e07a7a', stat:'Restores 40 health', count:1,
    art:`<path d="M8 3H12V7Q17 9 17 13.5Q17 18 10 18Q3 18 3 13.5Q3 9 8 7Z" fill="#a83c3c" stroke="#f5b3b3" stroke-width="1.2"/><rect x="7.5" y="1.5" width="5" height="2.5" fill="#c9a36a"/>`},
  ring: {name:'Copper ring', kind:'Ring', slot:'ring', shape:[[0,0]], col:'#e0b060', stat:'Stamina +10',
    art:`<circle cx="10" cy="11.5" r="5.5" fill="none" stroke="#e0a84a" stroke-width="3"/><path d="M10 2.5L13 6L10 8L7 6Z" fill="#7fd6ff" stroke="#e6f7ff" stroke-width=".8"/>`},
  vest: {arm:1,name:'Padded vest', kind:'Body', slot:'body', shape:[[0,0],[2,0],[0,1],[1,1],[2,1]], col:'#7fa6c9', stat:'1 Armour',
    art:`<path d="M3 3H17L22 12H38L43 3H57V36H3Z" fill="#4f7396" stroke="#b9d6ee" stroke-width="1.5"/><path d="M30 13V36M10 22H24M36 22H50" stroke="#b9d6ee" stroke-width="1.2"/>`},
  gloves: {arm:1,name:'Work gloves', kind:'Hands', slot:'hands', shape:[[0,0],[1,0]], col:'#c9a36a', stat:'1 Armour',
    art:`<path d="M4 16V8Q4 5 7 5V10V4Q10 2 11 5V10V5Q14 4 14 7V16Z" fill="#9a7440" stroke="#ecd3a6" stroke-width="1.1"/><path d="M24 16V8Q24 5 27 5V10V4Q30 2 31 5V10V5Q34 4 34 7V16Z" fill="#9a7440" stroke="#ecd3a6" stroke-width="1.1"/>`},
  shield: {arm:2,name:'Pot-lid shield', kind:'Off hand', slot:'shield', shape:[[0,0],[1,0],[0,1],[1,1],[0,2]], col:'#9aa7b4', stat:'2 Armour',
    art:`<path d="M4 4H36V30Q30 38 19 40V56H5V40Q4 38 4 30Z" fill="#5d6a78" stroke="#d3dce5" stroke-width="1.6"/><circle cx="20" cy="20" r="6" fill="#8493a3" stroke="#d3dce5" stroke-width="1.2"/>`},
  trousers: {arm:1,name:'Canvas trousers', kind:'Legs', slot:'legs', shape:[[0,0],[1,0],[0,1],[1,1]], col:'#8f9bd0', stat:'1 Armour',
    art:`<path d="M5 4H35L37 37H24L20 16L16 37H3Z" fill="#56609a" stroke="#c5cdf2" stroke-width="1.5"/><path d="M5 9H35" stroke="#c5cdf2" stroke-width="1.2"/>`},
  boots: {arm:1,name:'Hobnail boots', kind:'Feet', slot:'feet', shape:[[0,0],[0,1],[1,1]], col:'#b08a6a', stat:'1 Armour',
    art:`<path d="M4 3H16V24H34Q38 26 37 36H4Z" fill="#7a5a40" stroke="#e3c7ae" stroke-width="1.5"/><path d="M4 32H37" stroke="#e3c7ae" stroke-width="1.2"/>`},
  belt: {arm:1,name:'Tool belt', kind:'Belt', slot:'belt', shape:[[0,0],[1,0],[2,0]], col:'#c98f5a', stat:'1 Armour · opens two more pockets',
    art:`<rect x="2" y="6" width="56" height="8" rx="2" fill="#8a5a33" stroke="#eac39d" stroke-width="1.3"/><rect x="25" y="4" width="10" height="12" rx="1.5" fill="none" stroke="#f1d38a" stroke-width="1.8"/>`},
  pendant: {sight:1,name:'Glass pendant', kind:'Neck', slot:'neck', shape:[[0,0],[0,1]], col:'#7fd6ff', stat:'Sight +1',
    art:`<path d="M4 3Q10 22 16 3" fill="none" stroke="#cfd6dd" stroke-width="1.4"/><path d="M10 20L15 27L10 37L5 27Z" fill="#3f9bc4" stroke="#d6f3ff" stroke-width="1.2"/>`},
};
const SLOTS = [ // id, label, tile w,h in slot units, x,y in px inside the worn block: an assembly shaped like a person
  ['head','Head',3,2,149,0],['neck','Neck',1,2,263,0],
  ['weapon','Main hand',2,4,28,76],['body','Body',3,3,149,76],['shield','Off hand',2,3,304,76],
  ['ring1','Ring',1,1,103,186],['belt','Belt',3,1,149,186],['ring2','Ring',1,1,263,186],
  ['hands','Hands',2,2,28,228],['legs','Legs',2,2,166,228],['feet','Feet',2,2,304,228],
];
const SU = 34, CELL = 52, PW = 6, PH = 6, POUCH = 2;
let gearH = 0, items, sel = null, hov = null, tab = 'gear', uid = 0, msg = '';
const mk = (def, place) => ({id: ++uid, def, place, count: DEFS[def].count || 0});
function reset(full) {
  uid = 0; sel = null; msg = '';
  items = full ? [
    mk('lampcap',{t:'body',s:'head'}), mk('fireaxe',{t:'body',s:'weapon'}), mk('vest',{t:'body',s:'body'}),
    mk('gloves',{t:'body',s:'hands'}), mk('shield',{t:'body',s:'shield'}), mk('trousers',{t:'body',s:'legs'}),
    mk('boots',{t:'body',s:'feet'}), mk('belt',{t:'body',s:'belt'}), mk('pendant',{t:'body',s:'neck'}),
    mk('ring',{t:'body',s:'ring1'}), mk('health',{t:'pocket',n:0}), mk('tonic',{t:'pack',x:0,y:0}),
  ] : [
    mk('lampcap',{t:'pack',x:0,y:0}), mk('fireaxe',{t:'pack',x:3,y:0}), mk('tonic',{t:'pack',x:5,y:0}),
    mk('vest',{t:'pack',x:0,y:2}), mk('boots',{t:'pack',x:4,y:3}), mk('gloves',{t:'pack',x:0,y:5}),
    mk('health',{t:'pocket',n:0}), mk('ring',{t:'floor'}), mk('pendant',{t:'floor'}),
  ];
  draw();
}
const dims = s => [1 + Math.max(...s.map(c => c[0])), 1 + Math.max(...s.map(c => c[1]))];
const hasBelt = () => items.some(i => i.place.t === 'body' && i.place.s === 'belt');
function free(x, y, shape, skip) {
  return shape.every(([a, b]) => {
    const cx = x + a, cy = y + b;
    if (cx < 0 || cy < 0 || cx >= PW || cy >= PH) return false;
    return !items.some(i => i !== skip && i.place.t === 'pack' && DEFS[i.def].shape.some(([p, q]) => i.place.x + p === cx && i.place.y + q === cy));
  });
}
function fit(it) {
  const s = DEFS[it.def].shape;
  for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) if (free(x, y, s, it)) return {t:'pack', x, y};
  return null;
}
function art(def, px) { // the item's picture across its whole box, cells tinted behind it
  const d = DEFS[def], [w, h] = dims(d.shape);
  const cells = d.shape.map(([a, b]) => `<rect x="${a*U+.6}" y="${b*U+.6}" width="${U-1.2}" height="${U-1.2}" rx="2" fill="${d.col}" fill-opacity=".16" stroke="${d.col}" stroke-opacity=".55" stroke-width=".7"/>`).join('');
  return `<svg viewBox="0 0 ${w*U} ${h*U}" width="${w*px}" height="${h*px}">${cells}${d.art}</svg>`;
}
function slotOf(def, it) {
  const s = DEFS[def].slot;
  if (s !== 'ring') return s;
  return items.some(i => i !== it && i.place.t === 'body' && i.place.s === 'ring1') ? 'ring2' : 'ring1';
}
const acts = {
  wear(it) { const s = slotOf(it.def, it), old = items.find(i => i.place.t === 'body' && i.place.s === s);
    const was = it.place; it.place = {t:'body', s};
    if (old) { const p = fit(old); if (!p) { it.place = was; msg = 'No room in the pack for what she takes off.'; return; } old.place = p; } },
  takeOff(it) { const p = fit(it); if (p) it.place = p; else msg = 'No room in the pack.'; },
  pickUp(it) { const p = fit(it); if (p) it.place = p; else msg = 'No room in the pack.'; },
  leave(it) { it.place = {t:'floor'}; },
  pocket(it) { const max = hasBelt() ? 3 : 1; for (let n = 0; n < max; n++) if (!items.some(i => i.place.t === 'pocket' && i.place.n === n)) { it.place = {t:'pocket', n}; return; } msg = hasBelt() ? 'Every pocket is full.' : 'The other pockets need a belt.'; },
  drink(it) { if (--it.count <= 0) { items = items.filter(i => i !== it); sel = null; } },
};
function buttons(it) {
  const d = DEFS[it.def], p = it.place.t, b = [];
  if (p === 'floor') b.push(['pickUp','Pick up']);
  if (p === 'body' || p === 'pocket') b.push(['takeOff', p === 'pocket' ? 'Back to the pack' : 'Take off']);
  if (p === 'pack' && d.slot === 'draught') b.push(['pocket','Put in a pocket']);
  if (p === 'pack' && d.slot !== 'draught') b.push(['wear','Wear']);
  if (d.slot === 'draught' && p !== 'floor') b.push(['drink','Drink']);
  if (p !== 'floor') b.push(['leave','Leave here']);
  return b;
}
const total = k => items.filter(i => i.place.t === 'body').reduce((n, i) => n + (DEFS[i.def][k] || 0), 0);
const NUMS = () => { const atk = 3 + total('atk'), arm = total('arm'), sight = 2 + total('sight');
  return [['Combat power', atk*3 + arm*4 + 38, 'Attack, armour and health rolled into one number, to compare her with what she meets.'], ['Attack', atk, 'What each of her blows does.'], ['Armour', arm, 'Taken off every blow she receives.'],
    ['Sight', sight, 'How far she sees in the dark.'], ['Scouting', '0 of 3', 'Practice toward her next scouting level.'], ['Searching', '0 of 10', 'Practice toward her next searching level.'], ['Intuition', '0 of 3', 'Practice toward her next intuition level.']]; };
function compare(it) { // what changes if she wears it, against what is in that slot now
  const d = DEFS[it.def]; if (it.place.t === 'body' || it.place.t === 'pocket' || d.slot === 'draught') return '';
  const old = items.find(i => i.place.t === 'body' && i.place.s === (d.slot === 'ring' ? 'ring1' : d.slot));
  const parts = [['atk','Attack'],['arm','Armour'],['sight','Sight']].map(([k, l]) => [l, (d[k] || 0) - (old ? DEFS[old.def][k] || 0 : 0)]).filter(p => p[1]);
  return `<p class="cmp">If Mara wears it${old ? ' instead of the ' + DEFS[old.def].name.toLowerCase() : ''}: ${parts.length ? parts.map(([l, v]) => `<b class="${v > 0 ? 'up' : 'down'}">${l} ${v > 0 ? '+' : ''}${v}</b>`).join(' ') : 'nothing changes'}</p>`;
}
function draw() {
  const root = document.getElementById('win');
  if (tab === 'gear') root.style.minHeight = ''; else root.style.minHeight = gearH + 'px'; // the window keeps its size across tabs
  const slotHtml = SLOTS.map(([id, label, w, h, x, y]) => {
    const on = items.find(i => i.place.t === 'body' && i.place.s === id);
    const [iw, ih] = on ? dims(DEFS[on.def].shape) : [1, 1];
    const px = on ? Math.min(w*SU/iw, h*SU/ih) * .92 : 0;
    return `<div class="slot ${on ? 'full' : ''} ${on && on.id === sel ? 'sel' : ''}" style="left:${x}px;top:${y}px;width:${w*SU}px;height:${h*SU}px" title="${label}" ${on ? `data-it="${on.id}"` : ''}>${on ? art(on.def, px) : `<span>${label}</span>`}</div>`;
  }).join('');
  const pk = n => { const on = items.find(i => i.place.t === 'pocket' && i.place.n === n), locked = n > 0 && !hasBelt();
    return `<div class="pocket ${locked ? 'locked' : ''} ${on && on.id === sel ? 'sel' : ''}" ${on ? `data-it="${on.id}"` : ''} title="${locked ? 'Needs a belt' : 'Belt pocket ' + (n+1)}">${on ? art(on.def, 40) + (on.count > 1 ? `<b>${on.count}</b>` : '') : locked ? '<i>belt</i>' : ''}</div>`; };
  const packItems = items.filter(i => i.place.t === 'pack').map(i => `<div class="it ${i.id === sel ? 'sel' : ''}" data-it="${i.id}" style="left:${i.place.x*CELL}px;top:${i.place.y*CELL}px">${art(i.def, CELL)}${i.count > 1 ? `<b>${i.count}</b>` : ''}</div>`).join('');
  const floor = items.filter(i => i.place.t === 'floor');
  const used = items.filter(i => i.place.t === 'pack').reduce((n, i) => n + DEFS[i.def].shape.length, 0);
  root.innerHTML = `
    <header><strong>Mara</strong><span>Level 1</span><nav><button data-tab="gear" class="${tab === 'gear' ? 'on' : ''}">Gear</button><button data-tab="nums" class="${tab === 'nums' ? 'on' : ''}">Stats</button></nav><button class="x" data-do="close" aria-label="Close">×</button></header>
    ${tab === 'nums' ? `<table class="numtab">${NUMS().map(([k, v, t], n) => `<tr class="${n ? '' : 'pow'}"><th>${k}</th><td>${v}</td><td>${t}</td></tr>`).join('')}</table>` : `
    <section class="wornwrap"><div class="worn">${slotHtml}<div class="pockets"><em>Pockets</em>${pk(0)}${pk(1)}${pk(2)}</div></div></section>
    <section><h4>Pack <small>${PW*PH - used} free</small></h4>
      <div class="pack" style="width:${(PW+POUCH)*CELL}px;height:${PH*CELL}px"><div class="pouch" style="left:${PW*CELL}px;width:${POUCH*CELL}px"><span>Side pouch</span></div>${packItems}</div></section>
    ${floor.length ? `<section><h4>On the floor here</h4><div class="floor">${floor.map(i => `<div class="fl ${i.id === sel ? 'sel' : ''}" data-it="${i.id}">${art(i.def, 40 / Math.max(...dims(DEFS[i.def].shape)) * 1.1)}</div>`).join('')}</div></section>` : ''}
    <footer>${msg || 'Hover a thing to read it. Press it to choose what to do. Drag to move it.'}</footer>`}`;
  msg = ''; if (tab === 'gear') gearH = root.offsetHeight; drawCard();
}
function drawCard() {
  const root = document.getElementById('win'), card = document.getElementById('card');
  const id = tab === 'gear' && (hov || sel), it = id && items.find(i => i.id === id), pinned = it && it.id === sel && !hov || (it && hov === sel);
  if (it && root.querySelector(`[data-it="${it.id}"]`)) {
    const d = DEFS[it.def], el = root.querySelector(`[data-it="${it.id}"]`), st = document.getElementById('stage').getBoundingClientRect(), r = el.getBoundingClientRect(), wr = root.getBoundingClientRect();
    const z = st.width / document.getElementById('stage').offsetWidth;
    card.innerHTML = `<div class="pic">${art(it.def, 88 / Math.max(...dims(d.shape)))}</div><div><strong>${d.name}</strong><small>${d.kind}${it.count > 1 ? ' · ' + it.count + ' of 3' : ''}</small><p>${d.stat}</p>${compare(it)}${pinned ? `<div class="btns">${buttons(it).map(([a, l], n) => `<button class="${n ? '' : 'pri'}" data-act="${a}">${l}</button>`).join('')}</div>` : '<em>Press to choose what to do</em>'}</div>`;
    card.hidden = false;
    card.style.right = ((st.right - wr.left) / z + 10) + 'px';
    card.style.top = Math.max(60, Math.min((r.top - st.top) / z - 8, document.getElementById('stage').offsetHeight - card.offsetHeight - 16)) + 'px';
  } else card.hidden = true;
}
document.addEventListener('mouseover', e => { const t = e.target.closest('#win [data-it]'); const id = t ? +t.dataset.it : null; if (id !== hov) { hov = id; drawCard(); } });
document.addEventListener('click', e => {
  const t = e.target.closest('[data-it],[data-act],[data-do],[data-size],[data-load],[data-tab]');
  if (!t) { if (!e.target.closest('#card') && sel) { sel = null; draw(); } return; }
  if (t.dataset.it) { sel = sel === +t.dataset.it ? null : +t.dataset.it; hov = null; draw(); }
  else if (t.dataset.act) { const it = items.find(i => i.id === sel); acts[t.dataset.act](it); draw(); }
  else if (t.dataset.tab) { tab = t.dataset.tab; sel = null; draw(); }
  else if (t.dataset.do === 'close') { document.getElementById('win').hidden = true; document.getElementById('card').hidden = true; document.getElementById('openit').hidden = false; }
  else if (t.dataset.size) { document.querySelectorAll('[data-size]').forEach(b => b.classList.toggle('on', b === t)); setSize(t.dataset.size); }
  else if (t.dataset.load) reset(t.dataset.load === 'full');
});
document.getElementById('openit').addEventListener('click', e => { e.stopPropagation(); document.getElementById('win').hidden = false; e.currentTarget.hidden = true; draw(); });
function setSize(s) {
  const [w, h] = s.split('x').map(Number), st = document.getElementById('stage');
  st.style.width = w + 'px'; st.style.height = h + 'px'; st.style.setProperty('--k', h / 900);
  const z = Math.min(1, (document.getElementById('wrap').clientWidth) / w); st.style.zoom = z; draw();
}
addEventListener('resize', () => setSize(document.querySelector('[data-size].on').dataset.size));
reset(false); setSize('1440x900');
