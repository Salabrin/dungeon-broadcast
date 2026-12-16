import {fixedFloor as createGame} from './capture.mjs';
import {openDoorFloor} from './capture.mjs';
import {searchSelector,edgeSelector,frames} from './capture.mjs';
import assert from 'node:assert/strict';
import {tsImport} from 'tsx/esm/api';
const {advance,issue,observe,neighbours,readLevel,check}=await tsImport('../src/sim/index.ts',import.meta.url);
const {FAMILY}=await tsImport('../src/sim/content.ts',import.meta.url);
const {equipBest,chooseCareful}=await tsImport('./botlib.ts',import.meta.url);
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));

function playedRooms(){
  const result={family:{},search:{},hunch:{}};
  for(let seed=1;seed<=12;seed++){
    const s=createGame(seed);
    while(!s.won && s.time<1800){
      if(s.act.type==='idle' || s.act.type==='rest'){
        const r=s.rooms[s.hero.at], family=FAMILY[r.name];
        if(family && !result.family[family]) result.family[family]=structuredClone(s);
        if(s.stats.cleared>=14 && !result.wide && s.rooms.filter(r=>r.scouted && r.memory.present).some(n=>Math.abs(r.col-n.col)<=1)) result.wide=structuredClone(s);
        if(!result.search[r.containers.length] && !check(s,{type:'search',room:r.id})){
          const copy=structuredClone(s);
          issue(copy,{type:'search',room:r.id});advance(copy,15);
          if(copy.rooms[r.id].searched) result.search[r.containers.length]=structuredClone(s);
        }
        for(const roll of r.containerChecks ?? []) {
          if(!roll.mark || result.hunch[roll.mark] || r.searched || r.openOrder?.includes(roll.index)) continue;
          const sample=structuredClone(s);advance(sample,4);
          if(sample.hero.at===r.id && sample.act.type!=='fight') result.hunch[roll.mark]=sample;
        }
        if(r.direction!==null && !result.hunch.direction) result.hunch.direction=structuredClone(s);
        if(!result.drop && r.containers.length===5 && !check(s,{type:'search',room:r.id})){
          const copy=structuredClone(s);issue(copy,{type:'search',room:r.id});
          for(let i=1;i<100;i++) {
            const loot=advance(copy,.1).find(e=>e.type==='loot');
            if(loot && !copy.rooms[r.id].searched){result.drop={s:structuredClone(s),seconds:i*.1,id:loot.id};break;}
          }
        }
        if(!result.crack && neighbours(s,r.id,true).some(n=>n.edge.kind==='wall' && !check(s,{type:'edge',from:r.id,to:n.room.id,method:'pickaxe'}))) result.crack=structuredClone(s);
        if(Object.keys(result.family).length===6 && [0,2,5].every(count=>result.search[count]) && Object.keys(result.hunch).length===3 && result.wide && result.drop && result.crack) return result;
        equipBest(s);chooseCareful(s,true,'tool');
      }
      advance(s,.5);
    }
  }
  throw Error('Missing played checkpoint '+JSON.stringify([Object.keys(result.family),Object.keys(result.search),Object.keys(result.hunch),!!result.wide,!!result.drop,!!result.crack]));
}

export async function inspectShow({open,folder,summary}){
  const states=playedRooms();
  async function ready(s){const p=await open(s);await wait(950);return p;}
  const shot=(p,key)=>p.screenshot({path:folder+'/show-'+key+'.png'});
  async function point(p,id,dx=0,dy=0){
    return p.evaluate(({id,dx,dy})=>{
      const game=window.__game, s=game.state(), c=game.roomPoint(id), other=s.rooms.find(r=>r.col!==s.rooms[id].col);
      const zoom=(game.roomPoint(other.id).x-c.x)/((other.col-s.rooms[id].col)*246);
      const map=document.querySelector('#map canvas').getBoundingClientRect();
      return {x:map.x+c.x+dx*zoom,y:map.y+c.y+dy*zoom};
    },{id,dx,dy});
  }
  async function search(p,s){
    await p.click(searchSelector(s));await frames(p);
    assert.ok(await p.evaluate(()=>['walk','search'].includes(window.__game.state().act.type)));
    await p.mouse.move(2,2);
  }
  const step=async(p,t)=>{await p.evaluate(t=>window.__game.advance(t),t);await wait(70);};
  const wide=await ready(states.wide);await shot(wide,'wide');await wide.close();
  for(const [family,s] of Object.entries(states.family)){
    const p=await ready(s), at=await point(p,s.hero.at,0,-41);
    await p.mouse.move(at.x,at.y);assert.equal(await p.$('.map-action'),null);
    await shot(p,'family-'+family);await p.close();
  }
  for(const [mark,s] of Object.entries(states.search)){
    const p=await ready(s);await shot(p,mark+'-before');await search(p,s);await step(p,15);
    assert.ok(await p.evaluate(()=>{const s=window.__game.state();return s.rooms[s.hero.at].searched;}));
    await wait(900);await shot(p,mark+'-after');await p.close();
  }
  const drop=await ready(states.drop.s);await search(drop,states.drop.s);await step(drop,states.drop.seconds);
  const dropping='.ground-item.hop:is([data-item="'+states.drop.id+'"],[data-members~="'+states.drop.id+'"])';
  await drop.$eval(dropping,el=>{const a=el.getAnimations()[0];a.pause();a.currentTime=a.effect.getTiming().duration*.34;});
  assert.ok(await drop.evaluate(()=>!window.__game.state().rooms[window.__game.state().hero.at].searched));
  await shot(drop,'mid-search-find');await drop.close();
  for(const [key,s] of Object.entries(states.hunch)){
    const p=await ready(s), r=s.rooms[s.hero.at];
    const clue=key==='direction'?'way':key==='worth'?'glint':'web';
    const selector='[data-thing^="clue-'+r.id+'-'+clue+'-"]';
    await p.hover(selector);await p.waitForSelector('.thing-name:not([hidden])');
    assert.equal(await p.$eval('.thing-name',e=>e.textContent),await p.$eval(selector,e=>e.ariaLabel));
    await shot(p,'hunch-'+key);await p.close();
  }
  const crack=await ready(states.crack);
  const edge=neighbours(states.crack,states.crack.hero.at,true).find(n=>n.edge.kind==='wall');
  const mark=edgeSelector(states.crack.hero.at,edge.room.id);
  await crack.hover(mark);await crack.waitForSelector('.thing-name:not([hidden])');
  assert.equal(await crack.$eval('.thing-name',e=>e.textContent),'Cracked wall');
  await shot(crack,'cracked-wall');await crack.click(mark);await step(crack,14);
  assert.equal(await crack.evaluate(id=>window.__game.state().rooms[id].sealed,edge.room.id),false);
  await crack.close();
  // Arrange three controlled sightings around a single junction to compare the
  // thresholds on the same screen. Each group is stationary during inspection.
  const s=openDoorFloor(1);s.edges.forEach(e=>delete e.obstacle);
  s.hero.at=1;s.hero.scoutSkill=1;s.hero.level=3;
  const spots=neighbours(s,1).filter(n=>!n.room.entrance).slice(0,3);
  assert.equal(spots.length,3);
  s.groups=s.groups.slice(0,3);
  spots.forEach(({room},i)=>{
    const group=s.groups[i], kind=['rat','bat','warden'][i];
    Object.assign(room,{scouted:true,knowledge:'scouted'});
    Object.assign(group,{at:room.id,from:room.id,foes:[{...group.foes[0],kind,level:i+2}],estimate:[2,4]});
  });
  observe(s);
  const levels=spots.map(({room},i)=>readLevel(s,room,s.groups[i].foes[0]));
  assert.ok(levels[0][0]===levels[0][1] && levels[1][0]<levels[1][1] && levels[2]===null);
  const plates=await ready(s);await shot(plates,'three-plates-and-neighbour');
  for(const [i,key] of ['read','range','unreadable'].entries()){
    await plates.hover('[data-thing="foe-'+spots[i].room.id+'-0"]');await frames(plates);
    const content=await plates.$eval('.thing-name',el=>el.textContent);
    assert.match(content,[/Tunnel rat/,/bat/i,/Vault warden/][i]);
    await shot(plates,'tooltip-'+key);
  }
  await plates.close();
  summary.show={wideSeed:states.wide.seed,wideTime:states.wide.time,families:Object.keys(states.family),searches:Object.keys(states.search),
    hunches:Object.keys(states.hunch),midSearch:states.drop.seconds,crackedClick:true,plateFixture:true};
}
