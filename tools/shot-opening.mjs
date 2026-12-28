import assert from 'node:assert/strict';
import {tsImport} from 'tsx/esm/api';
import {capture,fixedFloor,frames,shortBreath} from './capture.mjs';
const {updateViewers}=await tsImport('../src/sim/viewers.ts',import.meta.url);
const {grant,issue}=await tsImport('../src/sim/index.ts',import.meta.url);

function award(seed,count) {
  const s=fixedFloor(seed);
  s.time=95;
  s.viewers.count=s.viewers.peak=count;
  updateViewers(s,[{type:'levelup',level:2}],0,false);
  return s;
}
const old=award(4,129);
delete old.gifts.upgradeRng;
delete old.gifts.crates[0].realTier;
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const tiers={common:[129,1],uncommon:[149,1],rare:[249,2],epic:[499,3],legendary:[999,3]};
const root='.gift-opening[open]';

await capture('ui2-opening',20,{v:19,roomFix:2,state:old},async({open,folder,summary})=>{
  const shot=(p,name)=>p.screenshot({path:folder+'/'+name+'.png'});
  const phase=(p,name,tier)=>p.waitForSelector(root+'[data-phase="'+name+'"][data-tier="'+tier+'"]',{visible:true});
  const saved=p=>p.evaluate(()=>window.__game.state());
  async function inspect(tier,{phone=false,reduced=false,upgrade=false,full=false}={}) {
    const [count,n]=tiers[tier], s=award(upgrade?21:4,count);
    const tag=(phone?'phone-':'')+(reduced?'reduced-':'')+(upgrade?'upgrade-':'')+(full?'full-':'')+tier;
    const c=s.gifts.crates[0], real=upgrade?'legendary':tier;
    assert.equal(c.tier,tier);assert.equal(c.realTier,real);
    if(full) for(let i=0;i<36;i++) issue(s,{type:'pickUp',item:grant(s,'ring').id});
    const p=await open(s);
    if(phone) await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
    if(reduced) await p.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);
    if(upgrade){
      await p.reload({waitUntil:'domcontentloaded'});
      await p.waitForSelector('.map-crate');
      assert.deepEqual((await saved(p)).gifts,s.gifts);
    }
    const click=sel=>phone?p.tap(sel):p.click(sel);
    const map='.map-crate[data-tier="'+tier+'"]';
    await p.waitForSelector(map,{visible:true});await wait(400);
    assert.equal(await p.$eval(map,e=>e.ariaLabel.toLowerCase()),tier+' crate');
    if(upgrade) await shot(p,tag+'-map');
    await click(map);await phase(p,'wait',tier);
    const before=await saved(p);
    assert.equal(await p.$eval(root+' header div',e=>e.textContent),'Level up · '+c.cause.viewers.toLocaleString('en-US')+' viewers');
    if(full) assert.ok(await p.$$eval('#alerts,.ground-item',els=>els.every(el=>getComputedStyle(el).visibility==='hidden')));
    await shot(p,tag+'-wait');
    await p.mouse.click(8,8);await p.keyboard.press('Escape');
    for(let i=0;i<n;i++){
      assert.equal(await p.$eval('.gift-theatre span',e=>e.innerText),['Press the crate','Again','Once more'][i]);
      await click('.big-crate');
      if(i<n-1) {
        await phase(p,'wait',tier);await wait(200);
        if(tier==='legendary' && !phone && !reduced) await shot(p,tag+'-crack-'+(i+1));
      }
    }
    await phase(p,'breath',tier);
    assert.equal(await p.$eval('.gift-skip',e=>e.hidden),n===1);
    if(n>1) {
      await wait(230);
      await shot(p,tag+'-breath');
      assert.equal(await p.$eval(root,e=>e.dataset.phase),'breath');
    }
    if(upgrade){
      const ink=await p.$eval(root,e=>getComputedStyle(e).color);
      await phase(p,'breath',real);await wait(250);
      assert.notEqual(await p.$eval(root,e=>getComputedStyle(e).color),ink);
      assert.match(await p.$eval(root+' header',e=>e.innerText),/legendary/i);
      await shot(p,tag+'-turned');
    }
    if(real==='legendary'){
      await p.keyboard.press('Enter');await p.keyboard.press('Space');await p.mouse.click(12,12);
      await phase(p,'breath',real);
    }
    if(reduced) assert.equal(await p.$eval(root,e=>e.getAnimations({subtree:true}).length),0);
    await phase(p,'card',real);
    if(reduced){
      assert.equal(await p.$eval(root,e=>e.getAnimations({subtree:true}).filter(a=>a.transitionProperty!=='background-color').length),0);
      assert.equal(await p.$('.gift-sparks i'),null);
    }else if(!full){
      assert.ok(await p.$('.gift-sparks i'));
      if(real==='epic'||real==='legendary'){
        assert.ok(await p.$eval('#viewer-chip',e=>e.getAnimations().length));
        await wait(180);await shot(p,tag+'-burst');
      }
    }
    await wait(450);await shot(p,tag+'-card');
    assert.ok(await p.$eval('.gift-card',e=>{
      const box=e.getBoundingClientRect(), head=document.querySelector('.gift-stage header').getBoundingClientRect();
      return head.bottom<=box.top && head.top>=0 && box.bottom<=innerHeight && box.left>=0 && box.right<=innerWidth &&
        e.scrollWidth<=e.clientWidth && e.scrollHeight<=e.clientHeight &&
        [...e.querySelectorAll('button:not([hidden])')].every(b=>{
          const r=b.getBoundingClientRect();
          return r.bottom<=box.bottom && document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)===b;
        });
    }),tag+' fits');
    assert.deepEqual(await saved(p),before);
    const item=before.hero.items.at(-1);
    assert.equal(item.def,c.def);assert.equal(item.place.type,full?'floor':'pack');
    const shortcut=['rare','epic','legendary'].includes(real);
    assert.equal(await p.$eval('.gift-show',e=>!e.hidden),shortcut);
    if(shortcut && !upgrade && !reduced){
      await click('.gift-show');await p.waitForSelector('#inventory[open]');await frames(p);
      const sel=(full?'#floorStrip':'#items')+' .piece[data-item="'+item.id+'"]';
      assert.ok(await p.evaluate(sel=>document.activeElement.matches(sel),sel));
      assert.equal(await p.$eval('#itemCard strong',e=>e.innerText),await p.$eval('.gift-card strong',e=>e.textContent));
      assert.ok(await p.$eval(sel,tile=>{
        const b=tile.closest('.shape').getBoundingClientRect(), card=document.querySelector('#itemCard').getBoundingClientRect();
        return b.top>=0 && b.bottom<=innerHeight && (b.right<=card.left || b.left>=card.right || b.bottom<=card.top || b.top>=card.bottom);
      }),tag+' pack tooltip clears the gift');
      await shot(p,tag+'-pack');
    } else await click('.gift-continue');
    assert.equal(await p.$(root),null);
    if(upgrade) {
      await p.reload({waitUntil:'domcontentloaded'});await p.waitForSelector('#map canvas');
      const after=await saved(p);
      assert.deepEqual(after.hero.items,before.hero.items);
      assert.deepEqual(after.gifts,before.gifts);
      assert.equal(await p.$('.map-crate'),null);
    }
    await p.close();
    if(n===1) await shortBreath(open,s,folder+'/'+tag+'-breath.png');
  }
  for(const tier of Object.keys(tiers)) await inspect(tier);
  await inspect('epic',{upgrade:true});
  await inspect('legendary',{reduced:true});
  await inspect('legendary',{phone:true});
  await inspect('rare',{full:true});
  summary.checked='Five tiers, epic to legendary across reload, reduced motion, touch, pack and floor focus';
});
