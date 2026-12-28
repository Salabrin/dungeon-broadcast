// Opens each tier in the mock and saves pictures to /tmp/win/g-*.png.
const {chromium}=require('playwright');
(async()=>{
  const b=await chromium.launch();
  const p=await b.newPage({viewport:{width:1500,height:1040}});
  const errs=[];p.on('console',m=>{if(m.type()==='error')errs.push(m.text());});p.on('pageerror',e=>errs.push(String(e)));
  await p.goto('file://'+__dirname+'/index.html');
  const shot=n=>p.locator('#stage').screenshot({path:`/tmp/win/g-${n}.png`});
  const tiers=[['common',1,150],['uncommon',1,350],['rare',2,700],['epic',3,1000],['legendary',3,1700]];
  for(const [t,n,h] of tiers){
    await p.click(`[data-tier="${t}"]`);if(t==='legendary')await shot('wait');
    for(let i=0;i<n;i++){await p.click('#crate',{force:true});await p.waitForTimeout(120);}
    if(t==='legendary'){await p.waitForTimeout(h*.5);await shot('tell');await p.waitForTimeout(h*.5);}else await p.waitForTimeout(h);
    await p.waitForTimeout(350);await shot(t);
    console.log(t,await p.textContent('#card b'));
  }
  await p.click('[data-up="on"]');await p.click('[data-tier="rare"]');await p.click('#crate',{force:true});await p.click('#crate',{force:true});await p.waitForTimeout(2200);
  console.log('upgrade',await p.textContent('#card .tier'));
  await p.click('[data-up="off"]');await p.click('[data-queue="3"]');await p.click('[data-tier="epic"]');
  const seq=[];for(let k=0;k<3;k++){for(let i=0;i<3;i++){if(await p.locator('#crate.gone,#crate.rattle,#crate.lift').count())break;await p.click('#crate',{force:true});await p.waitForTimeout(100);}await p.waitForSelector('#card.on');seq.push(await p.textContent('#card .tier'));await p.click('[data-a="next"]');}
  console.log('queue',seq.join(' > '));
  await p.click('[data-queue="1"]');await p.click('[data-size="phone"]');await p.click('[data-tier="legendary"]');for(let i=0;i<3;i++){await p.click('#crate',{force:true});await p.waitForTimeout(100);}await p.waitForTimeout(2300);await shot('phone');
  console.log('errors',errs.length,errs.slice(0,3));
  await b.close();
})();
