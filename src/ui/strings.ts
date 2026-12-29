import {enemyById,gameCatalog,roomById} from '../sim/catalog';
/** Every word the player reads. Kept in one table so the game can be translated later. */
import type { ViewerChange, ViewerReason } from '../sim/viewers';
import { roomView, type Room, RULES, type GameState, type GameEvent, type Refusal } from '../sim';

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

const familyName: Record<string,string> = {
  fire:'Furnace room', water:'Waterworks', stores:'Storeroom', living:'Living quarters',
  work:'Workroom', holding:'Holding room',
};

export function roomLabel(room: Room,c=gameCatalog) {
  const view=roomView(room,c);
  if (view.look==='dark') return ui.unknownRoom;
  const type=roomById(room.name,c);
  if(type&&type.name!==type.id)return type.name;
  if(room.height) return room.name[0].toUpperCase()+room.name.slice(1);
  if (view.look==='seen') return familyName[view.family] ?? ROOM[view.family] ?? ui.unknownRoom;
  return ROOM[room.name] ?? ui.room;
}

export const ITEM: Record<string, string> = {
  ribbon:'Ribbon', paintedPot:'Painted pot', showGloves:"Showman's gloves", bellBoots:'Bell boots',
  sequinVest:'Sequin vest', crowdCleaver:"Crowd's cleaver", dareBuckle:"Daredevil's buckle",
  encoreRing:'Encore ring', headlineHalberd:"Headliner's halberd", gildedPick:'Gilded pickaxe',
  pouch:'Side pouch', ladle: 'Bent ladle', cleaver: 'Rusty cleaver', shovel: "Stoker's shovel", fireaxe: 'Fire-door axe', halberd: 'Parade halberd',
  shield:'Hatch shield', trousers:'Patch trousers', boots:'Furnace boots', belt:'Utility belt', ring:'Runner’s ring', pendant:'Lookout pendant',
  health:'Health draught', tonic:'Stamina tonic',
  pot: 'Dented pot helm', lampcap: "Miner's lamp cap", colander: 'Ceremonial colander',
  vest: 'Padded vest', apron: 'Butcher’s apron', plate: 'Chipped breastplate', boilersuit: 'Riveted boiler suit',
  gloves: 'Rubber gloves', mitts: 'Oven mitts', gauntlets: 'Mismatched gauntlets', pickaxe: "Miner's pickaxe",
};

const shortItems: Record<string,string> = {
  ribbon:'Ribbon', paintedPot:'Pot', showGloves:'Gloves', bellBoots:'Boots', sequinVest:'Vest',
  crowdCleaver:'Cleaver', dareBuckle:'Buckle', encoreRing:'Encore', headlineHalberd:'Halberd', gildedPick:'Gilded pick',
  pouch:'Pouch', lampcap:'Lamp cap', fireaxe:'Axe', pot:'Helm', boilersuit:'Suit', health:'Heal', tonic:'Tonic',
};
export const itemName=(id:string,c=gameCatalog)=>c.items[id]?.name??ITEM[id]??id;
export const markup=(s:string)=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
export const shortName = (id: string,c=gameCatalog) => c.items[id]?.name??shortItems[id] ?? id[0]!.toUpperCase()+id.slice(1);
export const senses = {stack:(first:string,count:number)=>first+' · '+count+' items in pile', rustle:'Rustle', draught:'Draught', noRoom:'No room', retry:'Search the draught'};
export const toolName = (uses: number, id = 'pickaxe',c=gameCatalog): string => itemName(id,c) + ' (' + uses + (uses === 1 ? ' use left)' : ' uses left)');
export const foundName = (id: string,c=gameCatalog): string => id === 'pickaxe' ? toolName(c.items[id].uses!,id,c) : itemName(id,c);
export const ui = {
  openingDoor:'Opening',closingDoor:'Closing',
  health: 'Health', stamina: 'Stamina', experience: 'Experience', wearing: 'Wearing', pack: 'Pack', carried: 'Carried',
  portrait: 'Mara, wearing her current gear', hero: 'Mara',
  attack: 'Attack ', armour: ' · Armour ', level: 'Level ', nothing: 'Nothing', empty: 'Empty', wear: 'Wear',
  better: ', better', supplies: 'Supplies', scout: 'Scouting', tool: 'Tool', noneYet: 'None yet',
  rest: 'Resting at camp', waiting: 'Waiting', exhaustedWalk: 'Trudging, exhausted', walk: 'Walking', dig: 'Digging',
  settingCamp: 'Setting up camp', fighting: 'Fighting', knockedOut: 'Knocked out',
  time: 'Time ', room: 'Room', noSelection: 'No room selected', cracked: 'Cracked wall', digging: 'Digging…',
  detected: 'Unexplored', unknownDetail: 'Not scouted. Anything could be in there.', quiet: 'Quiet',
  camp: 'Camp', wayDown: 'The way down', unknownRoom: 'Unexplored room', behindWall: 'Something is behind it.',
  digThrough: 'Dig through', goBlind: 'Enter blind', enter: 'Enter', scoutAgain: 'Scout again', go: 'Go here',
  retreat: 'Retreat here', here: 'Mara is here.', noRoute: 'No cleared route to it yet.',
  unknownFacts: 'Scout from next door to identify what is here, or enter without scouting.',
  quietScout: 'Scouted: quiet. Nothing is moving in there.',
  campFacts: 'Cleared. There is a camp here: Mara recovers health and stamina while she waits in it.',
  clearFacts: 'Cleared. No camp, so Mara does not recover here.',
  resumed: 'Expedition resumed.',
  opening: (d='right')=>'Mara steps out of the lift into the Undercroft. The gate down is somewhere '+(d==='below'?'below':'to the '+d)+'.',
  digCost: 'Digging takes ' + RULES.digTime + ' seconds and ' + RULES.digCost + ' stamina.',
  scoutCost: 'Scout (' + RULES.scoutCost + ' stamina)', makeCamp: 'Make camp (' + RULES.campSupplies + ' supplies)',
  bonus: (atk?: number, def?: number) => atk ? 'attack +' + atk : 'armour +' + (def ?? 0),
  trip: (n: number) => n + (n === 1 ? ' room away, about ' : ' rooms away, about ') + n * RULES.walkCost + ' stamina to walk.',
  carriedSupplies: (n: number) => n + (n === 1 ? ' crate' : ' crates') + ' (a camp takes ' + RULES.campSupplies + ')',
  scoutingSkill: (n: number) => 'Skill ' + n + ' of ' + RULES.maxScoutSkill,
  estimate: (lo: number, hi: number) => 'About ' + level(lo, hi),
  scoutFacts: (kind: string, count: number, lo: number, hi: number, hero: number) =>
    'Scouted: ' + foes(kind, count) + ', about ' + level(lo, hi) + '. Mara is level ' + hero + '.',
  cleared: (n: number, total: number) => n + '/' + total + ' cleared',
  supplyGain: (n: number) => '+' + n + ' supplies',
};
export const searchText = {
  done: 'Searched', active: 'Searching', skill: 'Searching skill',
  odds: (p: number) => Math.round(p * 100) + '% chance of a find',
  resume: (opened:number,total:number) => 'Continue search · '+opened+'/'+total+' opened',
  action: 'Search room (' + RULES.searchTime + 's, ' + RULES.searchCost + ' stamina)',
};
export const fightHere = (enemies: string) => enemies + ' here. Choose a cleared room to retreat.';
export const failedLook="Look failed · Mara learned nothing.";
export const noticedBeat = 'Spotted!';
export const scoutRisk = (skill: number): string => 'If enemies are here, they have a ' + Math.round(RULES.scoutNotice[skill] * 100) + '% chance to spot Mara and strike first.';
export const supplyCache = 'Supply cache';
export const mapHelp = 'Tap the floor to walk. Press above Mara’s floor or use C for camp choices. Tap a thing to use it. Walking away ends work. Scroll to zoom and drag to pan.';
export const FOE: Record<string, [string, string]> = {
  rat: ['Tunnel rat', 'Tunnel rats'], squatter: ['Bunk squatter', 'Bunk squatters'], bat: ['Shaft bat', 'Shaft bats'],
  slime: ['Drain slime', 'Drain slimes'], armour: ['Rattling armour', 'Rattling armours'], imp: ['Steam imp', 'Steam imps'],
  hound: ['Furnace hound', 'Furnace hounds'], warden: ['Vault warden', 'Vault wardens'], gatekeeper: ['Gatekeeper', 'Gatekeepers'],
};
export function foeName(id:string,c=gameCatalog,plural=false){
  const name=enemyById(id,c)?.name;
  return name?name+(plural?'s':''):FOE[id]?.[plural?1:0]??id;
}
export const foes = (kind:string,n:number,c=gameCatalog) => (n===1?'a ':n+' ')+foeName(kind,c,n!==1).toLowerCase();

export const SLOT: Record<string, string> = { head: 'Head', body: 'Body', hands: 'Hands', weapon: 'Main hand', shield:'Off hand', neck:'Neck', legs:'Legs', feet:'Feet', belt:'Belt', ring1:'Ring', ring2:'Ring', draught:'Draught', tool:'Tool' };

export const REFUSAL: Record<Refusal, string> = {
  blockedStep:'Choose a free step.',highCeiling:'The ceiling is too high.',stunned:'Stunned.',
  nothingRunning: 'Mara is already waiting.',
  sharperSenses:'Needs sharper senses', invalidEdge:'This face cannot be opened.', wrongMethod:'That method will not open this obstacle.', needTool:'The matching tool is needed.',
  noFit:'There is no room for that footprint here.', wrongSlot:'That item does not go there.',
  outOfReach:'The item is out of reach.', notTwins:'Only matching gear or draughts combine.',
  atCap:'Already at its limit.', notDraught:'Choose a carried draught.', packInFight:'Only belt pockets are within reach in a fight.',
  toolBusy:'Mara is using the pickaxe.',
  won: 'The floor is finished.',
  knockedOut: 'Mara is out cold.',
  unknownRoom: 'Nothing is known about that spot.',
  alreadyThere: 'Mara is already here.',
  noRoute: 'There is no cleared route to it yet.',
  sealed: 'It is walled off. Dig through first.',
  fightFirst: 'Finish the fight or retreat to a cleared room first.',
  committed: 'Finish the current action first.',
  alreadyCleared: 'This room is already cleared.',
  tooTired: 'Mara needs more stamina. Rest at camp first.',
  noPickaxe: 'Needs a pickaxe.',
  pickaxeBroken: 'Pickaxe broken (0 uses left).',
  notSealed: 'There is no wall to dig here.',
  notCleared: 'Clear the room first.',
  alreadySearched: 'Already searched.',
  searchUnderway: 'The search is underway.',
  searchStamina: 'Mara needs enough stamina for the walk and the search.',
  campAtOpening: 'Move clear of the doorway or ladder first.',
  alreadyCamp: 'There is already a camp here.',
  noSupplies: 'Not enough supply crates.',
  notInPack: 'That item is not in the pack.',
  busyFighting: 'Not in the middle of a fight.',
};

export const campControl={
  rest:'Rest', noCamp:'No camp in this room.', make:ui.makeCamp, cancel:'Cancel'
};

const level = (lo: number, hi: number): string => (lo === hi ? 'level ' + lo : 'level ' + lo + ' to ' + hi);

export const hunchVerdict=(read:number,total:number)=>read?read+' of '+total+' read':'Nothing stands out';

// Alert lifetime is independent of the history colour. Map edges own live breaches.
type AlertPolicy = 'fight' | 'ko' | 'breach' | 'red' | 'plain' | 'history';
export const alertByEvent = {
  walkIn:'fight', joined:'fight', ko:'ko', attackStart:'breach', barricadeBroken:'red',
  coming:'plain', noticed:'plain', exhausted:'plain', toolBroke:'plain', retreat:'plain',
  // Gold lines and the arrival animation.
  passage:'plain', draught:'plain', alert:'plain', hunch:'plain', left:'plain', pouch:'plain',
  loot:'plain', supplies:'plain', levelup:'plain', searchSkill:'plain', scoutSkill:'plain',
  dug:'plain', win:'plain', gift:'plain',

  hurt:'history', hunchRoll:'history', hit:'history', kill:'history', enter:'history',
  clear:'history', wake:'history', fall:'history', patrolTurn:'history', lost:'history',
  barricadeBuilt:'history', barricadeRemoved:'history', wayBuilt:'history', edgeOpened:'history',
  drank:'history', scouted:'history', searched:'history', lookFailed:'history', digStart:'history',
  campBuilt:'history', viewers:'history', fightWon:'history', pickedUp:'history', crateOpened:'history',
  doorStop:'history', floorDrop:'history', rustle:'history', noRoom:'history',
} as const satisfies Record<GameEvent['type'] | 'gift', AlertPolicy>;

/** One log line per event. Returns null for events that are shown some other way. */
export function logLine(e: GameEvent, roomName: (id: number) => string,c=gameCatalog,fallKO=false): [string, '' | 'good' | 'bad' | 'gold'] | null {
  switch (e.type) {
    case 'viewers': case 'fightWon': case 'pickedUp': case 'crateOpened': return null;
    case 'doorStop': return null;
    case 'patrolTurn': return ['A patrol turns back at the '+(e.face ?? 'barricade')+' in '+roomName(e.room)+'.',''];
    case 'attackStart': return [walls.attack(roomName(e.room),e.face), 'bad'];
    case 'barricadeBroken': return ['The barricade at '+roomName(e.room)+' breaks.', 'bad'];
    case 'barricadeBuilt': return ['Mara secures the barricade.', 'good'];
    case 'barricadeRemoved': return ['Mara takes the barricade down.', ''];
    case 'wayBuilt': return ['Mara builds a ladder.', 'good'];
    case 'fall': {
      const who=e.kind?'The '+foeName(e.kind,c).toLowerCase():'Mara';
      return [who+(e.damage?' falls · −'+e.damage+' health':' lands safely')+
        (e.stun&&!fallKO?' · stunned '+e.stun+'s.':'.'), e.damage?'bad':''];
    }
    case 'edgeOpened': return ['The way is open.', 'good'];
    case 'floorDrop': case 'rustle': case 'noRoom': return null;
    case 'passage': return ['A hidden passage opens in the '+roomName(e.room)+'.','gold'];
    case 'draught': return ['Mara feels a draught. More Perception may reveal its source.','gold'];
    case 'walkIn': return ['An enemy catches Mara.', 'bad'];
    case 'alert': return ['The '+foeName(e.kind,c).toLowerCase()+' is starting to notice Mara.', 'gold'];
    case 'coming': return ['The '+foeName(e.kind,c).toLowerCase()+' is coming for Mara!', 'bad'];
    case 'lost': return ['The '+foeName(e.kind,c).toLowerCase()+' lost her trail.', ''];
    case 'joined': return ['Another group joins the fight!', 'bad'];
    case 'hunchRoll': return ['Hunch '+e.face+': '+(e.read?'read '+e.read+' of '+e.total:'nothing stands out'), e.read?'good':'bad'];
    case 'hunch': return [roomName(e.room) + ' · ' + living.thought[e.thought], 'gold'];
    case 'left': return ['No room. '+itemName(e.item,c)+' is on the floor here.', 'gold'];
    case 'drank': return ['Mara drinks the '+itemName(e.item,c)+'.','good'];
    case 'pouch': return ['Found a side pouch. Two more columns are open.','gold'];
    case 'enter': return [(e.blind ? 'Mara walks in blind: ' : 'Mara enters the ' + roomName(e.room) + ': ') + foes(e.kind,e.foes,c) + '.', e.blind ? 'bad' : ''];
    case 'hit': return ['Mara hits the ' + foeName(e.kind,c).toLowerCase() + ' for ' + e.dmg + '.', ''];
    case 'kill': return ['Mara drops the ' + foeName(e.kind,c).toLowerCase() + ' (' + e.dmg + ').' + (e.xp?' +' + e.xp + ' experience.':''), 'good'];
    case 'hurt': return ['Mara takes ' + e.dmg + ' damage.', 'bad'];
    case 'clear': return [e.empty ? 'The ' + roomName(e.room) + ' is empty. Cleared.' : 'The ' + roomName(e.room) + ' is cleared.', 'good'];
    case 'loot': return [foundName(e.item,c) + ' landed on the floor.', 'gold'];
    case 'supplies': return ['Found ' + e.n + (e.n === 1 ? ' crate' : ' crates') + ' of supplies.', 'gold'];
    case 'levelup': return ['Level up. Mara is now level ' + e.level + '.', 'gold'];
    case 'scouted': {
      const kinds=e.kinds;
      const seen=kinds?[...new Set(kinds)].map(k=>foes(k,kinds.filter(x=>x===k).length,c)).join(' and '):
        e.foes?foes(e.kind,e.foes,c):'quiet, nothing moving';
      return ['Scouted the ' + roomName(e.room) + ': ' + seen + '.', ''];
    }
    case 'searched': return [e.found ? 'Mara finds something in the ' + roomName(e.room) + '.' : 'Mara searches the ' + roomName(e.room) + ' and finds no loose loot.', ''];
    case 'searchSkill': return ['Mara is getting better at searching. Searches are quicker.', 'gold'];
    case 'lookFailed': return [failedLook, ''];
    case 'noticed': return ['Spotted at the door! The enemies will strike first when they reach Mara.', 'bad'];
    case 'toolBroke': return [(itemName(e.tool,c) ?? e.tool)+' broke on its last use.', 'bad'];
    case 'scoutSkill': return ['Mara is getting better at scouting. Level guesses narrow.', 'gold'];
    case 'digStart': return ['Mara starts on the cracked wall.', ''];
    case 'dug': return ['The wall gives way. There is a room behind it.', 'gold'];
    case 'campBuilt': return ['Camp set up in the ' + roomName(e.room) + '. Mara can rest here.', 'good'];
    case 'retreat': return ['Mara backs out of the ' + roomName(e.room) + '. The enemies recover.', 'bad'];
    case 'exhausted': return ['Mara is exhausted: slow, weak, and every step hurts.', 'bad'];
    case 'ko': return [fallKO?'The fall knocks Mara out.':'Mara is knocked out.', 'bad'];
    case 'wake': return ['Mara comes round at the camp in the ' + roomName(e.room) + '.', ''];
    case 'win': return ['The Gatekeeper falls. The way down is open.', 'gold'];
  }
}

export const devGiftText={group:'Gift',better:'Comes out better'};
export const provingText={
  title:'Proving floor',leave:'Back to game',help:'Press a floor, stair or ladder to walk. Drag to pan. Scroll to zoom.',
  entry:'Way in',barracks:'Barracks',hall:'Clan hall',warrens:'Warrens',boss:'Boss chamber',exit:'Way out',
  blocked:'Blocked',stamp:(build:string)=>'Prototype build '+build+' · Proving floor · No saving'
};
export const shellText = {
  hero:ui.hero, stop:'Stop', tired:'Tired', aiming:'Aiming · Press a wall or floor. Esc cancels.',
  menu:'Menu', history:'History', saving:'Progress is kept in this browser only.',
  time:'Time on this floor', close:'Close', resume:'Resume', testing:'TESTING', mark:'` Test',
  toggle:'Testing strip (backquote)', dismiss:'Dismiss', show:'Show me', gift:'A gift arrived from the audience.',
  sight:'Sight', armour:'Armour', scout:'Scouting skill',
  title: 'Dungeon Broadcast Prototype', floor: 'Floor 1: The Undercroft', speed: 'Game speed',
  pause: 'Pause', normal: '1×', double: '2×', fast: '4×', find: 'Follow Mara', fresh: 'New floor',
  won: 'Floor 1 cleared',
};
export const timedActivity=(name:string,seconds:number)=>name+' · '+seconds+'\u00a0s';
export const seedLabel = (seed:number) => 'Seed '+seed;
export function winText(state: GameState): string {
  const s = state.stats;
  const mins = Math.round(state.time / 60);
  return `Mara reached level ${state.hero.level} and cleared ${s.cleared} of ${state.rooms.length - 1} rooms in ${mins} minutes. She scouted ${s.scouted} ${s.scouted === 1 ? 'room' : 'rooms'}, walked into ${s.blind} blind, and was knocked out ${s.knockouts} ${s.knockouts === 1 ? 'time' : 'times'}. Floor 2 is not built yet.`;
}

export const living = {
  movement: 'Occupied', quiet: 'Quiet', remembered: 'Last seen', perception: ' · Sight ', intuition: 'Intuition',
  danger: 'The route crosses a room last seen occupied.',
  thought: {worth: 'Worth a search.', empty: 'Nothing here.', direction: 'Something good that way.'},
  arrow: (from: {col:number;row:number}, to: {col:number;row:number}) =>
    to.col > from.col ? '→' : to.col < from.col ? '←' : to.row > from.row ? '↓' : '↑',
};

export const numberText = {
  power:'Combat power', of:(value:number,max:number)=>value+' of '+max,
  formula:'3 × attack + 4 × armour + max health.',
  attack:'Base damage before fatigue or rolls.',
  armour:'Reduces damage from enemy hits.',
  sight:'Helps reveal hidden passages.',
  scouting:'Helps Mara judge enemy levels.',
  searching:'Searches cost less time and stamina.',
  intuition:'Raises the chance of a hunch.',
};

export const packText = {
  upgrade:'Higher main stat than equipped', turnMark:'↻', dragKey:'Drag',
  extraCells:'Additional cells',tap:'Tap / click',open:'Pack', worn:'Worn', gear:'Gear', statsTab:'Stats', storage:'Pack', floor:'On the floor here', empty:'Nothing left here',
  belt:'Pockets', beltLock:'belt', pocketLabel:(n:number)=>'Belt pocket '+n, locked:'Side pouch', needsBelt:'Needs a belt', bothHands:'Both hands full',
  free:(n:number)=>n+' free', compare:'If Mara wears it', unchanged:'Her stats stay the same.',
  off:'Comes off', one:'One-handed', two:'Two-handed', stack:'Stack', uses:'Uses left', health:'Health restored',
  tonic:'Stamina restored', pockets:'+2 belt pockets', stats:{atk:'Attack',def:'Armour',sight:'Perception',stamina:'Stamina'},
  family:{head:'Helm',body:'Body armour',hands:'Gloves',weapon:'Weapon',shield:'Shield',neck:'Necklace',ring1:'Ring',ring2:'Ring',
    legs:'Trousers',feet:'Boots',belt:'Belt',draught:'Draught',tool:'Tool',pouch:'Pack expansion'},
  controls:{drag:'move',turn:'turn held item',wear:'wear',takeOff:'take off',drink:'drink', pocket:'to belt',pickUp:'pick up'},
  floorHint:'Drop here to leave an item in this room.',
  controlsHelp:'Hover a thing to read it. Press it to choose what to do. Drag to move it.',
  select:'Press to choose what to do', touchHelp:'Press to choose what to do. Drag to move or switch tabs.',
  actions:{wear:'Wear',unpack:'Back to the pack',pocket:'Put in a pocket',drink:'Drink',leave:'Leave here',turn:'Turn',takeOff:'Take off',pickUp:'Pick up'},
  place:{pack:'In the pack',body:'Worn',floor:'On the floor',pocket:'In a pocket'},
  merged:'Combined twins.', mergedBonus:(n:number)=>'Merge bonus +'+n,
};

export const walls = {
  kind: {cracked:'Cracked wall', rubble:'Rubble', wall:'Solid wall', barricade:'Barricade', door:'Door', ladder:'Ladder'},
  kindName: (id:string):string => (walls.kind as Record<string,string>)[id] ?? id,
  method: (id:string) => ({hands:'Bare hands',build:'Barricade',remove:'Take down'}[id] ?? ITEM[id] ?? id),
  cost: (id:string,time:number,stamina:number) => [
    walls.method(id), time+' s', stamina ? stamina+' stamina' : '',
    id==='build' ? RULES.barricadeCost+' crate' : !['remove','hands'].includes(id) ? '1 use' : '',
  ].filter(Boolean).join(' · '),
  attackWarning:'Barricade under attack',
  warning:(face?:'door'|'hatch')=>face==='door'?'Door under attack':face==='hatch'?'Hatch under attack':'Barricade under attack',
  attack: (room:string,face?:'door'|'hatch') => walls.warning(face)+' — '+room,
  remaining: (seconds:number) => Math.ceil(seconds)+' s left',
  locate: 'Show on map', approach:'Stand beside it to work here.',
  working: (method:string,toWall:boolean) => method==='drop'?'Dropping':method==='ladder'?'Building a ladder':method==='build' ? 'Building barricade' : method==='remove' ? 'Taking down barricade' :
    toWall ? 'Knocking through' : 'Clearing rubble',
  direction:(x:number,y:number) => x<0 ? 'West' : x>0 ? 'East' : y<0 ? 'Above' : 'Below',
};

export const creatureCard = {
  chasing:'!', lost:'?', sees:(n:number)=>'Sees '+n+' steps',
  unknown:'Something is here', seen:'Seen through the opening', scout:'Scout this room to identify it.',
  behaviour:{sit:'Guards its room.',patrol:'Patrols a route between rooms.',hunt:'Follows sight and noise.'},
  health:'Health',attack:'Attack',xp:'Experience',compare:'Against Mara',
  low:'Below her level', even:'Around her level', high:'Above her level',
  hard:'Too hard to read. Raise Perception or scouting skill.', remembered:'Last scouted sighting.',
  draught:'Mara feels a draught through this wall.',
};

export const actionText = {
  through:'Go through', throughBlind:'Mara walks in without scouting.', search:'Search', camp:'Make camp', scout:'Scout', clear:'Clear rubble', knock:'Knock through',
  stop:'Stop',
  stopWalk:'Finish this crossing. Drop the rest.',
  stopSearch:'Only opened containers and finds stay.',
  stopJob:'Unfinished work is lost. No refund.',
  confirm:'Confirm', retreat:'Retreat', time:(s:number)=>Number(s.toFixed(1))+' s',
  cost:(s:number,st:number)=>actionText.time(s)+' · '+Number(st.toFixed(1))+' stamina',
  supply:(n:number)=>n+' supplies',
};

export const giftText = {
  tiers:{common:'Common',uncommon:'Uncommon',rare:'Rare',epic:'Epic',legendary:'Legendary'},
  earned:'Gift earned', waiting:'Arrives after the fight',
  atViewers:(count:number)=>'earned at '+count+' viewers',
  reached:(count:number)=>'Gift earned · reached '+count+' viewers',
  surgeMark:(mark:number)=>'surge +'+mark+'%',
  surgeEarned:(mark:number)=>'Gift earned · surge +'+mark+'%',
  next:'Next gift', surge:'Surge', gained:'viewers gained', crate:'crate', open:'Open',
  press:['Press the crate','Again','Once more'], skip:'Skip', close:'Continue', show:'Show it in her pack',
  why:(count:number,event?:string)=>[event,count.toLocaleString('en-US')+' viewers'].filter(Boolean).join(' · '),
  pack:'Placed in her pack', floor:'Her pack is full · Left by the crate', contents:'Audience gift',
};
export const surgeSeconds=(n:number)=>n+' s';
export const giftEffect:Record<string,string> = {
  ribbon:'Dead air starts after 20 seconds.', paintedPot:'The first fight against each kind gains 2% viewers.',
  showGloves:'The win-streak bonus rises to 1% viewers.', bellBoots:'Walking never counts as quiet.',
  sequinVest:'Winning a blind entry adds 5% viewers.', crowdCleaver:'A win above your level gains an extra 2%.',
  dareBuckle:'Close wins add 8% below a quarter health, or 16% below a tenth.',
  encoreRing:'Your first knock-out on this floor costs no viewers.',
  headlineHalberd:'Viewer changes of 5% or more are half again as large.',
  gildedPick:'Each wall opened with this tool gains 5% viewers.',
};
export const exhaustedLabel='Exhausted';
export const exhaustedHelp=`Exhausted · Half walking speed, −${RULES.exhaustedWalkHp} HP per room and half attack damage. Scout, search, dig and set up camp need stamina. Rest at an existing camp or drink a stamina tonic.`;
export const viewerText = {
  live:'Live', quiet:'Quiet', label:'Viewers', minute:'Last minute', trend:'Viewer count over five minutes',
  floorTrend:'Viewers this floor', history:'Recent changes', empty:'No changes yet.', end:'Final viewers', peak:'Peak', biggest:'Biggest changes',
};
const viewerReasons: Record<ViewerReason,string> = {
  win:'Fight won', gatekeeper:'Gatekeeper defeated', easyWin:'Outmatched enemy', blind:'blind entry',
  above:'one level above', farAbove:'two or more levels above', lowWin:'under 25% health',
  criticalWin:'under 10% health', streak:'win streak', firstKind:'First encounter',
  levelUp:'Level up', passage:'Hidden passage found', firstWall:'First wall knocked through',
  laterWall:'Wall knocked through', attack:'Hunter attacked a barricade', spotted:'Spotted while scouting',
  search:'Search turned up a find', ko:'Knocked out', retreat:'Retreated', lowRetreat:'Retreated under 25% health',
  quiet:'Quiet stretch', wallSpike:'Something stirs beyond the wall',
};
export function viewerReason(c: ViewerChange,catalog=gameCatalog) {
  const reason = c.reasons.map(r=>viewerReasons[r]).join(' · ');
  const name = c.kind && foeName(c.kind,catalog);
  return name ? reason + ' · ' + name : reason;
}

export const dropChoice=(damage:number,hp:number)=>'Drop · '+(damage>=hp?'knockout':damage?'hard fall':'short drop');
export const roomThings={
  floor:'Break floor',ceiling:'Break ceiling',hole:'Hole',up:'Build a way up',down:'Build a way down',
  stunned:'Stunned',
  crate:'Crate',barrel:'Barrel',sack:'Sack',locker:'Locker',camp:'Camp',gate:'Gate',
  bare:'Loose earth',rubble:'Rubble',cracked:'Cracked wall',wall:'Stone wall',door:'Doorway',
  progress:'Work progress',open:'Open',close:'Close',peep:'Peep', shutDoor:'Shut door',openDoor:'Open door',brokenDoor:'Broken door',
  shutHatch:'Shut hatch',openHatch:'Open hatch',brokenHatch:'Broken hatch',
  stairs:'Stairs',ladder:'Ladder',boarded:'Barricade',go:'Go in',scout:'Look first',build:'Board up',remove:'Take it down',
  needsPick:'needs a pickaxe'
};
