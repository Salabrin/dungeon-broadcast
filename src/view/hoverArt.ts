import type * as Phaser from 'phaser';

// All map textures are painted at two pixels per world unit. Dilate their
// alpha mask before compositing the original ink, including interior holes.
export function hoverArt(scene:Phaser.Scene,img:Phaser.GameObjects.Image,key:string,w:number,h:number,
  amount:number,grow:boolean,ox=.5,oy=.5) {
  if(!amount) {img.setTexture(key).setDisplaySize(w,h).setOrigin(ox,oy);return;}
  const name='outlined:'+key,pad=4;
  const source=scene.textures.get(key).getSourceImage() as HTMLCanvasElement;
  if(!scene.textures.exists(name)) {
    const tex=scene.textures.createCanvas(name,source.width+2*pad,source.height+2*pad)!;
    const c=tex.context;
    for(let i=0;i<8;i++) {
      const angle=i*Math.PI/4;
      c.drawImage(source,pad+3*Math.cos(angle),pad+3*Math.sin(angle));
    }
    c.globalCompositeOperation='source-in';c.fillStyle='#ffe1a2';c.fillRect(0,0,c.canvas.width,c.canvas.height);
    c.globalCompositeOperation='source-over';c.drawImage(source,pad,pad);tex.refresh();
  }
  const scale=grow?1+.10*amount:1;
  img.setTexture(name).setOrigin((source.width*ox+pad)/(source.width+2*pad),(source.height*oy+pad)/(source.height+2*pad))
    .setDisplaySize((w+2*pad*w/source.width)*scale,(h+2*pad*h/source.height)*scale);
}
