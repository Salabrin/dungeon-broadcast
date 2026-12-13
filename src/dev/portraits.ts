import {drawParts2d,foeHeight,foeParts} from '../view/looks';

export function drawEnemy(canvas:HTMLCanvasElement,art:string){
  canvas.width=canvas.height=128;
  drawParts2d(canvas.getContext('2d')!,foeParts(art),64,115,Math.min(2.2,100/foeHeight(art)));
}
