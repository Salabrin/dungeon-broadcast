import { exhaustionBadge } from '../ui/exhaustion';
import { createCrateLayer } from '../ui/gifts';
import { Openings, breakthrough, fissure, fragments } from './cutStone';
import { ActorMask } from './actorMask';
import { createViewerFlights } from '../ui/viewerFlights';
import { createMapActions } from '../ui/mapActions';
import type { ActionPoint } from '../ui/actionPoints';
import { placeCard } from '../ui/itemCard';
import { RoomArt, containerTypes, containerX } from './roomArt';
import { FOES, BOSS } from '../sim/content';
import * as Phaser from 'phaser';
import { createMapEdges } from '../ui/mapEdges';
import { roomView, knowsContents, neighbours, type Order, RULES, groupAt, searchHunch, readLevel, containerCount, hiddenAt, type Foe, exhausted, maxHp, staminaLimit, outfit, type GameEvent, type GameState, type Room, type RoomId, type Refusal } from '../sim';
import { createFloorItems, type MapBox } from '../ui/floorItems';
import { roomLabel, searchText, FOE, living, creatureCard as cardText, noticedBeat, ui } from '../ui/strings';
import { foeHeight, foeParts, heroParts, type Part } from './looks';

/** What the scene needs from the rest of the game. It reads state and reports clicks; nothing more. */
export interface SceneHost {
  state(): GameState;
  order(order: Order): void;
  layout:import('../ui/floorItems').FloorLayout;
  openCrate(id:number):void;
  collect(id:number): Refusal|null;
  selected(): RoomId | null;
  select(id: RoomId | null): void;
  /** Advance the game by real seconds and return what happened. */
  frame(seconds: number): GameEvent[];
}

const W = 230, H = 150, GAP = 16, MARGIN = 48, FLOOR = 8;
const C = {
  rock: 0x252a34, dark: 0x151920, dim: 0x1b212b, lit: 0x28303d, floor: 0x4a556f, dimFloor: 0x2a3140,
  line: 0x2d3644, edge: 0x56617a, accent: 0xf0b64a, info: 0x62cfc4, bad: 0xff8d7c, good: 0x6fcf8a,
  door: 0x8a6a2c, ladder: 0xc9a25a, crack: 0xb08a55, text: '#e9ecf2', mute: '#a9b2c2',
};
const FONT = "'IBM Plex Sans', system-ui, sans-serif";
const HERO_SCALE = 1.2;

const roomX = (r: Room): number => r.col * (W + GAP);
const roomY = (r: Room): number => r.row * (H + GAP);
const standX = (r: Room): number => roomX(r) + W * 0.3;
const groundY = (r: Room): number => roomY(r) + H - FLOOR;

const worldW = RULES.cols * (W + GAP) - GAP, worldH = RULES.rows * (H + GAP) - GAP;
const ladderWidth = 22;
const ladderLeft = (r: Room): number => roomX(r) + W - 38;
const doorLeft = (a: Room, b: Room): number => roomX(a.col < b.col ? a : b) + W;

export class FloorScene extends Phaser.Scene {
  private edgeMarks = createMapEdges((a,b)=>{
    this.follow = false;
    const s=this.host.state(), p=this.edgePosition(s.rooms[a]!,s.rooms[b]!);
    this.cameras.main.centerOn(p.x,p.y);
  });
  private actions = createMapActions(o=>this.host.order(o));
  invalidateActions():void { this.actions.invalidate(); }
  private actionPosition(s:GameState,p:ActionPoint) {
    const r=s.rooms[p.room]!;
    if(p.to!==undefined) return this.project(this.edgeMarker(r,s.rooms[p.to]!,p.kind));
    const ground=groundY(r);
    if(p.kind==='search') {
      const count=containerCount(r);
      const cluster=count ? containerX(0)+5 : 22;
      return this.project({x:roomX(r)+cluster,y:ground-(count?47:9)});
    }
    if(p.kind==='camp') return this.project({x:roomX(r)+W/2,y:ground-15});
    return this.project({x:roomX(r)+W/2+(p.kind==='scout'?30:-30),y:roomY(r)+H*.46});
  }
  private project({x,y}:{x:number;y:number}) {
    const cam=this.cameras.main;
    // Phaser updates midPoint at render time. Use the bounded scroll for this frame.
    return {x:cam.width/2+(x-cam.clampX(cam.scrollX)-cam.width/2)*cam.zoom,
      y:cam.height/2+(y-cam.clampY(cam.scrollY)-cam.height/2)*cam.zoom};
  }
  private edgeMarker(room:Room,to:Room,kind:string) {
    const p=this.edgePosition(room,to);
    // Keep a tool on the near face and leave the centre of an opening to passage.
    if(kind==='rubble' && room.row===to.row) p.y=roomY(room)+H/2;
    if(kind==='wall' || kind==='cracked') {
      if(room.row===to.row) p.y=roomY(room)+42;
      else p.x=roomX(room)+161;
    }
    if(kind==='build') return room.row===to.row ? {x:p.x,y:p.y-38} : {x:p.x-38,y:p.y};
    const inset=['rubble','wall','cracked'].includes(kind) ? GAP/2+17 : 0;
    return {x:p.x-Math.sign(to.col-room.col)*inset,y:p.y-Math.sign(to.row-room.row)*inset};
  }
  private edgePosition(a:Room,b:Room) {
    const up=a.row<b.row?a:b;
    const wall= !this.host.state().edges.some(e=>e.kind!=='wall' &&
      ((e.a===a.id && e.b===b.id)||(e.b===a.id && e.a===b.id)));
    if(wall) return {x:(roomX(a)+roomX(b)+W)/2,y:(roomY(a)+roomY(b)+H)/2};
    return a.row===b.row ? {x:doorLeft(a,b)+GAP/2,y:groundY(a)-24}
      : {x:ladderLeft(up)+ladderWidth/2,y:roomY(up)+H+GAP/2};
  }
  private actorMask = new ActorMask();
  private viewerFlights = createViewerFlights();
  private crates=createCrateLayer(id=>this.openGift(id));
  giftsSettled(){return this.crates.settled(this.host.state());}
  openGift(id:number){this.host.openCrate(id);}
  private floorItems = createFloorItems(id=>this.host.collect(id));
  floorLayout(){return this.floorItems.layout();}

  private g!: Phaser.GameObjects.Graphics;
  private stoneOrigin = '';
  private openings!: Openings;
  private reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  private broken = new WeakSet<object>();
  private braceSides = new WeakMap<object,number>();
  private burst?: {x:number;y:number;start:number};
  private map = document.querySelector<HTMLElement>('#map')!;
  private links!: Phaser.GameObjects.Graphics;
  private actors!: Phaser.GameObjects.Graphics;
  private art!: RoomArt;
  private tired=exhaustionBadge();
  private plates:Phaser.GameObjects.Text[]=[];
  private plateCount=0;
  private occupied: {x:number; y:number; halfWidth:number; height:number; actor?:boolean}[] = [];
  private hoverZones:{x:number;y:number;w:number;h:number;line?:string;foe?:Foe;room:Room}[]=[];
  private hint=document.createElement('div');
  private card=document.createElement('div');
  private follow = true;
  private dragFrom: { x: number; y: number; scrollX: number; scrollY: number; moved: boolean } | null = null;
  private flash = new Map<string, number>(); // 'hero' or 'foe:<index>' -> seconds left

  constructor(private host: SceneHost) {
    super('floor');
    this.floorItems.restore(host.layout);
    this.crates.prime(host.state());
  }

  create(): void {
    this.tired.badge.classList.add('map-badge');this.map.append(this.tired.badge);
    this.hint.className='edge-hint map-hint'; this.hint.hidden=true;
    this.card.className='item-card enemy-card'; this.card.hidden=true;
    this.card.setAttribute('role','tooltip');
    document.querySelector('#map')!.append(this.hint);document.body.append(this.card);
    this.art = new RoomArt(this);
    this.openings = new Openings(this);
    this.g = this.add.graphics();
    this.links = this.add.graphics().setDepth(3);
    this.actors = this.add.graphics().setDepth(5);
    this.fitCamera(true);
    this.scale.on('resize', () => this.fitCamera());

    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => {
      this.dragFrom = { x: p.x, y: p.y, scrollX: this.cameras.main.scrollX, scrollY: this.cameras.main.scrollY, moved: false };
    });
    this.input.on('pointermove', (p: Phaser.Input.Pointer) => {
      if (!this.dragFrom || !p.isDown) return;
      const dx = p.x - this.dragFrom.x, dy = p.y - this.dragFrom.y;
      if (Math.hypot(dx, dy) > 6) { this.dragFrom.moved = true; this.follow = false; }
      if (this.dragFrom.moved) {
        const cam = this.cameras.main;
        cam.setScroll(this.dragFrom.scrollX - dx / cam.zoom, this.dragFrom.scrollY - dy / cam.zoom);
      }
    });
    this.input.on('pointerup', (p: Phaser.Input.Pointer) => {
      const drag = this.dragFrom;
      this.dragFrom = null;
      if (drag?.moved) return;
      const at = this.cameras.main.getWorldPoint(p.x, p.y);
      const room = this.host.state().rooms.find(
        (r) => (r.knowledge !== 'unknown') && at.x >= roomX(r) && at.x <= roomX(r) + W && at.y >= roomY(r) && at.y <= roomY(r) + H,
      );
      this.host.select(room ? room.id : null);
    });
    this.input.on('wheel', (p: Phaser.Input.Pointer, _o: unknown, _dx: number, dy: number) => {
      this.follow = false;
      const cam = this.cameras.main;
      const before = 1 / cam.zoom;
      const originalX = cam.scrollX, originalY = cam.scrollY;
      this.setMapZoom(cam.zoom * Math.exp(-dy * 0.0015));
      // Preserve the point beneath the cursor, up to the floor bounds.
      const shift = before - 1 / cam.zoom;
      cam.setScroll(originalX + (p.x - cam.width / 2) * shift, originalY + (p.y - cam.height / 2) * shift);
    });
  }

  /** Bring the camera back to the hero, for example after an order. */
  followHero(): void {
    this.follow = true;
  }

  /** Forget everything drawn for the old floor. */
  reset(): void {
    this.flash.clear();
    this.burst=undefined;
    this.map.style.translate='';
    this.broken=new WeakSet();
    this.floorItems.reset(); this.crates.reset(); this.crates.prime(this.host.state());
    this.viewerFlights.reset();
    this.actions.close();
    this.follow = true;
  }

  private fitCamera(initial = false): void {
    const cam = this.cameras.main;
    this.setMapZoom(initial ? cam.height / (worldH + 2 * MARGIN) : cam.zoom);
    if (initial) cam.centerOn(standX(this.host.state().rooms[this.host.state().hero.at]!), worldH / 2);
  }

  private setMapZoom(value: number): void {
    const cam = this.cameras.main;
    const fit = Math.min(cam.width / (worldW + 2 * MARGIN), cam.height / (worldH + 2 * MARGIN), 1.6);
    cam.setZoom(Phaser.Math.Clamp(value, fit, 1.6));
    this.map.style.setProperty('--map-zoom',String(cam.zoom));
    const width = Math.max(worldW + 2 * MARGIN, cam.displayWidth);
    const height = Math.max(worldH + 2 * MARGIN, cam.displayHeight);
    this.map.parentElement!.style.backgroundSize=(128*cam.zoom)+'px '+(48*cam.zoom)+'px';
    this.stoneOrigin='';
    cam.setBounds((worldW - width) / 2, (worldH - height) / 2, width, height);
  }

  /** Canvas coordinates for capture tools to click a known room in the current camera. */
  roomPoint(room: Room): { x: number; y: number } {
    return this.project({x:roomX(room)+W/2,y:roomY(room)+H/2});
  }

  override update(_time: number, deltaMs: number): void {
    const dt = Math.min(0.25, deltaMs / 1000);
    // Phaser smooths animation deltas. The simulation clock needs actual elapsed time.
    const events = this.host.frame(Math.min(0.25, this.game.loop.rawDelta / 1000));
    const s = this.host.state();
    for (const e of events) this.react(s, e);
    for (const [k, v] of this.flash) v - dt <= 0 ? this.flash.delete(k) : this.flash.set(k, v - dt);
    if (this.follow && !this.dragFrom) {
      const cam = this.cameras.main;
      const pos = this.heroPos(s);
      const target = cam.getScroll(pos.x, pos.y - H / 2);
      const amount = Math.min(1, dt * 3);
      cam.setScroll(cam.scrollX + (target.x - cam.scrollX) * amount, cam.scrollY + (target.y - cam.scrollY) * amount);
    }
    // One background below both the transparent canvas and the viewer strip.
    const origin=this.project({x:0,y:0});
    const offset=Math.round(origin.x)+'px '+Math.round(origin.y)+'px';
    if(offset!==this.stoneOrigin) {
      this.map.parentElement!.style.backgroundPosition=Math.round(origin.x)+'px '+(this.map.offsetTop+Math.round(origin.y))+'px';
      this.stoneOrigin=offset;
    }
    this.occupied=[];
    this.edgeMarks.update(s,(a,b,kind)=>{
      const cam=this.cameras.main, p=this.edgeMarker(a,b,kind);
      this.occupied.push({x:p.x,y:p.y+20/cam.zoom,halfWidth:22/cam.zoom,height:40/cam.zoom});
      return this.project(p);
    });
    this.hoverZones=[];
    this.actors.clear();
    this.drawRooms(s);
    this.drawOpenings(s,events.some(e=>e.type==='edgeOpened' && e.wall));
    this.actorMask.begin();
    this.drawActors(s);
    this.actorMask.finish(this.project({x:0,y:0}),this.cameras.main.zoom);
    this.art.end();
    this.hoverDetails(s);
    const here=s.rooms[s.hero.at]!;
    const zoom=this.cameras.main.zoom;
    for(const {room} of neighbours(s,here.id)) {
      const p=this.edgePosition(here,room);
      this.occupied.push({x:p.x,y:p.y+20/zoom,halfWidth:21/zoom,height:40/zoom});
    }
    this.crates.update(s,id=>this.roomPoint(s.rooms[id]!),zoom);
    const blocks=this.floorItems.update(s,events,r=>this.roomPoint(r),this.cameras.main.zoom, (room,actorsOnly) => {
      const x=roomX(room), ground=groundY(room);
      return this.occupied.filter(b => (!actorsOnly || b.actor) && b.y >= ground-24 && b.y-b.height <= ground &&
        b.x+b.halfWidth >= x && b.x-b.halfWidth <= x+W)
        .map(b => [b.x-x-b.halfWidth,b.x-x+b.halfWidth]);
    });
    const camera=this.cameras.main;
    const actors:MapBox[]=this.occupied.filter(b=>b.actor).map(b=>{
      const {x,y}=this.project(b);
      return {left:x-b.halfWidth*camera.zoom,right:x+b.halfWidth*camera.zoom,top:y-b.height*camera.zoom,bottom:y};
    });
    this.actions.update(s,this.host.selected(),p=>this.actionPosition(s,p));
    this.viewerFlights.update(events,dt,id => {
      const p = this.roomPoint(s.rooms[id]!);
      return {x:p.x,y:p.y-H*zoom/2};
    },[...actors,...blocks]);
    const pointer=this.input.activePointer;
    if(this.game.canvas.matches(':hover') && !pointer.isDown) {
      const at=camera.getWorldPoint(pointer.x,pointer.y);
      const floor=groundY(here), count=containerCount(here);
      const onContainer=Array.from({length:Math.max(count,1)},(_,i)=>roomX(here)+containerX(i))
        .some(x=>Math.abs(x-at.x)<17 && at.y>floor-32 && at.y<=floor);
      const onCamp=Math.abs(roomX(here)+W/2-at.x)<18 && Math.abs(at.y-floor+15)<17;
      this.actions.hoverThing(here.id,onContainer?'search':onCamp?'camp':null);
    }

  }

  // ---------- rooms ----------

  private drawRooms(s: GameState): void {
    const g = this.g;
    g.clear();
    const sel = this.host.selected();
    this.art.begin();
    for (const room of s.rooms) {
      const view=roomView(room);
      if (view.look==='dark' || room.sealed) continue;
      const x=roomX(room), y=roomY(room), ground=groundY(room);
      const grey=view.look==='seen', cleared=room.knowledge==='cleared';
      const light=(cleared ? 1 : grey ? .6 : .57)*(view.look==='remembered' ? .82 : 1);
      g.fillStyle(cleared ? 0x59657f : 0x3c4350).fillRect(x-3,y-3,W+6,H+6);
      g.fillStyle(grey ? 0x212121 : cleared ? C.lit : 0x12161d).fillRect(x,y,W,H);
      this.art.draw(grey?'fog-'+view.family:view.family,x+W/2,y+71,light);
      g.fillStyle(grey ? 0x515151 : cleared ? 0x879ac3 : 0x455064).fillRect(x,ground,W,FLOOR);
      this.hoverZones.push({x:x+W/2,y:y+H/2,w:W,h:H,room,line:[roomLabel(room), view.contents && room.knowledge==='cleared' ? (room.camp ? ui.campFacts : ui.clearFacts) : '',
        view.contents ? searchText.marks[room.mark] : '', view.contents?.searched ? searchText.done : ''].filter(Boolean).join(' · ')});
      if(view.contents) this.drawSearch(s,room,x,ground,light);
      if (view.contents?.camp) {
        this.drawCamp(this.actors,x+W*.56,ground);
        this.occupied.push({x:x+W*.56,y:ground,halfWidth:20,height:30});
      }
      if (room.exit) {
        this.drawGate(this.actors,x+W*.34,ground,room.knowledge==='cleared',grey);
        this.occupied.push({x:x+W*.34,y:ground,halfWidth:19,height:58});
      }
      if (s.hero.at===room.id) g.lineStyle(2,C.accent).strokeRoundedRect(x,y,W,H,5);
      if (sel===room.id) g.lineStyle(3,C.info).strokeRoundedRect(x-3,y-3,W+6,H+6,7);
    }
  }

  private drawOpenings(s:GameState,knockedThrough:boolean) {
    const g=this.links, now=this.time.now, reduced=this.reducedMotion.matches;
    const here=s.rooms[s.hero.at]!;
    const job=s.act.type==='work' ? s.act : undefined;
    g.clear();
    this.openings.begin();
    for(const e of s.edges) {
      const a=s.rooms[e.a]!, b=s.rooms[e.b]!, slab=a.row!==b.row;
      const first=(slab ? a.row<b.row : a.col<b.col) ? a : b;
      const last=first===a ? b : a;
      const x=slab ? ladderLeft(first)+ladderWidth/2 : roomX(first)+W+GAP/2;
      const y=groundY(first);
      if(e.brokenThrough && !this.broken.has(e)) {
        if(knockedThrough) this.burst={x,y:y+(slab ? 12 : -33),start:now};
        this.broken.add(e);
      }
      if(a.knowledge==='unknown' && b.knowledge==='unknown') continue;
      if(e.kind==='wall') {
        if((a.wallKnown || b.wallKnown) && !(job && [a.id,b.id].includes(job.order.from) && [a.id,b.id].includes(job.order.to)))
          fissure(g,x,y+(slab ? 13 : -37),slab,0,now,false);
        continue;
      }
      const attack=e.barricade?.attack;
      let side=0;
      if(e.barricade) {
        // Construction happens at Mara's end. A loaded save carries no builder side.
        side=this.braceSides.get(e.barricade) ?? (attack ? (attack.from===first.id ? 1 : -1) : (here.col<=first.col ? -1 : 1));
        this.braceSides.set(e.barricade,side);
      }
      this.openings.draw(e,first,last,x,y,side,attack && !reduced ? 2.4*Math.sin(now/32) : 0);
      if(attack) {
        const mark=y-(slab?23:83);
        g.fillStyle(0x321e23).fillCircle(x,mark,9);
        g.lineStyle(1.5,C.bad).strokeCircle(x,mark,9);
        g.fillStyle(C.bad).fillRect(x-1.5,mark-6,3,7).fillRect(x-1.5,mark+3,3,2);
        if(!reduced) fragments(g,x+side*16,y-(slab?5:30),now,0xe6b478,4);
      }
    }
    this.openings.end();
    if(job && job.order.method==='pickaxe') {
      const a=s.rooms[job.order.from]!, b=s.rooms[job.order.to]!;
      const edge=s.edges.find(e=>(e.a===a.id && e.b===b.id)||(e.a===b.id && e.b===a.id));
      if(!edge || edge.kind==='wall'){
        const slab=a.row!==b.row, first=a.row<b.row?a:b;
        const x=slab ? ladderLeft(first)+ladderWidth/2 : doorLeft(a,b)+GAP/2;
        fissure(g,x,slab ? groundY(first)+13 : groundY(a)-37,slab,1+Math.min(2,Math.floor(3*job.t/job.duration)),now,!reduced);
      }
    }
    if(this.burst) {
      const t=(now-this.burst.start)/300;
      if(t>=1) {this.burst=undefined;this.map.style.translate='';}
      else {
        breakthrough(g,this.burst.x,this.burst.y,t,reduced);
        this.map.style.translate=reduced ? '' : (Math.sin(t*30)*3.5*(1-t)).toFixed(2)+'px 0';
      }
    }
  }

  private drawSearch(s:GameState,room:Room,x:number,ground:number,light:number) {
    const hunch=searchHunch(room);
    const count=containerCount(room);
    const pulse=.76+.24*Math.sin(this.time.now/230);
    const addMark=(key:string,cx:number,cy:number,line:string,angle=0,alpha=pulse)=>{
      this.art.draw(key,cx,cy,light*alpha,angle,4);
      this.hoverZones.push({x:cx,y:cy,w:36,h:36,line,room});
    };
    for(let i=0;i<count;i++) {
      const key=containerTypes[(room.id+i)%containerTypes.length]!;
      const opened=i<room.opened, cx=x+containerX(i);
      this.occupied.push({x:cx,y:ground,halfWidth:16,height:31});
      const shake=s.act.type==='search' && s.hero.at===room.id && i===room.opened ? Math.sin(s.act.t*21) : 0;
      this.art.draw(key+(opened?'-open':''),cx+2*shake,ground-15,light*(opened || hunch==='empty' ? .7 : 1),5*shake,4);
      if(!opened && hunch) {
        addMark(hunch==='worth'?'glint':'web',cx,ground-31,living.thought[hunch],0,hunch==='worth'?pulse:1);
        this.hoverZones.push({x:cx,y:ground-15,w:30,h:30,line:living.thought[hunch],room});
      }
    }
    if(!count) {
      if(room.searched) this.art.draw('searched',x+22,ground-9,light);
      else if(hunch) addMark(hunch==='worth'?'glint':'web',x+22,ground-17,living.thought[hunch]);
    }
    const passage=room.draught ? hiddenAt(s,room.id) : undefined;
    const exitMark=(to:Room,key:string,line:string)=>{
      const dx=Math.sign(to.col-room.col),dy=Math.sign(to.row-room.row);
      const wall=key==='shimmer';
      const cx=dx ? x+(dx>0?W-20:20) : wall ? x+W/2 : ladderLeft(room)+ladderWidth/2;
      const cy=dy ? roomY(room)+(dy>0?H-21:21) : wall ? roomY(room)+H/2 : ground-28;
      addMark(key,cx,cy,line,wall ? (dy?90:0) : Math.atan2(dy,dx)*180/Math.PI);
    };
    if(room.direction!==null) exitMark(s.rooms[room.direction]!,'way',living.thought.direction);
    if(passage) exitMark(s.rooms[passage.a===room.id?passage.b:passage.a]!,'shimmer',cardText.draught);
  }

  private hoverDetails(s:GameState) {
    const pointer=this.input.activePointer;
    const at=this.cameras.main.getWorldPoint(pointer.x,pointer.y);
    const zone=this.game.canvas.matches(':hover') ? [...this.hoverZones].reverse().find(z=>Math.abs(at.x-z.x)<=z.w/2 && Math.abs(at.y-z.y)<=z.h/2) : undefined;
    this.hint.hidden=!zone?.line;
    if(zone?.line) this.hint.textContent=zone.line;
    this.card.hidden=!zone?.foe;
    if(!zone?.foe) return;
    const {room,foe}=zone, lv=readLevel(s,room,foe);
    const plate=lv ? lv[0]===lv[1]?String(lv[0]):lv.join('–') : '?';
    const def=FOES.find(f=>f.kind===foe.kind) ?? BOSS;
    const stats=[[cardText.health,foe.hp+'/'+foe.maxHp],[cardText.attack,foe.atk],[cardText.xp,foe.xp],
      [cardText.compare,!lv ? '?' : lv[0]>s.hero.level ? cardText.high : lv[1]<s.hero.level ? cardText.low : cardText.even]];
    const html=`<strong>${FOE[foe.kind]![0]}</strong><div class="kind">${cardText.behaviour[def.behaviour]}</div><div class="headline"><b>${plate}</b></div>`+
      stats.map(([key,value])=>`<div class="stat"><span>${key}</span><b>${lv?value:'?'}</b></div>`).join('')+
      (!lv || !room.inSight ? '<footer>'+(!lv?cardText.hard:cardText.remembered)+'</footer>' : '');
    if(this.card.innerHTML!==html) this.card.innerHTML=html;
    const b=this.game.canvas.getBoundingClientRect();
    placeCard(this.card,b.left+pointer.x,b.top+pointer.y);
  }

  private drawCamp(g: Phaser.GameObjects.Graphics, x: number, ground: number): void {
    g.fillStyle(0x6fcf8a, 0.9).fillTriangle(x - 20, ground, x + 20, ground, x, ground - 30);
    g.fillStyle(C.lit).fillTriangle(x - 6, ground, x + 6, ground, x, ground - 16);
  }

  private drawGate(g: Phaser.GameObjects.Graphics, x: number, ground: number, open: boolean, grey:boolean): void {
    g.fillStyle(grey ? 0x424242 : open ? 0xf0d58a : 0x39415a).fillRoundedRect(x - 18, ground - 58, 36, 58, { tl: 18, tr: 18, bl: 0, br: 0 });
    g.lineStyle(2, grey ? 0x909090 : open ? C.accent : 0x8b94a8, 1).strokeRoundedRect(x - 18, ground - 58, 36, 58, { tl: 18, tr: 18, bl: 0, br: 0 });
  }

  // ---------- actors ----------

  private heroPos(s: GameState): { x: number; y: number } {
    const here = s.rooms[s.hero.at]!;
    if (s.act.type === 'walk' && s.act.path.length) {
      const to = s.rooms[s.act.path[0]!]!;
      const k = Math.min(1, s.act.t / (RULES.walkTime * (exhausted(s) ? 2 : 1)));
      const ladder = here.row !== to.row;
      const boundary = ladder ? ladderLeft(here) + ladderWidth / 2 : doorLeft(here, to);
      const toRight = here.col < to.col;
      const near = boundary + (!ladder && !toRight ? GAP : 0);
      const far = boundary + (!ladder && toRight ? GAP : 0);
      const prev = s.act.via === null ? null : s.rooms[s.act.via]!;
      const startX = !prev ? standX(here) : prev.row !== here.row ? ladderLeft(here) + ladderWidth / 2 :
        prev.col < here.col ? roomX(here) : roomX(here) + W;
      const endX = s.act.path.length > 1 && !to.memory.present ? far : standX(to);
      const approach = Math.abs(near - startX);
      const cross = ladder ? Math.abs(groundY(to) - groundY(here)) : GAP;
      const depart = Math.abs(endX - far);
      const distance = k * (approach + cross + depart);
      if (distance < approach) return { x: Phaser.Math.Linear(startX, near, distance / approach), y: groundY(here) };
      if (distance < approach + cross) {
        const t = (distance - approach) / cross;
        return { x: Phaser.Math.Linear(near, far, t), y: Phaser.Math.Linear(groundY(here), groundY(to), t) };
      }
      return { x: depart ? Phaser.Math.Linear(far, endX, (distance - approach - cross) / depart) : far, y: groundY(to) };
    }
    return { x: standX(here), y: groundY(here) };
  }

  private parts(g: Phaser.GameObjects.Graphics, parts: Part[], ox: number, oy: number, scale: number, alpha = 1, tint = false): void {
    this.actorMask.figure(parts,ox,oy,scale);
    for (const p of parts) {
      g.fillStyle(tint ? 0xffffff : p.c, alpha);
      if (p.t === 'rect') p.r ? g.fillRoundedRect(ox + p.x * scale, oy + p.y * scale, p.w * scale, p.h * scale, Math.min(p.r * scale, (p.w * scale) / 2, (p.h * scale) / 2)) : g.fillRect(ox + p.x * scale, oy + p.y * scale, p.w * scale, p.h * scale);
      else if (p.t === 'circ') g.fillCircle(ox + p.x * scale, oy + p.y * scale, p.r * scale);
      else g.fillEllipse(ox + p.x * scale, oy + p.y * scale, p.w * scale, p.h * scale);
    }
  }

  private bar(g: Phaser.GameObjects.Graphics, x: number, y: number, w: number, share: number, color: number): void {
    this.actorMask.rect(x-w/2,y,w,5);
    g.fillStyle(0x0c0e12).fillRect(x - w / 2, y, w, 5);
    g.fillStyle(color).fillRect(x - w / 2, y, Math.max(0, w * Math.min(1, share)), 5);
  }

  private drawActors(s: GameState): void {
    const g = this.actors;
    this.plateCount=0;
    const hero=this.heroPos(s);
    for (const room of s.rooms) {
      if(!room.memory.present) continue;
      const group=room.inSight ? groupAt(s,room.id) : undefined;
      const fight=room.id===s.hero.at && s.act.type==='fight';
      const from=group && s.rooms[group.from]!.inSight && knowsContents(s.rooms[group.from]!) ? s.rooms[group.from]! : room;
      const k=group ? Math.min(1,(s.time-group.movedAt)/2) : 1;
      const ox=Phaser.Math.Linear(roomX(from),roomX(room),k)+W*.56;
      const ground=Phaser.Math.Linear(groundY(from),groundY(room),k);
      const foes=group?.foes ?? room.memory.foes;
      foes.forEach((foe,i)=>{
        if(foe.hp<=0) return;
        const x=ox+i*46;
        const alpha=room.inSight ? 1 : .53;
        const height=foeHeight(foe.kind)*1.15;
        this.parts(g,foeParts(foe.kind),x,ground,1.15,alpha,fight && this.flash.has('foe:'+i));
        if(fight) this.bar(g,x,ground-height-7,36,foe.hp/foe.maxHp,C.bad);
        const level=readLevel(s,room,foe);
        const label=level ? level[0]===level[1] ? String(level[0]) : level.join('–') : '?';
        const colour=!level ? '#d0cadd' : level[0]>s.hero.level ? '#ffac9b' : level[1]<s.hero.level ? '#93dbac' : '#f2cb7a';
        const plate=this.plates[this.plateCount] ?? this.add.text(0,0,'',{fontFamily:FONT,fontSize:'14px',
          fontStyle:'bold',backgroundColor:'#10151c',padding:{x:5,y:1}}).setOrigin(.5,1).setResolution(2).setDepth(6);
        this.plates[this.plateCount++]=plate;
        plate.setText(label);
        let top=ground-height-(fight ? 10 : 3);
        if(Math.abs(x-hero.x)<32+plate.width/2 && top>hero.y-92 && top-plate.height<hero.y)
          top=hero.y-94;
        plate.setPosition(x,top).setColor(colour).setAlpha(room.inSight ? 1 : .85).setVisible(true);
        this.actorMask.rect(x-plate.width/2,top-plate.height,plate.width,plate.height);
        const h=ground-top+plate.height;
        this.occupied.push({x,y:ground,halfWidth:Math.max(24,plate.width/2),height:h,actor:true});
        this.hoverZones.push({x,y:ground-h/2,w:Math.max(38,plate.width),h,room,foe});
      });
    }
    for(let i=this.plateCount;i<this.plates.length;i++) this.plates[i]!.setVisible(false);
    // The hero.
    const p = this.heroPos(s);
    const h = s.hero;
    this.occupied.push({x:p.x,y:p.y,halfWidth:s.act.type==='ko' ? 94 : 32,height:90,actor:true});
    const hit = this.flash.has('hero');
    if (s.act.type === 'ko') {
      this.actorMask.transform(`translate(${p.x-20} ${p.y-10}) rotate(-90)`);
      g.save();
      g.translateCanvas(p.x - 20, p.y - 10);
      g.rotateCanvas(-Math.PI / 2);
      this.parts(g, heroParts(outfit(s)), 0, 0, HERO_SCALE, 0.75);
      g.restore();
      this.actorMask.endTransform();
    } else if(exhausted(s)) {
      const walking=s.act.type==='walk', moving=!this.reducedMotion.matches;
      const phase=moving ? (s.time+s.carry)%1.35/1.35 : 0;
      const drag=walking ? Math.sin(phase*Math.PI*2) : 0;
      const parts=heroParts(outfit(s));
      // Bend the equipped upper body forward over two shuffling feet.
      const stooped=parts.slice(1).map(part=>({...part,x:part.x+(-part.y-10)*.26,y:part.y*.78-2}));
      const legs:Part[]=[{t:'rect',x:-7+drag*3,y:-12,w:6,h:12,c:0x55607a},
        {t:'rect',x:1-drag*3,y:-12,w:6,h:12-Math.max(0,drag)*2,c:0x67718a}];
      this.parts(g,[...legs,...stooped],p.x-(hit?4:0),p.y-Math.max(0,drag),HERO_SCALE,1,hit);
      for(const offset of [0,.52]) {
        const t=(phase+offset)%1;
        g.fillStyle(0x9fe7f1,1-t*.75).fillEllipse(p.x+20+t*12,p.y-46-14*t+24*t*t,3,5);
      }
      if(!walking) g.fillStyle(0xd8e3e2,.52*(1-phase)).fillEllipse(p.x+23+phase*17,p.y-39-phase*5,5+phase*10,3+phase*6);
    } else {
      this.parts(g, heroParts(outfit(s)), p.x - (hit ? 4 : 0), p.y, HERO_SCALE, 1, hit);
    }
    const top = p.y - (exhausted(s) ? 58 : 74) * HERO_SCALE;
    this.tired.display(exhausted(s));
    if(exhausted(s)) {
      const pos=this.project({x:p.x,y:top-3});
      this.tired.badge.style.left=pos.x+'px';this.tired.badge.style.top=pos.y+'px';
    }
    this.bar(g, p.x, top, 46, h.hp / maxHp(h.level), C.good);
    this.bar(g, p.x, top + 7, 46, h.stamina / staminaLimit(s), C.accent);

  }

  // ---------- feedback ----------

  private float(x: number, y: number, text: string, color: string): void {
    const t = this.add.text(x, y, text, { fontFamily: FONT, fontSize: '16px', fontStyle: '600', color, stroke: '#101319', strokeThickness: 4 })
      .setOrigin(0.5, 1).setDepth(10).setResolution(Math.max(2, window.devicePixelRatio || 1));
    this.tweens.add({ targets: t, y: y - 34, alpha: 0, duration: 1100, ease: 'Cubic.easeOut', onComplete: () => t.destroy() });
  }

  private react(s: GameState, e: GameEvent): void {
    const room = s.rooms[s.hero.at]!;
    const hero = this.heroPos(s);
    const foeX = (i: number): number => roomX(room) + W * 0.56 + i * 46;
    switch (e.type) {
      case 'hit':
      case 'kill':
        this.flash.set('foe:' + e.index, 0.18);
        this.float(foeX(e.index), groundY(room) - foeHeight(e.kind) * 1.15 - 16, String(e.dmg), C.text);
        break;
      case 'hurt':
        this.flash.set('hero', 0.18);
        this.float(hero.x, hero.y - 100, '-' + e.dmg, '#ff8d7c');
        break;
      case 'noticed': this.float(hero.x + 36, hero.y - 75, noticedBeat, '#ff8d7c'); break;
      case 'levelup': this.float(hero.x, hero.y - 118, ui.level + e.level, '#f0b64a'); break;
      case 'supplies': break; // The log records the supply gain.
      default: break;
    }
  }
}
