import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {launch} from './browser.mjs';

const path=name=>fileURLToPath(new URL(name,import.meta.url));
const browser=await launch();
try {
  const page=await browser.newPage();
  await page.addScriptTag({path:path('frame.js')});
  const dummy=await page.evaluate(()=>{
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=frame.side*2;
    const c=canvas.getContext('2d');
    c.scale(2,2); drawDummy(c);
    return canvas.toDataURL().split(',')[1];
  });
  mkdirSync(path('built'),{recursive:true});
  writeFileSync(path('built/mannequin.png'),Buffer.from(dummy,'base64'));
  await page.addScriptTag({path:path('cut.js')});
  await page.addScriptTag({path:path('reduce.js')});
  const checks={};
  for(const id of ['mara','goblin','knight','hall','slime']) {
    const data=readFileSync(path('source/'+id+'.png')).toString('base64');
    const {images,check}=await page.evaluate(async({data,id})=>{
      const image=new Image();
      image.src='data:image/png;base64,'+data;
      await image.decode();
      const images={};
      function save(name,ctx) {
        images[name]=ctx.canvas.toDataURL().split(',')[1];
      }
      if(id==='hall') {
        save('lit',hall(image,true));
        save('unlit',hall(image,false));
        return {images};
      }
      if(id==='slime') {
        save('slime',jelly(image));
        return {images};
      }
      const source=isolate(image,frame.side,frame.side);
      const atlas=cut(source);
      const pose=bindPose(), check=difference(source,atlas,pose);
      if(!(check.rate<=frame.limit)) throw Error('Reject '+id+' '+JSON.stringify(check));
      pose.head[0]+=60;
      if(!(difference(source,atlas,pose).rate>frame.limit)) throw Error('Missed displaced head');
      save(id,atlas);
      save(id+'-small',mini(source,atlas));
      return {images,check};
    },{data,id});
    if(check) checks[id]=check;
    for(const [name,png] of Object.entries(images))
      writeFileSync(path('built/'+name+'.png'),Buffer.from(png,'base64'));
  }
  console.table(checks);
  writeFileSync(path('built/checks.js'),'const checks = '+JSON.stringify(checks,null,2)+';\n');
} finally {
  await browser.close();
}
