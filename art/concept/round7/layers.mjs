// Node 24. One native canvas pixel per pixel of round 6's line drawing.
// Cutouts are made in memory from unchanged grey-ground originals.
import { png, render } from '../round5/canvas.mjs';
import { plan } from './values.mjs';

const sources=Object.fromEntries(['wall','landing','ladder','stair','bridge','pillar','door','window','pot',
  'w1','w2-v3','v1'].map(id=>[id,png('../'+(/^[wv]\d/.test(id)?'round6':'round7')+'/source/'+id+'.png')]));
await render([{file:'../round7/source/yc.png',plan,sources}],assemble);

async function assemble({plan,sources}) {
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
    const out=canvas(r-l+1,b-t+1);
    out.putImageData(p,-l,-t);
    return out.canvas;
  }
  const art={};
  for(const id of Object.keys(raw)) if(!/^[wv]\d/.test(id)) art[id]=cut(id);
  Object.assign(art,{
    lamp:cut('w1',1200,0,336,495), flag:cut('w2-v3',1139,0,397,486),
    table:cut('w2-v3',578,80,563,430), crate:cut('w2-v3',12,590,360,430),
    shears:cut('v1',0,0,641,793), thief:cut('v1',1322,0,661,793)
  });
  function polygon(ctx,colour,points) {
    ctx.fillStyle=colour;
    ctx.beginPath();
    for(const [x,y] of points)ctx.lineTo(x,y);
    ctx.closePath(); ctx.fill();
  }
  const paint=(colour,...points)=>polygon(c,colour,points);
  function put(name,x,y,w,h,flip=false) {
    c.save();
    c.translate(flip?x+w:x,y);
    if(flip)c.scale(-1,1);
    // Reduce large source plates by successive halves before the final fit.
    // This keeps a tiny face from sampling just one ink dot per output pixel.
    let img=art[name];
    while(img.width>2*w || img.height>2*h) {
      const next=canvas(Math.max(w,Math.ceil(img.width/2)),Math.max(h,Math.ceil(img.height/2)));
      next.drawImage(img,0,0,next.canvas.width,next.canvas.height);
      img=next.canvas;
    }
    c.drawImage(img,0,0,w,h);
    c.restore();
  }
  function contact(x,y,w) {
    paint('#120d1bd9',[x-9,y+1],[x+w*.25,y-6],[x+w+18,y-2],[x+w+5,y+4],[x+6,y+5]);
  }
  function stand(id,x,y,w,h,flip=false) {
    contact(x,y,w);
    put(id,x,y-h,w,h,flip);
  }
  c.fillStyle='#342939'; c.fillRect(0,0,width,height);
  put('wall',-3,-3,width+6,ground.y+6);
  // Breaks of light on the rear wall, behind all the objects casting shadows.
  paint('#a7a6c497',[295,187],[708,465],[728,480],[446,480],[282,336]);
  paint('#faeae537',[295,252],[623,480],[515,480],[280,315]);
  put('window',205,90,146,309);
  paint('#ed965d88',[476,561],[519,561],[732,675],[267,675]);
  paint('#ffd09ebb',[477,561],[518,561],[674,675],[326,675]);
  paint('#f7ab7390',[128,761],[159,761],[246,870],[72,870]);
  paint('#18112273',[203,697],[1167,697],[1220,870],[381,870]);

  // Ground and the narrow threshold, at the very left of the cut.
  paint('#3e3449',[0,ground.y],[width,ground.y],[width,height],[0,height]);
  paint('#8e7b82',[9,870],[width,870],[width,875],[1460,877],[790,875],[352,878],[10,877]);
  stand('door',door.x-20,ground.y,door.u-door.x+43,ground.y-top+24);
  // Anchor the brackets to masonry piers behind the two decks.
  stand('pillar',222,ground.y,112,ground.y-lo.y-16);
  stand('pillar',921,ground.y,132,ground.y-lo.y-22,true);
  stand('pillar',159,lo.y,105,lo.y-mid.y-7,true);
  stand('pillar',597,lo.y,78,lo.y-mid.y-15);
  stand('pillar',841,lo.y,101,lo.y-mid.y-6);
  stand('pillar',790,mid.y,53,mid.y-bridge.y-21,true);
  stand('pillar',1731,ground.y,164,ground.y-bridge.y-30);
  stand('stair',stair.x-33,ground.y,stair.u-stair.x+33,ground.y-stair.y);
  put('landing',lo.x,lo.y,lo.u-lo.x+2,112);
  put('landing',mid.x,mid.y,first.x-half-mid.x+5,93);

  // Short returns from the outer end of the same timber, leaving open shafts.
  function end(x,y,w,h) {
    const a=art.landing;
    c.drawImage(a,0,0,245,73,x,y,w,h);
  }
  end(first.x+half-4,mid.y,mid.u-first.x-half+4,27);
  end(bridge.x,bridge.y,last.x-half-bridge.x+4,39);
  // The chain takes the near end. Its plate is pinned into the vault.
  put('bridge',last.x+half-4,bridge.y-192,width-last.x-half+29,254,true);
  for(const {x,y,v} of [first,last]) stand('ladder',x-half-8,v,2*half+16,v-y+8);
  put('lamp',121,700,42,65);
  put('lamp',471,500,56,70);
  put('flag',313,482,96,113);
  stand('crate',267,lo.y,64,57);
  stand('table',333,lo.y,78,61);
  stand('shears',420,lo.y,47,83);
  stand('pot',474,lo.y,56,70);
  stand('thief',540,lo.y,47,83,true);

  // One opaque multiply layer. Each aperture has a hard outer bounce
  // shape and a smaller lit face. No filtering or blurring the painting.
  const dark=canvas(width,height);
  dark.fillStyle='#625573'; dark.fillRect(0,0,width,height);
  const open=(colour,...points)=>polygon(dark,colour,points);
  open('#85769b',[0,310],[108,134],[360,75],[662,217],[933,429],[1142,700],[312,700],[0,618]);
  open('#a399ba',[99,257],[213,149],[261,115],[300,96],[812,475],[818,480],[446,479],[170,367]);
  open('#e3ecff',[248,131],[300,118],[323,201],[728,480],[447,480],[241,365]);
  open('#b78e85',[234,676],[392,524],[491,491],[563,517],[801,682],[506,705]);
  open('#ffcb9b',[278,675],[472,543],[526,543],[714,675],[528,689]);
  open('#ffe5bf',[378,676],[476,553],[523,553],[624,675]);
  open('#b78a84',[0,737],[152,701],[269,874],[58,885],[0,870]);
  open('#ffce9c',[62,870],[125,748],[158,748],[223,871]);
  c.globalCompositeOperation='multiply';
  c.drawImage(dark.canvas,0,0);
  return c.canvas.toDataURL().split(',')[1];
}
