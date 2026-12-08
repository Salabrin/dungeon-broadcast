/** The panels around the map, in ordinary HTML. They read state and send orders; no rules live here. */
import { ITEMS, RULES, check, exhausted, fighting, heroAtk, heroDef, heroPower, maxHp, maxStamina, route, searchChance, xpNeed, type GameEvent, type GameState, type Order, type Room, type RoomId, type Slot } from '../sim';
import { drawParts2d, heroParts } from '../view/looks';
import { FOE, ITEM, REFUSAL, ROOM, SLOT, TITLE, toolName, mapHelp, fightHere, scoutRisk, searchText, supplyCache, foes, logLine } from './strings';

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
    <div class="who"><canvas id="portrait" width="184" height="236" role="img" aria-label="Mara, wearing her current gear"></canvas>
      <div><h2 class="name">Mara</h2><div class="sub" id="cls"></div><div class="power" id="power"></div><div class="sub" id="stats"></div></div></div>
    ${meter('hp', 'Health', 'var(--good)')}${meter('st', 'Stamina', 'var(--accent)')}${meter('xp', 'Experience', 'var(--info)')}
    <h3>Wearing</h3><ul class="slots" id="gear"></ul>
    <h3>Pack</h3><ul class="slots" id="pack"></ul>
    <h3>Carried</h3><ul class="slots" id="carried"></ul>`;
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
  const roomName = (id: number): string => ROOM[host.state().rooms[id]!.name] ?? 'room';

  function refreshSide(s: GameState): void {
    const h = s.hero;
    setMeter('hp', h.hp, maxHp(h.level));
    setMeter('st', h.stamina, maxStamina(h.level));
    setMeter('xp', h.xp, xpNeed(h.level));
    const doing = { search: searchText.active, idle: s.rooms[h.at]!.camp ? 'Resting at camp' : 'Waiting', walk: exhausted(s) ? 'Trudging, exhausted' : 'Walking', scout: 'Scouting', dig: 'Digging', camp: 'Setting up camp', fight: 'Fighting', ko: 'Knocked out' }[s.act.type];
    const key = [h.level, heroAtk(s), heroDef(s), h.supplies, h.scoutSkill, h.searchSkill, h.tools.map(t => t.usesLeft).join(), h.pack.join(), Object.values(h.gear).join(), doing, fighting(s)].join('|');
    if (key === sideKey) return;
    sideKey = key;
    $('cls').textContent = 'Level ' + h.level + ' ' + (TITLE[h.level] ?? 'Floor breaker') + ' · ' + doing;
    $('power').textContent = 'Power ' + heroPower(s);
    $('stats').textContent = 'Attack ' + heroAtk(s) + ' · Armour ' + heroDef(s);
    $('gear').innerHTML = (['head', 'body', 'hands', 'weapon'] as Slot[]).map((slot) => {
      const def = ITEMS[h.gear[slot] ?? ''];
      return `<li><span class="k">${SLOT[slot]}</span><span class="${def ? '' : 'none'}">${def ? esc(ITEM[def.id]!) + ' (' + bonus(def) + ')' : 'Nothing'}</span></li>`;
    }).join('');
    $('pack').innerHTML = h.pack.length ? h.pack.map((id) => {
      const def = ITEMS[id]!;
      const cur = ITEMS[h.gear[def.slot as Slot] ?? ''];
      const diff = (def.atk ?? def.def ?? 0) - (cur ? (cur.atk ?? cur.def ?? 0) : 0);
      const why = check(s, { type: 'equip', item: id });
      return `<li><span>${esc(ITEM[id]!)} <span class="${diff > 0 ? 'better' : 'worse'}">${SLOT[def.slot]!.toLowerCase()}, ${bonus(def)}${diff > 0 ? ', better' : ''}</span></span><button type="button" data-item="${id}" ${why ? 'disabled title="' + esc(REFUSAL[why]) + '"' : ''}>Wear</button></li>`;
    }).join('') : '<li><span class="none">Empty</span></li>';
    $('carried').innerHTML =
      `<li><span class="k">Supplies</span><span>${h.supplies} ${h.supplies === 1 ? 'crate' : 'crates'} (a camp takes ${RULES.campSupplies})</span></li>` +
      `<li><span class="k">Scouting</span><span>Skill ${h.scoutSkill} of ${RULES.maxScoutSkill}</span></li>` +
      `<li><span class="k">${searchText.skill}</span><span>${h.searchSkill} / ${RULES.maxSearchSkill}</span></li>` +
      (h.tools.length ? h.tools.map((t) => `<li><span class="k">Tool</span><span>${esc(toolName(t.usesLeft))}</span></li>`).join('') : '<li><span class="k">Tool</span><span class="none">None yet</span></li>');
    const g = Object.values(h.gear).join();
    if (g !== gearKey) {
      gearKey = g;
      portrait.clearRect(0, 0, 184, 236);
      drawParts2d(portrait, heroParts(h.gear), 84, 222, 2.5);
    }
  }
  const bonus = (def: { atk?: number; def?: number }): string => (def.atk ? 'attack +' + def.atk : 'armour +' + (def.def ?? 0));

  interface Act { order: 'go' | 'scout' | 'dig' | 'camp' | 'search'; label: string; main?: boolean }
  function refreshRoom(s: GameState): void {
    const id = host.selected();
    const room: Room | undefined = id === null ? undefined : s.rooms[id];
    let title = 'No room selected', facts: string[] = [mapHelp];
    let acts: Act[] = [];
    if (room && room.knowledge !== 'unknown') {
      const here = s.hero.at === room.id && s.act.type !== 'walk';
      const steps = route(s, s.hero.at, room.id)?.length;
      const trip = here ? 'Mara is here.' : steps === undefined ? 'No cleared route to it yet.' : steps + (steps === 1 ? ' room away, about ' : ' rooms away, about ') + steps * RULES.walkCost + ' stamina to walk.';
      if (room.sealed) {
        title = 'Cracked wall';
        facts = ['Something is behind it.', 'Digging takes ' + RULES.digTime + ' seconds and ' + RULES.digCost + ' stamina.'];
        acts = [{ order: 'dig', label: 'Dig through', main: true }];
      } else if (here && fighting(s)) {
        title = ROOM[room.name] ?? 'Room';
        const alive = room.foes.filter(f => f.hp > 0);
        facts = [fightHere(FOE[alive[0]!.kind]![alive.length > 1 ? 1 : 0])];
      } else if (room.knowledge === 'detected') {
        title = 'Unexplored room';
        facts = ['There is a way in, and nothing else is known. Scout it from next door, or walk in blind.', scoutRisk(s.hero.scoutSkill), trip];
        acts = [{ order: 'scout', label: `Scout (${RULES.scoutCost} stamina)`, main: true }, { order: 'go', label: 'Enter blind' }];
      } else if (room.knowledge === 'scouted') {
        title = ROOM[room.name] ?? 'Room';
        const lv = room.estLo === room.estHi ? 'level ' + room.estLo : 'level ' + room.estLo + ' to ' + room.estHi;
        facts = [room.foes.length ? 'Scouted: ' + foes(room.foes[0]!.kind, room.foes.length) + ', about ' + lv + '. Mara is level ' + s.hero.level + '.' : room.supplies ? supplyCache : 'Scouted: quiet. Nothing is moving in there.', trip];
        acts = [{ order: 'go', label: here ? 'Fighting' : 'Enter', main: true }, { order: 'scout', label: 'Scout again' }];
      } else {
        title = ROOM[room.name] ?? 'Room';
        facts = [room.camp ? 'Cleared. There is a camp here: Mara recovers health and stamina while she waits in it.' : 'Cleared. No camp, so Mara does not recover here.', trip];
        acts = [{ order: 'go', label: fighting(s) ? 'Retreat here' : 'Go here', main: true }];
        facts.push(searchText.marks[room.mark] + ' · ' + (room.searched ? searchText.done : searchText.odds(searchChance(s, room))));
        acts.push({ order: 'search', label: room.searched ? searchText.done : searchText.action });
        if (!room.camp) acts.push({ order: 'camp', label: `Make camp (${RULES.campSupplies} supplies)` });
      }
    }
    const model = acts.map((a) => ({ ...a, why: check(s, { type: a.order, room: room!.id }) }));
    const key = JSON.stringify([id, title, facts, model]);
    if (key === roomKey) return;
    roomKey = key;
    const why = model.find((a) => a.why && a.why !== 'alreadyThere')?.why;
    $('room').innerHTML = `<h2>${esc(title)}</h2>${facts.map((f) => `<p>${esc(f)}</p>`).join('')}` +
      (model.length ? `<div class="acts">${model.map((a) => `<button type="button" class="btn${a.main ? '' : ' alt'}" data-order="${a.order}" data-room="${room!.id}" ${a.why ? 'disabled' : ''}>${esc(a.why === 'pickaxeBroken' ? REFUSAL[a.why] : a.label)}</button>`).join('')}</div>` : '') +
      (why ? `<div class="why">${esc(REFUSAL[why])}</div>` : '');
  }

  return {
    refresh(): void {
      const s = host.state();
      refreshSide(s);
      refreshRoom(s);
      $('clock').textContent = 'Time ' + clock(s.time);
      $('count').textContent = 'Rooms cleared ' + s.stats.cleared + ' of ' + (s.rooms.length - 1);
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
      lines.push(['Mara steps out of the lift into the Undercroft. The gate down is somewhere far to the right.', '']);
      $('log').innerHTML = `<li>${esc(lines[0]![0])}</li>`;
      roomKey = sideKey = gearKey = '';
    },
  };
}
