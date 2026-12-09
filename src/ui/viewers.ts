import { RULES, type GameState } from '../sim';
import { biggestChanges, leaking, type ViewerChange } from '../sim/viewers';
import { crateArt } from './giftAwards';
import { markIcon, tierInk } from './itemCard';
import { giftText, viewerText as copy, viewerReason } from './strings';

export const viewerEye = '<svg width="18" height="14" viewBox="0 0 24 16" aria-hidden="true"><path d="M1.5 8Q12 -5 22.5 8Q12 21 1.5 8Z"/><circle cx="12" cy="8" r="3"/></svg>';
export const signedCount = (n:number) => (n < 0 ? '−' : '+') + Math.abs(n).toLocaleString('en-US');
const V = RULES.viewers;
function recentHistory(s:GameState) {
  const end=s.viewers.changes.length, entries:string[]=[];
  let i=s.gifts.crates.length-1;
  for (let n=end; n>=0 && entries.length<V.recent; n--) {
    while (i>=0) {
      const crate=s.gifts.crates[i]!, cause=crate.cause;
      if (!cause) {i--;continue;}
      if (cause.change!==n) break;
      const text=cause.mark===undefined?giftText.reached(cause.viewers):giftText.surgeEarned(cause.mark);
      entries.push(`<li><b class="history-crate" style="--ink:${tierInk[crate.tier]}">${crateArt}</b><span>${text}</span></li>`);
      i--;
    }
    if(n>0) entries.push(rows([s.viewers.changes[n-1]!]));
  }
  return entries.slice(0,V.recent).join('');
}
function rows(changes: ViewerChange[]) {
  return changes.map(c => `<li><b class="${c.amount < 0 ? 'loss' : 'gain'}">${signedCount(c.amount)}${c.marks?.map(markIcon).join('')??''}</b><span>${viewerReason(c)}</span></li>`).join('');
}
export function floorViewers(s: GameState) {
  const v = s.viewers;
  return `<dl><div><dt>${copy.end}</dt><dd>${v.count}</dd></div><div><dt>${copy.peak}</dt><dd>${v.peak}</dd></div></dl>
    <h3>${copy.biggest}</h3><ol>${rows(biggestChanges(v))}</ol>`;
}
export function createViewerChip() {
  const rail = document.getElementById('viewer-rail')!;
  const chip = document.getElementById('viewer-chip')!;
  const history = document.getElementById('viewer-history')!;
  chip.innerHTML = `<i></i><span class="live"></span>${viewerEye}<strong></strong><span class="delta"></span>
    <svg class="trend" viewBox="0 0 64 18" role="img" aria-label="${copy.trend}"><path/></svg>`;
  const status = chip.querySelector('.live')!, count = chip.querySelector('strong')!;
  const delta = chip.querySelector('.delta')!, line = chip.querySelector('.trend path')!;
  delta.setAttribute('title',copy.minute);
  function open(show:boolean) {
    history.hidden = !show;
    chip.setAttribute('aria-expanded',String(show));
  }
  let wasOpen = false;
  chip.onpointerdown = () => { wasOpen = !history.hidden; };
  chip.onpointerenter = e => { if (e.pointerType !== 'touch') open(true); };
  rail.onpointerleave = () => { if (!chip.matches(':focus-visible')) open(false); };
  chip.onfocus = () => open(true);
  chip.onblur = () => open(false);
  chip.onclick = e => open(e.detail ? !wasOpen || (e as PointerEvent).pointerType === 'mouse' : !!history.hidden);
  chip.onkeydown = e => { if (e.key === 'Escape') open(false); };
  document.addEventListener('pointerdown',e=>{ if (!rail.contains(e.target as Node)) open(false); });
  let lastCrates=-1;
  let previous: GameState | undefined, lastLength = -1, lastSecond = -1, lastQuiet = false;
  return (s: GameState) => {
    const v = s.viewers, length = v.changes.length, second = Math.floor(s.time), quiet = leaking(s);
    const changed = s !== previous || lastLength !== length || lastCrates!==s.gifts.crates.length;
    if (!changed && second === lastSecond && quiet === lastQuiet) return;
    if (changed) {
      if (s === previous) chip.animate([{borderColor:'#f5f6ff',background:'#354151'},{}],{duration:320});
      else open(false);
      count.textContent = v.count.toLocaleString('en-US');
      history.innerHTML = `<h3>${copy.history}</h3>` + (length || s.gifts.crates.some(c=>c.cause)
        ? `<ol>${recentHistory(s)}</ol>` : `<p>${copy.empty}</p>`);
    }
    lastCrates=s.gifts.crates.length; previous = s; lastLength = length; lastSecond = second; lastQuiet = quiet;
    status.textContent = quiet ? copy.quiet : copy.live;
    chip.classList.toggle('quiet',quiet);
    const start = s.time - V.trendWindow;
    const recent: ViewerChange[] = [];
    let minute = 0;
    for (let i = length-1; i >= 0 && v.changes[i]!.time > start; i--) {
      const c = v.changes[i]!;
      recent.push(c);
      if (c.time > s.time - V.minute) minute += c.amount;
    }
    recent.reverse();
    const initial = recent.length ? recent[0]!.total - recent[0]!.amount : v.count;
    const values = [initial, ...recent.map(c=>c.total)];
    const lo = Math.min(...values), hi = Math.max(...values);
    const y = (n:number) => hi === lo ? 9 : 16 - (n-lo)*14/(hi-lo);
    let path = 'M0 '+y(initial);
    for (const c of recent) path += ` H${((c.time-start)*64/V.trendWindow).toFixed(2)} V${y(c.total).toFixed(2)}`;
    line.setAttribute('d',path+' H64');
    delta.textContent = (minute > 0 ? '↑ ' : minute < 0 ? '↓ ' : '→ ') + Math.abs(minute);
    chip.classList.toggle('falling',minute < 0);
    chip.setAttribute('aria-label',`${copy.label} ${v.count}, ${status.textContent}, ${copy.minute} ${signedCount(minute)}`);
  };
}
