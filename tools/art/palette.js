// A small cool ramp for haze and masonry, earths for lamp light and people.
const gamut=(`101621 191f2c 252d39 303e4a 3c4f5e 495e6f 566e80 647f90
354551 435663 516877 607788 6b8796 7492a2 85a4b3 a0c0cd c5dae0 38313a 514452 685761 846963 a0816c
bd9a77 d9b585 efd49e fff1c3 602e30 984238 cc6238 eb903b
51442b 727338 9da048 175052 208676 62c4ad`).split(/\s+/).map(
  hex=>hex.match(/../g).map(v=>parseInt(v,16)));

function reduce(c) {
  const image=pixels(c), d=image.data;
  for(let i=0;i<d.length;i+=4) {
    if(d[i+3]<90) { d.fill(0,i,i+4); continue; }
    const p=d.subarray(i,i+3);
    let best, distance=Infinity;
    for(const rgb of gamut) {
      const error=(p[0]-rgb[0])**2+(p[1]-rgb[1])**2+(p[2]-rgb[2])**2;
      if(error<distance) { distance=error; best=rgb; }
    }
    d.set(best,i); d[i+3]=255;
  }
  c.putImageData(image,0,0);
  return c;
}
