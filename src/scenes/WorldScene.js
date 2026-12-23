// The playable room: floor, walls, props, terminals, NPCs, player, particles.
// Coordinates are v1's 800x520 world; the camera zooms so textures stay crisp.
import Phaser from 'phaser';
import { state, bus, isEasterEgg, isEasterEgg2 } from '../systems/state.js';
import { dirHeld, anyDirHeld, onAction, releaseAll } from '../systems/input.js';
import { anyBlocking, $ } from '../ui/dom.js';
import { openBriefing } from '../ui/terminal.js';
import { openDialogue } from '../ui/screens.js';
import { playSound } from '../systems/audio.js';
import {
  TEX_SCALE, CHAR_TOP, NPC_FRAMES, GLYPHS, TERM_TEX,
  bakeShared, bakeLevel, bakePlayer, bakeNPC, bakeTerminal,
} from '../art/bake.js';

export const WORLD_W = 800, WORLD_H = 520;
const P_W = 20, P_H = 28;                      // player hit box, as v1
const BOUNDS = { x: 34, y: 34, r: WORLD_W - 34, b: WORLD_H - 98 };
const FONT_PIXEL = '"Press Start 2P", monospace';
const FONT_MONO = '"Share Tech Mono", monospace';

export class WorldScene extends Phaser.Scene {
  constructor() { super('world'); }

  create() {
    const zoom = this.scale.width / WORLD_W;
    this.cameras.main.setZoom(zoom).centerOn(WORLD_W / 2, WORLD_H / 2).setBackgroundColor('#07101a');
    bakeShared(this);
    this.physics.world.setBounds(BOUNDS.x, BOUNDS.y, BOUNDS.r - BOUNDS.x, BOUNDS.b - BOUNDS.y);

    this.layer = null;            // container-ish list of level objects to destroy on rebuild
    this.particles = [];
    this.bullets = [];
    this.clickTarget = null;
    this.dir = 'down';
    this.shootCooldown = 0;
    this.muzzle = 0;
    this.nearCache = null;

    // Player: invisible physics zone (v1 hit box) + sprite that follows it.
    this.body = this.add.zone(0, 0, P_W, P_H);
    this.physics.add.existing(this.body);
    this.body.body.setCollideWorldBounds(true);
    this.playerSprite = this.add.sprite(0, 0, '__WHITE').setOrigin(0.5, 0).setScale(1 / TEX_SCALE).setVisible(false);
    this.nameLabel = this.text('', FONT_PIXEL, 6, '#00e5a0').setOrigin(0.5, 0).setDepth(50).setShadow(0, 0, '#00e5a080', 6, false, true);
    this.gun = this.add.graphics().setDepth(41);
    this.bulletGfx = this.add.graphics().setDepth(55);
    this.leds = this.add.graphics().setDepth(3);
    this.curtain = this.add.rectangle(0, 0, WORLD_W, WORLD_H, 0x000000).setOrigin(0).setDepth(1000).setAlpha(0);
    this.ledTimer = this.time.addEvent({ delay: 66, loop: true, callback: () => this.drawLeds() });

    this.input.on('pointerdown', p => this.onPointer(p));
    this.input.on('pointermove', p => this.onHover(p));
    onAction('interact', () => this.interact());
    onAction('shoot', () => this.shoot());

    bus.on('answered', () => this.refreshTerminals());
    bus.on('burst-player', ({ color, count }) => this.burst(this.body.x, this.body.y - P_H / 2, color, count));
    bus.on('celebrate', color => this.celebrate(color));
    bus.on('skin', () => this.applySkin());

    this.game.events.emit('world-ready', this);
  }

  text(str, family, size, color) {
    return this.add.text(0, 0, str, { fontFamily: family, fontSize: size + 'px', color, resolution: TEX_SCALE * 2 });
  }

  // ── Level construction ─────────────────────────────────────────────────────
  buildLevel(level) {
    this.clearLevel();
    const L = this.layer = [];
    this.levelTweens = [];
    const add = o => (L.push(o), o);
    const keys = bakeLevel(this, level);
    add(this.add.image(0, 0, keys.floor).setOrigin(0).setScale(1 / TEX_SCALE).setDepth(0));
    this.sweep = add(this.add.image(32, 32, 'sweep').setOrigin(0).setDisplaySize(WORLD_W - 64, 24)
      .setTint(Phaser.Display.Color.HexStringToColor(level.accentColor).color).setAlpha(0x10 / 255).setDepth(1));
    add(this.add.image(0, 0, keys.room).setOrigin(0).setScale(1 / TEX_SCALE).setDepth(2));

    this.solids = this.physics.add.staticGroup();
    const solid = (x, y, w, h) => this.solids.add(this.add.zone(x + w / 2, y + h / 2, w, h));
    level.walls.forEach(w => solid(w.x, w.y, w.w, w.h));
    level.propColliders.forEach(p => solid(p.x, p.y, p.w, p.h));
    level.terminals.forEach(t => solid(t.x - 4, t.y - 4, 28, 28));
    level.npcs.forEach(n => solid(n.x - 2, n.y + 8, 18, 20));
    this.collider = this.physics.add.collider(this.body, this.solids);

    // Terminals
    this.terms = level.terminals.map(t => {
      const box = add(this.add.image(t.x - TERM_TEX.pad, t.y - TERM_TEX.pad, '__WHITE').setOrigin(0).setScale(1 / TEX_SCALE).setDepth(4));
      const bars = add(this.add.image(t.x, t.y, 'term-bars').setOrigin(0).setScale(1 / TEX_SCALE).setDepth(4.1));
      this.levelTweens.push(this.tweens.add({ targets: bars, alpha: { from: 0.7, to: 0.14 }, duration: 1250, yoyo: true, repeat: -1, ease: 'Sine.InOut' }));
      const label = add(this.text('!', FONT_MONO, 8, '#ffb347').setOrigin(0.5, 0).setFontStyle('bold').setDepth(50).setPosition(t.x + 12, t.y - 13));
      return { t, box, bars, label };
    });
    this.refreshTerminals();

    // NPCs
    const egg1 = isEasterEgg(), egg2 = isEasterEgg2();
    this.npcs = level.npcs.map((n, i) => {
      const key = bakeNPC(this, n, egg2 ? 'ninja' : egg1 ? 'anime' : 'normal', i);
      const spr = add(this.add.sprite(n.x + 10, n.y - CHAR_TOP, key, 0).setOrigin(0.5, 0).setScale(1 / TEX_SCALE).setDepth(10 + (n.y + 30) / 1000));
      spr.play({ key: key + '-idle', startFrame: Math.floor(Math.random() * NPC_FRAMES) });
      const label = add(this.text(egg2 ? 'Ebola' : egg1 ? 'little girl' : n.label, FONT_PIXEL, 6, n.color)
        .setOrigin(0.5, 0).setBackgroundColor('#06080fcc').setPadding(5, 2, 5, 2).setDepth(50));
      return { n, spr, label, dead: false, skull: null };
    });

    // Player
    this.body.body.reset(level.playerStart.x + P_W / 2, level.playerStart.y + P_H / 2);
    this.dir = 'down';
    this.clickTarget = null;
    this.applySkin();
    this.playerSprite.setVisible(true);
    this.nameLabel.setText((state.profile?.name || 'AGENT').toUpperCase()).setVisible(true);
    this.bullets = []; this.particles.forEach(p => p.img.destroy()); this.particles = [];
    releaseAll();
    this.fadeIn();
  }

  clearLevel() {
    if (this.collider) { this.collider.destroy(); this.collider = null; }
    if (this.solids) { this.solids.destroy(true); this.solids = null; }
    (this.levelTweens || []).forEach(t => t.stop());
    (this.layer || []).forEach(o => o.destroy());
    this.layer = null; this.terms = []; this.npcs = [];
    this.playerSprite?.setVisible(false);
    this.nameLabel?.setVisible(false);
    this.gun?.clear(); this.leds?.clear(); this.bulletGfx?.clear();
  }

  applySkin() {
    if (!state.level) return;
    const key = bakePlayer(this, state.skin, state.level.accentColor);
    this.playerKey = key;
    this.playerSprite.setTexture(key, 0);
  }

  refreshTerminals() {
    const lv = state.level; if (!lv || !this.terms) return;
    const ac = lv.accentColor;
    for (const { t, box, bars, label } of this.terms) {
      const done = state.answered.has(t.id);
      box.setTexture(done ? bakeTerminal(this, ac, '#0a2418') : bakeTerminal(this, '#ff4d6d', '#1a0a10'));
      bars.setTint(Phaser.Display.Color.HexStringToColor(done ? ac : '#ff4d6d').color);
      label.setText(done ? 'OK' : '!').setColor(done ? ac : '#ffb347');
    }
  }

  drawLeds() {
    const lv = state.level; if (!lv || !this.layer) return;
    const g = this.leds; g.clear();
    const ac = Phaser.Display.Color.HexStringToColor(lv.accentColor).color;
    for (const r of lv.props.racks) for (let i = 0; i < 3; i++) {
      const blink = Math.random() > 0.97;
      if (blink) g.fillStyle(0xff4d6d, 1); else g.fillStyle(ac, Math.random() > 0.5 ? 1 : 0x50 / 255);
      g.fillRect(r.x + 4 + i * 8, r.y + 4, 5, 3);
    }
  }

  // ── Interaction ────────────────────────────────────────────────────────────
  playerTopLeft() { return { x: this.body.x - P_W / 2, y: this.body.y - P_H / 2 }; }

  nearTerminal() {
    const lv = state.level; if (!lv) return null;
    const p = this.playerTopLeft();
    return lv.terminals.find(t => !state.answered.has(t.id) &&
      Math.abs(p.x + 10 - (t.x + 12)) < 54 && Math.abs(p.y + 14 - (t.y + 10)) < 54) || null;
  }

  nearNPC() {
    const p = this.playerTopLeft();
    return (this.npcs || []).find(({ n, dead }) => !dead &&
      Math.abs(p.x + 10 - (n.x + 10)) < 44 && Math.abs(p.y + 14 - (n.y + 14)) < 44)?.n || null;
  }

  interact() {
    if (!state.running || anyBlocking()) return;
    const t = this.nearTerminal();
    if (t) { this.stop(); openBriefing(t); return; }
    const n = this.nearNPC();
    if (n) openDialogue(n);
  }

  onPointer(p) {
    if (!state.running || anyBlocking()) return;
    const gx = p.worldX, gy = p.worldY;
    const t = state.level.terminals.find(t => !state.answered.has(t.id) && gx >= t.x - 6 && gx <= t.x + 30 && gy >= t.y - 6 && gy <= t.y + 26);
    this.clickTarget = t ? { x: t.x - P_W / 2 + 12, y: t.y + 20, terminal: t } : { x: gx - P_W / 2, y: gy - P_H / 2 };
    this.clickTarget.best = Infinity; this.clickTarget.stuckMs = 0;
    $('gc').focus();
  }

  onHover(p) {
    if (!state.running || !state.level) return;
    const over = state.level.terminals.some(t => !state.answered.has(t.id) && p.worldX >= t.x - 8 && p.worldX <= t.x + 32 && p.worldY >= t.y - 8 && p.worldY <= t.y + 28);
    this.game.canvas.style.cursor = over ? 'pointer' : 'default';
  }

  stop() { this.clickTarget = null; this.body.body.setVelocity(0, 0); }

  // ── Easter egg #2: pistol ──────────────────────────────────────────────────
  shoot() {
    if (!isEasterEgg2() || !state.running || anyBlocking() || this.shootCooldown > 0) return;
    this.shootCooldown = 12;
    const v = 10; const d = this.dir;
    this.bullets.push({ x: this.body.x, y: this.body.y + 2, vx: d === 'right' ? v : d === 'left' ? -v : 0, vy: d === 'up' ? -v : d === 'down' ? v : 0, life: 40 });
    this.muzzle = 6;
    playSound('gunshot');
  }

  updateBullets(dt) {
    if (this.shootCooldown > 0) this.shootCooldown -= dt;
    if (this.muzzle > 0) this.muzzle -= dt;
    const g = this.bulletGfx; g.clear();
    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const b = this.bullets[i];
      b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt;
      if (b.life <= 0) { this.bullets.splice(i, 1); continue; }
      const hit = this.npcs.find(o => !o.dead && b.x > o.n.x - 4 && b.x < o.n.x + 24 && b.y > o.n.y && b.y < o.n.y + 36);
      if (hit) {
        hit.dead = true; hit.spr.setVisible(false); hit.label.setVisible(false);
        hit.skull = this.text('💀', 'serif', 14, '#fff').setOrigin(0.5).setPosition(hit.n.x + 10, hit.n.y + 16).setDepth(10);
        this.layer.push(hit.skull);
        this.burst(hit.n.x + 10, hit.n.y + 16, '#cc0000', 12, 'explosion');
        this.burst(hit.n.x + 10, hit.n.y + 16, '#ff4444', 8);
        this.bullets.splice(i, 1); continue;
      }
      g.fillStyle(0xff8800, 0.38).fillRect(b.x - b.vx * 0.5 - 2, b.y - b.vy * 0.5 - 1, 4, 2);
      g.fillStyle(0xffee00, 1).fillRect(b.x - 2, b.y - 2, 4, 4);
    }
  }

  drawGun(bob) {
    const g = this.gun; g.clear();
    if (!isEasterEgg2()) return;
    const cx = this.body.x, top = this.body.y - P_H / 2;
    const flip = this.dir === 'left' ? -1 : 1;
    const ox = this.dir === 'left' ? cx - 14 : cx + 6, oy = top + 14 + bob;
    const r = (x, y, w, h, c) => { g.fillStyle(c, 1); g.fillRect(flip > 0 ? ox + x : ox - x - w, oy + y, w, h); };
    r(0, 4, 5, 7, 0x3a2a1a); r(2, 0, 10, 4, 0x555555); r(11, 0, 2, 2, 0x888888); r(3, 4, 3, 3, 0x444444);
    if (this.muzzle > 0) { r(13, -2, 6, 4, 0xffcc00); r(14, -1, 3, 2, 0xffffff); }
  }

  // ── Particles (v1 maths: units are px per 60fps frame) ─────────────────────
  burst(x, y, color, count, type = 'normal') {
    const confetti = ['#00e5a0', '#4da6ff', '#a78bfa', '#ffb347', '#ff4d6d'];
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const speed = type === 'explosion' ? 3 + Math.random() * 6 : type === 'confetti' ? 1 + Math.random() * 4 : 1.5 + Math.random() * 3;
      const size = type === 'explosion' ? 3 + Math.random() * 5 : 2 + Math.random() * 3;
      const col = type === 'confetti' ? confetti[Math.floor(Math.random() * 5)] : color;
      const glyph = Math.random() > 0.4 ? Math.floor(Math.random() * GLYPHS.length) : -1;
      const img = glyph >= 0
        ? this.add.image(x, y, 'glyph-' + glyph).setScale((size + 4) / 12 / TEX_SCALE)
        : this.add.image(x, y, 'px').setDisplaySize(size, size);
      img.setTint(Phaser.Display.Color.HexStringToColor(col).color).setDepth(60);
      this.particles.push({ img, vx: Math.cos(ang) * speed, vy: Math.sin(ang) * speed - (type === 'explosion' ? 4 : 2), life: type === 'explosion' ? 1.2 : 1 });
    }
  }

  celebrate(color) {
    for (let i = 0; i < 8; i++) {
      this.time.delayedCall(i * 120, () => this.burst(80 + Math.random() * (WORLD_W - 160), 80 + Math.random() * (WORLD_H - 200), color, 20, 'confetti'));
    }
    this.time.delayedCall(100, () => this.burst(WORLD_W / 2, WORLD_H / 2, color, 40, 'explosion'));
  }

  updateParticles(dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.img.x += p.vx * dt; p.img.y += p.vy * dt; p.vy += 0.15 * dt; p.life -= 0.03 * dt;
      if (p.life <= 0) { p.img.destroy(); this.particles.splice(i, 1); } else p.img.setAlpha(Math.min(1, p.life));
    }
  }

  // Own fade overlay (Phaser 4 camera fades don't fire the v3 completion event).
  // The callback runs on a real timer: tweens stall when the tab is hidden, and
  // the game flow must not depend on frames being drawn.
  fadeOut(cb) {
    this.tweens.killTweensOf(this.curtain);
    this.tweens.add({ targets: this.curtain, alpha: 1, duration: 280 });
    setTimeout(() => { this.curtain.setAlpha(1); cb && cb(); }, 300);
  }

  fadeIn() {
    this.tweens.killTweensOf(this.curtain);
    this.curtain.setAlpha(1);
    this.tweens.add({ targets: this.curtain, alpha: 0, duration: 330 });
  }

  // ── Frame loop ─────────────────────────────────────────────────────────────
  update(time, delta) {
    const dt = Math.min(delta / 16.67, 3);
    this.updateParticles(dt);
    if (!state.running || !state.level || !this.layer) return;

    if (this.sweep) this.sweep.y = 32 + ((time / 4000) % 1) * (WORLD_H - 96) - 12;

    const body = this.body.body;
    const blocked = anyBlocking();
    let vx = 0, vy = 0;
    const pxs = state.speed * 60;   // v1 speed is px/frame at 60 fps
    if (!blocked) {
      if (dirHeld('left')) { vx -= pxs; this.dir = 'left'; }
      if (dirHeld('right')) { vx += pxs; this.dir = 'right'; }
      if (dirHeld('up')) { vy -= pxs; this.dir = 'up'; }
      if (dirHeld('down')) { vy += pxs; this.dir = 'down'; }
      if (anyDirHeld()) this.clickTarget = null;
      else if (this.clickTarget) {
        const ct = this.clickTarget; const p = this.playerTopLeft();
        const dx = ct.x - p.x, dy = ct.y - p.y; const dist = Math.hypot(dx, dy);
        if (dist > (ct.terminal ? 28 : 4)) {
          vx = dx / dist * pxs; vy = dy / dist * pxs;
          this.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
          // Give up if a wall keeps us from getting closer (v1 walked into walls forever).
          if (dist < ct.best - 0.5) { ct.best = dist; ct.stuckMs = 0; } else if ((ct.stuckMs += delta) > 450) this.clickTarget = null;
        } else {
          const t = ct.terminal; this.clickTarget = null;
          if (t) { body.setVelocity(0, 0); openBriefing(t); }
        }
      }
    } else this.clickTarget = null;
    body.setVelocity(vx, vy);

    // Sprite + labels follow the body
    const moving = vx !== 0 || vy !== 0;
    const spr = this.playerSprite;
    if (moving) { if (!spr.anims.isPlaying) spr.play(this.playerKey + '-walk'); }
    else if (spr.anims.isPlaying) { spr.stop(); spr.setFrame(0); }
    const top = this.body.y - P_H / 2;
    spr.setPosition(this.body.x, top - CHAR_TOP).setDepth(10 + (top + P_H) / 1000);
    this.nameLabel.setPosition(this.body.x, top - 16);
    const frame = moving ? +spr.frame.name : 0;
    this.drawGun(moving ? Math.sin(frame * 1.57) * 2 : 0);
    for (const o of this.npcs) {
      if (o.dead) continue;
      const bob = Math.sin(+o.spr.frame.name / NPC_FRAMES * Math.PI * 2) * 1.5;
      o.label.setPosition(o.n.x + 10, o.n.y - 14 + bob);
    }
    if (isEasterEgg2()) this.updateBullets(dt);

    // Interact prompt
    const near = blocked ? null : this.nearTerminal();
    if (near !== this.nearCache) {
      this.nearCache = near;
      const el = $('interact-prompt');
      if (near) { el.textContent = '[ E ] Interact with ' + near.label; el.style.opacity = '1'; } else el.style.opacity = '0';
    }
  }
}
