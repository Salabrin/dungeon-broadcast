/** The panels around the map, in ordinary HTML. They read state and send orders; no rules live here. */
import { exhaustionBadge } from './exhaustion';
import { hunchResult, obstacleAt, RULES, perception, exhausted, fighting, heroAtk, heroDef, heroPower, maxHp, staminaLimit, outfit, toolsInPack, xpNeed, type GameEvent, type GameState } from '../sim';
import { drawParts2d, heroParts } from '../view/looks';
import { roomLabel, walls, living, TITLE, ui, toolName, searchText, logLine } from './strings';

export interface HudHost {
  state(): GameState;

}

const $ = (id: string): HTMLElement => document.getElementById(id)!;
const esc = (t: string): string => t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
const clock = (t: number): string => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');

export function createHud(host: HudHost): { refresh(): void; log(events: GameEvent[]): void; clearLog(): void } {
  const side = $('side');
  side.innerHTML = `
    <div class="who"><canvas id="portrait" width="184" height="236" role="img" aria-label="${ui.portrait}"></canvas>
      <div><h2 class="name">${ui.hero}</h2><div class="sub" id="cls"></div><div class="power" id="power"></div><div class="sub" id="stats"></div></div></div>
    ${meter('hp', ui.health, 'var(--good)')}${meter('st', ui.stamina, 'var(--accent)')}${meter('xp', ui.experience, 'var(--info)')}
    <h3>${ui.carried}</h3><ul class="slots" id="carried"></ul>`;
  const tired=exhaustionBadge();
  side.querySelector('.name')!.append(tired.badge);
  const portrait = ($('portrait') as HTMLCanvasElement).getContext('2d')!;
  const lines: [string, string][] = [];
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const rolling:Extract<GameEvent,{type:'hunchRoll'}>[]=[];
  let sideKey = '', gearKey = '';

  function meter(id: string, label: string, color: string): string {
    return `<div class="meter"><div><span>${label}</span><span id="${id}t"></span></div><div class="track"><i id="${id}b" style="background:${color}"></i></div></div>`;
  }
  function setMeter(id: string, value: number, max: number): void {
    $(id + 't').textContent = Math.floor(value) + ' / ' + max;
    ($(id + 'b') as HTMLElement).style.width = Math.min(100, (100 * value) / max) + '%';
  }
  const roomName = (id: number): string => roomLabel(host.state().rooms[id]!);

  function refreshSide(s: GameState): void {
    const h = s.hero;
    tired.display(exhausted(s));
    setMeter('hp', h.hp, maxHp(h.level));
    setMeter('st', h.stamina, staminaLimit(s));
    setMeter('xp', h.xp, xpNeed(h.level));
    const work = s.act.type === 'work' ? s.act : null;
    const doing = { work:s.swing ? (s.swing.method==='open'?ui.openingDoor:ui.closingDoor) : work ? walls.working(work.order.method,obstacleAt(s,work.order.from,work.order.to)!=='rubble')+' · '+walls.remaining(work.duration-work.t) : '', search: searchText.active, rest:ui.rest, idle:ui.waiting, walk: exhausted(s) ? ui.exhaustedWalk : ui.walk, scout: ui.scout, dig: ui.dig, camp: ui.settingCamp, fight: ui.fighting, ko: ui.knockedOut }[s.act.type];
    const key = [h.level, heroAtk(s), heroDef(s), h.supplies, h.scoutSkill, h.searchSkill, h.intuition, toolsInPack(s).map(t => t.usesLeft).join(), Object.values(outfit(s)).join(), doing, fighting(s)].join('|');
    if (key === sideKey) return;
    sideKey = key;
    $('cls').textContent = ui.level + h.level + ' ' + (TITLE[h.level] ?? ui.floorBreaker) + ' · ' + doing;
    $('power').textContent = ui.power + heroPower(s);
    $('stats').textContent = ui.attack + heroAtk(s) + ui.armour + heroDef(s) + living.perception + perception(s);
    $('carried').innerHTML =
      `<li><span class="k">${ui.supplies}</span><span>${ui.carriedSupplies(h.supplies)}</span></li>` +
      `<li><span class="k">${ui.scout}</span><span>${ui.scoutingSkill(h.scoutSkill)}</span></li>` +
      `<li><span class="k">${searchText.skill}</span><span>${h.searchSkill} / ${RULES.maxSearchSkill}</span></li>` +
      `<li><span class="k">${living.intuition}</span><span>${h.intuition} / 3</span></li>` +
      (toolsInPack(s).length ? toolsInPack(s).map((t) => `<li><span class="k">${ui.tool}</span><span>${esc(toolName(t.usesLeft,t.def))}</span></li>`).join('') : `<li><span class="k">${ui.tool}</span><span class="none">${ui.noneYet}</span></li>`);
    const g = Object.values(outfit(s)).join();
    if (g !== gearKey) {
      gearKey = g;
      portrait.clearRect(0, 0, 184, 236);
      drawParts2d(portrait, heroParts(outfit(s)), 84, 222, 2.5);
    }
  }
  return {
    refresh(): void {
      const s = host.state();
      refreshSide(s);
      $('clock').textContent = ui.time + clock(s.time);
      $('count').textContent = ui.cleared(s.stats.cleared, s.rooms.length - 1);
    },
    log(events: GameEvent[]): void {
      let changed = false;
      const s=host.state();
      // Reveal the log result when the die lands, including on the first floor.
      for(const e of events) if(e.type==='hunchRoll') rolling.push(e);
      for (const e of events) {
        if(e.type==='hunchRoll') continue;
        const line = logLine(e, roomName);
        if (line) { lines.push(line); changed = true; }
      }
      while(rolling.length) {
        const roll=rolling[0],checks=s.rooms[roll.room].containerChecks!;
        if(!reduced.matches && s.time+s.carry-checks.at<RULES.dieTumble-1e-8) break;
        lines.push(logLine(roll,roomName)!);
        rolling.shift();
        changed=true;
      }
      if (!changed) return;
      while (lines.length > 7) lines.shift();
      $('log').innerHTML = lines.map(([t, k]) => `<li class="${k}">${esc(t)}</li>`).join('');
    },
    clearLog(): void {
      lines.length = rolling.length = 0;
      lines.push([host.state().time > 0 ? ui.resumed : ui.opening(host.state().building?.direction), '']);
      $('log').innerHTML = `<li>${esc(lines[0]![0])}</li>`;
      const s=host.state(),room=s.rooms[s.hero.at];
      if(!s.time && room.containerChecks) this.log([hunchResult(room)]);
      sideKey = gearKey = '';
    },
  };
}
