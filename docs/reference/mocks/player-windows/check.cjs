// Presses through the mock and saves pictures to /tmp/win/m-*.png.
const {chromium}=require('playwright');
(async()=>{
  const b=await chromium.launch();
  const p=await b.newPage({viewport:{width:1500,height:1040}});
  const errs=[];p.on('console',m=>{if(m.type()==='error')errs.push(m.text());});p.on('pageerror',e=>errs.push(String(e)));
  await p.goto('file://'+__dirname+'/index.html');
  const shot=n=>p.locator('#stage').screenshot({path:`/tmp/win/m-${n}.png`});
  await p.click('#p-side');await shot('pack-side');
  await p.click('#grid .it:has-text("Axe")');await p.click('[data-a="wear"]');
  await p.click('#grid .it:has-text("Belt")');await p.click('[data-a="wear"]');
  await p.click('#grid .it:has-text("Tonic")');await p.click('[data-a="wear"]');
  await p.click('#tray .it');await p.click('[data-a="take"]');await shot('pack-side-used');
  console.log('attack',await p.textContent('#n-atk'),'free',await p.textContent('#free'));
  await p.click('[data-pack="over"]');await shot('pack-over');
  await p.click('[data-tier="common"]');await p.waitForTimeout(400);await shot('gift-common');
  await p.click('[data-tier="legendary"]');await shot('gift-leg-1');await p.click('#crate');await shot('gift-leg-2');
  await p.click('[data-end="summary"]');await shot('end');await p.click('[data-act="look"]');await shot('end-look');
  await p.click('[data-size="phone"]');await p.click('[data-pack="side"]');await shot('ph-pack');
  await p.click('[data-showtab="worn"]');await shot('ph-worn');
  await p.click('[data-pack="over"]');await shot('ph-over');
  await p.click('[data-tier="common"]');await p.waitForTimeout(400);await shot('ph-gift');
  await p.click('[data-end="summary"]');await shot('ph-end');
  console.log('errors',errs.length,errs.slice(0,3));
  await b.close();
})();
