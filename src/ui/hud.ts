/** The panels around the map, in ordinary HTML. They read state and send orders; no rules live here. */
import { ITEMS, RULES, foesAt, perception, check, exhausted, fighting, heroAtk, heroDef, heroPower, maxHp, maxStamina, route, searchChance, xpNeed, type GameEvent, type GameState, type Order, type Room, type RoomId, type Slot } from '../sim';
import { drawParts2d, heroParts } from '../view/looks';
import { living, FOE, ITEM, REFUSAL, ROOM, SLOT, TITLE, ui, toolName, mapHelp, fightHere, scoutRisk, searchText, supplyCache, logLine } from './strings';

export interface HudHost {
  state(): GameState;
  selected(): RoomId | null;
  order(order: Order): void;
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
    <h3>${ui.wearing}</h3><ul class="slots" id="gear"></ul>
    <h3>${ui.pack}</h3><ul class="slots" id="pack"></ul>
    <h3>${ui.carried}</h3><ul class="slots" id="carried"></ul>`;
  const portrait = ($('portrait') as HTMLCanvasElement).getContext('2d')!;
  const lines: [string, string][] = [];
  let roomKey = '', sideKey = '', gearKey = '';

  $('pack').addEventListener('click', (e) => {
    const item = (e.target as HTMLElement).closest('button')?.dataset.item;
    if (item) host.order({ type: 'equip', item });
  });
  $('room').addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest('button');
    if (b?.dataset.order) host.order({ type: b.dataset.order as 'go', room: Number(b.dataset.room) });
  });

  function meter(id: string, label: string, color: string): string {
    return `<div class="meter"><div><span>${label}</span><span id="${id}t"></span></div><div class="track"><i id="${id}b" style="background:${color}"></i></div></div>`;
  }
  function setMeter(id: string, value: number, max: number): void {
    $(id + 't').textContent = Math.floor(value) + ' / ' + max;
    ($(id + 'b') as HTMLElement).style.width = Math.min(100, (100 * value) / max) + '%';
  }
  const roomName = (id: number): string => ROOM[host.state().rooms[id]!.name] ?? ui.room;

  function refreshSide(s: GameState): void {
    const h = s.hero;
    setMeter('hp', h.hp, maxHp(h.level));
    setMeter('st', h.stamina, maxStamina(h.level));
    setMeter('xp', h.xp, xpNeed(h.level));
    const doing = { search: searchText.active, idle: s.rooms[h.at]!.camp ? ui.rest : ui.waiting, walk: exhausted(s) ? ui.exhaustedWalk : ui.walk, scout: ui.scout, dig: ui.dig, camp: ui.settingCamp, fight: ui.fighting, ko: ui.knockedOut }[s.act.type];
    const key = [h.level, heroAtk(s), heroDef(s), h.supplies, h.scoutSkill, h.searchSkill, h.intuition, h.tools.map(t => t.usesLeft).join(), h.pack.join(), Object.values(h.gear).join(), doing, fighting(s)].join('|');
    if (key === sideKey) return;
    sideKey = key;
    $('cls').textContent = ui.level + h.level + ' ' + (TITLE[h.level] ?? ui.floorBreaker) + ' · ' + doing;
    $('power').textContent = ui.power + heroPower(s);
    $('stats').textContent = ui.attack + heroAtk(s) + ui.armour + heroDef(s) + living.perception + perception(s);
    $('gear').innerHTML = (['head', 'body', 'hands', 'weapon'] as Slot[]).map((slot) => {
      const def = ITEMS[h.gear[slot] ?? ''];
      return `<li><span class="k">${SLOT[slot]}</span><span class="${def ? '' : 'none'}">${def ? esc(ITEM[def.id]!) + ' (' + bonus(def) + ')' : ui.nothing}</span></li>`;
    }).join('');
    $('pack').innerHTML = h.pack.length ? h.pack.map((id) => {
      const def = ITEMS[id]!;
      const cur = ITEMS[h.gear[def.slot as Slot] ?? ''];
      const diff = (def.atk ?? def.def ?? 0) - (cur ? (cur.atk ?? cur.def ?? 0) : 0);
      const why = check(s, { type: 'equip', item: id });
      return `<li><span>${esc(ITEM[id]!)} <span class="${diff > 0 ? 'better' : 'worse'}">${SLOT[def.slot]!.toLowerCase()}, ${bonus(def)}${diff > 0 ? ui.better : ''}</span></span><button type="button" data-item="${id}" ${why ? 'disabled title="' + esc(REFUSAL[why]) + '"' : ''}>${ui.wear}</button></li>`;
    }).join('') : `<li><span class="none">${ui.empty}</span></li>`;
    $('carried').innerHTML =
      `<li><span class="k">${ui.supplies}</span><span>${ui.carriedSupplies(h.supplies)}</span></li>` +
      `<li><span class="k">${ui.scout}</span><span>${ui.scoutingSkill(h.scoutSkill)}</span></li>` +
      `<li><span class="k">${searchText.skill}</span><span>${h.searchSkill} / ${RULES.maxSearchSkill}</span></li>` +
      `<li><span class="k">${living.intuition}</span><span>${h.intuition} / 3</span></li>` +
      (h.tools.length ? h.tools.map((t) => `<li><span class="k">${ui.tool}</span><span>${esc(toolName(t.usesLeft))}</span></li>`).join('') : `<li><span class="k">${ui.tool}</span><span class="none">${ui.noneYet}</span></li>`);
    const g = Object.values(h.gear).join();
    if (g !== gearKey) {
      gearKey = g;
      portrait.clearRect(0, 0, 184, 236);
      drawParts2d(portrait, heroParts(h.gear), 84, 222, 2.5);
    }
  }
  const bonus = (def: { atk?: number; def?: number }): string => ui.bonus(def.atk, def.def);

  interface Act { order: 'go' | 'scout' | 'dig' | 'camp' | 'search'; label: string; main?: boolean }
  function refreshRoom(s: GameState): void {
    const id = host.selected();
    const room: Room | undefined = id === null ? undefined : s.rooms[id];
    let title = ui.noSelection, facts: string[] = [mapHelp];
    let acts: Act[] = [];
    if (room && (room.knowledge !== 'unknown' || room.wallKnown)) {
      const here = s.hero.at === room.id && s.act.type !== 'walk';
      const steps = route(s, s.hero.at, room.id)?.length;
      const trip = here ? ui.here : steps === undefined ? ui.noRoute : ui.trip(steps);
      if (room.sealed) {
        title = ui.cracked;
        facts = [ui.behindWall, ui.digCost];
        acts = [{ order: 'dig', label: ui.digThrough, main: true }];
      } else if (here && fighting(s)) {
        title = room.knowledge === 'detected' ? ui.fighting : ROOM[room.name] ?? ui.room;
        const alive = foesAt(s,room.id).filter(f => f.hp > 0);
        facts = [fightHere(FOE[alive[0]!.kind]![alive.length > 1 ? 1 : 0])];
      } else if (room.knowledge === 'detected') {
        title = ui.unknownRoom;
        facts = [ui.unknownFacts, scoutRisk(s.hero.scoutSkill), trip];
        acts = [{ order: 'scout', label: ui.scoutCost, main: true }, { order: 'go', label: ui.goBlind }];
      } else if (room.knowledge === 'scouted') {
        title = ROOM[room.name] ?? ui.room;
        facts = [room.memory.kind ? ui.scoutFacts(room.memory.kind, room.memory.count, room.memory.lo, room.memory.hi, s.hero.level) : room.supplies ? supplyCache : ui.quietScout, trip];
        acts = [{ order: 'go', label: here ? ui.fighting : ui.enter, main: true }, { order: 'scout', label: ui.scoutAgain }];
      } else {
        title = ROOM[room.name] ?? ui.room;
        facts = [room.camp ? ui.campFacts : ui.clearFacts, trip];
        acts = [{ order: 'go', label: fighting(s) ? ui.retreat : ui.go, main: true }];
        facts.push(searchText.marks[room.mark] + ' · ' + (room.searched ? searchText.done : searchText.odds(searchChance(s, room))));
        acts.push({ order: 'search', label: room.searched ? searchText.done : searchText.action });
        if (!room.camp) acts.push({ order: 'camp', label: ui.makeCamp });
      }
      if (!room.sealed) {
        const m = room.memory;
        const sight = m.kind ? ui.scoutFacts(m.kind,m.count,m.lo,m.hi,s.hero.level) : m.present ? living.movement : living.quiet;
        if (room.knowledge !== 'scouted' || !room.visible) facts.unshift((room.visible ? '' : living.remembered + ' · ') + sight);
        if (room.hunch) facts.push('“' + living.thought[room.hunch] + '”');
        if (room.direction !== null) facts.push(living.arrow(room,s.rooms[room.direction]!) + ' ' + living.thought.direction);
        if (room.knowledge === 'cleared' && m.present) acts.push({order:'scout',label:ui.scoutCost});
        if (route(s,s.hero.at,room.id)?.some(id => s.rooms[id]!.memory.present)) facts.push(living.danger);
      }
    }
    const model = acts.map((a) => ({ ...a, why: check(s, { type: a.order, room: room!.id }) }));
    const key = JSON.stringify([id, title, facts, model]);
    if (key === roomKey) return;
    roomKey = key;
    const why = model.find((a) => a.why && a.why !== 'alreadyThere' && a.why !== 'pickaxeBroken')?.why;
    $('room').innerHTML = `<h2>${esc(title)}</h2>${facts.map((f) => `<p>${esc(f)}</p>`).join('')}` +
      (model.length ? `<div class="acts">${model.map((a) => `<button type="button" class="btn${a.main ? '' : ' alt'}" data-order="${a.order}" data-room="${room!.id}" ${a.why ? 'disabled' : ''}>${esc(a.why === 'pickaxeBroken' ? REFUSAL[a.why] : a.label)}</button>`).join('')}</div>` : '') +
      (why ? `<div class="why">${esc(REFUSAL[why])}</div>` : '');
  }

  return {
    refresh(): void {
      const s = host.state();
      refreshSide(s);
      refreshRoom(s);
      $('clock').textContent = ui.time + clock(s.time);
      $('count').textContent = ui.cleared(s.stats.cleared, s.rooms.length - 1);
    },
    log(events: GameEvent[]): void {
      let changed = false;
      for (const e of events) {
        const line = logLine(e, roomName);
        if (line) { lines.push(line); changed = true; }
      }
      if (!changed) return;
      while (lines.length > 7) lines.shift();
      $('log').innerHTML = lines.map(([t, k]) => `<li class="${k}">${esc(t)}</li>`).join('');
    },
    clearLog(): void {
      lines.length = 0;
      lines.push([host.state().time > 0 ? ui.resumed : ui.opening, '']);
      $('log').innerHTML = `<li>${esc(lines[0]![0])}</li>`;
      roomKey = sideKey = gearKey = '';
    },
  };
}
