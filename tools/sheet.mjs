// Label the built game's cutaway at its actual fit zoom, with fog lifted.
import {capture,frames} from './capture.mjs';
import {tsImport} from 'tsx/esm/api';
import {writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const {createGame}=await tsImport('../src/sim/index.ts',import.meta.url);
await capture('p18-sheet',14,{v:13},async({open,folder,summary})=>{
  const images=[];
  for(let seed=1;seed<=12;seed++) {
    const s=createGame(seed);
    for(const r of s.rooms) Object.assign(r,{visited:true,knowledge:'cleared',visible:true,inSight:true,wallKnown:true});
    const page=await open(s);
    await page.setViewport({width:2112,height:1100});
    await frames(page);
    const map=await page.$('#map canvas'), box=await map.boundingBox();
    await page.mouse.move(box.x+box.width/2,box.y+box.height/2);
    await page.mouse.wheel({deltaY:4000});
    await frames(page);
    const rect=await page.evaluate(()=>{
      const game=window.__game,canvas=document.querySelector('#map canvas'),b=canvas.getBoundingClientRect();
      const z=+document.querySelector('#map').style.getPropertyValue('--map-zoom');
      let x0=Infinity,y0=Infinity,x1=0,y1=0;
      for(const r of game.state().rooms) {
        const {x,y}=game.roomPoint(r.id), w=(r.wallSteps.right*30.75-16)*z, h=(r.height*83-16)*z;
        x0=Math.min(x0,x-w/2);y0=Math.min(y0,y-h/2);x1=Math.max(x1,x+w/2);y1=Math.max(y1,y+h/2);
        const tag=document.createElement('div');
        tag.textContent=r.name;
        tag.style.cssText='position:fixed;z-index:1000;transform:translate(-50%,-50%);pointer-events:none;text-align:center;'+
          'font:bold 14px/15px system-ui;background:#11161de6;border-radius:3px;color:'+(r.exit?'#ff9582':r.entrance?'#8ff5bf':'#f9edcf')+
          ';width:max-content;max-width:'+Math.max(46,w-4)+'px;left:'+(b.x+x)+'px;top:'+(b.y+y)+'px';
        document.body.append(tag);
      }
      return {x:b.x+x0-8,y:b.y+y0-8,width:x1-x0+16,height:y1-y0+16,z};
    });
    assert.ok(rect.x>=box.x-1 && rect.y>=box.y-1 && rect.x+rect.width<=box.x+box.width+1 && rect.y+rect.height<=box.y+box.height+1);
    images.push(await page.screenshot({clip:rect,encoding:'base64'}));
    writeFileSync(folder+'/'+seed+'.png',Buffer.from(images.at(-1),'base64'));
    if(seed===12) {
      const sheet=await page.browser().newPage();
      await sheet.setViewport({width:3600,height:5500});
      await sheet.setContent('<style>body{margin:20px;background:#12171d;color:#edf1f2;font:24px system-ui}main{display:grid;grid-template-columns:1fr 1fr;gap:30px}img{display:block;margin-top:8px;max-width:100%}</style><main>'+
        images.map((img,i)=>'<section>Seed '+(i+1)+'<img src="data:image/png;base64,'+img+'"></section>').join('')+'</main>');
      await sheet.evaluate(()=>Promise.all([...document.images].map(img=>img.decode())));
      writeFileSync('artifacts/floors.png',await (await sheet.$('main')).screenshot());
      await sheet.close();
    }
    await page.close();
  }
  summary.floors=images.length;
});
