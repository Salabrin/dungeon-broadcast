import {expect,it} from 'vitest';
import {advance,createGame,issue,type State} from '../src/sim/proving';
import {barracks,boss,hall,items,level,pitch,type Point} from '../src/sim/provingFloor';
import {distance,nearest,route} from '../src/sim/provingPaths';
import {knownWays,sees,visible,patch,refresh} from '../src/sim/provingSight';

const press=(s:State,x:number,y:number)=>issue(s,{type:'press',to:{x,y}});
function stand(s:State,x:number,y:number,look:State['look']='right'){
  Object.assign(s.hero,{x,y});s.look=look;
  refresh(s);
}

it('starts with only the four doors crossed by the full walking file open',()=>{
  const s=createGame(1);
  expect(s.doors).toHaveLength(18);
  expect(s.doors.filter(d=>d.open).map(d=>d.y)).toEqual(Array(4).fill(-pitch));
  for(const d of s.doors){
    expect(d.open).toBe(s.patrols.some(p=>p.members[0].y===d.y&&
      p.left<d.x&&p.right+p.members.at(-1)!.x-p.left>d.x));
  }
});

it('stops rays at masonry, floors and the shut leaf, then only reveals visible patches',()=>{
  const s=createGame(1),behind={x:barracks+1,y:-1};
  expect(sees(s,behind)).toBe(false);
  expect(patch(s,behind)).toBe(0);
  expect(press(s,12.3,-1)).toBeNull();
  advance(s,2.6);
  expect(s.doors[0].open).toBe(false);
  expect(s.hero.x+s.hero.w/2).toBeCloseTo(12.3);
  advance(s,.7);
  expect(sees(s,behind)).toBe(false);
  advance(s,.1);
  expect(s.doors[0].open).toBe(true);
  expect(sees(s,behind)).toBe(true);
  expect(patch(s,behind)).toBe(2);
  expect(sees(s,{x:barracks+.05,y:-2.6})).toBe(false);
  expect(patch(s,{x:barracks+.05,y:-2.6})).toBe(0);
  stand(s,barracks+3,0);
  expect(sees(s,{x:barracks+3,y:-pitch-1})).toBe(false);
  expect(sees(s,{x:barracks+3,y:1})).toBe(false);
  stand(s,barracks+10,0);
  expect(patch(s,behind)).toBe(1);
});

it('holds the last direction, including ladder ends, and takes live changes by order',()=>{
  const s=createGame(1),p={x:1,y:-1.56};
  expect(sees(s,p)).toBe(false);
  expect(sees(s,{...p,x:2})).toBe(true);
  press(s,4,0);advance(s,2);
  expect(s.look).toBe('left');expect(sees(s,p)).toBe(true);
  issue(s,{type:'sight',reach:1,range:2,half:30});
  expect(sees(s,p)).toBe(false);expect(patch(s,p)).toBe(1);
  expect(sees(s,{x:3,y:-.6})).toBe(false);
  issue(s,{type:'sight',reach:3,range:14,half:60});
  stand(s,boss+10,0);
  press(s,boss+10,-1);
  advance(s,1);expect(s.look).toBe('up');
  press(s,boss+10,0);
  advance(s,1);expect(s.look).toBe('down');
});

it('cuts the planks only at ladder mouths',()=>{
  const s=createGame(1);
  for(const [x,y] of [[boss+80,-3*level],[hall+10,-level],[boss+10,0]]){
    stand(s,x,y,'down');
    expect(sees(s,{x,y:y+1})).toBe(true);
    stand(s,x+2,y,'down');
    expect(sees(s,{x:x+2,y:y+1})).toBe(false);
  }
});

it('keeps feet and crates on the far side of a plank out of sight',()=>{
  const s=createGame(1),i=items.findIndex(b=>b.y===-level);
  stand(s,hall+1,0);
  const squatter=s.enemies.find(e=>e.y===-level)!;
  expect(visible(s,squatter)).toBe(false);
  expect(s.knownItems[i]).toBe(false);
  stand(s,hall+1,-level);
  expect(visible(s,squatter)).toBe(true);
  expect(s.knownItems[i]).toBe(true);
  stand(s,hall+1,0);
  expect(visible(s,squatter)).toBe(false);
  expect(s.knownItems[i]).toBe(true);
});

it('a dark press stops at the nearest known foot and never opens a door by proximity',()=>{
  const s=createGame(2);
  press(s,hall,0);advance(s,20);
  expect(s.hero.x).toBeCloseTo(12.3-s.hero.w/2);
  expect(s.doors[0].open).toBe(false);
  expect(s.path).toHaveLength(0);
  expect(patch(s,s.hero)).toBeGreaterThan(0);
  press(s,12.3,-1);advance(s,.7);
  expect(s.doors[0].open).toBe(false);
  advance(s,.1);expect(s.doors[0].open).toBe(true);
  press(s,hall,0);advance(s,10);
  expect(s.hero.x).toBeLessThan(barracks+11);
  expect(s.hero.x).toBeGreaterThan(barracks);
});

it('opens from either side and remembers the last view when the desk cuts sight to zero',()=>{
  const s=createGame(1);
  stand(s,barracks+2,0,'left');
  expect(press(s,12.3,-1)).toBeNull();
  expect(s.path.at(-1)!.b.x).toBeCloseTo(12.3+s.hero.w/2);
  issue(s,{type:'sight',reach:0,range:0,half:60});
  advance(s,3);
  expect(s.doors[0]).toMatchObject({open:true,lastOpen:false});
  issue(s,{type:'sight',reach:3,range:14,half:60});
  expect(s.doors[0].lastOpen).toBe(true);
});

it('replays sight, remembered places and door orders exactly',()=>{
  function play(){
    const s=createGame(13);
    for(const x of [12.3,20,23.9,28,15]){
      press(s,x,0);advance(s,6);
    }
    return s;
  }
  const first=play();
  expect(first.doors.filter(d=>d.open)).toHaveLength(6);
  expect(first).toEqual(play());
});

it('will not route through a missing stretch even with both ends known',()=>{
  const s=createGame(1),goal={x:hall+35,y:0};
  stand(s,hall+1,0);stand(s,goal.x,0);stand(s,hall+1,0);
  const ways=knownWays(s);
  expect(distance(nearest(goal,ways)!,goal)).toBeLessThan(1e-7);
  expect(route(s.hero,goal,[],ways)).toBeNull();
  expect(press(s,goal.x,goal.y)).toBe('unreachable');
  expect(s.path).toHaveLength(0);
  expect(press(s,goal.x+50,0)).toBeNull();
  const edge=s.path.at(-1)!.b;
  expect(edge.x).toBeGreaterThan(hall+10);
  expect(edge.x).toBeLessThan(hall+15);
  expect(patch(s,edge)).toBeGreaterThan(0);
});

it('tests all four corners and centre, and ignores invisible guards and moving files when planning',()=>{
  const s=createGame(1);
  const eye=-s.hero.h*.8;
  expect(visible(s,{x:2,y:eye+.1,w:1,h:.2})).toBe(true);
  expect(visible(s,{x:1,y:eye+.1,w:1,h:.2})).toBe(false);
  expect(visible(s,{x:5,y:eye+4,w:12,h:8})).toBe(true);
  s.map.fill(2);
  for(const d of s.doors)d.open=true;
  stand(s,hall+1,0);
  const go=(p:Point)=>{expect(press(s,p.x,p.y)).toBeNull();return s.path;};
  expect(go({x:hall+35,y:0}).every(l=>l.kind==='floor')).toBe(true);
  const target={x:hall+55,y:0};
  expect(go(target).every(l=>l.kind==='floor')).toBe(true);
  stand(s,hall+33,0);
  expect(go(target).some(l=>l.kind==='ladder')).toBe(true);
});
