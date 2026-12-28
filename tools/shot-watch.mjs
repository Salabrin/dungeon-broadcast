import assert from 'node:assert/strict';
import {setTimeout as wait} from 'node:timers/promises';
import {tsImport} from 'tsx/esm/api';
import {capture,showStrip,frames} from './capture.mjs';
const {createGame,grant,issue}=await tsImport('../src/sim/index.ts',import.meta.url);

// Count actual level-plate ink columns in a room on the composited screenshot.
// The background colour is specific to the plates, even at whole-floor scale.
async function plates(p,image,id){
  return p.evaluate(async({image,id})=>{
    const img=new Image();
    img.src='data:image/png;base64,'+image;await img.decode();
    const canvas=document.createElement('canvas');
    canvas.width=img.width;canvas.height=img.height;
    const ctx=canvas.getContext('2d');ctx.drawImage(img,0,0);
    const map=document.querySelector('#map canvas').getBoundingClientRect();
    const z=+document.querySelector('#map').style.getPropertyValue('--map-zoom');
    const r=window.__game.state().rooms[id],c=window.__game.roomPoint(id);
    const w=Math.round((r.wallSteps.right*30.75-16)*z),h=Math.round((83*r.height-16)*z);
    const {data}=ctx.getImageData(map.x+c.x-w/2,map.y+c.y-h/2,w,h);
    const spans=[];
    for(let x=0;x<w;x++){
      let ink=0;
      for(let i=x*4;i<data.length;i+=4*w)if(data[i]===16&&data[i+1]===21&&data[i+2]===28)ink++;
      if(ink<3*z)continue;
      if(!spans.length||x>spans.at(-1).end+3)spans.push({start:x,end:x});
      else spans.at(-1).end=x;
    }
    return spans.filter(s=>s.end-s.start>8*z);
  },{image:Buffer.from(image).toString('base64'),id});
}

await capture('p118-watch',19,{v:18,state:createGame(1)},async({open,folder,summary})=>{
  let p=await open(createGame(13));
  const snap=async name=>{
    await p.mouse.move(1,1);await frames(p);
    return p.screenshot({path:folder+'/'+name+'.png'});
  };
  const switches=async(fog,free)=>assert.deepEqual(await p.$$eval('.watch [aria-pressed]',
    els=>els.map(e=>e.getAttribute('aria-pressed'))),[String(fog),String(free)]);
  const camera=()=>p.evaluate(()=>{
    const {x,y}=window.__game.roomPoint(0),{width:w,height:h}=document.querySelector('#map canvas');
    return {x,y,w,h,z:+document.querySelector('#map').style.getPropertyValue('--map-zoom')};
  });
  async function fitted(){
    const {x,y,w,h,z}=await camera();
    const {width,depth}=await p.evaluate(()=>window.__game.state().building);
    const floorW=width*30.75-16,floorH=depth*83-16;
    assert.ok(Math.abs(z-Math.min(w/(floorW+96),h/(floorH+96)))<.001);
    assert.ok(Math.abs(x+(floorW-353)*z/2-w/2)<1 && Math.abs(y+(floorH/2-241)*z-h/2)<1,'floor centred');
  }
  const state=()=>p.evaluate(()=>JSON.stringify(window.__game.state()));
  const known=()=>p.evaluate(()=>window.__game.state().rooms.filter(r=>r.knowledge!=='unknown').map(r=>r.id));
  const key=async k=>{await p.keyboard.press(k);await frames(p);};
  const click=async s=>{await p.click(s);await frames(p);};
  const buttons=()=>p.$$eval(':is(#session,#side,#strip) button:not([hidden])',buttons=>buttons.map(b=>{
    const r=b.getBoundingClientRect();
    if(r.left<0||r.right>innerWidth||r.bottom>innerHeight||!b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))
      throw Error('Unreachable '+b.outerHTML);
    return b.id||b.dataset.speed;
  }));
  await showStrip(p);
  await switches(true,false);
  assert.deepEqual(await p.$$eval('#strip #dev + .watch button',els=>els.map(b=>b.title)),
    ['Fog (F)','Free camera (V)','Whole floor (Home)']);
  summary.buttons=await buttons();
  await snap('01-normal');
  await p.setViewport({width:390,height:844});await wait(400);
  assert.deepEqual(await buttons(),summary.buttons);
  await snap('02-phone');
  await p.setViewport({width:1440,height:900});await wait(400);
  await click('#whole');await key('Home');await fitted();
  const original=await state(),rooms=await known();
  const containers=()=>p.$$eval('[data-thing^="container-"]',els=>els.map(e=>e.dataset.thing).sort());
  const visible=await containers();
  const side=await p.$eval('#side',el=>el.textContent);
  const before=await snap('03-fog');
  await click('#fog');await click('#whole');await fitted();await switches(false,false);
  assert.deepEqual(await containers(),visible);
  assert.equal(await p.$eval('#side',el=>el.textContent),side);
  const far=await p.evaluate(()=>{
    const b=document.querySelector('#map canvas').getBoundingClientRect(),c=window.__game.roomPoint(20);
    return {x:b.x+c.x,y:b.y+c.y};
  });
  await p.mouse.move(far.x,far.y);await frames(p);
  assert.ok(await p.$eval('.thing-name',el=>el.hidden));
  await p.mouse.click(far.x,far.y);await frames(p);
  assert.equal(await p.$('[data-thing^="foe-20-"]'),null);
  const full=await snap('04-whole');
  assert.notEqual(Buffer.compare(before,full),0);
  assert.equal(await state(),original);
  await key('f');await switches(true,false);
  const after=await snap('05-restored');
  assert.equal(Buffer.compare(before,after),0,'same paused picture');
  assert.deepEqual(await known(),rooms);assert.equal(await state(),original);
  await key('f');await key('v');await switches(false,true);
  const fitOrigin=await camera();
  await hold('ArrowRight',300);
  summary.fitPan=fitOrigin.x-(await camera()).x;
  assert.ok(summary.fitPan>140&&summary.fitPan<330);
  await key('Home');await fitted();
  const fixed=await camera();
  const positions=()=>p.evaluate(()=>window.__game.state().groups.map(g=>g.at));
  const start=await positions();
  const runTo=async time=>{
    await click('[data-speed="4"]');
    await p.waitForFunction(t=>{
      if(window.__game.state().time<t-.01)return false;
      window.__game.setSpeed(0);return true;
    },{timeout:45000},time);
    await frames(p);
    assert.deepEqual(await camera(),fixed);
    assert.deepEqual(await known(),rooms);
    const now=await positions();
    const moved=now.filter((at,i)=>at!==start[i]).length;
    assert.ok(moved>0);
    const image=await snap('live-'+time);
    assert.ok(!start.includes(6)&&now.includes(6),'patrol entered empty shaft');
    assert.equal((await plates(p,full,6)).length,0);
    const ink=await plates(p,image,6);
    assert.ok(ink.length>0,'new plate drawn in shaft');
    return {moved,ink};
  };
  summary.after40GameSeconds=await runTo(40);
  summary.after40SecondsAt4x=await runTo(160);
  await p.close();

  // Two single-member patrols in the generated floor, after both have landed.
  p=await open(createGame(13));await showStrip(p);
  await click('#free');await click('#fog');await click('#whole');
  await p.evaluate(()=>window.__game.advance(143));
  const zoomIn=async id=>{
    const b=await (await p.$('#map canvas')).boundingBox();
    const c=await p.evaluate(id=>window.__game.roomPoint(id),id);
    await p.mouse.move(b.x+c.x,b.y+c.y);await p.mouse.wheel({deltaY:-1400});
    await wait(250);await frames(p);
    assert.equal((await camera()).z,1.6);
  };
  await zoomIn(4);
  assert.equal((await positions()).filter(id=>id===4).length,2);
  const pair=await snap('06-patrols');
  const spans=await plates(p,pair,4);
  summary.patrols=spans;
  assert.equal(spans.length,2);
  assert.ok(spans[1].start-spans[0].end>10,'plates drawn apart');
  const heads=await p.$$eval('[data-thing^="foe-4-"]',els=>els.map(e=>e.getBoundingClientRect().x));
  assert.equal(heads.length,2);assert.ok(Math.abs(heads[1]-heads[0])>45);
  await p.close();

  async function hold(k,ms){
    await p.keyboard.down(k);await wait(ms);await p.keyboard.up(k);await frames(p);
  }
  for(const free of [true,false]){
    p=await open(createGame(13));await showStrip(p);
    await click('#fog');
    if(free)await click('#free');
    await zoomIn(0);
    await click('#find');await wait(1800);
    const origin=await camera();
    await hold('ArrowRight',300);
    const offset=await camera();
    const travel=origin.x-offset.x;
    assert.ok(travel>140&&travel<330,'held key pans at screen speed');
    await wait(250);assert.deepEqual(await camera(),offset,'stopped on release');
    const map=await (await p.$('#map canvas')).boundingBox();
    // Step 11 must stay inside the normal follow bounds with the full-width canvas.
    await p.mouse.click(map.x+offset.x+140.75*offset.z,map.y+offset.y+32*offset.z);
    await frames(p);
    assert.deepEqual(await p.evaluate(()=>{const a=window.__game.state().act;return [a.type,a.targetStep];}),['walk',11]);
    await click('[data-speed="1"]');await wait(2050);await click('[data-speed="0"]');
    assert.ok(await p.evaluate(()=>window.__game.state().hero.step>6));
    const end=await camera();
    summary[free?'free':'follow']={travel,return:end.x-offset.x};
    await snap(free?'07-free-walk':'09-follow-walk');
    if(free){
      assert.deepEqual(end,offset);
      await click('#find');await switches(false,true);
      const h=await p.evaluate(()=>window.__game.heroPoint());
      assert.ok(Math.abs(h.x-end.w/2)<1 && Math.abs(h.y-45*end.z-end.h/2)<1);
      await snap('08-find');
      for(const [k,axis,sign] of [['d','x',-1],['a','x',1],['s','y',-1],['w','y',1]]){
        const a=await camera();await hold(k,130);
        assert.ok(((await camera())[axis]-a[axis])*sign>35,k);
      }
    }else{
      assert.ok(end.x-offset.x>120);
      const h=await p.evaluate(()=>window.__game.heroPoint());
      assert.ok(Math.abs(h.x-end.w/2)<12,'normal follow returns to Mara');
    }
    if(free)await p.close();
  }
  const saved=()=>p.evaluate(()=>localStorage.getItem('dungeon-broadcast-save-v1'));
  const raw=await saved();
  // Let the last few pixels of the follow tween finish before measuring modal input.
  await wait(1200);
  const idle=await camera();
  await click('#openPack');
  await p.waitForSelector('#inventory[open]');
  await key('f');await key('v');await key('Home');await hold('ArrowRight',200);
  await switches(false,false);await key('Escape');
  await p.waitForSelector('#inventory',{hidden:true});
  assert.ok(Math.abs((await camera()).x-idle.x)<5);
  await click('#dev');await p.waitForSelector('#workbench[open]');
  await key('f');await key('v');await key('Home');await hold('d',160);
  await switches(false,false);assert.ok(Math.abs((await camera()).x-idle.x)<5);
  await click('#reveal');await click('#play');await click('[data-speed="0"]');
  await switches(false,true);await fitted();await wait(500);await fitted();await snap('10-tuned');
  await key('f');await key('v');await switches(true,false);
  await click('.wb-leave');await click('#exit');
  await switches(false,false);assert.equal(await saved(),raw);
  await snap('11-return');
  await click('#dev');await click('#play');await click('[data-speed="0"]');
  await switches(false,true);
  await p.reload({waitUntil:'domcontentloaded'});
  await p.waitForSelector('.wb-leave');await switches(true,false);
  assert.equal(await saved(),raw);
  await p.close();

  const equipped=createGame(13);
  assert.equal(issue(equipped,{type:'pickUp',item:grant(equipped,'pickaxe').id}),null);
  p=await open(equipped);await showStrip(p);await p.setViewport({width:390,height:844});await wait(400);
  assert.deepEqual(await buttons(),[...summary.buttons.slice(0,5),'pickaxe',...summary.buttons.slice(5)]);
  await snap('12-phone-pick');await p.close();
});
