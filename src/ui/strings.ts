/** Every word the player reads. Kept in one table so the game can be translated later. */
import { RULES, type GameEvent, type Refusal } from '../sim';

export const ROOM: Record<string, string> = {
  entrance: 'Entrance', gate: 'Gate hall', room: 'Side room',
  guardpost: 'Guard post', mess: 'Mess hall', store: 'Store room', barracks: 'Barracks', armoury: 'Armoury',
  cistern: 'Cistern', shaft: 'Shaft', boiler: 'Boiler room', vault: 'Vault', laundry: 'Laundry',
  workshop: 'Workshop', kennel: 'Kennels', archive: 'Archive', pumphall: 'Pump hall', coalbunker: 'Coal bunker',
  chapel: 'Chapel', larder: 'Larder', washroom: 'Washroom', forge: 'Forge', cells: 'Cells',
  gallery: 'Gallery', drain: 'Drain', switchroom: 'Switch room', tannery: 'Tannery', brewery: 'Brewery',
  dormitory: 'Dormitory', lockup: 'Lock-up', furnace: 'Furnace', icehouse: 'Ice house', loading: 'Loading bay',
  sorting: 'Sorting room', stables: 'Stables', kiln: 'Kiln', ossuary: 'Ossuary',
};

export const ITEM: Record<string, string> = {
  ladle: 'Bent ladle', cleaver: 'Rusty cleaver', shovel: "Stoker's shovel", fireaxe: 'Fire-door axe', halberd: 'Parade halberd',
  pot: 'Dented pot helm', lampcap: "Miner's lamp cap", colander: 'Ceremonial colander',
  vest: 'Padded vest', apron: 'Butcher’s apron', plate: 'Chipped breastplate', boilersuit: 'Riveted boiler suit',
  gloves: 'Rubber gloves', mitts: 'Oven mitts', gauntlets: 'Mismatched gauntlets', pickaxe: "Miner's pickaxe",
};

export const toolName = (uses: number): string => ITEM.pickaxe + ' (' + uses + (uses === 1 ? ' use left)' : ' uses left)');
export const foundName = (id: string): string => id === 'pickaxe' ? toolName(RULES.pickaxeUses) : ITEM[id]!;
export const searchText = {
  marks: { bare: 'Bare', ordinary: 'Ordinary', cluttered: 'Cluttered' },
  done: 'Searched', active: 'Searching', skill: 'Searching skill',
  odds: (p: number) => Math.round(p * 100) + '% chance of a find',
  action: 'Search room (' + RULES.searchTime + 's, ' + RULES.searchCost + ' stamina)',
};
export const fightHere = (enemies: string) => enemies + ' here. Choose a cleared room to retreat.';
export const noticedBeat = 'Spotted!';
export const scoutRisk = (skill: number): string => 'If enemies are here, they have a ' + Math.round(RULES.scoutNotice[skill] * 100) + '% chance to spot Mara and strike first.';
export const supplyCache = 'Quiet · supply cache';
export const mapHelp = 'Click a room to choose an order. Scroll to zoom and drag to pan.';
export const FOE: Record<string, [string, string]> = {
  rat: ['Tunnel rat', 'Tunnel rats'], squatter: ['Bunk squatter', 'Bunk squatters'], bat: ['Shaft bat', 'Shaft bats'],
  slime: ['Drain slime', 'Drain slimes'], armour: ['Rattling armour', 'Rattling armours'], imp: ['Steam imp', 'Steam imps'],
  hound: ['Furnace hound', 'Furnace hounds'], warden: ['Vault warden', 'Vault wardens'], gatekeeper: ['Gatekeeper', 'Gatekeepers'],
};
export const foes = (kind: string, n: number): string => (n === 1 ? 'a ' + FOE[kind]![0].toLowerCase() : n + ' ' + FOE[kind]![1].toLowerCase());

export const SLOT: Record<string, string> = { head: 'Head', body: 'Body', hands: 'Hands', weapon: 'Weapon' };
export const TITLE = ['', 'Scavenger', 'Scavenger', 'Tunnel hand', 'Tunnel hand', 'Delver', 'Delver', 'Deep delver', 'Deep delver', 'Floor breaker'];

export const REFUSAL: Record<Refusal, string> = {
  won: 'The floor is finished.',
  knockedOut: 'Mara is out cold.',
  unknownRoom: 'Nothing is known about that spot.',
  alreadyThere: 'Mara is already here.',
  noRoute: 'There is no cleared route to it yet.',
  sealed: 'It is walled off. Dig through first.',
  fightFirst: 'Finish the fight or retreat to a cleared room first.',
  committed: 'Mara is already stepping through the door.',
  alreadyCleared: 'This room is already cleared.',
  tooTired: 'Mara is exhausted. Rest at a camp first.',
  noPickaxe: 'Needs a pickaxe.',
  pickaxeBroken: 'Pickaxe broken (0 uses left).',
  notSealed: 'There is no wall to dig here.',
  notCleared: 'Clear the room first.',
  alreadySearched: 'Already searched.',
  searchUnderway: 'The search is underway.',
  searchStamina: 'Mara needs enough stamina for the walk and the search.',
  alreadyCamp: 'There is already a camp here.',
  noSupplies: 'Not enough supplies for a camp.',
  notInPack: 'That item is not in the pack.',
  busyFighting: 'Not in the middle of a fight.',
};

const level = (lo: number, hi: number): string => (lo === hi ? 'level ' + lo : 'level ' + lo + ' to ' + hi);

/** One log line per event. Returns null for events that are shown some other way. */
export function logLine(e: GameEvent, roomName: (id: number) => string): [string, '' | 'good' | 'bad' | 'gold'] | null {
  switch (e.type) {
    case 'enter': return [(e.blind ? 'Mara walks in blind: ' : 'Mara enters the ' + roomName(e.room) + ': ') + foes(e.kind, e.foes) + '.', e.blind ? 'bad' : ''];
    case 'hit': return ['Mara hits the ' + FOE[e.kind]![0].toLowerCase() + ' for ' + e.dmg + '.', ''];
    case 'kill': return ['Mara drops the ' + FOE[e.kind]![0].toLowerCase() + ' (' + e.dmg + '). +' + e.xp + ' experience.', 'good'];
    case 'hurt': return ['Mara takes ' + e.dmg + ' damage.', 'bad'];
    case 'clear': return [e.empty ? 'The ' + roomName(e.room) + ' is empty. Cleared.' : 'The ' + roomName(e.room) + ' is cleared.', 'good'];
    case 'loot': return ['Found: ' + foundName(e.item) + '.', 'gold'];
    case 'supplies': return ['Found ' + e.n + (e.n === 1 ? ' crate' : ' crates') + ' of supplies.', 'gold'];
    case 'levelup': return ['Level up. Mara is now level ' + e.level + '.', 'gold'];
    case 'scouted': return ['Scouted the ' + roomName(e.room) + ': ' + (e.foes ? foes(e.kind, e.foes) + ', about ' + level(e.lo, e.hi) : 'quiet, nothing moving') + '.', ''];
    case 'searched': return [e.found ? 'Mara finds something in the ' + roomName(e.room) + '.' : 'Mara searches the ' + roomName(e.room) + ' and finds nothing.', ''];
    case 'searchSkill': return ['Mara is getting better at searching. Finds are more likely.', 'gold'];
    case 'noticed': return ['Spotted at the door! The enemies pull Mara into the ' + roomName(e.room) + ' and strike first.', 'bad'];
    case 'pickaxeBroke': return [REFUSAL.pickaxeBroken, 'bad'];
    case 'scoutSkill': return ['Mara is getting better at scouting. Level guesses narrow.', 'gold'];
    case 'digStart': return ['Mara starts on the cracked wall.', ''];
    case 'dug': return ['The wall gives way. There is a room behind it.', 'gold'];
    case 'campBuilt': return ['Camp set up in the ' + roomName(e.room) + '. Mara can rest here.', 'good'];
    case 'retreat': return ['Mara backs out of the ' + roomName(e.room) + '. The enemies recover.', 'bad'];
    case 'exhausted': return ['Mara is exhausted: slow, weak, and every step hurts.', 'bad'];
    case 'ko': return ['Mara is knocked out.', 'bad'];
    case 'wake': return ['Mara comes round at the camp in the ' + roomName(e.room) + '.', ''];
    case 'win': return ['The Gatekeeper falls. The way down is open.', 'gold'];
  }
}
