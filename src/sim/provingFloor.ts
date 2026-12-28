// P1.19. Steps right and down, with y=0 at the entrance sill.
// Edit the dimensions and placements here. Ways meet surfaces at their actual ends.
export type Area='entry'|'barracks'|'hall'|'warrens'|'boss'|'exit';
export type Point={x:number;y:number};
export type Space=Point & {area:Area;w:number;h:number};
export type Kind='floor'|'platform'|'bridge'|'ledge'|'door'|'stairs'|'ladder'|'hatch';
export type Line={kind:Kind;a:Point;b:Point;lanes?:1};
export const hatchWidth=1.1,doorHeight=2.2;
export const level=2.7, wall=.6, pitch=level+wall, cell=11+wall;
export const barracks=12+wall, hall=barracks+5*cell, boss=hall+70+wall, exit=boss+90+wall;
export const chain={x:boss+45,y:pitch,radius:20};
export const start={x:5,y:0};
export const spaces:Space[]=[], lines:Line[]=[];
function line(kind:Kind,x:number,y:number,to:number,down=y){
  lines.push({kind,a:{x,y},b:{x:to,y:down},...(kind==='door'?{lanes:1 as const}:{})});
}
function room(area:Area,x:number,y:number,w:number,h=level){
  spaces.push({area,x,y:y-h,w,h});
  line('floor',x,y,x+w);
}
const door=(x:number,y=0)=>line('door',x-wall,y,x);
const hatch=(x:number,y:number)=>{
  line('hatch',x,y,x,y+wall);
  line('ladder',x,y+wall,x,y+pitch);
};

room('entry',0,0,12);
door(barracks);
for(let row=0;row<3;row++)for(let col=0;col<5;col++){
  const x=barracks+col*cell,y=-row*pitch;
  room('barracks',x,y,11);
  if(col)door(x,y);
}
for(const offset of [cell+7,3*cell+4])hatch(barracks+offset,-pitch);
for(const offset of [6,2*cell+8,4*cell+5])hatch(barracks+offset,-2*pitch);

door(hall);
room('hall',hall,0,70,4*level);
for(const side of [1,-1]){
  const x=(n:number)=>hall+(side===1?n:70-n);
  line('platform',x(0),-level,x(16));
  line('platform',x(0),-2*level,x(12));
  line('stairs',x(16),-level,x(22),0);
  line('ladder',x(10),-2*level,x(10),-level);
  line('ladder',x(11),-3*level,x(11),-2*level);
}
line('bridge',hall+10,-3*level,hall+60);
room('warrens',barracks,pitch,hall-wall-barracks);
room('warrens',hall,pitch,70);
door(hall,pitch);
hatch(barracks+2*cell+3,0);
hatch(hall+35,0);
door(boss);
door(boss,pitch);
room('boss',boss,pitch,90,6*level+pitch);
line('ledge',boss,0,boss+16);
line('ledge',boss+74,0,boss+90);
line('stairs',boss+16,0,boss+23,pitch);
line('stairs',boss+74,0,boss+67,pitch);
line('bridge',boss+8,-3*level,boss+82);
for(const x of [boss+10,boss+80])line('ladder',x,-3*level,x,0);
door(exit);
room('exit',exit,0,12);

export const sizes={
  mara:[.85,1.95],squatter:[.65,1.15],armour:[.85,1.6],rat:[1.3,.52],
  slime:[1.25,.82],bat:[1.1,.44],gatekeeper:[5,6]
} as const;
export type Look=keyof typeof sizes;
type Party=Point & {look:Look;count:number;end?:number};
export const parties:Party[]=[];
function group(look:Look,count:number,x:number,y:number,end?:number){
  parties.push({look,count,x,y,end});
}
// Keep both the low bypass and the high gallery open without combat.
// x and end are the limits for the leftmost member, in either direction.
for(const col of [0,1,2,3,4])group('squatter',2,barracks+col*cell+2,-2*pitch);
for(const offset of [2,4,52])group('armour',1,barracks+offset,-pitch);
group('armour',2,barracks+9,-pitch,barracks+47);
group('squatter',3,hall+39,0);
group('squatter',3,hall+24,0,hall+30);
group('squatter',2,hall+6,-level);
group('squatter',2,hall+64,-2*level);
group('armour',2,hall+16,-3*level,hall+52);
group('slime',2,barracks+2,pitch);
group('rat',3,barracks+7,pitch,barracks+21);
group('gatekeeper',1,chain.x-chain.radius,pitch,chain.x+chain.radius);
group('armour',2,boss+71,pitch,boss+86);
export const orbits=[
  {x:boss+27,y:-13,r:2.4},{x:boss+62,y:-13,r:2.5}
];
export const items=[
  {look:'crate',x:barracks+2,y:0},{look:'health',x:barracks+3,y:0},
  {look:'cleaver',x:barracks+4,y:0},{look:'crate',x:hall+3,y:-level},
  {look:'crate',x:hall+4,y:-level},{look:'shield',x:hall+12,y:pitch},
  {look:'crate',x:boss+3,y:0},{look:'health',x:boss+4,y:0}
].map(p=>({...p,w:.85,h:.85}));

// Solid masonry around spaces, cut by the through ways. Interior platforms
// and ledges carry feet on their top face and leave room to walk underneath.
export const solids:(Point & {w:number;h:number})[]=[];
for(const r of spaces){
  for(const x of [r.x-wall,r.x+r.w]){
    let y=r.y;
    for(const door of lines.filter(l=>l.kind==='door'&&Math.abs(l.a.x-x)<1e-8&&
      l.a.y>r.y&&l.a.y<=r.y+r.h+1e-8).sort((a,b)=>a.a.y-b.a.y)){
      solids.push({x,y,w:wall,h:door.a.y-doorHeight-y});
      y=door.a.y;
    }
    if(r.y+r.h>y+1e-8)solids.push({x,y,w:wall,h:r.y+r.h-y});
  }
  for(const y of [r.y-wall,r.y+r.h]){
    let x=r.x-wall;
    for(const hatch of lines.filter(l=>l.kind==='hatch'&&Math.abs(l.a.y-y)<1e-8&&
      l.a.x>r.x&&l.a.x<r.x+r.w).sort((a,b)=>a.a.x-b.a.x)){
      solids.push({x,y,w:hatch.a.x-hatchWidth/2-x,h:wall});
      x=hatch.a.x+hatchWidth/2;
    }
    solids.push({x,y,w:r.x+r.w+wall-x,h:wall});
  }
}

// A place marks the centre of the feet. Leave half a body at blind ends.
for(const l of lines){
  if(l.a.y!==l.b.y||l.kind==='door')continue;
  for(const p of [l.a,l.b]){
    const side=Math.sign(p.x-(l.a===p?l.b:l.a).x);
    if(solids.some(r=>p.y>r.y+1e-8&&p.y<=r.y+r.h+1e-8&&
      Math.abs(p.x-(side>0?r.x:r.x+r.w))<1e-8))p.x-=side*sizes.mara[0]/2;
  }
}
