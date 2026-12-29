// node inspect.mjs [move ...] or node inspect.mjs sequence FIRST END
// Capture the real Parts player with default switches, at 1080/360.
// Crop only, never scale a column. Follow actual painted joints.
import puppeteer from 'puppeteer-core';
import {existsSync,mkdirSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const win='C:/Program Files/Google/Chrome/Application/chrome.exe';
const browser=await puppeteer.launch({protocolTimeout:600000,
  executablePath:process.env.CHROME??(existsSync(win)?win:'/usr/bin/google-chrome'),
  args:['--disable-accelerated-2d-canvas']});
const args=process.argv.slice(2),root='sheets/fix3',logs='../../artifacts/fix3';
const save=(path,data)=>{if(!data.startsWith('data:image/'))throw Error(path);
  writeFileSync(path,Buffer.from(data.split(',')[1],'base64'))};
try{
  const page=await browser.newPage(),issues=[];
  page.on('pageerror',e=>issues.push(e.message));
  page.on('request',r=>{if(!r.url().startsWith('file:'))issues.push(r.url())});
  await page.setOfflineMode(true);
  await page.goto(pathToFileURL(resolve('bench.html')).href);
  const counts=await page.evaluate(async()=>{
    playing=false;await loaded;
    document.querySelector('[data-art=parts]').click();
    const frames=scene(options).frames;
    camera(frames);
    const ctx=(w,h)=>{
      const el=document.createElement('canvas');el.width=w;el.height=h;
      const c=el.getContext('2d',{alpha:false,willReadFrequently:true});
      c.fillStyle=ink;c.fillRect(0,0,w,h);
      return c;
    };
    const full=ctx(3000,2700),scale=1080/H;
    const cols=[['Head + shoulders',584],['Near hand',320],['Far hand',320],['Hips',400],['Feet',864]];
    const row=672,width=cols.reduce((a,b)=>a+b[1],0);
    let pins,centres;
    const paint=parts;
    parts=function(c,pose,g,t,trace,neutral,opts){
      const mark=(role,key,m,[x,y,w,h],meta)=>{
        pins=meta.pins;
        if(meta.id.endsWith('hand')||meta.id.endsWith('bootBack')||meta.id==='head'){
          const u=x+w*.5,v=y+h*.5;
          centres[meta.id]=[m.a*u+m.c*v+m.e,m.b*u+m.d*v+m.f];
        }
      };
      paint(c,pose,g,t,mark,neutral,opts);
    };
    window.sheet3=(name,start,end,coat)=>{
      const out=ctx(width,(end-start)*row),mini=ctx(4*264,Math.ceil((end-start)/4)*240);
      for(let i=start;i<end;i++){
        const pose=name==='sequence'?onPath(frames,i,coat):dressed(name,i,3,true,coat,false);
        if(name==='climb')pose.q.ladder=true;
        pins=null;centres={};
        draw(full,3000,2700,1080,pose,{...options,coat,closeup:true,focus:'whole'});
        if(!pins||Object.keys(centres).length!==5)throw Error('missing pins '+i);
        const mid=lerp(centres.nearbootBack,centres.farbootBack,.5);
        const targets=[lerp(centres.head,pins.shoulder,.34),centres.nearhand,centres.farhand,pins.hip,mid];
        const y=(i-start)*row;
        let x=0;
        for(const [j,[what,w]] of cols.entries()){
          const [cx,cy]=targets[j],left=Math.round(cx-w/2),top=Math.round(cy-row/2);
          if(left<0||left+w>3000||top<0||top+row>2700)throw Error('crop '+[name,i,j,left,top]);
          out.drawImage(full.canvas,left,top,w,row,x,y,w,row);
          out.fillStyle='#31454b';out.fillRect(x,y,2,row);out.fillRect(x,y,w,2);
          out.font='17px monospace';out.fillStyle='#a2dacf';
          out.fillText(name+' '+i+' '+(coat?'on':'off')+' · '+what,x+9,y+23);
          x+=w;
        }
        const u=(i-start)%4*264,v=Math.floor((i-start)/4)*240;
        mini.imageSmoothingQuality='high';
        mini.drawImage(full.canvas,686,610,1628,1480,u,v,264,240);
        mini.fillStyle='#a2dacf';mini.fillText(i,u+5,v+13);
      }
      return [out.canvas.toDataURL('image/webp',.73),mini.canvas.toDataURL('image/jpeg',.92)];
    };
    return Object.fromEntries([...Object.keys(moves),'sequence'].map(n=>[n,n==='sequence'?frames.length:timing(n,3).frames]));
  });
  mkdirSync(logs,{recursive:true});
  for(const [name,n] of Object.entries(counts)){
    if(args.length&&!args.includes(name))continue;
    const dir=root+'/'+name;
    mkdirSync(dir,{recursive:true});
    const from=Number(args[1])||0,to=Math.min(n,Number(args[2])||n);
    for(let f=from;f<to;f+=16)for(const coat of [true,false]){
      const end=Math.min(f+16,to);
      const tag=(coat?'on':'off')+'-'+String(f).padStart(4,'0');
      const [sheet,preview]=await page.evaluate((...a)=>window.sheet3(...a),name,f,end,coat);
      if(issues.length)throw Error(issues.join(' '));
      save(dir+'/'+tag+'.webp',sheet);
      save(logs+'/'+name+'-'+tag+'.jpg',preview);
      console.log(name,tag,end-f);
    }
  }
}finally{await browser.close()}
