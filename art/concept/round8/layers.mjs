// Run with Node 24 and the repo's Chrome setup. Rebuild the layered room
// using the final backdrop. No source image is modified on disk.
import { png, render } from '../round5/canvas.mjs';
import { plan } from '../round7/values.mjs';
import { sizes, wall } from '../../../src/sim/provingFloor.ts';

const here='../round8/';
const scale=(plan.width-72)/(25+wall);
const body=sizes.squatter.map(d=>Math.round(d*scale));
const items=['kitchen','loft','span','stairs','rungs','lightwell','threshold','tenants','return8'];
const sources=Object.fromEntries([...items,'w1','w2-v3','v1'].map(id=>[id,
  png((items.includes(id)?here:'../round6/')+'source/'+id+'.png')]));
await render([{
  file:here+'source/aa1.png',plan,body,sources:{...sources,bg:png(here+'source/back3.png')}
}],assemble);

async function assemble({plan,body,sources}) {

  const {width,height,lo,mid,bridge,stair,ground,first,last,half,door,top}=plan;
  const canvas=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h}).getContext('2d');
  const c=canvas(width,height);
  c.imageSmoothingQuality='high';
  const raw={};
  await Promise.all(Object.entries(sources).map(async ([name,src])=>{
    const im=new Image(); im.src=src; await im.decode(); raw[name]=im;
  }));

  // Windows isolate items on the existing prop sheets. Find grey by distance
  // to neutral and trim transparent margins, including internal rung gaps.
  function cut(id,x=0,y=0,w=raw[id].width,h=raw[id].height) {
    const ctx=canvas(w,h);
    ctx.drawImage(raw[id],-x,-y);
    const p=ctx.getImageData(0,0,w,h);
    const a=p.data;
    let l=w,r=0,t=h,b=0;
    for(let i=0;i<w*h;i++) {
      const j=i*4;
      const d=Math.max(Math.abs(a[j]-128),Math.abs(a[j+1]-128),Math.abs(a[j+2]-128));
      if(d<=19) {a[j+3]=0;continue;}
      const u=i%w,v=Math.floor(i/w);
      l=Math.min(l,u); r=Math.max(r,u); t=Math.min(t,v); b=Math.max(b,v);
    }
    // Small neutral patches surrounded by painted material are part of
    // the painting. Keep them while leaving the gaps between rungs open.
    const queue=new Int32Array(w*h);
    for(let i=0;i<w*h;i++){
      if(a[4*i+3])continue;
      let n=0,edge=false;
      function add(p) {
        if(a[4*p+3]===0) {a[4*p+3]=1;queue[n++]=p;}
      }
      add(i);
      for(let j=0;j<n;j++) {
        const p=queue[j],u=p%w;
        if(!u||u===w-1||p<w||p>=w*(h-1))edge=true;
        if(u)add(p-1);
        if(u<w-1)add(p+1);
        add(p-w); add(p+w);
      }
      if(!edge&&(id==='stairs'||n<900)) for(let j=0;j<n;j++) a[4*queue[j]+3]=255;
    }
    for(let i=3;i<a.length;i+=4) if(a[i]===1)a[i]=0;
    const out=canvas(r-l+1,b-t+1);
    out.putImageData(p,-l,-t);
    return out.canvas;
  }
  const art={};
  for(const id of ['kitchen','loft','span','stairs','lightwell','threshold','return8'])art[id]=cut(id);
  Object.assign(art,{
    lamp:cut('w1',1200,0,336,495), shelf:cut('w1',765,560,417,379),
    bunk:cut('w2-v3',0,0,580,495), flag:cut('w2-v3',1139,0,397,486),
    table:cut('w2-v3',578,90,560,413), crate:cut('w2-v3',12,590,360,430),
    cask:cut('w2-v3',389,559,278,428), chest:cut('w2-v3',674,615,411,397),
    rack:cut('w2-v3',1100,495,430,509),
    shears:cut('v1',0,0,641,793), thief:cut('v1',1322,0,661,793),
    low:cut('rungs',0,0,560,1402), high:cut('rungs',560,0,562,1402),
    sconce:cut('tenants',0,0,510,511), pot:cut('tenants',545,0,476,511),
    quilts:cut('tenants',1036,0,500,511), wash:cut('tenants',0,520,571,504),
    kettle:cut('tenants',580,520,509,504), cargo:cut('tenants',1090,520,446,504)
  });
  // Radial pools on surfaces. Coordinates and radii describe the throw
  // of a light or a shadow in the plane of its receiver.
  function pool(x,y,rx,ry,color,power,angle=0,mode='source-over') {
    c.save();
    c.translate(x,y); c.rotate(angle); c.scale(rx,ry);
    c.globalCompositeOperation=mode;
    const g=c.createRadialGradient(0,0,0,0,0,1);
    for(const [at,gain] of [[0,1],[.26,.84],[.57,.44],[.8,.13],[1,0]]) {
      g.addColorStop(at,'rgba('+color+','+power*gain+')');
    }
    c.fillStyle=g; c.fillRect(-1,-1,2,2);
    c.restore();
  }
  const cool='139,202,255',amber='255,142,35',shadow='11,21,36';
  const light=(x,y,w,h,rgb,strength,angle=0)=>pool(x,y,w,h,rgb,strength,angle,'screen');
  function contact(x,y,w) {pool(x+w*.53,y,w*.83,8,'9,13,22',.85);}
  function put(id,x,y,w,h,flip=false,gap=null) {
    c.save();
    if(gap) {
      c.beginPath();
      c.rect(0,0,width,height);
      c.rect(gap.x-half+2,gap.y-4,2*half-4,69);
      c.clip('evenodd');
    }
    c.translate(flip?x+w:x,y); if(flip)c.scale(-1,1);
    let img=art[id];
    // Resample the large isolated source just to its world dimensions.
    while(img.width>2*w || img.height>2*h) {
      const next=canvas(Math.max(w,Math.ceil(img.width/2)),Math.max(h,Math.ceil(img.height/2)));
      next.drawImage(img,0,0,next.canvas.width,next.canvas.height);
      img=next.canvas;
    }
    c.drawImage(img,0,0,w,h);
    c.restore();
  }
  function stand(id,x,y,w,h,flip=false) {
    contact(x,y,w);
    put(id,x,y-h,w,h,flip);
  }
  // Register the near pier's foot just behind the walk. Carry the last
  // 55 px of paving to the bottom of the cut as a separate floor strip.
  const sill=832, horizon=ground.y-7;
  const bg=raw.bg;
  if(bg.height!==887)throw Error('Recheck rear wall landmark');
  c.drawImage(bg,0,0,bg.width,sill,0,0,width,horizon);
  c.drawImage(bg,0,sill,bg.width,bg.height-sill,0,horizon,width,height-horizon);
  pool(469,733,780,135,shadow,.63);
  pool(430,526,554,97,shadow,.68);
  pool(968,317,198,106,shadow,.55);
  pool(277,278,218,198,shadow,.76);
  light(388,358,325,142,cool,.30,.73);
  light(278,272,261,232,cool,.23);
  put('lightwell',165,151,229,230);
  // Cold reflected wash from the high window, then two separate local
  // warm pools. Clip the bounce on the wall between the two landings.
  light(378,331,300,99,cool,.23,.69);
  c.save(); c.beginPath(); c.rect(lo.x,mid.y,mid.u-lo.x,lo.y-mid.y); c.clip();
  pool(464,607,259,165,'207,101,27',.43);
  light(459,604,164,139,'255,144,36',.71);
  light(449,587,98,64,'255,177,49',.41,-.22);
  light(464,654,189,59,'255,155,46',.36,-.06);
  c.restore();
  pool(136,783,177,130,'231,117,25',.62);
  light(141,774,106,116,amber,.60);
  light(155,880,167,31,amber,.34);
  light(144,906,70,104,amber,.27);
  // A little bounce on the paving, broken by the joints in the flagstones.
  for(const [x,y,w] of [[129,872,54],[140,881,76],[151,893,38],[148,912,58],[137,936,23]])
    light(x,y,w,4,amber,.44);
  // Door, hanging lantern, sleeping stores in the undercroft.
  stand('threshold',door.x-25,ground.y,door.u-door.x+49,ground.y-top+32);
  put('sconce',95,716,55,71);
  light(139,765,51,53,amber,.46);
  stand('rack',173,ground.y,89,126);
  stand('cargo',779,ground.y,86,100);
  stand('cask',860,ground.y,66,84);
  put('wash',468,731,215,99);
  // Grounded stairs and three structurally independent walks. Clip the
  // notches BEFORE hanging the two differently made ladders through them.
  contact(293,ground.y,89); contact(986,ground.y,111);
  stand('stairs',stair.x-39,stair.v,stair.u-stair.x+39,stair.v-stair.y);
  put('kitchen',lo.x,lo.y,lo.u-lo.x,ground.y-lo.y);
  put('loft',mid.x,mid.y,mid.u-mid.x,90,false,first);
  // The short west return has its own support behind the shaft.
  put('return8',bridge.x-5,bridge.y+36,47,90);
  // Top of the deck is 473 / 540 of the way down the suspended part.
  put('span',bridge.x,bridge.y-315,width-bridge.x+16,360,false,last);
  stand('low',first.x-45,first.v,90,first.v-first.y+7);
  stand('high',last.x-39,last.v,78,last.v-last.y+11);
  // Rod, bunk and bedding against the upper bay, shelf supporting the kettle.
  put('flag',516,225,126,180);
  stand('bunk',602,mid.y,156,134);
  stand('chest',130,mid.y,103,72);
  stand('quilts',146,mid.y-68,67,59);
  put('shelf',251,520,114,87);
  stand('kettle',281,545,51,35);
  // Different objects cast shadows at different depths on the rear wall.
  pool(427,643,32,65,shadow,.34,-.47);
  pool(556,636,39,59,shadow,.34,.37);
  // The shared pot sits on a stone slab directly below the hanging lamp.
  put('lamp',431,503,54,75);
  stand('crate',186,lo.y,65,60);
  stand('table',274,lo.y,106,74);
  stand('shears',389,lo.y,...body);
  stand('pot',440,lo.y,55,60);
  stand('thief',511,lo.y,...body,true);
  light(456,575,57,51,'255,177,64',.20);
  light(467,656,143,51,amber,.17);
  light(290,450,202,44,cool,.15);
  return c.canvas.toDataURL().split(',')[1];
}
