// From art/anim, node pack.cjs (Sharp 0.35 for offline authoring only).
// Preserve all originals. Split in empty gutters, key neutral grey and
// register the alpha bounds. The HTML includes its own compressed atlas.
const sharp=require('sharp'), fs=require('node:fs');
const sheets={
 'f1-coats':[['mantle0 mantle1 mantle2']],
 'f1-profile':[['mantle0']],
 'f1-bibs':[['bib0 bib1 bib2']],
 'f1-breeches':[['plainThigh singleShin laceBoot squareBoot'],null,[0,518,990,1670,2172]],
 'f1-grasps':[['across rungHand along tucked']],
 heads:[['sideHead quarterHead frontHead','sideNeck frontNeck lock'],.52,[0,545,1035,1536]],
 arms:[['upper lower shirtUpper shirtLower','open fist grip pocket'],.5],
 legs:[['hips thigh shin','boot frontBoot club'],.5],
 body:[['shirt0 shirt1 shirt2','vest0 vest1 vest2'],.47],
 coat:[['coat0 coat1 coat2','tail flap lining'],.45],
 repair:[['coat0 coat1 vest0','strap loop welt'],.47],
 rest2:[['idle0 idle140']],
 load:[['swing0 swing17','swing38 swing48'],.48],
 blow:[['swing52 swing64','swing74 swing120'],.5],
 stride:[['walk0 walk12','walk24 walk36'],.5],
 step:[['walk48 walk60','walk72 walk84'],.5],
 side:[['neutral']],front:[['gear']]
};
async function key(file) {
 const {data,info:{width:w,height:h}}=await sharp(file).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 for(let i=0;i<data.length;i+=4) {
   const r=data[i],g=data[i+1],b=data[i+2];
   const delta=Math.max(r,g,b)-Math.min(r,g,b);
   const distance=Math.max(delta,Math.abs(g-128)*.58);
   data[i+3]=Math.max(0,Math.min(255,(distance-11)*26));
 }
 return {data,w,h};
}
async function pack() {
 const tiles={};
 for(const [sheet,[rows,split,columns]] of Object.entries(sheets)) {
   const {data,w,h}=await key('source/'+sheet+'.png');
   for(const [j,row] of rows.entries()) {
     const names=row.split(' ');
     for(const [i,name] of names.entries()) {
       const x=k=>columns?columns[k]:Math.round(k*w/names.length);
       const top=j?Math.round(split*h):0, bottom=j||!split?h:Math.round(split*h);
       let l=w,r=0,t=h,b=0;
       for(let y=top;y<bottom;y++) for(let u=x(i);u<x(i+1);u++) {
         if(data[(y*w+u)*4+3]<128)continue;
         l=Math.min(l,u);r=Math.max(r,u);t=Math.min(t,y);b=Math.max(b,y);
       }
       if(l<=x(i)||r>=x(i+1)-1||t<=top||b>=bottom-1)throw Error('gutter '+name+' '+[l,t,r,b]);
       const tile=sharp(data,{raw:{width:w,height:h,channels:4}})
         .extract({left:l,top:t,width:r-l+1,height:b-t+1});
       if(name==='gear') {
         await tile.resize(200,330,{fit:'contain',background:'#00000000'}).png().toFile('gear.png');
         continue;
       }
       const bytes=await tile.resize({height:/^(neutral|idle|walk|swing)/.test(name)?720:400,withoutEnlargement:true})
         .webp({quality:96,alphaQuality:100}).toBuffer();
       tiles[name]=bytes.toString('base64');
     }
   }
 }
 const html=fs.readFileSync('bench.html','utf8');
 const block='<script id="paint" type="application/json">\n'+JSON.stringify(tiles,null,1)+'\n</script>';
 const clean=html.replace(/<script id="paint"[^]*?<\/script>\s*/,'');
 fs.writeFileSync('bench.html',clean.replace('<script id="motion">',block+'\n<script id="motion">'));
}
pack().then(()=>require('./cut.cjs'));
