const fs=require('fs');const css=fs.readFileSync('out/game.css','utf8');
const wrap=(raw,extraCss,script)=>'<!DOCTYPE html>\n'+raw.replace('</head>','<style>'+css+'</style><style>'+extraCss+'</style></head>').replace('</body>','<script>'+script+'</script></body>').replace(/<title[^>]*>.*?<\/title>/,'<title>Snapshot</title>').replace(/<meta name="claude:search"[^>]*>/,'');
const common=`addEventListener('message',e=>{const d=e.data||{};if(d.skills){for(const k of ['ui','hud','feel'])document.documentElement.classList.toggle('sk-'+k,!!d.skills[k]);document.documentElement.dataset.ctx=d.ctx||'explore';if(window.relayout)relayout()}if(d.fire&&window.fire)fire(d.fire,d.opts||{})});document.addEventListener('click',e=>{if(!e.target.closest('[data-live]'))e.preventDefault()},true);parent.postMessage({ready:true},'*');`;
/* ---------- GAME ---------- */
const gcss=`
html,body{height:100%;overflow:hidden}
#map .stagewrap{position:absolute;left:0;top:0;width:1140px;height:631px;transform-origin:0 0;will-change:transform}
#map .stagewrap>img{position:absolute;left:0;top:0}
.mk{display:none}
/* game-ui-ux: one scaling policy, PC text floor, text size option, colour never alone */
.sk-ui header,.sk-ui #side,.sk-ui .under,.sk-ui footer,.sk-ui #viewer-rail,.sk-ui #mk-vitals,.sk-ui #mk-menu{zoom:var(--ui,1.16)}
.sk-ui header{gap:6px 12px}.sk-ui .main{grid-template-columns:minmax(0,1fr) calc(300px*var(--ui,1.16))}
.sk-ui #mk-text{display:inline-flex}
#mk-text{align-items:center;gap:0;border:1px solid var(--line);border-radius:7px;overflow:hidden}
#mk-text button{all:unset;cursor:pointer;padding:6px 9px;font-size:12px;color:var(--mute)}
#mk-text button[aria-pressed=true]{background:#2a3342;color:var(--text)}
#mk-text b{padding:0 8px;font-family:var(--display);color:var(--mute)}
.sk-ui #log li::before{content:"";display:inline-block;width:.85em;height:.85em;margin-right:.45em;vertical-align:-.08em;background:currentColor;-webkit-mask:var(--ic) center/contain no-repeat;mask:var(--ic) center/contain no-repeat;--ic:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Ccircle cx='8' cy='8' r='3'/%3E%3C/svg%3E")}
.sk-ui #log li.bad::before{--ic:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Cpath d='M3 3l10 10M13 3L3 13' stroke='black' stroke-width='2.6' stroke-linecap='round'/%3E%3C/svg%3E")}
.sk-ui #log li.good::before{--ic:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Cpath d='M2.5 8.5l3.5 3.5 7.5-8' fill='none' stroke='black' stroke-width='2.6' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")}
.sk-ui [data-speed="0"]{outline:2px solid #fff;outline-offset:2px}
/* ux-design HUD method: must show / contextual / on demand, zones, states, budget */
.sk-hud .main{grid-template-columns:minmax(0,1fr)!important}
.sk-hud #side{position:absolute;right:12px;top:64px;width:300px;max-height:calc(100% - 90px);overflow:auto;z-index:30;border:1px solid var(--line);border-radius:10px;box-shadow:0 18px 50px #000a;display:none;background:var(--panel)}
.sk-hud.sheet #side{display:block}
.sk-hud .app{position:relative}
.sk-hud footer,.sk-hud #find,.sk-hud #newfloor,.sk-hud #dev,.sk-hud #camp-control:has(button[disabled]){display:none}

.sk-hud .under{position:absolute;left:0;bottom:0;background:none;border:0;z-index:12;pointer-events:none}
.sk-hud .mapcol{position:relative}
.sk-hud #log{height:auto;gap:6px;padding:16px}
.sk-hud #log li{background:#11161dee;border:1px solid #40505b;border-radius:7px;padding:5px 10px;align-self:flex-start;max-width:520px}
.sk-hud #mk-vitals{display:flex}
#mk-vitals{position:absolute;left:12px;top:10px;z-index:12;gap:10px;align-items:center;background:#11161dee;border:1px solid #40505b;border-radius:9px;padding:7px 12px 7px 7px;cursor:pointer}
#mk-vitals img{width:36px;height:46px;border-radius:5px;background:#0c0e12;object-fit:cover}
#mk-vitals .bars{display:grid;gap:5px;width:190px}
#mk-vitals .row{display:grid;grid-template-columns:16px 1fr 46px;gap:6px;align-items:center;font-size:12px;color:var(--mute);font-variant-numeric:tabular-nums}
#mk-vitals .row svg{width:14px;height:14px}
#mk-vitals .row span{text-align:right;color:var(--text)}
#mk-vitals .track{height:7px}
#mk-vitals .track i{transition:width .35s cubic-bezier(.2,.8,.2,1)}
#mk-vitals kbd{font:600 11px var(--body);color:var(--mute);border:1px solid var(--line);border-radius:4px;padding:1px 5px;margin-left:4px}
#mk-foe{display:none;position:absolute;left:50%;top:10px;transform:translateX(-50%);z-index:12;background:#11161dee;border:1px solid #6a4a48;border-radius:9px;padding:7px 12px;width:240px;font-size:12px}
#mk-foe div:first-child{display:flex;justify-content:space-between;margin-bottom:5px}
.sk-hud[data-ctx=fight] #mk-foe{display:block}
.sk-hud[data-ctx=fight] #openPack,.sk-hud[data-ctx=fight] #count{display:none}
#mk-paused{display:none;position:absolute;inset:0;z-index:11;background:#0b0e13a8;align-items:center;justify-content:center;font:700 34px var(--display);letter-spacing:.04em}
.sk-hud[data-ctx=paused] #mk-paused{display:flex}
.sk-hud[data-ctx=paused] #log,.sk-hud[data-ctx=paused] #viewer-rail{opacity:.35}
html.sk-hud #mk-menu{all:unset;cursor:pointer;border:1px solid var(--line);border-radius:7px;padding:6px 12px;font-size:13px}
/* game-feel */
.fx{position:absolute;z-index:14;pointer-events:none;left:0;top:0}
.pop{font:700 22px var(--display);text-shadow:0 2px 0 #000c,0 0 8px #000}
.spark{width:6px;height:6px;border-radius:2px;background:#ffd98a}
.flash{position:absolute;inset:0;z-index:13;background:#fff;opacity:0;pointer-events:none}
`;
const gjs=common+`
const map=document.getElementById('map');const sw=document.createElement('div');sw.className='stagewrap';while(map.firstChild)sw.appendChild(map.firstChild);map.appendChild(sw);
const sh=document.createElement('div');sh.style.cssText='position:absolute;inset:0';map.insertBefore(sh,sw);sh.appendChild(sw);
const FOCUS=[590,305];let T={s:1,x:0,y:0};
window.relayout=()=>{const W=map.clientWidth,H=map.clientHeight;const s=Math.max(W/1140,H/631);let x=W*0.5-FOCUS[0]*s,y=H*0.5-FOCUS[1]*s;x=Math.min(0,Math.max(W-1140*s,x));y=Math.min(0,Math.max(H-631*s,y));T={s,x,y};sw.style.transform='translate('+x+'px,'+y+'px) scale('+s+')'};
const mc=document.querySelector('.mapcol');
mc.insertAdjacentHTML('beforeend','<div id="mk-vitals" class="mk" data-live title="Open Mara\\'s sheet"><img src="game-c1.png" alt=""><div class="bars"><div class="row"><svg viewBox="0 0 16 16"><path d="M8 14S2 10 2 5.8A3.2 3.2 0 0 1 8 4a3.2 3.2 0 0 1 6 1.8C14 10 8 14 8 14z" fill="#6fcf8a"/></svg><div class="track"><i id="mk-hp" style="background:var(--good);width:100%"></i></div><span id="mk-hpt">38</span></div><div class="row"><svg viewBox="0 0 16 16"><path d="M9 1 3 9h4l-1 6 7-9H9z" fill="#f0b64a"/></svg><div class="track"><i style="background:var(--accent);width:89%"></i></div><span>89</span></div></div><kbd>M</kbd></div><div id="mk-foe" class="mk"><div><span>Tunnel rat · L1</span><span id="mk-foet">14 / 22</span></div><div class="track"><i id="mk-foeb" style="background:var(--bad);width:64%"></i></div></div><div id="mk-paused" class="mk">Paused</div><div class="flash"></div>');
document.querySelector('header').insertAdjacentHTML('beforeend','<span id="mk-text" class="mk" data-live><b>Aa</b><button aria-pressed="false" data-ui="1">100%</button><button aria-pressed="true" data-ui="1.16">Larger</button><button aria-pressed="false" data-ui="1.4">Largest</button></span><button id="mk-menu" class="mk" data-live>Menu</button>');
document.getElementById('mk-text').onclick=e=>{const b=e.target.closest('button');if(!b)return;document.documentElement.style.setProperty('--ui',b.dataset.ui);document.querySelectorAll('#mk-text button').forEach(x=>x.setAttribute('aria-pressed',x===b));relayout()};
document.getElementById('mk-vitals').onclick=()=>document.documentElement.classList.toggle('sheet');
const log=document.getElementById('log');
const say=(t,c)=>{const li=document.createElement('li');li.className=c||'';li.textContent=t;log.appendChild(li);while(log.children.length>3)log.firstChild.remove()};
/* game-feel: trauma shake (decays, squared, summed sines), eased pops, sparks, flash, toggles */
let trauma=0,t0=performance.now(),raf=0;const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const tick=()=>{const now=performance.now(),dt=(now-t0)/1000;t0=now;trauma=Math.max(0,trauma-1.2*dt);const k=trauma*trauma,t=now/1000;const ax=s=>.6*Math.sin(t*11*6.28/3+s)+.4*Math.sin(t*23*6.28/3+s*2);sh.style.transform=k?'translate('+(12*k*ax(1)).toFixed(2)+'px,'+(8*k*ax(5)).toFixed(2)+'px) rotate('+(0.012*k*ax(9)).toFixed(4)+'rad)':'';raf=trauma>0?requestAnimationFrame(tick):0};
const at=()=>{const r=map.getBoundingClientRect(),m=mc.getBoundingClientRect();return [T.x+FOCUS[0]*T.s+r.left-m.left, T.y+(FOCUS[1]-40)*T.s+r.top-m.top]};
const pop=(txt,col,size,dx)=>{const [x,y]=at();const e=document.createElement('div');e.className='fx pop';e.textContent=txt;e.style.color=col;e.style.fontSize=size+'px';mc.appendChild(e);e.animate([{transform:'translate('+(x+dx)+'px,'+y+'px) scale(.4)',opacity:0},{transform:'translate('+(x+dx*1.3)+'px,'+(y-26)+'px) scale(1.25)',opacity:1,offset:.25},{transform:'translate('+(x+dx*1.5)+'px,'+(y-34)+'px) scale(1)',opacity:1,offset:.4},{transform:'translate('+(x+dx*2)+'px,'+(y-70)+'px) scale(1)',opacity:0}],{duration:900,easing:'cubic-bezier(.2,.8,.2,1)'}).onfinish=()=>e.remove()};
const sparks=n=>{const [x,y]=at();for(let i=0;i<n;i++){const e=document.createElement('div');e.className='fx spark';mc.appendChild(e);const a=Math.random()*6.28,d=30+Math.random()*70;e.animate([{transform:'translate('+x+'px,'+(y+30)+'px)',opacity:1},{transform:'translate('+(x+Math.cos(a)*d)+'px,'+(y+30+Math.sin(a)*d+30)+'px)',opacity:0}],{duration:350+Math.random()*250,easing:'cubic-bezier(.1,.7,.3,1)'}).onfinish=()=>e.remove()}};
const squash=(el,amt)=>el&&el.animate([{transform:'scale('+(1+amt)+','+(1-amt*.7)+')'},{transform:'scale(1,1)'}],{duration:180,easing:'cubic-bezier(.34,1.56,.64,1)'});
const flash=()=>{const f=document.querySelector('.flash');f.animate([{opacity:.55},{opacity:0}],{duration:60})};
let hp=38,foe=14;
window.fire=(tier,o)=>{const on=document.documentElement.classList.contains('sk-feel');
  const chip=document.getElementById('viewer-chip'),strong=chip.querySelector('strong');
  if(tier==='small'){say('Mara finds a supply crate.','good');if(on){pop('+1 crate','#6fcf8a',16,18);squash(document.querySelector('#carried li'),.06)}}
  if(tier==='medium'){hp=Math.max(6,hp-6);say('The tunnel rat bites Mara for 6.','bad');if(on){pop('−6','#ff8d7c',22,-22);sparks(o.reduce?0:8);if(!o.noFlash)flash();if(!o.noShake&&!reduce){trauma=Math.min(1,trauma+.4*(o.shake??1));t0=performance.now();if(!raf)raf=requestAnimationFrame(tick)}}}
  if(tier==='large'){foe=0;say('Mara drops the tunnel rat. Level 2!','good');strong.textContent=+strong.textContent+24;if(on){pop('LEVEL 2','#f0b64a',34,-60);sparks(30);if(!o.noFlash)flash();squash(chip,.25);if(!o.noShake&&!reduce){trauma=Math.min(1,trauma+.8*(o.shake??1));t0=performance.now();if(!raf)raf=requestAnimationFrame(tick)}}}
  document.getElementById('mk-hp').style.width=hp/38*100+'%';document.getElementById('mk-hpt').textContent=hp;document.getElementById('hpb').style.width=hp/38*100+'%';document.getElementById('hpt').textContent=hp+' / 38';document.getElementById('mk-foeb').style.width=foe/22*100+'%';document.getElementById('mk-foet').textContent=foe+' / 22';
  if(tier==='reset'){hp=38;foe=14;fire('x',{})}};
addEventListener('resize',relayout);relayout();`;
fs.writeFileSync('site/game.html',wrap(fs.readFileSync('out/game.raw.html','utf8'),gcss,gjs));
/* ---------- BENCH ---------- */
const bcss=`
html,body{height:100%;overflow:hidden}
dialog#workbench[open]{position:fixed;inset:0;z-index:50}
.mk{display:none}
.sk-ui{zoom:1.15}
.sk-ui #workbench small a{padding:4px 2px;display:inline-block}
.sk-ui #workbench input[type=range]{min-height:24px}
.sk-ui #workbench #reveal{width:20px;height:20px}
.sk-ui #query{outline:2px solid #91baf7;outline-offset:1px}
.sk-hud .wb-row.top #changed{display:none}
.sk-hud .wb-row.top .mk-pills{display:inline-flex;gap:6px;order:5}
.mk-pills span{display:inline-flex;align-items:center;gap:6px;border:1px solid var(--edge,#323d4f);border-radius:999px;padding:4px 11px;font-size:12px;color:var(--muted,#afbbcc)}
.mk-pills svg{width:12px;height:12px}
.mk-pills .ok{color:#8fe0a6;border-color:#2f5a3e}
.sk-hud .wb-row.top{gap:5px}
.sk-hud .wb-row.top #undo{margin-left:14px}
.sk-hud .wb-row.top #browser,.sk-hud .wb-row.top #transfer{margin-left:14px;padding-left:14px;border-left:1px solid var(--edge,#323d4f)}
.sk-hud .wb-row.top .spacer{order:4}
.sk-hud .wb-row.top label{order:6;margin-left:14px}
.sk-hud .wb-row.top #exit{order:7}
.sk-hud .wb-row.top #play{order:8}
`;
const bjs=common+`const topRow=document.querySelector('.wb-row.top');const ok='<svg viewBox="0 0 16 16"><path d="M2.5 8.5l3.5 3.5 7.5-8" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';topRow.insertAdjacentHTML('beforeend','<span class="mk mk-pills"><span class="ok">'+ok+'Saved in this browser</span><span>0 values changed</span><span class="ok">'+ok+'No problems</span></span>');`;
fs.writeFileSync('site/bench.html',wrap(fs.readFileSync('out/bench.raw.html','utf8'),bcss,bjs));
console.log(fs.statSync('site/game.html').size,fs.statSync('site/bench.html').size);
