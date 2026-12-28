// Steps the clock mock through its moments and saves pictures to /tmp/win/c-*.png.
const {chromium}=require('playwright');
(async()=>{
  const b=await chromium.launch();
  const p=await b.newPage({viewport:{width:1500,height:1040}});
  const errs=[];p.on('console',m=>{if(m.type()==='error')errs.push(m.text());});p.on('pageerror',e=>errs.push(String(e)));
  await p.goto('file://'+__dirname+'/index.html');
  const shot=n=>p.locator('#stage').screenshot({path:`/tmp/win/c-${n}.png`,animations:'disabled'});
  const set=t=>p.$eval('#t',(e,t)=>{e.value=t;e.dispatchEvent(new Event('input'));},t);
  await shot('rest');
  await p.click('[data-jump="675"]');await shot('warn');
  await p.click('[data-jump="780"]');await shot('closing');
  await p.click('[data-jump="840"]');await shot('last');
  await set(860);await p.click('#gate',{force:true});await shot('gate');await p.click('#go');await shot('won');
  console.log('left',await p.textContent('#w-left'),await p.textContent('#w-closet'));
  await p.click('#won [data-act="back"]');
  await p.click('[data-pace="slow"]');await set(870);await shot('caught');console.log('dead',await p.textContent('#d-how'));
  await p.click('[data-close="all"]');await set(880);await shot('all-880');await set(900);await shot('all-zero');console.log('dead',await p.textContent('#d-how'));
  console.log('errors',errs.length,errs.slice(0,3));
  await b.close();
})();
