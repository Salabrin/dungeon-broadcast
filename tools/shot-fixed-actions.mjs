import assert from 'node:assert/strict';
import {frames} from './capture.mjs';
import {tsImport} from 'tsx/esm/api';
const {grant,observe}=await tsImport('../src/sim/index.ts',import.meta.url);
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));

// Compare the DOM centres with the world art, independently of the scene's projection.
async function measure(page,summary) {
  const readings=await page.evaluate(()=>{
    const s=window.__game.state(),center=id=>window.__game.roomPoint(id);
    const z=(center(1).x-center(0).x)/246;
    const map=document.querySelector('#map canvas').getBoundingClientRect();
    return Array.from(document.querySelectorAll('.map-action:not([hidden])'),el=>{
      const kind=el.dataset.action,id=Number(el.dataset.room),r=s.rooms[id],c=center(id);
      let x=c.x,y=c.y;
      if(el.hasAttribute('data-to')) {
        const dest=s.rooms[Number(el.dataset.to)],d=center(dest.id);
        const dx=Math.sign(dest.col-r.col),dy=Math.sign(dest.row-r.row);
        const wall=['cracked','wall'].includes(kind);
        const inset=wall || kind==='rubble'?25:0;
        x=(x+d.x)/2+((dy ? wall ? 46 : 88 : 0)-dx*inset-(dy && kind==='build'?38:0))*z;
        y=(y+d.y)/2+((dx ? wall ? -33 : kind==='rubble' ? 0 : 43 : 0)-dy*inset-(dx && kind==='build'?38:0))*z;
      } else if(kind==='search') {
        x+=({bare:22,ordinary:22,cluttered:22}[r.mark]-115)*z;
        y+=(r.mark==='bare'?58:20)*z;
      } else if(kind==='camp') y+=52*z;
      else {x+=(kind==='scout'?30:-30)*z;y-=6*z;}
      const box=el.getBoundingClientRect();
      return [kind,Math.hypot(box.x+box.width/2-map.x-x,box.y+box.height/2-map.y-y)];
    });
  });
  for(const [kind,error] of readings) {
    assert.ok(error<1,kind+' centre error '+error);
    summary.markerErrorPx[kind]=Math.max(summary.markerErrorPx[kind]??0,error);
  }
}

// Read what Chrome actually composited, including the Phaser canvas beneath the HTML.
async function patch(page,x,y,width,height) {
  const clip=await page.evaluate(({x,y,width,height})=>{
    const map=document.querySelector('#map canvas').getBoundingClientRect();
    const c=window.__game.roomPoint(1),z=(c.x-window.__game.roomPoint(0).x)/246;
    return {x:Math.round(map.x+c.x+(x-115)*z),y:Math.round(map.y+c.y+(67+y)*z),
      width:Math.ceil(width*z),height:Math.ceil(height*z)};
  },{x,y,width,height});
  const data=await page.screenshot({clip,encoding:'base64'});
  return page.evaluate(async data=>{
    const img=new Image();img.src='data:image/png;base64,'+data;await img.decode();
    const canvas=document.createElement('canvas');canvas.width=img.width;canvas.height=img.height;
    const ctx=canvas.getContext('2d');ctx.drawImage(img,0,0);
    return Array.from(new Uint32Array(ctx.getImageData(0,0,img.width,img.height).data.buffer));
  },data);
}
const changed=(a,b)=>a.reduce((sum,v,i)=>sum+Number(v!==b[i]),0);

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
  const snap=(p,name)=>p.screenshot({path:folder+'/'+name+'.png'});
  const room=structuredClone(base);room.rooms[1].mark='cluttered';room.rooms[1].opened=0;
  const item=grant(room,'ring');observe(room);
  const p=await open(room);
  await wait(550);
  await p.mouse.move(620,390);await p.mouse.wheel({deltaY:-380});await wait(300);
  await p.evaluate(()=>window.__game.select(2));await frames(p);
  summary.markerErrorPx={};
  await measure(p,summary);await snap(p,'17-fixed-room');
  const layer='.action-layer', maskPatch=()=>patch(p,54,-22,16,16);
  // Exercise the existing figure occlusion at a deliberate crossing. The resting marker
  // now clears Mara, so it cannot supply the overlap sample for this compositor check.
  const testMarker='.map-action[data-action=search] i';
  await p.$eval(testMarker,el=>{
    const z=(window.__game.roomPoint(1).x-window.__game.roomPoint(0).x)/246;
    el.style.translate=(39*z)+'px '+(32*z)+'px';
  });
  const behind=await maskPatch();
  await p.$eval(layer,e=>e.style.mask='none');
  const inFront=await maskPatch();
  await p.$eval(layer,e=>e.style.visibility='hidden');
  const figure=await maskPatch();
  await p.$eval(layer,e=>{e.style.removeProperty('visibility');e.style.removeProperty('mask');});
  const covered=behind.filter((v,i)=>v===figure[i] && v!==inFront[i]).length;
  assert.ok(covered>0 && changed(behind,figure)>0,'the figure covers only the overlapping part of the marker');
  summary.coveredMarkerPixels=covered;
  await p.$eval(testMarker,el=>el.style.removeProperty('translate'));
  await p.hover('.map-action[data-action=through]');await p.waitForSelector('.secondary:not([hidden])');
  await measure(p,summary);await p.mouse.move(3,3);await p.keyboard.press('Escape');
  const search='.map-action[data-action=search]';
  await p.click(search);await p.mouse.move(3,3);
  for(const dt of [.5,1.1,1]) {
    await p.evaluate(dt=>window.__game.advance(dt),dt);await frames(p);
    assert.equal(await p.$$eval('.map-action:not([hidden])',e=>e.length),1);
    await measure(p,summary);
    // Camera follow can move the viewport. All samples still hit the same world anchor.
    assert.equal(await p.$eval(search,el=>el.dataset.icon),'cross');
  }
  assert.equal(await p.evaluate(()=>window.__game.state().rooms[1].opened),2);
  await p.mouse.move(550,360);await p.mouse.wheel({deltaY:-1});await wait(150);
  const openPatch=()=>patch(p,34,-22,18,15), activePatch=()=>patch(p,95,-22,20,15);
  const opened=await openPatch(), moving=await activePatch();
  const bars=await patch(p,53,-88.8,30,18);
  // Compare opaque RGB in the GPU screenshot, independent of alpha byte.
  const colors=bars.map(v=>v & 0xffffff);
  assert.ok(colors.includes(0x8acf6f) && colors.includes(0x4ab6f0) && !colors.includes(0xc4cf62),'health and stamina only');
  await snap(p,'18-search-third-container');
  await p.evaluate(()=>window.__game.advance(.2));await frames(p);
  summary.shakingPixels=changed(moving,await activePatch());
  assert.ok(summary.shakingPixels>0,'the active container moved');
  assert.equal(changed(opened,await openPatch()),0,'the opened barrel stayed still');
  await measure(p,summary);
  await p.setViewport({width:390,height:844,hasTouch:true,isMobile:true});await wait(550);
  await measure(p,summary);await snap(p,'19-phone-search');
  await p.close();
  for(const reduced of [false,true]) {
    const v=await open(room);await wait(550);
    summary[reduced?'reducedPickup':'pickup']=await pickup(v,item.id,reduced,snap);
    await v.close();
  }
  const variants=structuredClone(base);
  variants.rooms[1].mark='bare';variants.rooms[1].opened=0;
  variants.rooms[4].sealed=false;variants.edges=variants.edges.filter(e=>e.b!==4);
  variants.edges.find(e=>e.b===2).barricade={attack:null};
  const v=await open(variants);await wait(550);await measure(v,summary);await v.close();
  variants.rooms[1].mark='ordinary';variants.act={type:'fight',t:0};
  const fight=await open(variants);await fight.evaluate(()=>window.__game.select(0));await frames(fight);
  await measure(fight,summary);await fight.close();
  assert.deepEqual(Object.keys(summary.markerErrorPx).sort(),
    ['build','camp','cracked','go','remove','retreat','rubble','scout','search','through','wall']);
}
