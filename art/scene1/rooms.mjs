// Architect's schedule, west to east. Numbers are offsets in the room.
// First the arcade (left and right marks, bay count), then wall work,
// then lamps hanging from soffits and finally groups of belongings.
export const rooms=[
 ['porter’s lodge',[.47,11.53,2],'frost:0 banner:9.24','1.55','rack:2.08 bench:7 table:8.45 cask:10.64'],
 // Ground
 ['infirmary',[.44,10.56,2],'wash:2.47','4.96','bunk:8.81 bucket:10.5'],
 ['night mess',[.42,5.83,1],'banner:1.79','4.91','bench:1.83 table:3.36 stew:4.8 cask:8.52 cargo:9.65'],
 ['lockers',[4.14,10.55,1],'recess:0','1.32','chest:1.32 rack:5.24 trough:7.46 bucket:8.85'],
 ['quartermaster',[.45,2.74,1],'','8.9','cask:1.58 cargo:5.25 bunk:7.32 chest:9.7'],
 ['relief watch',[.42,10.58,2],'frost:1','','rack:1.64 chest:3.6 quilts:6.6 bench:8.48 bucket:9.82'],
 // Middle
 ['guardroom',[.46,4.8,1],'','7.52','rack:.96 cask:7.55'],
 ['laundry',[.43,10.57,2],'wash:2.04','','trough:2.85 bucket:4.26 chest:8.68 quilts:10.04'],
 ['cookhouse',[.42,6.87,1],'banner:1.92','4.91','bench:1.74 table:3.41 stew:4.93 bucket:6.05 cargo:9.79'],
 ['orderly',[.46,10.54,2],'recess:0','','trough:2.42 bunk:7.63 rack:9.72'],
 ['armoury',[6.24,10.6,1],'banner:8.34','2.44','cargo:1.31 chest:2.93 rack:7.26 bench:8.65 bucket:9.82'],
 // Upper
 ['morning watch',[.45,4.86,1],'frost:0','','quilts:4.06 bunk:8.62'],
 ['tailor',[.48,10.52,2],'wash:3.31','6.41','bucket:4.25 cask:6.41 bunk:8.73'],
 ['runner',[.45,10.55,2],'banner:3.33','','bucket:1 cargo:4.79 bench:6.46 table:9.67'],
 ['sergeant',[.45,10.55,2],'frost:0','9.92','rack:4.28 bunk:7.75 cask:9.92'],
 ['outpost',[.45,10.55,2],'recess:1','','cask:3.85 trough:8.04 bucket:9.54'],
 // Hall and low passages. Hall heights are in the fittings below.
 ['clan hall',[.52,69.48,11],'','',''],
 ['cistern',[.5,24.75,4],'recess:2','5.18 20.28 39.54','bucket:4.62 cask:12.07 trough:14.61 bucket:15.98 cargo:21.09 cask:22.48 chest:31.99 trough:37.2 cask:46.74 bucket:48.01 cargo:53.04'],
 ['stores',[.5,33.52,6],'recess:1','8.15 30.6 58.02','cargo:2.21 cask:3.54 bucket:8.61 trough:15.34 bucket:16.77 cask:21.06 cargo:28.1 chest:29.6 bucket:38.74 cask:44.41 trough:53.78 bucket:55.06 cargo:59.04 chest:60.67 cask:65.31']
];
export const hall={
 // type, zero-based bay, bottom, width, height
 insets:[['frost',0,-6.48,1.55,2.57],['recess',2,-5.6,1.21,1.61],
   ['gate',4,0,2.24,4.08],['recess',6,-3.24,1.98,2.61],
   ['frost',7,-4.22,1.69,2.85],['recess',8,-3.37,1.08,1.46]],
 mounts:[['banner',1.63,-8.03],['wash',13.85,-1.78],['banner',32.39,-6.77],['banner',61.83,-7.18],['sconce',1.46,-1.71]],
 lamps:[[5.45,-5.01],[39.3,-7.76],[67.51,-2.31]],
 furnishings:[[-5.4,'chest:1.24 bunk:8.54 cask:5.49 cargo:61.22 rack:67.02 chest:68.51'],
 [-2.7,'bench:1.32 stew:5.03 cask:8.55 cargo:13.36 chest:14.95 rack:55.37 cargo:56.87 cask:58.36 bench:62.98 table:64.43 stew:65.55 bucket:67.02'],
 [0,'rack:2.85 chest:5.3 cask:7.34 trough:11.76 bucket:13.22 cask:32.22 bucket:33.23 bench:37.27 table:42.42 stew:43.76 rack:46.25 cask:56.27 trough:58.34 bucket:59.73 cargo:62.04 rack:65.66 chest:67.41'],
 [-8.1,'cargo:21.84 cask:23.59 chest:36.82 rack:45.33 bucket:48.39']]
};
