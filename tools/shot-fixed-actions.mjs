import {boxes,five} from './capture.mjs';
import assert from 'node:assert/strict';
import {tsImport} from 'tsx/esm/api';
const {grant,observe}=await tsImport('../src/sim/index.ts',import.meta.url);
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));

async function pickup(page,id,reduced,snap) {
  if(reduced) await page.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);
  const selector='.ground-item[data-item="'+id+'"]';
  // Freeze the actual compositor animation on its first frame, independently of machine speed.
  await page.evaluate(()=>{
    const observer=new MutationObserver(()=>{
      const node=document.querySelector('.pickup-flight'), anim=node?.getAnimations()[0];
      if(anim){anim.pause();anim.currentTime=0;observer.disconnect();}
    });
    observer.observe(document.body,{childList:true});
  });
  await page.click(selector);
  await page.waitForSelector('.pickup-flight');
  const flight=await page.evaluate(({id,reduced})=>{
    const node=document.querySelector('.pickup-flight'), anim=node.getAnimations()[0];
    const pos=el=>{const r=el.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2];};
    const start=pos(node), end=pos(document.querySelector('#openPack'));
    const duration=anim.effect.getTiming().duration;
    anim.currentTime=duration/2;
    const mid=pos(node),opacity=+getComputedStyle(node).opacity;
    const carried=window.__game.state().hero.items.find(i=>i.id===id)?.place.type;
    if(reduced) return {duration,carried,stationary:Math.hypot(mid[0]-start[0],mid[1]-start[1]),opacity};
    anim.currentTime=duration-.01;
    const arrival=pos(node);anim.currentTime=duration/2;
    return {duration,carried,arcRise:(start[1]+end[1])/2-mid[1],xError:Math.abs(mid[0]-(start[0]+end[0])/2),
      endpointError:Math.hypot(arrival[0]-end[0],arrival[1]-end[1])};
  },{id,reduced});
  assert.equal(flight.carried,'pack');
  if(reduced){assert.equal(flight.stationary,0);assert.ok(Math.abs(flight.opacity-.5)<.01);}
  else {assert.equal(flight.duration,400);assert.ok(flight.arcRise>15 && flight.xError<1 && flight.endpointError<1);}
  await snap(page,reduced?'21-reduced-pickup':'20-pickup-flight');
  const pulse=await page.evaluate(async()=>{
    const a=document.querySelector('.pickup-flight').getAnimations()[0];
    a.finish();await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
    const pulse=document.querySelector('#openPack').getAnimations()[0];
    return pulse?.effect.getTiming().duration;
  });
  assert.ok(pulse>0);
  return flight;
}
export async function inspectFixedActions(open,base,folder,summary) {
  const room=structuredClone(base);boxes(room.rooms[1],[...five]);room.rooms[1].opened=0;
  const item=grant(room,'ring');observe(room);
  const snap=(p,name)=>p.screenshot({path:folder+'/'+name+'.png'});
  const p=await open(room);
  const marker='[data-thing="container-1-2"]';
  for(const wheel of [0,-320,480]){
    if(wheel){await p.mouse.move(610,340);await p.mouse.wheel({deltaY:wheel});await wait(150);}
    const error=await p.$eval(marker,el=>{
      const g=window.__game,s=g.state(),c=g.roomPoint(1),z=(g.roomPoint(1).x-g.roomPoint(0).x)/246;
      const b=el.getBoundingClientRect(),map=document.querySelector('#map').getBoundingClientRect();
      return Math.hypot(b.x+b.width/2-map.x-c.x-(27+22*s.rooms[1].containerSteps[2]-115)*z,
        b.y+b.height/2-map.y-c.y-52*z);
    });assert.ok(error<1);summary.maxContainerError=Math.max(summary.maxContainerError??0,error);
  }
  await snap(p,'fixed-targets');await p.close();
  for(const reduced of [false,true]) {
    const v=await open(room);await wait(550);
    summary[reduced?'reducedPickup':'pickup']=await pickup(v,item.id,reduced,snap);
    await v.close();
  }
}
