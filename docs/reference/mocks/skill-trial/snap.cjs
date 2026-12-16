const {chromium}=require('playwright');const {spawn}=require('child_process');const fs=require('fs');
const OUT='/home/user/skillmock/out/';
(async()=>{
  const srv=spawn('npx',['vite','preview','--port','4180','--strictPort'],{stdio:'ignore',cwd:'/home/user/dungeon-broadcast'});await new Promise(r=>setTimeout(r,2500));
  const b=await chromium.launch();const css=fs.readFileSync('/home/user/dungeon-broadcast/dist/assets/index.css','utf8');
  const snap=async(p,name)=>{
    const cs=await p.$$('canvas');let i=0;
    for(const c of cs){const box=await c.boundingBox();if(!box||box.width<2){continue}const f=name+'-c'+(i++)+'.png';await c.screenshot({path:OUT+f});
      await c.evaluate((el,f)=>{const im=document.createElement('img');im.src=f;im.alt=el.getAttribute('aria-label')||'';im.className=el.className;im.id=el.id;im.setAttribute('style',(el.getAttribute('style')||'')+';width:'+el.clientWidth+'px;height:'+el.clientHeight+'px;display:block');im.dataset.canvas='1';el.replaceWith(im)},f)}
    const html=await p.evaluate(()=>{document.querySelectorAll('script,link[rel=stylesheet]:not([href*="fonts.googleapis"]),link[rel=modulepreload],link[rel=icon]').forEach(e=>e.remove());document.querySelectorAll('input').forEach(e=>{if(e.type==='checkbox'){if(e.checked)e.setAttribute('checked','')}else e.setAttribute('value',e.value)});return document.documentElement.outerHTML});
    fs.writeFileSync(OUT+name+'.raw.html',html);await p.screenshot({path:OUT+name+'-after-swap.png'});
  };
  for(const mode of ['game','bench']){
    const ctx=await b.newContext({viewport:{width:1440,height:900},deviceScaleFactor:2});const p=await ctx.newPage();
    await p.goto('http://localhost:4180/',{waitUntil:'load'});await p.waitForTimeout(2500);
    if(mode==='game'){
      await p.click('[data-speed="4"]');
      for(const [x,y] of [[827,450],[700,450],[827,450],[600,450]]){await p.mouse.click(x,y);await p.waitForTimeout(900);const btn=await p.$$eval('button',bs=>bs.filter(b=>b.offsetParent&&!b.closest('header')).map(b=>b.textContent.trim().slice(0,30)));console.log('after',x,JSON.stringify(btn).slice(0,300))}
      await p.waitForTimeout(6000);await p.click('[data-speed="0"]');await p.waitForTimeout(400);
      await p.screenshot({path:OUT+'game-live.png'});
    } else {await p.keyboard.press('Backquote');await p.waitForTimeout(6000);await p.screenshot({path:OUT+'bench-live.png'})}
    await snap(p,mode);await ctx.close()}
  fs.writeFileSync(OUT+'game.css',css);await b.close();srv.kill();
})();
