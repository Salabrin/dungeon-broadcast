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
} finally {
  await browser.close();
}
