import { type Item } from '../sim';
import { tierInk } from './itemCard';

// The pale rim and dark keyline stay distinct on both lit wood and dark stone.
const path = (shape:string, fill:string) => `<path d="${shape}" fill="${fill}" stroke="#211c23" stroke-width="1.5" stroke-linejoin="round"/>`;
const belt = path('M2 15q13-5 28-1v10q-13-3-28 2z','#985b39') +
  path('M11 13l11-1v13l-11 1z','#ffdc83') + path('M14 16l5-.5v6l-5 .5z','#50332b');

const silver='#cddeea', brass='#efbd63', leather='#9b643b';
const shaft=path('M2 28 22 4l3 2L6 31z',leather);
const helmet=(colour:string)=>path('M3 24v-5C3 1 26 0 28 18l2 5-6 1-2 5-4-1v-4z',colour);
const coat=(colour:string)=>path('m2 10 8-6 6 4 5-4 9 6-4 8-4-3v14H10V15l-4 3z',colour);
const glove=(colour:string)=>path('M7 27 4 15q1-5 5-1l2 2V6q1-4 4 0v5-7q2-3 4 0v7-5q3-3 4 1v6-3q3-3 4 1l-3 17z',colour);
const boot=(colour:string)=>path('M6 5h14l-1 13q2 2 9 4l1 6H4v-8z',colour)+path('M4 25h25v4H4z','#4f4245');
const jewel=(colour:string)=>path('m11 9 5-6 6 6-6 7z',colour);
const ring=path('M16 10a9 9 0 1 1-.1 0m0 5a4.5 4.5 0 1 0 .1 0',brass);
const pick=shaft+path('M7 6q11-8 20 3l3 10-7-9-5-1-10 1z',silver);
const cleaver=shaft+path('M11 15 20 2l10 5-11 16z',silver);
const halberd=shaft+path('m15 12 9-10 5-1-3 9-4 1 7 4-6 7-8-3 4-4z',silver);
const bottle=(colour:string)=>path('M12 3h8v9l7 10q3 7-4 7H9q-7 0-4-7l7-10z','#dee8dd')+
  path('M10 19h12l4 6-2 2H8l-2-2z',colour)+path('M11 2h10v4H11z',leather);
const pictures:Record<string,string>={
  pouch:path('M8 4h16l-4 7q10 9 7 16-11 6-23 0-1-7 8-16z','#d5a166')+path('M9 10h14v4H9z',brass),
  ladle:shaft+path('M17 14Q12 6 22 2q9-2 8 6t-13 6z',silver),cleaver,
  shovel:shaft+path('m12 13 5-8 11-3q4 10-4 17l-7-1z','#a6caca'),
  fireaxe:shaft+path('m13 6 9 1 4-4 5 12-9 6-4-8-6-2z','#e78154'),halberd,
  pot:helmet('#a8bed3')+path('M22 13h8v4h-8z',silver),
  lampcap:helmet('#d8aa56')+path('m19 10 7-1 1 7-7 1z','#fff5b7'),
  colander:helmet(silver)+path('M8 13h2v2H8zm6-4h2v2h-2zm5 5h2v2h-2z','#546571'),
  vest:coat('#c99965'),apron:coat('#7f969f')+path('M12 13h9v13h-9z','#f1e5ca'),
  plate:coat('#99adbc')+path('m10 10 11-1-1 10-5 3-5-4z',silver),
  boilersuit:coat('#5c91c1')+path('M10 19h12v4H10z',brass),
  gloves:glove('#e8bd58'),mitts:glove('#dc6759'),gauntlets:glove(silver),
  shield:path('m3 6 13-4 13 4-2 14q-3 7-11 10Q6 25 5 20z','#7ba2b7')+path('M13 7h6l-1 15-3 3z',silver),
  trousers:path('M7 3h18l2 26h-9l-2-15-2 15H5z','#8397af'),boots:boot(leather),belt,
  ring:ring+jewel('#83cabc'),pendant:path('m3 3 4 1 9 16L26 3l3 1-12 23z',brass)+path('m10 22 6-6 7 6-7 8z','#67bdbe'),
  health:bottle('#df695f'),tonic:bottle('#4cb6ae'),pickaxe:pick,
  ribbon:path('m7 2 8 3 3 13 7 11-9-3-5 4 1-13z','#db7b86'),
  paintedPot:helmet('#92b6a6')+path('M4 18h23v4H4z','#e8ba70'),showGloves:glove('#bb81ae'),
  bellBoots:boot('#867aac')+jewel(brass),sequinVest:coat('#56aaaf')+jewel('#f4e3a4'),crowdCleaver:cleaver,
  dareBuckle:belt+jewel('#b994ed'),encoreRing:ring+jewel('#bf91e3'),headlineHalberd:halberd,
  gildedPick:pick.replace(silver,brass),
};

export function floorIcon(item:Item|Pick<Item,'def'>,c?:import("../sim/catalog").Catalog) {
  const picture=pictures[c?.items[item.def]?.art??item.def];
  return `<svg class="floor-picture" viewBox="0 0 32 32" aria-hidden="true"><g>${picture}</g></svg>`;
}

export function tierLight(node:HTMLElement,tier:keyof typeof tierInk) {
  node.dataset.tier=tier;
  node.style.setProperty('--ink',tierInk[tier]);
  return '<span class="tier-light" aria-hidden="true"></span>';
}
