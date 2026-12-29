// Chrome encodes individual frames. Mux their VP8 chunks without a second
// encode. ANIM loop count zero, full-canvas replace, exact elapsed time.
import {writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
function chunk(type,payload){
  const header=Buffer.alloc(8);
  header.write(type);header.writeUInt32LE(payload.length,4);
  return Buffer.concat([header,payload,Buffer.alloc(payload.length%2)]);
}
export async function movie(page,scene,kit){
  const {width:W,height:H,scale:S,id}=scene;
  const {seconds,fps,pan,width:w}=kit.depth.motion;
  const n=seconds*fps,h=750;
  const ext=Buffer.alloc(10);ext[0]=2;
  ext.writeUIntLE(w-1,4,3);ext.writeUIntLE(h-1,7,3);
  const frames=[Buffer.from('WEBP'),chunk('VP8X',ext),chunk('ANIM',Buffer.alloc(6))];
  const save=(file,b)=>writeFileSync(new URL(file,import.meta.url),b);
  const samples=[];
  let first;
  for(let i=0;i<=n;i++){
    const frame=await page.evaluate(({i,n,w,h,W,H})=>{
      const c=window.frame14(i/n),state=window.frame14.state;
      const canvas=Object.assign(document.createElement('canvas'),{width:w,height:h});
      const dst=canvas.getContext('2d');
      const x=(W-H*w/h)/2+state.pan;
      // Check anchor patches in original pixels before the camera crop and
      // compression. These joints sit outside the pool and the sway envelopes.
      const locks=[[441,399],[795,354],[1152,355],[795,551],[440,559],[1152,458],[444,708],[1151,660]]
        .map(([x,y])=>[(x*2+state.margin)/W,y*2/H]);
      const bytes=locks.flatMap(([x,y])=>Array.from(c.getImageData(Math.round(x*W)-10,Math.round(y*H)-10,21,21).data));
      if(!i)window.pins=bytes;
      const diff=bytes.reduce((s,b,k)=>s+(b!==window.pins[k]?1:0),0);
      dst.imageSmoothingQuality='high';
      dst.drawImage(c.canvas,x,0,H*w/h,H,0,0,w,h);
      const src=canvas.toDataURL('image/webp',.9).split(',')[1];
      return {state:{...state,x,margin:W-x-H*w/h,diff},src};
    },{i,n,w,h,W,H});
    const {state,src}=frame;
    assert.equal(state.covered,0,'foreground overlap at '+i);assert(state.x>=0&&state.margin>=0);
    assert.equal(state.diff,0,'anchor drift at '+i);
    if(i===0)first=src;
    if(i===n){assert(src===first,'seam');break;}
    samples.push(state);
    const b=Buffer.from(src,'base64');
    // Discard the standalone image envelope and its colour profile.
    let vp8;
    for(let j=12;j+8<=b.length;){
      const size=b.readUInt32LE(j+4),next=j+8+size+(size%2);
      if(b.toString('ascii',j,j+4)==='VP8 ')vp8=b.subarray(j,next);
      j=next;
    }
    assert(vp8,'opaque VP8 frame expected');
    const header=Buffer.alloc(16);
    header.writeUIntLE(w-1,6,3);header.writeUIntLE(h-1,9,3);
    header.writeUIntLE(Math.round((i+1)*1000/fps)-Math.round(i*1000/fps),12,3);header[15]=2;
    frames.push(chunk('ANMF',Buffer.concat([header,vp8])));
  }
  save('loop-'+id+'.webp',chunk('RIFF',Buffer.concat(frames)));
  save('checks/motion-'+id+'.json',JSON.stringify({w,h,n,seconds,wrap:true,samples},null,2)+'\n');
}
