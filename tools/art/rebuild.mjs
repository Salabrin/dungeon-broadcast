import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {launch} from './browser.mjs';

const dir=new URL('../../art/proving/',import.meta.url);
const path=name=>fileURLToPath(new URL(name,dir));
const layout=JSON.parse(readFileSync(path('layout.json')));
const browser=await launch();
try {
  const page=await browser.newPage();
  for(const file of ['../../art/proving/people','assemble','cut','fit','motion','palette','poses','sheet'])
    await page.addScriptTag({path:fileURLToPath(new URL(file+'.js',import.meta.url))});
  const guide=await page.evaluate(()=>{
    const c=surface(frame.side*2,frame.side*2);
    c.scale(2,2); drawDummy(c);
    return c.canvas.toDataURL().split(',')[1];
  });
  const outputs={mannequin:guide};
  for(const id of ['mara','goblin']){
    const data=readFileSync(path('source/'+id+'.png')).toString('base64');
    const result=await page.evaluate(async({data,guide,layout})=>{
      async function decode(base64){
        const image=new Image();
        image.src='data:image/png;base64,'+base64;
        await image.decode();
        return isolate(image,frame.side,frame.side);
      }
      const source=await decode(data), dummy=await decode(guide);
      const registration=fit(source,dummy);
      if(!registration.ok)throw Error('Mannequin mismatch '+JSON.stringify(registration));
      const atlas=cut(source);
      const pose=bindPose(), check=difference(source,atlas,pose);
      if(!(check.rate<=frame.limit))throw Error('Reassembly '+JSON.stringify(check));
      pose.head[0]+=60;
      if(!(difference(source,atlas,pose).rate>frame.limit))throw Error('Missed displaced head');
      const broken=surface(frame.side,frame.side);
      broken.drawImage(source.canvas,0,0);
      const [x,y]=frame.joint.knee;
      broken.clearRect(x-18,y-18,36,36);
      if(fit(broken,dummy).ok)throw Error('Missed absent knee');
      const full=strip(atlas,layout),small=overview(full,layout);
      const png=c=>c.canvas.toDataURL().split(',')[1];
      return {registration,check,png:png(full),small:png(small)};
    },{data,guide,layout});
    console.log(id,result.registration,result.check);
    outputs[id]=result.png;
    outputs[id+'-far']=result.small;
  }
  Object.assign(outputs,await page.evaluate(async data=>{
    const image=new Image();
    image.src='data:image/png;base64,'+data;
    await image.decode();
    return dressing(image);
  },readFileSync(path('source/barracks.png')).toString('base64')));
  mkdirSync(path('built'),{recursive:true});
  for(const [name,png] of Object.entries(outputs))
    writeFileSync(path('built/'+name+'.png'),Buffer.from(png,'base64'));
} finally {
  await browser.close();
}
