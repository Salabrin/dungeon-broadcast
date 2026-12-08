import * as Phaser from 'phaser';
import { createMapEdges } from '../ui/mapEdges';
import { type EdgeOrder, RULES, groupAt, exhausted, maxHp, staminaLimit, outfit, toolsInPack, type GameEvent, type GameState, type Room, type RoomId, type Refusal } from '../sim';
import { createFloorItems } from '../ui/floorItems';
import { senses, living, noticedBeat, REFUSAL, searchText, ROOM, supplyCache, toolName, ui } from '../ui/strings';
import { foeHeight, foeParts, heroParts, type Part } from './looks';

/** What the scene needs from the rest of the game. It reads state and reports clicks; nothing more. */
export interface SceneHost {
  state(): GameState;
  edge(order: EdgeOrder): void;
  collect(id:number): Refusal|null;
  selected(): RoomId | null;
  select(id: RoomId | null): void;
  /** Advance the game by real seconds and return what happened. */
  frame(seconds: number): GameEvent[];
}

const W = 230, H = 150, GAP = 16, MARGIN = 48, FLOOR = 8;
const C = {
  rock: 0x16120f, dark: 0x151920, dim: 0x1b212b, lit: 0x28303d, floor: 0x4a556f, dimFloor: 0x2a3140,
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
  private edgeMarks = createMapEdges(id=>this.host.select(id),o=>this.host.edge(o),(a,b)=>{
    this.follow = false;
    const s=this.host.state(), p=this.edgePosition(s.rooms[a]!,s.rooms[b]!);
    this.cameras.main.centerOn(p.x,p.y);
  });
  private edgePosition(a:Room,b:Room) {
    const up=a.row<b.row?a:b;
    return a.row===b.row ? {x:doorLeft(a,b)+GAP/2,y:groundY(a)-24}
      : {x:ladderLeft(up)+ladderWidth/2,y:roomY(up)+H+GAP/2};
  }
  private floorItems = createFloorItems(id=>this.host.collect(id));
  private g!: Phaser.GameObjects.Graphics;
  private actors!: Phaser.GameObjects.Graphics;
  private labels = new Map<RoomId, { name: Phaser.GameObjects.Text; info: Phaser.GameObjects.Text; thought: Phaser.GameObjects.Text }>();
  private follow = true;
  private dragFrom: { x: number; y: number; scrollX: number; scrollY: number; moved: boolean } | null = null;
  private flash = new Map<string, number>(); // 'hero' or 'foe:<index>' -> seconds left

  constructor(private host: SceneHost) {
    super('floor');
  }

  create(): void {
    this.cameras.main.setBackgroundColor(C.rock);
    this.g = this.add.graphics();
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
        (r) => (r.knowledge !== 'unknown' || r.wallKnown && Math.abs(at.x-roomX(r)-W/2)<36 && Math.abs(at.y-roomY(r)-H/2)<24) && at.x >= roomX(r) && at.x <= roomX(r) + W && at.y >= roomY(r) && at.y <= roomY(r) + H,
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
    for (const l of this.labels.values()) { l.name.destroy(); l.info.destroy(); l.thought.destroy(); }
    this.labels.clear();
    this.flash.clear();
    this.floorItems.reset();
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
    const width = Math.max(worldW + 2 * MARGIN, cam.displayWidth);
    const height = Math.max(worldH + 2 * MARGIN, cam.displayHeight);
    cam.setBounds((worldW - width) / 2, (worldH - height) / 2, width, height);
  }

  /** Canvas coordinates for capture tools to click a known room in the current camera. */
  roomPoint(room: Room): { x: number; y: number } {
    const cam = this.cameras.main;
    return {
      x: cam.width / 2 + (roomX(room) + W / 2 - cam.midPoint.x) * cam.zoom,
      y: cam.height / 2 + (roomY(room) + H / 2 - cam.midPoint.y) * cam.zoom,
    };
  }

  override update(_time: number, deltaMs: number): void {
    const dt = Math.min(0.25, deltaMs / 1000);
    // Phaser smooths animation deltas. The simulation clock needs actual elapsed time.
    const events = this.host.frame(Math.min(0.25, this.game.loop.rawDelta / 1000));
    const s = this.host.state();
    for (const e of events) this.react(s, e);
    for (const [k, v] of this.flash) v - dt <= 0 ? this.flash.delete(k) : this.flash.set(k, v - dt);
    this.edgeMarks.update(s,(a,b)=>{
      const cam=this.cameras.main, p=this.edgePosition(a,b);
      return {x:cam.width/2+(p.x-cam.midPoint.x)*cam.zoom,y:cam.height/2+(p.y-cam.midPoint.y)*cam.zoom};
    });
    this.drawRooms(s);
    this.drawActors(s);
    this.floorItems.update(s,events,r=>this.roomPoint(r),this.cameras.main.zoom);
    if (this.follow && !this.dragFrom) {
      const cam = this.cameras.main;
      const pos = this.heroPos(s);
      const target = cam.getScroll(pos.x, pos.y - H / 2);
      const amount = Math.min(1, dt * 3);
      cam.setScroll(cam.scrollX + (target.x - cam.scrollX) * amount, cam.scrollY + (target.y - cam.scrollY) * amount);
    }
  }

  // ---------- rooms ----------

  private label(room: Room): { name: Phaser.GameObjects.Text; info: Phaser.GameObjects.Text; thought: Phaser.GameObjects.Text } {
    let l = this.labels.get(room.id);
    if (!l) {
      const res = Math.max(2, window.devicePixelRatio || 1);
      l = {
        name: this.add.text(roomX(room) + 9, roomY(room) + 6, '', { fontFamily: FONT, fontSize: '14px', fontStyle: '600', color: C.text }).setResolution(res).setDepth(3),
        thought: this.add.text(roomX(room)+103,roomY(room)+48,'',{fontFamily:FONT,fontSize:'12px',fontStyle:'italic',color:'#edcf97',wordWrap:{width:W-144}}).setResolution(res).setDepth(3),
        info: this.add.text(roomX(room) + 9, roomY(room) + 25, '', { fontFamily: FONT, fontSize: '12px', color: C.mute, wordWrap: { width: W - 60 } }).setResolution(res).setDepth(3),
      };
      this.labels.set(room.id, l);
    }
    return l;
  }

  private drawRooms(s: GameState): void {
    const g = this.g;
    g.clear();
    const sel = this.host.selected();
    const heroLevel = s.hero.level;
    for (const room of s.rooms) {
      if (room.knowledge === 'unknown') {
        if (room.wallKnown) {
          const cx = roomX(room)+W/2, cy = roomY(room)+H/2;
          g.fillStyle(0x332a20).fillRoundedRect(cx-36,cy-24,72,48,5);
          g.lineStyle(3,C.crack).lineBetween(cx+6,cy-18,cx-5,cy-2).lineBetween(cx-5,cy-2,cx+4,cy+3).lineBetween(cx+4,cy+3,cx-6,cy+18);
        }
        continue;
      }
      const x = roomX(room), y = roomY(room);
      const l = this.label(room);
      let name = ROOM[room.name] ?? room.name, info = '', infoColor = C.mute, nameColor = C.mute;
      if (room.sealed) {
        g.fillStyle(0x211c19).fillRoundedRect(x, y, W, H, 5);
        g.lineStyle(2, C.crack, 0.9).strokeRoundedRect(x, y, W, H, 5);
        g.lineStyle(2, C.crack, 0.5);
        g.lineBetween(x + 60, y + 60, x + 95, y + 92).lineBetween(x + 95, y + 92, x + 84, y + 128).lineBetween(x + 95, y + 92, x + 140, y + 104);
        name = ui.cracked;
        nameColor = '#e2bf87';
        info = s.act.type === 'dig' && s.act.room === room.id ? ui.digging : toolsInPack(s).length ? toolName(toolsInPack(s).find(t => t.usesLeft > 0)?.usesLeft ?? 0) : REFUSAL.noPickaxe;
      } else if (room.knowledge === 'detected') {
        g.fillStyle(C.dark).fillRoundedRect(x, y, W, H, 5);
        g.lineStyle(1, C.edge, 0.8).strokeRoundedRect(x, y, W, H, 5);
        const inFight = s.hero.at === room.id && s.act.type === 'fight';
        name = inFight ? ui.fighting : ui.detected;
        info = inFight ? '' : room.memory.present ? living.movement : living.quiet;
      } else if (room.knowledge === 'scouted') {
        g.fillStyle(C.dim).fillRoundedRect(x, y, W, H, 5);
        g.lineStyle(1, C.edge, 1).strokeRoundedRect(x, y, W, H, 5);
        g.fillStyle(C.dimFloor).fillRect(x, y + H - FLOOR, W, FLOOR);
        if (room.memory.kind) {
          info = ui.estimate(room.estLo, room.estHi);
          infoColor = room.estLo > heroLevel ? '#ff8d7c' : room.estHi >= heroLevel ? '#f0b64a' : C.mute;
        } else info = room.supplies ? supplyCache : ui.quiet;
      } else {
        g.fillStyle(C.lit).fillRoundedRect(x, y, W, H, 5);
        g.lineStyle(1, C.line, 1).strokeRoundedRect(x, y, W, H, 5);
        g.fillStyle(C.floor).fillRect(x, y + H - FLOOR, W, FLOOR);
        nameColor = C.text;
        if (room.camp) { info = ui.camp; infoColor = '#6fcf8a'; this.drawCamp(g, x + W * 0.56, y + H - FLOOR); }
        if (room.exit) { info = ui.wayDown; infoColor = '#f0b64a'; }
        info = [info, searchText.marks[room.mark], room.searched ? searchText.done : ''].filter(Boolean).join(' · ');
      }
      if (room.exit && room.knowledge !== 'detected') this.drawGate(g, x + W * 0.34, y + H - FLOOR, room.knowledge === 'cleared');
      if (s.hero.at === room.id && s.act.type !== 'walk') g.lineStyle(2, C.accent, 1).strokeRoundedRect(x, y, W, H, 5);
      if (sel === room.id) g.lineStyle(3, C.info, 1).strokeRoundedRect(x - 3, y - 3, W + 6, H + 6, 7);
      const thought = [room.draught ? senses.draught : '', room.hunch ? '“'+living.thought[room.hunch]+'”' : '',
        room.direction !== null ? living.arrow(room,s.rooms[room.direction]!)+' '+living.thought.direction : ''].filter(Boolean).join('\n');
      if (l.thought.text !== thought) l.thought.setText(thought);
      if (!room.visible) {
        g.fillStyle(C.rock,0.66).fillRoundedRect(x,y,W,H,5);
        nameColor = '#909492'; infoColor = '#969d9e';
        name = living.remembered + ' · ' + name;
      }
      if (l.name.text !== name) l.name.setText(name);
      if (l.info.text !== info) l.info.setText(info);
      // The full-floor scale is for navigation. Details remain in the selected-room panel.
      const showLabels = this.cameras.main.zoom >= 0.60;
      l.name.setColor(nameColor).setVisible(showLabels);
      l.info.setColor(infoColor).setVisible(showLabels);
      l.thought.setAlpha(room.visible ? 1 : 0.6).setVisible(showLabels);
    }
    // Doors, ladders and cracked walls show once one side is cleared.
    for (const e of s.edges) {
      const a = s.rooms[e.a]!, b = s.rooms[e.b]!;
      if (e.obstacle || e.barricade) {
        if (a.knowledge === 'unknown' && b.knowledge === 'unknown') continue;
        const p = this.edgePosition(a,b);
        if (a.row === b.row) {
          g.lineStyle(3,C.door).strokeRect(p.x-GAP/2-3,p.y-26,GAP+6,51);
        } else {
          const up = a.row < b.row ? a : b, down = up === a ? b : a;
          const top = up.knowledge === 'unknown' ? p.y : p.y-23;
          const bottom = down.knowledge === 'unknown' ? p.y : groundY(down);
          g.lineStyle(3,C.ladder);
          g.lineBetween(p.x-9,top,p.x-9,bottom).lineBetween(p.x+9,top,p.x+9,bottom);
          for (let y=top+8; y<bottom; y+=14) g.lineBetween(p.x-9,y,p.x+9,y);
        }
        continue;
      }
      if (a.knowledge === 'unknown' || b.knowledge === 'unknown') continue;
      if (a.row === b.row) {
        const left = a.col < b.col ? a : b;
        const x = doorLeft(a, b), y = groundY(left) - 48;
        if (e.kind === 'wall') {
          g.fillStyle(0x3a312a).fillRect(x, y, GAP, 48);
          g.lineStyle(2, C.crack, 1).lineBetween(x + 2, y + 4, x + GAP - 2, y + 44).lineBetween(x + GAP - 2, y + 4, x + 2, y + 44);
        } else g.fillStyle(e.passage ? C.info : C.door).fillRect(x - 1, y, GAP + 2, 48);
      } else {
        const up = a.row < b.row ? a : b, down = up === a ? b : a;
        const x = ladderLeft(up), top = groundY(up) - 4, bottom = groundY(down);
        if (e.kind === 'wall') {
          g.fillStyle(0x3a312a).fillRect(x - 4, top + 4, 30, GAP + FLOOR);
          g.lineStyle(2, C.crack, 1).lineBetween(x - 2, top + 6, x + 24, top + GAP + FLOOR).lineBetween(x + 24, top + 6, x - 2, top + GAP + FLOOR);
          continue;
        }
        g.fillStyle(C.rock).fillRect(x - 3, top + 4, 28, GAP + FLOOR); // hatch through the floor
        g.fillStyle(e.passage ? C.info : C.ladder).fillRect(x, top, 3, bottom - top).fillRect(x + ladderWidth - 3, top, 3, bottom - top);
        for (let ry = top + 8; ry < bottom - 4; ry += 14) g.fillRect(x, ry, ladderWidth, 3);
      }
    }
  }

  private drawCamp(g: Phaser.GameObjects.Graphics, x: number, ground: number): void {
    g.fillStyle(0x6fcf8a, 0.9).fillTriangle(x - 20, ground, x + 20, ground, x, ground - 30);
    g.fillStyle(C.lit).fillTriangle(x - 6, ground, x + 6, ground, x, ground - 16);
  }

  private drawGate(g: Phaser.GameObjects.Graphics, x: number, ground: number, open: boolean): void {
    g.fillStyle(open ? 0xf0d58a : 0x39415a).fillRoundedRect(x - 18, ground - 58, 36, 58, { tl: 18, tr: 18, bl: 0, br: 0 });
    g.lineStyle(2, open ? C.accent : 0x8b94a8, 1).strokeRoundedRect(x - 18, ground - 58, 36, 58, { tl: 18, tr: 18, bl: 0, br: 0 });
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

  private drawActors(s: GameState): void {
    const g = this.actors;
    g.clear();
    // Enemies: full colour where the hero is, dim outlines where they have only been scouted.
    for (const room of s.rooms) {
      const m = room.memory;
      if (!m.present) continue;
      const group = room.visible ? groupAt(s,room.id) : undefined;
      const fight = !!group && s.hero.at === room.id && s.act.type === 'fight';
      const from = group && s.rooms[group.from]!.visible ? s.rooms[group.from]! : room;
      const k = group ? Math.min(1,(s.time - group.movedAt)/2) : 1;
      const x = Phaser.Math.Linear(roomX(from),roomX(room),k) + W*.56;
      const y = Phaser.Math.Linear(groundY(from),groundY(room),k);
      if (!m.kind && !fight) {
        g.lineStyle(2, C.accent, room.visible ? 0.95 : 0.35);
        g.strokeCircle(x,y-18,10).strokeCircle(x,y-18,5);
        continue;
      }
      const foes = fight ? group!.foes : Array.from({length:m.count}, () => ({kind:m.kind,hp:1,maxHp:1}));
      foes.forEach((foe,i) => {
        if (foe.hp <= 0) return;
        this.parts(g,foeParts(foe.kind),x+i*46,y,1.15, fight ? 1 : room.visible ? 0.8 : 0.27, fight && this.flash.has('foe:'+i));
        if (fight) this.bar(g,x+i*46,y-foeHeight(foe.kind)*1.15-12,40,foe.hp/foe.maxHp,C.bad);
      });
    }
    // The hero.
    const p = this.heroPos(s);
    const h = s.hero;
    const hit = this.flash.has('hero');
    if (s.act.type === 'ko') {
      g.save();
      g.translateCanvas(p.x - 20, p.y - 10);
      g.rotateCanvas(-Math.PI / 2);
      this.parts(g, heroParts(outfit(s)), 0, 0, HERO_SCALE, 0.75);
      g.restore();
    } else {
      this.parts(g, heroParts(outfit(s)), p.x - (hit ? 4 : 0), p.y, HERO_SCALE, 1, hit);
    }
    const top = p.y - 74 * HERO_SCALE;
    this.bar(g, p.x, top, 46, h.hp / maxHp(h.level), C.good);
    this.bar(g, p.x, top + 7, 46, h.stamina / staminaLimit(s), C.accent);
    const act = s.act;
    const progress = act.type === 'search' ? act.t / RULES.searchTime : act.type === 'scout' ? act.t / RULES.scoutTime : act.type === 'dig' ? act.t / RULES.digTime : act.type === 'camp' ? act.t / RULES.campTime : act.type === 'ko' ? act.t / RULES.koTime : -1;
    if (progress >= 0) this.bar(g, p.x, top + 14, 46, progress, C.info);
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
      case 'supplies': this.float(hero.x + 30, hero.y - 40, ui.supplyGain(e.n), '#f0b64a'); break;
      default: break;
    }
  }
}
