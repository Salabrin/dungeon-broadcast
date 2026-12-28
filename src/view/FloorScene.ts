import {enemyById} from '../sim/catalog';
import { createHunch } from '../ui/hunch';
import { exhaustionBadge } from '../ui/exhaustion';
import { createCrateLayer } from '../ui/gifts';
import { Openings, breakthrough, fissure, fragments } from './cutStone';
import { createViewerFlights } from '../ui/viewerFlights';
import {createRoomInput,type Thing} from '../ui/roomInput';
import {way,climb,center} from '../sim/geometry';
import {stepAt,stepX,roomWidth,roomHeight} from './roomScale';
import { RoomArt } from './roomArt';
import * as Phaser from 'phaser';
import { createMapEdges } from '../ui/mapEdges';
import { solidWall,breakSteps,roomView, knowsContents, edgeStep, route, obstacleAt, usablePickaxe, type Order, RULES, floorReach, seesSteps, lead, type Group, searchHunch, searchPrice, readLevel, containerCount, hiddenAt, exhausted, maxHp, staminaLimit, outfit, type Foe, type GameEvent, type GameState, type Room, type RoomId, type Refusal } from '../sim';
import { createFloorItems, type MapBox } from '../ui/floorItems';
import { roomThings as names, foeName, living, creatureCard as cardText, noticedBeat, ui } from '../ui/strings';
import { foeHeight, foeParts, heroParts, type Part } from './looks';

declare const __WORKBENCH__:boolean;

/** What the scene needs from the rest of the game. It reads state and reports clicks; nothing more. */
export interface SceneHost {
  gift():void;
  aiming():boolean;
  state(): GameState;
  display?():GameState;
  free?():boolean;
  order(order: Order): Refusal|null;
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
const roomY = (r: Room): number => (r.row+1)*(H+GAP)-GAP-roomHeight(r);
const groundY = (r: Room): number => roomY(r) + roomHeight(r) - FLOOR;

const ladderX=(a:Room,b:Room)=>roomX(a)+stepX(edgeStep(a,b),a);
const doorLeft=(a:Room,b:Room)=>Math.max(roomX(a),roomX(b))-GAP;
const slabBetween=(a:Room,b:Room)=>way(a,b)==='ladder';
type Member={foe:Foe;group?:Group;party?:{home:number;from:number;behaviour:Group['behaviour']};index:number};
function occupants(s:GameState,room:Room):Member[]{
  if(room.inSight)return s.groups.filter(group=>group.at===room.id)
    .flatMap(group=>group.foes.map((foe,index)=>({foe,index,group,party:group})));
  // Never consult a live position to lay out a remembered sighting.
  const parties=room.memory.groups?.flatMap(p=>Array.from({length:p.count},(_,index)=>({party:p,index})));
  return room.memory.foes.map((foe,i)=>({foe,...(parties?.[i]??{index:i})}));
}

// Reserve the resident's actual feet first. Give visitors room near their
// entrance or departure. The movement order still uses the simulated foot.
function standingPlaces(s:GameState,room:Room,members:Member[]){
  const homes=new Set(members.filter(m=>m.foe.hp>0).map(m=>m.party?.home));
  const places=new Map<Member,number>();
  if(homes.size<2)return places;
  const left=roomX(room),width=roomWidth(room),taken:number[]=[];
  for(const m of members)if(m.party?.home===room.id&&m.foe.hp>0)
    taken.push(stepX(m.foe.step??4,room)+m.index*9);
  if(room.id===s.hero.at)taken.push(stepX(s.hero.step,room));
  for(const home of homes){
    if(home===room.id)continue;
    const party=members.filter(m=>m.party?.home===home&&m.foe.hp>0);
    const {group,foe}=party[0];
    if(group?.ladder)continue;
    const other=s.rooms[party[0].party!.from];
    const foot=stepX(foe.step??4,room);
    const anchor=other&&way(room,other)?stepX(edgeStep(room,other),room):foot;
    const span=(party.length-1)*9;
    const inward=Phaser.Math.Clamp(width/2-anchor,-36,36);
    const desired=group?.hunting||group?.engaged?foot:anchor+inward;
    const candidates=[desired,18,width-18-span,...taken.flatMap(x=>[x-54-span,x+54])];
    let best=0,score=-Infinity;
    for(const candidate of candidates){
      const x=Math.max(18,Math.min(width-18-span,candidate));
      const gap=Math.min(54,...taken.map(t=>Math.max(x-t,t-x-span)));
      const rank=gap*width-Math.abs(desired-x);
      if(rank>score){score=rank;best=x;}
    }
    party.forEach((m,i)=>{
      const x=best+9*i;
      taken.push(x);places.set(m,left+x);
    });
  }
  return places;
}

export class FloorScene extends Phaser.Scene {
  private edgeMarks = createMapEdges((a,b)=>{
    this.follow = false;
    const s=this.host.state(), p=this.edgePosition(s.rooms[a]!,s.rooms[b]!);
    this.cameras.main.centerOn(p.x,p.y);
  });
  private things:Thing[]=[];
  private hover=new Map<string,number>();
  private ink(key:string){return this.hover.get(key) ?? 0;}

  private controls!:ReturnType<typeof createRoomInput>;
  private project({x,y}:{x:number;y:number}) {
    const cam=this.cameras.main;
    // Phaser updates midPoint at render time. Use the bounded scroll for this frame.
    return {x:cam.width/2+(x-cam.clampX(cam.scrollX)-cam.width/2)*cam.zoom,
      y:cam.height/2+(y-cam.clampY(cam.scrollY)-cam.height/2)*cam.zoom};
  }
  private edgePosition(a:Room,b:Room) {
    const up=a.row<b.row?a:b;
    const wall= !this.host.state().edges.some(e=>e.kind!=='wall' &&
      ((e.a===a.id && e.b===b.id)||(e.b===a.id && e.a===b.id)));
    if(wall && !a.height) return {x:(roomX(a)+roomX(b)+W)/2,y:(roomY(a)+roomY(b)+H)/2};
    return !slabBetween(a,b) ? {x:doorLeft(a,b)+GAP/2,y:groundY(up)-24}
      : {x:ladderX(up,up===a?b:a),y:groundY(up)+FLOOR+GAP/2};
  }
  private viewerFlights = createViewerFlights();
  private crates=createCrateLayer(()=>this.host.gift());
  giftsSettled(){return this.crates.settled(this.host.state());}
  private floorItems=createFloorItems();
  private g!: Phaser.GameObjects.Graphics;
  private stoneOrigin = '';
  private openings!: Openings;
  private reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  private broken = new WeakSet<object>();
  private braceSides = new WeakMap<object,number>();
  private burst?: {x:number;y:number;start:number};
  private map = document.querySelector<HTMLElement>('#map')!;
  private hunch=createHunch(this.map);
  private links!: Phaser.GameObjects.Graphics;
  private actors!: Phaser.GameObjects.Graphics;
  private art!: RoomArt;
  private tired=exhaustionBadge();
  private fightPositions:{x:number;y:number}[]=[];
  private signs:HTMLElement[]=[];
  private plates:Phaser.GameObjects.Text[]=[];
  private plateCount=0;
  private occupied: {x:number; y:number; halfWidth:number; height:number; actor?:boolean}[] = [];
  private follow = true;
  private flash = new Map<string, number>(); // 'hero' or 'foe:<index>' -> seconds left

  constructor(private host: SceneHost) {
    super('floor');
    this.crates.prime(host.state());
  }

  create(): void {
    this.tired.badge.classList.add('map-badge');this.map.append(this.tired.badge);
    this.art = new RoomArt(this);
    this.openings = new Openings(this);
    this.g = this.add.graphics();
    this.links = this.add.graphics().setDepth(3);
    this.actors = this.add.graphics().setDepth(5);
    this.fitCamera('initial');
    this.scale.on('resize', () => this.fitCamera());
    const margins=new ResizeObserver(()=>this.fitCamera());
    for(const id of ['side','strip']) margins.observe(document.getElementById(id)!);
    this.events.once('shutdown',()=>margins.disconnect());

    this.controls=createRoomInput(this.map,{
      hero:()=>this.heroPoint(this.host.state()),
      // The open body of her room offers choices. The floor still targets a step.
      roomBody:p=>{
        const s=this.host.state();
        return this.cameras.main.getWorldPoint(p.x,p.y).y<groundY(s.rooms[s.hero.at])-48;
      },
      state:this.host.state,order:this.host.order,project:p=>this.project(p),zoom:()=>this.cameras.main.zoom,
      pan:(dx,dy)=>this.pan(dx,dy),
      floor:p=>{
        const at=this.cameras.main.getWorldPoint(p.x,p.y);
        const state=this.host.state();
        const room=state.rooms.find(r=>!r.sealed &&
          at.x>=roomX(r) && at.x<=roomX(r)+roomWidth(r) && at.y>=roomY(r) && at.y<=roomY(r)+roomHeight(r));
        if(!room) return null;
        const step=stepAt(at.x-roomX(room),room);
        if(room.knowledge!=='unknown') return {type:'go',room:room.id,step};
        const near=state.edges.filter(e=>!e.hole && (e.door?.state==='shut' || !!room.height && e.kind!=='wall' && !e.obstacle && !e.barricade) && (e.a===room.id || e.b===room.id))
          .map(e=>e.a===room.id?e.b:e.a).filter(id=>state.rooms[id].knowledge!=='unknown' && route(state,state.hero.at,id))
          .sort((a,b)=>route(state,state.hero.at,a)!.length-route(state,state.hero.at,b)!.length)[0];
        return near===undefined?null:{type:'go',through:near,room:room.id,step};
      }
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

  pan(dx:number,dy:number) {
    this.follow=false;
    const c=this.cameras.main;
    c.setScroll(c.scrollX-dx/c.zoom,c.scrollY-dy/c.zoom);
  }

  followHero(): void {
    if(__WORKBENCH__ && this.host.free?.()) {
      if(!this.cameras?.main)return;
      const pos=this.heroPos(this.host.state());
      this.cameras.main.centerOn(pos.x,pos.y-45);
      return;
    }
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
    this.controls.reset();
    this.follow=true;
    this.fitCamera(__WORKBENCH__ && this.host.free?.()?'resize':'initial');
  }

  private get worldW(){return (this.host.state().building?.width ?? RULES.cols*8)*30.75-GAP;}
  private get worldH(){return (this.host.state().building?.depth ?? RULES.rows*2)*83-GAP;}
  fitCamera(mode:'initial'|'resize'|'whole'='resize'): void {
    const worldH=this.worldH;
    const cam = this.cameras?.main;
    if(!cam)return;
    if(__WORKBENCH__ && mode==='whole') {
      // The tuned footer can resize the map before Phaser's next size poll.
      if(this.scale.getParentBounds())this.scale.refresh();
      this.follow=false;this.setMapZoom(0);cam.centerOn(this.worldW/2,worldH/2);
      return;
    }
    const initial=mode==='initial';
    this.setMapZoom(initial ? cam.height / (worldH + 2 * MARGIN) : cam.zoom);
    if(initial) cam.centerOn(roomX(this.host.state().rooms[this.host.state().hero.at]!) + stepX(this.host.state().hero.step,this.host.state().rooms[this.host.state().hero.at]), worldH / 2);
  }

  private setMapZoom(value: number): void {
    const cam = this.cameras.main;
    const {worldW,worldH}=this;
    const fit = Math.min(cam.width / (worldW + 2 * MARGIN), cam.height / (worldH + 2 * MARGIN), 1.6);
    cam.setZoom(Phaser.Math.Clamp(value, fit, 1.6));
    this.map.style.setProperty('--map-zoom',String(cam.zoom));
    this.map.parentElement!.style.backgroundSize=(128*cam.zoom)+'px '+(48*cam.zoom)+'px';
    this.stoneOrigin='';
    // Leave scroll room at the outer steps for the floating corners. Reserve
    // a steady top margin so incoming alerts never push the camera around.
    const free=__WORKBENCH__ && this.host.free?.();
    const side=document.getElementById('side')!.getBoundingClientRect();
    const xPad=free?cam.displayWidth/2:Math.max(MARGIN,(cam.displayWidth-worldW)/2,
      Math.min(side.width,cam.width/4)/cam.zoom);
    const yPad=Math.max(MARGIN,(cam.displayHeight-worldH)/2);
    const top=free?cam.displayHeight/2:Math.max(yPad,Math.min(260,cam.height*.3)/cam.zoom);
    const bottom=free?cam.displayHeight/2:Math.max(yPad,(cam.height-side.top)/cam.zoom);
    cam.setBounds(-xPad,-top,worldW+2*xPad,worldH+top+bottom);
  }

  /** Canvas coordinates for capture tools to click a known room in the current camera. */
  heroPoint(s:GameState){return this.project(this.heroPos(s));}
  roomPoint(room: Room): { x: number; y: number } {
    return this.project({x:roomX(room)+roomWidth(room)/2,y:roomY(room)+roomHeight(room)/2});
  }

  override update(_time: number, deltaMs: number): void {
    const dt = Math.min(0.25, deltaMs / 1000);
    // Phaser smooths animation deltas. The simulation clock needs actual elapsed time.
    const events = this.host.frame(Math.min(0.25, this.game.loop.rawDelta / 1000));
    const real=this.host.state();
    const s = __WORKBENCH__ ? this.host.display?.()??real : real;
    for (const e of events) this.react(s, e);
    for (const [k, v] of this.flash) v - dt <= 0 ? this.flash.delete(k) : this.flash.set(k, v - dt);
    if (this.follow && !(__WORKBENCH__ && this.host.free?.())) {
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
    const selected=this.controls.selected();
    if(selected && !this.hover.has(selected)) this.hover.set(selected,0);
    for(const [key,amount] of this.hover) {
      const value=Phaser.Math.Clamp(amount+(key===selected?1:-1)*deltaMs/120,0,1);
      if(value) this.hover.set(key,value);else this.hover.delete(key);
    }
    this.occupied=[];
    this.edgeMarks.update(real);
    this.things=[];
    this.actors.clear();
    this.drawRooms(s);
    this.drawOpenings(s,events.some(e=>e.type==='edgeOpened' && e.wall));
    this.drawActors(s);
    this.addEdges(real);
    if(this.host.aiming())this.aim(real);
    this.art.end();
    const zoom=this.cameras.main.zoom;
    this.crates.update(real,id=>this.roomPoint(real.rooms[id]!),zoom);
    const blocks=this.floorItems.update(real,events,r=>this.roomPoint(r),zoom);
    this.controls.update(this.things,this.jobCount(real),events);
    const camera=this.cameras.main;
    const actors:MapBox[]=this.occupied.filter(b=>b.actor).map(b=>{
      const {x,y}=this.project(b);
      return {left:x-b.halfWidth*camera.zoom,right:x+b.halfWidth*camera.zoom,top:y-b.height*camera.zoom,bottom:y};
    });
    this.viewerFlights.update(events,dt,id => {
      const p = this.roomPoint(s.rooms[id]!);
      return {x:p.x,y:p.y-roomHeight(s.rooms[id])*zoom/2};
    },[...actors,...blocks],s.catalog);
  }

  // ---------- rooms ----------

  private drawRooms(s: GameState): void {
    const g = this.g;
    g.clear();
    const sel = this.host.selected();
    this.art.begin();
    for (const room of s.rooms) {
      const view=roomView(room,s.catalog);
      if(room.sealed) continue;
      // A line can reach the first containers before the room centre.
      const known=this.host.state().rooms[room.id];
      if(!knowsContents(known) && known.containerChecks) this.drawSearch(s,known,roomX(room),groundY(room),.6,true);
      if(view.look==='dark') continue;
      const x=roomX(room), y=roomY(room), ground=groundY(room), W=roomWidth(room), H=roomHeight(room);
      const grey=view.look==='seen', cleared=room.knowledge==='cleared';
      const light=(cleared ? 1 : grey ? .6 : .57)*(view.look==='remembered' ? .82 : 1);
      g.fillStyle(cleared ? 0x59657f : 0x3c4350).fillRect(x-3,y-3,W+6,H+6);
      g.fillStyle(grey ? 0x212121 : cleared ? C.lit : 0x12161d).fillRect(x,y,W,H);
      if(room.height) {
        g.lineStyle(6,grey?0x393939:0x384152).strokeRect(x-5,y-5,W+10,H+10);
        this.art.backdrop((grey?'fog-':'')+view.family,x+W/2,y+(H-FLOOR)/2,W,H-FLOOR,light);
      } else this.art.draw(grey?'fog-'+view.family:view.family,x+W/2,y+71,light);
      g.fillStyle(grey ? 0x515151 : cleared ? 0x879ac3 : 0x455064).fillRect(x,ground,W,FLOOR);
      if(view.contents && knowsContents(known)) {
        this.drawSearch(s,known,x,ground,light);
        const cx=x+stepX(room.campStep,room);
        if(room.camp) {
          const shared=room.containerSteps.includes(room.campStep);
          // On a searchable step the canopy rises behind the find. Both keep an exposed target.
          this.art.draw(shared?'tent-canopy':'tent',cx,ground-(shared?27:15),1,0,shared?2:4,
            this.ink('camp-'+room.id),!this.reducedMotion.matches);
          this.things.push({key:'camp-'+room.id,room:room.id,x:cx,y:ground-(shared?44:15),w:shared?18:32,h:shared?14:30,
            name:names.camp,order:{type:'rest',room:room.id}});
        }
      }
      if (room.exit) {
        const cx=x+stepX(room.gateStep,room);
        this.art.draw(grey?'gate-grey':cleared?'gate-open':'gate',cx,ground-29,1,0,4,this.ink('gate-'+room.id),!this.reducedMotion.matches);
        if(known.knowledge!=='unknown') this.things.push({key:'gate-'+room.id,room:room.id,x:cx,y:ground-29,w:36,h:58,name:names.gate,order:{type:'go',room:room.id,step:room.gateStep}});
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
    const rails=(x:number,y:number,end:number,colour:number)=>{
      g.lineStyle(3,colour);
      for(const dx of [-9,9]) g.lineBetween(x+dx,y,x+dx,end);
      for(let cy=y+9;cy<end-3;cy+=13) g.lineBetween(x-9,cy,x+9,cy);
    };
    for(const room of s.rooms) if(room.height && room.name==='shaft' && room.knowledge!=='unknown')
      rails(roomX(room)+roomWidth(room)/2,roomY(room)+5,groundY(room),C.ladder);
    for(const e of s.edges) {
      const a=s.rooms[e.a]!, b=s.rooms[e.b]!, slab=slabBetween(a,b);
      const first=(slab ? a.row<b.row : a.col<b.col) ? a : b;
      const last=first===a ? b : a;
      const x=slab ? ladderX(first,last) : doorLeft(a,b)+GAP/2;
      const y=Math.min(groundY(a),groundY(b));
      if(e.brokenThrough && !this.broken.has(e)) {
        if(knockedThrough) this.burst={x,y:y+(slab ? 12 : -33),start:now};
        this.broken.add(e);
      }
      if(a.knowledge==='unknown' && b.knowledge==='unknown') continue;
      const hover=this.ink('edge-'+Math.min(a.id,b.id)+'-'+Math.max(a.id,b.id));
      if(e.hole){
        const lip=hover?0xffe1a2:0xb89363;
        g.fillStyle(0x080b10).fillRect(x-15,y,30,29);
        for(const dx of [-16,16]){
          g.lineStyle(2,lip).lineBetween(x+dx,y,x+dx,y+26);
          g.fillStyle(lip).fillRect(x+dx-3,y,6,4).fillRect(x+dx-3,y+23,6,3);
        }
        g.lineStyle(2,lip).beginPath().moveTo(x-5,y+10).lineTo(x,y+15).lineTo(x+5,y+10).strokePath();
        continue;
      }
      if(e.kind==='wall') {
        if((a.wallKnown || b.wallKnown) && !(job && [a.id,b.id].includes(job.order.from) && [a.id,b.id].includes(job.order.to)))
          this.art.draw('crack',x,y+(slab ? 13 : -37),1,slab?90:0,3,hover,!reduced);
        continue;
      }
      const attack=e.barricade?.attack ?? e.door?.attack;
      let side=0;
      if(e.barricade) {
        // Construction happens at Mara's end. A loaded save carries no builder side.
        side=this.braceSides.get(e.barricade) ?? (attack ? (attack.from===first.id ? 1 : -1) : (here.col<=first.col ? -1 : 1));
        this.braceSides.set(e.barricade,side);
      }
      const swing=s.swing;
      const moving=swing && [e.a,e.b].includes(swing.from) && [e.a,e.b].includes(swing.to);
      const fraction=moving?Math.max(0,Math.min(1,(swing.end-s.time-s.carry)/RULES.doorTime)):0;
      const closed=moving?(swing.method==='open'?fraction:1-fraction):e.door?.state==='shut'?1:0;
      const ladderHover=this.ink('edge-'+Math.min(a.id,b.id)+'-'+Math.max(a.id,b.id)+'-rungs');
      if(!slab && a.row!==b.row) {
        const lower=a.row>b.row?a:b, upper=lower===a?b:a;
        if(lower.knowledge!=='unknown') {
          const foot=ladderX(lower,upper), end=groundY(lower);
          const colour=ladderHover?0xffe1a2:e.obstacle?0x876344:C.ladder;
          if(e.way==='stairs') {
            const dx=(foot-x)/6,dy=(end-y)/6;
            g.lineStyle(6,0x28303d).lineBetween(x,y+5,foot,end+5);
            for(let i=0;i<6;i++) {
              const tx=x+i*dx,ty=y+i*dy;
              g.lineStyle(4,colour).lineBetween(tx,ty,tx+dx,ty);
              g.lineStyle(3,0x92754f).lineBetween(tx+dx,ty,tx+dx,ty+dy);
            }
          } else {
            if(e.way!=='shaft') rails(foot,y,end,colour);
            g.lineStyle(4,colour).lineBetween(x,y,foot,y);
          }
        }
      }
      this.openings.draw(e,first,last,x,y,side,attack && !reduced ? 2.4*Math.sin(now/32) : 0,hover,!reduced,closed,ladderHover,here);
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
        const slab=slabBetween(a,b), first=a.row<b.row?a:b;
        const x=job.order.step!==undefined?roomX(a)+stepX(job.order.step,a):slab ? ladderX(first,first===a?b:a) : doorLeft(a,b)+GAP/2;
        fissure(g,x,slab ? groundY(first)+13 : Math.min(groundY(a),groundY(b))-37,slab,1+Math.min(2,Math.floor(3*job.t/job.duration)),now,!reduced);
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

  private drawSearch(s:GameState,room:Room,x:number,ground:number,light:number,spotsOnly=false) {
    const W=roomWidth(room),H=roomHeight(room);
    const count=containerCount(room);
    const pulse=.76+.24*Math.sin(this.time.now/230);
    const addMark=(key:string,cx:number,cy:number,line:string,angle=0,alpha=pulse,order:Order={type:'search',room:room.id})=>{
      this.art.draw(key,cx,cy,light*alpha,angle,4,this.ink(key==='shimmer'?'draught-'+room.id:'clue-'+room.id+'-'+key+'-'+cx),!this.reducedMotion.matches);
      if(key!=='shimmer') this.things.push({key:'clue-'+room.id+'-'+key+'-'+cx,room:room.id,x:cx,y:cy,w:12,h:12,name:line,order});
    };
    for(let i=0;i<count;i++) {
      const check=room.containerChecks?.find(c=>c.index===i);
      if(spotsOnly && !check) continue;
      const key=room.containers[i].drawing;
      const opened=room.openOrder?room.openOrder.includes(i):i<room.opened, cx=x+stepX(room.containerSteps[i]!,room);
      this.things.push({key:'container-'+room.id+'-'+i,room:room.id,x:cx,y:ground-15,w:25,h:29,
        name:names[key as keyof typeof names],order:{type:'search',room:room.id,container:i}});
      this.occupied.push({x:cx,y:ground,halfWidth:16,height:31});
      const shake=s.act.type==='search' && s.hero.at===room.id && i===s.act.container ? Math.sin(s.act.t*21) : 0;
      let hunch=searchHunch(room,i);
      if(!opened && check && check.rank>=0 && !this.reducedMotion.matches) {
        const t=(s.time+s.carry-check.at-.25-check.rank*RULES.dieRipple)/.45;
        if(t<0) hunch=null;
        else if(t<1) this.actors.lineStyle(2,0x58d68d,1-t).strokeCircle(cx,ground-15,9+22*t);
      }
      this.art.draw(key+(opened?'-open':''),cx+2*shake,ground-15,light*(opened || hunch==='empty' ? .7 : 1),5*shake,4,this.ink('container-'+room.id+'-'+i),!this.reducedMotion.matches);
      if(!opened && hunch) {
        addMark(hunch==='worth'?'glint':'web',cx,ground-31,living.thought[hunch],0,hunch==='worth'?pulse:1,{type:'search',room:room.id,container:i});
      }
    }
    if(spotsOnly) return;
    if(!count) {
      // A bare patch is a room action. Keep its hit area clear of loose items and camp.
      const occupied=new Set(s.hero.items.flatMap(i=>i.place.type==='floor'&&i.place.room===room.id?[i.step??4]:[]));
      if(room.camp)occupied.add(room.campStep);
      const span=room.wallSteps.right;
      const step=Array.from({length:span-1},(_,i)=>i+1).find(n=>!occupied.has(n))??span/2;
      const cx=x+stepX(step,room);
      if(!room.searched) this.art.draw('bare',cx,ground-5,light,0,3,this.ink('bare-'+room.id),!this.reducedMotion.matches);
      this.things.push({key:'bare-'+room.id,room:room.id,x:cx,y:ground-7,w:28,h:18,name:names.bare,order:{type:'search',room:room.id}});
      if(room.searched) this.art.draw('searched',cx,ground-9,light,0,4,this.ink('bare-'+room.id),!this.reducedMotion.matches);
    }
    const passage=room.draught ? hiddenAt(s,room.id) : undefined;
    const exitMark=(to:Room,key:string,line:string)=>{
      const slab=slabBetween(room,to),dx=slab?0:Math.sign(to.col-room.col),dy=slab?Math.sign(to.row-room.row):0;
      const wall=key==='shimmer';
      const cx=dx ? x+(dx>0?W-20:20) : ladderX(room,to);
      const cy=dy ? roomY(room)+(dy>0?H-21:21) : wall && !room.height ? roomY(room)+H/2 : Math.min(groundY(to),ground)-28;
      if(wall) this.things.push({key:'draught-'+room.id,room:room.id,x:cx,y:cy,w:28,h:28,name:cardText.draught,order:{type:'search',room:room.id}});
      addMark(key,cx,cy,line,wall ? (dy?90:0) : Math.atan2(dy,dx)*180/Math.PI,pulse,{type:'go',room:room.id,step:edgeStep(room,to)});
    };
    if(room.direction!==null) exitMark(s.rooms[room.direction]!,'way',living.thought.direction);
    if(passage) exitMark(s.rooms[passage.a===room.id?passage.b:passage.a]!,'shimmer',cardText.draught);
  }

  private edgeSignature='';
  // Give each free step the pointer area halfway to its free neighbours.
  // A blocked step therefore snaps to a free mark on the same stretch.
  private aim(s:GameState){
    const g=this.links,seen=new Set<string>();
    const rooms=s.rooms.filter(r=>r.knowledge!=='unknown'&&!r.sealed)
      .map(r=>({r,d:r.id===s.hero.at?0:route(s,s.hero.at,r.id)?.length??Infinity})).sort((a,b)=>a.d-b.d);
    for(const {r:a} of rooms)for(const b of s.rooms){
      if(!solidWall(s,a.id,b.id))continue;
      const key='aim-'+Math.min(a.id,b.id)+'-'+Math.max(a.id,b.id);
      if(seen.has(key))continue;
      const slab=slabBetween(a,b),steps=slab?breakSteps(s,a,b):[undefined];
      if(!steps.length)continue;
      seen.add(key);
      const left=Math.max(roomX(a),roomX(b)),right=Math.min(roomX(a)+roomWidth(a),roomX(b)+roomWidth(b));
      const floor=Math.min(groundY(a),groundY(b)),top=Math.max(roomY(a),roomY(b));
      const y=slab?floor+12:(top+floor)/2;
      const xs=steps.map(step=>step===undefined?doorLeft(a,b)+GAP/2:roomX(a)+stepX(step,a));
      const keys=steps.map(step=>key+(step===undefined?'':'-'+step));
      const selected=keys.indexOf(this.controls.selected());
      g.fillStyle(0xffce78,selected>=0?.48:.19);
      if(slab)g.fillRect(left,y-5,right-left,10);
      else g.fillRect(xs[0]-5,top,10,floor-top);
      for(const [i,step] of steps.entries()){
        const x=xs[i],lo=i?(xs[i-1]+x)/2:left,hi=i+1<xs.length?(x+xs[i+1])/2:right;
        if(i===selected){
          g.lineStyle(2,0xffedbc).strokeCircle(x,y,9);
          g.lineBetween(x-13,y,x+13,y).lineBetween(x,y-13,x,y+13);
        }
        this.things.push({key:keys[i],room:a.id,to:b.id,x:slab?(lo+hi)/2:x,y,w:slab?hi-lo:28,h:slab?30:floor-top,
          name:slab?(a.row<b.row?names.floor:names.ceiling):names.wall,
          order:{type:'edge',method:'pickaxe',from:a.id,to:b.id,step}});
      }
    }
  }
  private edgeThings:Thing[]=[];
  private addEdges(s:GameState) {
    const signature=[s.seed,s.hero.at,!!usablePickaxe(s),s.edges.map(e=>[e.kind,e.hole,e.obstacle,e.door?.state,!!e.barricade].join('/')).join(','),
      s.rooms.map(r=>[r.knowledge,r.wallKnown,r.memory.present].join('/')).join(',')].join(':');
    if(signature===this.edgeSignature){this.things.push(...this.edgeThings);return;}
    this.edgeSignature=signature;
    const start=this.things.length;
    const seen=new Set<string>();
    for(const a of s.rooms) {
      if(a.sealed || a.knowledge==='unknown') continue;
      for(const b of s.rooms) {
        if(!way(a,b)) continue;
        const key='edge-'+Math.min(a.id,b.id)+'-'+Math.max(a.id,b.id);
        if(seen.has(key)) continue;
        const e=s.edges.find(e=>e.a===a.id && e.b===b.id || e.a===b.id && e.b===a.id);
        const obstacle=obstacleAt(s,a.id,b.id);
        if(!e || obstacle==='cracked' && !(a.wallKnown || b.wallKnown)) continue;
        if(b.id===s.hero.at || (!b.sealed && b.knowledge!=='unknown' && a.id!==s.hero.at &&
          (route(s,s.hero.at,b.id)?.length ?? Infinity)<(route(s,s.hero.at,a.id)?.length ?? Infinity))) continue;
        seen.add(key);
        const slab=slabBetween(a,b),upper=a.row<b.row?a:b;
        const shaft=ladderX(upper,upper===a?b:a);
        const x=slab?shaft+(e?.door?.state==='open' && !obstacle && !e.barricade?-29:0):doorLeft(a,b)+GAP/2;
        const y=slab?groundY(upper)+(e?.door && !obstacle?(s.hero.at===(upper===a?b:a).id || upper.knowledge==='unknown'?24:0):12):groundY(upper)-(obstacle==='rubble'?11:obstacle==='cracked'?37:26);
        const name=e.hole?names.hole:obstacle?names[obstacle]:e?.barricade?names.boarded:e?.door?names[`${e.door.state}${slab?'Hatch':'Door'}`]:slab?names.ladder:names.door;
        this.things.push({key,room:a.id,to:b.id,x,y,w:slab?32:22,h:slab?24:obstacle==='rubble'?22:54,name,
          labelTop:!slab && e?.kind==='door' && !obstacle?groundY(a)-78:undefined,
          order:obstacle?{type:'edge',from:a.id,to:b.id,method:obstacle==='rubble' && !usablePickaxe(s)?'hands':'pickaxe'}:undefined});
        if(!slab && e?.kind==='ladder' && !obstacle) {
          const lower=upper===a?b:a, stairs=e.way==='stairs';
          if(lower.knowledge!=='unknown') {
            const foot=ladderX(lower,upper), rise=groundY(lower)-groundY(upper);
            // Leave the shared shaft rail unambiguous by giving each
            // landing a short target directly under its doorway.
            const h=stairs?32:e.way==='shaft'?30:rise-14;
            this.things.push({key:key+'-rungs',room:a.id,name:stairs?names.stairs:names.ladder,
              x:stairs?(foot+x)/2:foot,y:groundY(upper)+(e.way==='shaft'?20:rise/2),
              w:stairs?44:20,h,...(e.door?.state==='shut'?{to:b.id}:
                {order:{type:'go' as const,through:a.id,room:b.id,step:edgeStep(b,a)}})});
          }
        }
        if(slab && e?.kind==='ladder' && !e.hole && !obstacle) {
          const H=roomHeight(upper===a?b:a);
          const lowerKnown=(upper===a?b:a).knowledge!=='unknown' && (e.door?.state!=='shut' || knowsContents(upper===a?b:a) || y===groundY(upper)+24);
          this.things.push({key:key+'-rungs',room:a.id,name:names.ladder,x:shaft,y:lowerKnown?groundY(upper)+H/2+21:groundY(upper)-17,
            w:22,h:lowerKnown?H-40:12,...(a!==upper && e.door?.state==='shut'?{to:b.id}:{order:{type:'go' as const,through:a.id,room:b.id,step:edgeStep(b,a)}})});
        }
      }
    }
    this.edgeThings=this.things.slice(start);
  }

  private jobCount(s:GameState) {
    const a=s.act,r=s.rooms[s.hero.at]!;
    if(s.swing) return null;
    let target:Thing|undefined, progress:number;
    if(a.type==='work') {
      if(a.order.method==='drop')return null;
      const to=a.order.to;
      if(a.order.method==='pickaxe'&&solidWall(s,r.id,to)){
        const other=s.rooms[to],slab=slabBetween(r,other);
        const x=slab?roomX(r)+stepX(a.order.step!,r):doorLeft(r,other)+GAP/2;
        return {key:'cut',p:{x,y:Math.min(groundY(r),groundY(other))-(slab?11:76)},progress:a.t/a.duration};
      }
      target=this.things.find(t=>t.key==='edge-'+Math.min(r.id,to)+'-'+Math.max(r.id,to));
      progress=a.t/a.duration;
    } else if(a.type==='search'){
      const containers=r.searched?0:containerCount(r);
      const key=containers?'container-'+r.id+'-'+a.container:r.draught?'draught-'+r.id:'bare-'+r.id;
      target=this.things.find(t=>t.key===key);
      // Include the fraction of a tick already on the display clock.
      const elapsed=(a.t+s.carry)/searchPrice(s).time;
      progress=containers?elapsed*containers-r.opened:elapsed;
      if(target) return {key:target.key,p:{x:target.x,y:groundY(r)-96},progress:Phaser.Math.Clamp(progress,0,1)};
    } else if(a.type==='camp') {
      return {key:'camp-'+r.id,p:{x:roomX(r)+stepX(s.hero.step,r),y:groundY(r)-96},progress:a.t/RULES.campTime};
    }
    else return null;
    return target?{key:target.key,p:{x:target.x,y:target.y-target.h/2-4},progress}:null;
  }

  // ---------- actors ----------

  private heroPos(s: GameState): { x: number; y: number } {
    const here = s.rooms[s.hero.at]!;
    const base={x:roomX(here)+stepX(s.hero.step,here),y:groundY(here)};
    if(s.act.type==='work'&&s.act.order.method==='drop'){
      const fraction=Math.min(1,(s.act.t+s.carry)/s.act.duration);
      base.y=Phaser.Math.Linear(base.y,groundY(s.rooms[s.act.order.to]),fraction*fraction);
      return base;
    }
    if(s.hero.ladder) {
      const next=s.rooms[s.hero.ladder.to],r=s.hero.ladder.rung;
      const upward=next.row<here.row;
      const units=climb(here,next),progress=upward?r:units-r;
      // Her hands reach the lid while her feet are still in the room below.
      const below=1-86/(units*20.75);
      const visual=here.height ? progress/units : progress<=units-1?below*progress/(units-1):below+(1-below)*(progress-units+1);
      const t=upward?visual:1-visual;
      const mode=way(here,next),lower=upward?here:next,upper=upward?next:here;
      const x=mode==='stairs'?Phaser.Math.Linear(ladderX(lower,upper),doorLeft(lower,upper)+GAP/2,visual):
        ladderX(lower,upper);
      return {x,y:Phaser.Math.Linear(base.y,groundY(next),t)};
    }
    const foot=s.hero.stride;
    if(!foot) return base;
    const next=foot.across===undefined?here:s.rooms[foot.across];
    const end=roomX(next)+stepX(next===here?foot.to:edgeStep(next,here),next);
    return {x:Phaser.Math.Linear(base.x,end,foot.fraction),y:base.y};
  }

  private parts(g: Phaser.GameObjects.Graphics, parts: Part[], ox: number, oy: number, scale: number, alpha = 1, tint = false): void {
    for (const p of parts) {
      g.fillStyle(tint ? 0xffffff : p.c, alpha);
      if (p.t === 'rect') p.r ? g.fillRoundedRect(ox + p.x * scale, oy + p.y * scale, p.w * scale, p.h * scale, Math.min(p.r * scale, (p.w * scale) / 2, (p.h * scale) / 2)) : g.fillRect(ox + p.x * scale, oy + p.y * scale, p.w * scale, p.h * scale);
      else if (p.t === 'circ') g.fillCircle(ox + p.x * scale, oy + p.y * scale, p.r * scale);
      else g.fillEllipse(ox + p.x * scale, oy + p.y * scale, p.w * scale, p.h * scale);
    }
  }

  private bar(g: Phaser.GameObjects.Graphics, x: number, y: number, w: number, share: number, color: number): void {
    g.fillStyle(0x0c0e12).fillRect(x - w / 2, y, w, 5);
    g.fillStyle(color).fillRect(x - w / 2, y, Math.max(0, w * Math.min(1, share)), 5);
  }

  // Interpolate only the last individual step or rung, using the opening's
  // actual rail even when the rooms on either side have different widths.
  private enemyPoint(s:GameState,room:Room,step:number,ladder?:Group['ladder']) {
    if(!ladder) return {x:roomX(room)+stepX(step,room),y:groundY(room)};
    const other=s.rooms[ladder.to],upper=room.row<other.row?room:other,lower=upper===room?other:room;
    const progress=ladder.rung/climb(room,other);
    const rail=ladderX(lower,upper);
    const x=way(room,other)==='stairs'?
      Phaser.Math.Linear(rail,doorLeft(room,other)+GAP/2,lower===room?progress:1-progress):rail;
    return {x,y:Phaser.Math.Linear(groundY(room),groundY(other),progress)};
  }

  private drawActors(s: GameState): void {
    const g = this.actors;
    this.plateCount=0;
    const hero=this.heroPos(s);
    let stunTop=Infinity;
    if(s.act.type==='walk') {
      const goal=s.rooms[s.act.path.at(-1) ?? s.hero.at]!;
      g.lineStyle(2,C.accent,.9).strokeEllipse(roomX(goal)+stepX(s.act.targetStep ?? 4,goal),groundY(goal)-1,17,6);
    }
    const heads=new Map<Group,{x:number;y:number}>();
    this.fightPositions=[];
    const fighting=s.groups.filter(g=>g.engaged).flatMap(g=>g.foes.filter(f=>f.hp>0));
    for (const room of s.rooms) {
      if(!room.memory.present) continue;
      const members=occupants(s,room),places=standingPlaces(s,room,members);
      const labels:{x:number;top:number;bottom:number;half:number}[]=[];
      members.forEach((member,i)=>{
        const {foe,group,party,index}=member;
        if(foe.hp<=0) return;
        const fight=!!group?.engaged;
        const slot=fighting.indexOf(foe);
        const point=this.enemyPoint(s,room,foe.step ?? RULES.steps/2,group?.ladder);
        const prev=group?.previous;
        if(group && prev && s.time+s.carry-group.movedAt<prev.duration && s.rooms[prev.at].inSight) {
          const start=this.enemyPoint(s,s.rooms[prev.at],prev.steps[group.foes.indexOf(foe)],prev.ladder);
          const t=Phaser.Math.Clamp((s.time+s.carry-group.movedAt)/prev.duration,0,1);
          point.x=Phaser.Math.Linear(start.x,point.x,t);
          point.y=Phaser.Math.Linear(start.y,point.y,t);
        }
        const rest=places.get(member);
        let x=rest??point.x+index*9;
        const ground=point.y;
        if(rest!==undefined&&group?.stroll){
          // Map each half of a visit onto the path between its own
          // doorway and the resting spot. Still cross the actual sill.
          const other=s.rooms[group.stroll.to===room.id?group.from:group.stroll.to];
          const edge=roomX(room)+stepX(edgeStep(room,other),room);
          const mid=roomX(room)+stepX(center(room),room);
          const t=mid===edge?1:(point.x-edge)/(mid-edge);
          x=t<0?point.x+index*9:Phaser.Math.Linear(edge+index*9,rest,Math.min(1,t));
        }
        if(fight) this.fightPositions[slot]={x,y:ground};
        const alpha=room.inSight ? 1 : .53;
        const height=foeHeight(enemyById(foe.kind,s.catalog)?.art??foe.kind)*1.15;
        const hover=this.ink('foe-'+room.id+'-'+i);
        const scale=1.15*(1+(this.reducedMotion.matches?0:hover*.1));
        const parts=foeParts(enemyById(foe.kind,s.catalog)?.art??foe.kind);
        if(hover) {
          if(group && !group.ladder) {
            const end=(dir:number)=>{
              const p=floorReach(s,room.id,foe,dir);
              return roomX(s.rooms[p.room])+stepX(p.step,s.rooms[p.room]);
            };
            const a=end(-1),b=end(1),y=groundY(room)-4;
            g.lineStyle(9,0x121720,.9).lineBetween(a,y,b,y);
            g.lineStyle(3,C.accent).lineBetween(a,y,b,y);
            for(const edge of [a,b]) g.lineBetween(edge,y-8,edge,y+5);
          }
          const ink=parts.map(p=>({...p,c:0xffe1a2}));
          for(let i=0;i<8;i++) this.parts(g,ink,x+1.5*Math.cos(i*Math.PI/4),ground+1.5*Math.sin(i*Math.PI/4),scale,alpha);
        }
        this.parts(g,parts,x,ground,scale,alpha,fight && this.flash.has('foe:'+slot));
        if(fight) this.bar(g,x,ground-height-7,36,foe.hp/foe.maxHp,C.bad);
        const level=readLevel(s,room,foe);
        const label=level ? level[0]===level[1] ? String(level[0]) : level.join('–') : '?';
        const colour=!level ? '#d0cadd' : level[0]>s.hero.level ? '#ffac9b' : level[1]<s.hero.level ? '#93dbac' : '#f2cb7a';
        const plate=this.plates[this.plateCount] ?? this.add.text(0,0,'',{fontFamily:FONT,fontSize:'14px',
          fontStyle:'bold',backgroundColor:'#10151c',padding:{x:5,y:1}}).setOrigin(.5,1).setResolution(2).setDepth(6);
        this.plates[this.plateCount++]=plate;
        const stunned=(foe.stunnedUntil??0)>s.time;
        plate.setText(stunned?names.stunned:label);
        let top=ground-height-(fight ? 10 : 3);
        if(Math.abs(x-hero.x)<32+plate.width/2 && top>hero.y-92 && top-plate.height<hero.y)
          top=hero.y-94;
        if(stunned&&Math.abs(hero.x-x)<40){
          top=Math.min(top,hero.y-((s.hero.stunnedUntil??0)>s.time?144:115),stunTop-3);
          stunTop=top-plate.height;
        }
        // Stack overlapping labels by their measured sizes, including ranges.
        for(const label of labels.sort((a,b)=>b.top-a.top)){
          if(Math.abs(label.x-x)<label.half+plate.width/2+2&&top>label.top-2&&top-plate.height<label.bottom+2)
            top=label.top-2;
        }
        labels.push({x,top:top-plate.height,bottom:top,half:plate.width/2});
        plate.setPosition(x,top).setColor(stunned?'#ffe1a2':colour).setAlpha(room.inSight ? 1 : .85).setVisible(true);
        const h=ground-top+plate.height;
        this.occupied.push({x,y:ground,halfWidth:Math.max(24,plate.width/2),height:h,actor:true});
        if(group && lead(group)===foe) heads.set(group,{x,y:top-plate.height});
        // A revealed visitor outside Mara's sight is paint only, never a hover name or order.
        if(__WORKBENCH__ && s!==this.host.state() && !this.host.state().rooms[room.id].inSight)return;
        const behaviour=party?.behaviour;
        const detail=cardText.sees(seesSteps(foe.kind,s.catalog))+(behaviour?' · '+cardText.behaviour[behaviour]:'');
        this.things.unshift({detail,labelTop:top-plate.height-28/this.cameras.main.zoom,key:'foe-'+room.id+'-'+i,room:room.id,x,y:ground-h/2,w:32,h,name:foeName(foe.kind,s.catalog),order:{type:'go',room:room.id,step:foe.step ?? 4}});
      });
    }
    this.drawNotice(s,heads);

    // The hero.
    const p = this.heroPos(s);
    const h = s.hero;
    this.occupied.push({x:p.x,y:p.y,halfWidth:s.act.type==='ko' ? 94 : 32,height:90,actor:true});
    const hit = this.flash.has('hero');
    if (s.act.type === 'ko') {
      g.save();
      g.translateCanvas(p.x - 20, p.y - 10);
      g.rotateCanvas(-Math.PI / 2);
      this.parts(g, heroParts(outfit(s),s.catalog), 0, 0, HERO_SCALE, 0.75);
      g.restore();
    } else if(h.ladder && way(s.rooms[h.at],s.rooms[h.ladder.to])!=='stairs') {
      this.parts(g,heroParts(outfit(s),s.catalog),p.x,p.y,HERO_SCALE,1,hit);
      for(const [dx,dy] of [[-9,-38],[9,-48]]) {
        g.lineStyle(4,0x876344).lineBetween(p.x+dx*.55,p.y-31,p.x+dx,p.y+dy);
        g.fillStyle(0xe3b68f).fillCircle(p.x+dx,p.y+dy,2.5);
      }
    } else if(s.act.type==='rest') {
      const x=p.x+15;
      g.fillStyle(0x55607a).fillRoundedRect(x-7,p.y-8,21,7,3);
      g.fillStyle(0x785c47).fillRoundedRect(x+10,p.y-5,9,5,2);
      this.parts(g,heroParts(outfit(s),s.catalog).slice(1),x,p.y+10,HERO_SCALE);
    } else if(exhausted(s)) {
      const walking=s.act.type==='walk', moving=!this.reducedMotion.matches;
      const phase=moving ? (s.time+s.carry)%1.35/1.35 : 0;
      const drag=walking ? Math.sin(phase*Math.PI*2) : 0;
      const parts=heroParts(outfit(s),s.catalog);
      // Rotate the assembled torso about the hips. Hands, headgear and tool
      // share the same transform, including the ends of long weapon shafts.
      const legs:Part[]=[{t:'rect',x:-6+drag*2,y:-14,w:7,h:14,c:0x55607a},
        {t:'rect',x:-1-drag*2,y:-14,w:7,h:14-Math.max(0,drag)*2,c:0x67718a}];
      const joints:Part[]=[{t:'rect',x:-3,y:-38,w:6,h:8,c:0xe3b68f},
        {t:'rect',x:-13,y:-25,w:26,h:5,c:0x876344}];
      g.save().translateCanvas(p.x-(hit?4:0),p.y-Math.max(0,drag)).scaleCanvas(HERO_SCALE,HERO_SCALE);
      this.parts(g,legs,0,0,1,1,hit);
      g.translateCanvas(0,-12).rotateCanvas(.26).scaleCanvas(1,.84);
      this.parts(g,[...joints,...parts.slice(1)],0,12,1,1,hit);
      g.restore();
      for(const offset of [0,.52]) {
        const t=(phase+offset)%1;
        g.fillStyle(0x9fe7f1,1-t*.75).fillEllipse(p.x+20+t*12,p.y-46-14*t+24*t*t,3,5);
      }
      if(!walking) g.fillStyle(0xd8e3e2,.52*(1-phase)).fillEllipse(p.x+23+phase*17,p.y-39-phase*5,5+phase*10,3+phase*6);
    } else {
      this.parts(g, heroParts(outfit(s),s.catalog), p.x - (hit ? 4 : 0), p.y, HERO_SCALE, 1, hit);
    }
    const top = p.y - (exhausted(s) ? 58 : 74) * HERO_SCALE;
    if((h.stunnedUntil??0)>s.time){
      const badge=this.plates[this.plateCount]??this.add.text(0,0,'',{fontFamily:FONT,fontSize:'14px',
        fontStyle:'bold',backgroundColor:'#10151c',padding:{x:5,y:1}}).setOrigin(.5,1).setResolution(2).setDepth(6);
      this.plates[this.plateCount++]=badge;
      badge.setText(names.stunned).setColor('#ffe1a2').setPosition(p.x,top-10).setAlpha(1).setVisible(true);
    }
    for(let i=this.plateCount;i<this.plates.length;i++)this.plates[i].setVisible(false);
    const head=this.project({x:p.x,y:Math.min(top,stunTop-5)});
    this.hunch(s.hunchBatch,s.time+s.carry,this.reducedMotion.matches,head.x,head.y-(exhausted(s)?26:0)-((h.stunnedUntil??0)>s.time?18:0),this.project(p).y);
    this.tired.display(exhausted(s));
    if(exhausted(s)) {
      const pos=this.project({x:p.x,y:top-3});
      this.tired.badge.style.left=pos.x+'px';this.tired.badge.style.top=pos.y+'px';
    }
    this.bar(g, p.x, top, 46, h.hp / maxHp(h.level), C.good);
    this.bar(g, p.x, top + 7, 46, h.stamina / staminaLimit(s), C.accent);

  }

  // Screen-sized marks stay legible at either zoom. A remembered
  // silhouette never anchors a live warning.
  private drawNotice(s:GameState,heads:Map<Group,{x:number;y:number}>) {
    const cam=this.cameras.main, w=cam.width, h=cam.height;
    const used:{x:number;y:number}[]=[];
    for(const group of s.groups) {
      if(group.engaged) continue;
      const lost=group.lostAt!==undefined && s.time-group.lostAt<RULES.lostSign;
      if(!lost && !group.hunting && !group.notice) continue;
      const head=heads.get(group);
      if(!head || !s.rooms[group.at].inSight) continue;
      const p=this.project(head);
      let x=p.x;
      const y=p.y-14;
      while(used.some(a=>Math.abs(x-a.x)<30 && Math.abs(y-a.y)<24)) x+=32;
      if(x<16 || x>w-16 || y<14 || y>h-14) continue;
      let mark=this.signs[used.length];
      if(!mark) {
        mark=document.createElement('div');
        mark.className='notice-sign';
        mark.innerHTML='<svg width="26" height="18" viewBox="0 0 26 18"><path d="M2 9Q13 -5 24 9Q13 23 2 9Z" pathLength="100"/><circle cx="13" cy="9" r="3"/></svg><b></b>';
        this.map.append(mark);this.signs.push(mark);
      }
      const state=lost?'lost':group.hunting?'chase':'eye';
      if(mark.dataset.state!==state) {
        mark.dataset.state=state;
        mark.lastElementChild!.textContent=lost?cardText.lost:group.hunting?cardText.chasing:'';
      }
      mark.hidden=false;
      mark.style.setProperty('--seen',String(100*(group.notice ?? 0)));
      mark.style.left=x+'px';mark.style.top=y+'px';
      used.push({x,y});
    }
    for(let i=used.length;i<this.signs.length;i++) this.signs[i].hidden=true;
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
    const foeX = (i: number): number => this.fightPositions[i]?.x ?? roomX(room)+stepX(room.memory.foes[i]?.step ?? 4,room);
    switch (e.type) {
      case 'hit':
      case 'kill':
        if(e.type==='hit') this.flash.set('foe:' + e.index, 0.18);
        this.float(foeX(e.index), (this.fightPositions[e.index]?.y ?? groundY(room)) - foeHeight(enemyById(e.kind,s.catalog)?.art??e.kind) * 1.15 - 16, String(e.dmg), C.text);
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
