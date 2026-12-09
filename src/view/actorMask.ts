import type { Part } from './looks';

// The controls are HTML above a Phaser canvas. Cut the actual painted silhouettes
// out of their layer so the map keeps a single draw order at any camera zoom.
export class ActorMask {
  private group:SVGGElement;
  private shapes:string[]=[];
  private previous='';

  constructor() {
    const defs=document.createElementNS('http://www.w3.org/2000/svg','svg');
    defs.setAttribute('width','100%'); defs.setAttribute('height','100%');
    defs.style.cssText='position:absolute;inset:0;pointer-events:none'; defs.setAttribute('aria-hidden','true');
    defs.innerHTML='<defs><mask id="actor-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%"><rect width="100%" height="100%" fill="white"/><g fill="black"></g></mask></defs>';
    document.querySelector('#map')!.append(defs);
    this.group=defs.querySelector('g')!;
  }
  begin(){this.shapes.length=0;}
  transform(value:string){this.shapes.push(`<g transform="${value}">`);}
  endTransform(){this.shapes.push('</g>');}
  rect(x:number,y:number,w:number,h:number,r=0) {
    this.shapes.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/>`);
  }
  figure(parts:Part[],x:number,y:number,scale:number) {
    this.transform(`translate(${x} ${y}) scale(${scale})`);
    for(const p of parts) {
      if(p.t==='rect') this.rect(p.x,p.y,p.w,p.h,p.r);
      else if(p.t==='circ') this.shapes.push(`<circle cx="${p.x}" cy="${p.y}" r="${p.r}"/>`);
      else this.shapes.push(`<ellipse cx="${p.x}" cy="${p.y}" rx="${p.w/2}" ry="${p.h/2}"/>`);
    }
    this.endTransform();
  }
  finish(origin:{x:number;y:number},zoom:number) {
    const shapes=this.shapes.join('');
    if(shapes!==this.previous){this.group.innerHTML=shapes;this.previous=shapes;}
    this.group.setAttribute('transform',`translate(${origin.x} ${origin.y}) scale(${zoom})`);
  }
}
