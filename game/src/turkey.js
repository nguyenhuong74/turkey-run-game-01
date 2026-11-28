// The turkey: its physics (jump, gravity, slide), its collision box, and
// its hand-drawn canvas art — a plump brown bird with a fanned tail, a red
// wattle and panicked eyes.
import { GAME } from './config.js';

export class Turkey {
  constructor() {
    this.reset();
  }

  reset() {
    this.x = GAME.turkeyX;
    this.y = GAME.groundY;
    this.vy = 0;
    this.onGround = true;
    this.sliding = false;
    this.slideTime = 0;
    this.runPhase = 0;
    this.squash = 0;
  }

  get width() { return this.sliding ? 82 : 62; }
  get height() { return this.sliding ? 40 : 74; }

  jump() {
    if (!this.onGround) return false;
    this.vy = GAME.jumpVelocity;
    this.onGround = false;
    this.sliding = false;
    this.squash = 1;
    return true;
  }

  slide() {
    if (!this.onGround) return;
    this.sliding = true;
    this.slideTime = 0.55;
  }

  update(dt) {
    this.runPhase += dt * 14;
    if (this.squash > 0) this.squash = Math.max(0, this.squash - dt * 4);
    if (this.slideTime > 0) {
      this.slideTime -= dt;
      if (this.slideTime <= 0) this.sliding = false;
    }
    if (!this.onGround) {
      this.vy += GAME.gravity * dt * 60;
      this.y += this.vy * dt * 60;
      if (this.y >= GAME.groundY) {
        this.y = GAME.groundY;
        this.vy = 0;
        this.onGround = true;
        this.squash = 0.7;
      }
    }
  }

  // Axis-aligned box used for hazard and corn collisions.
  box() {
    return { x: this.x - this.width / 2 + 6, y: this.y - this.height, w: this.width - 12, h: this.height };
  }

  draw(ctx) {
    const squashY = 1 - this.squash * 0.12;
    const squashX = 1 + this.squash * 0.1;
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.scale(squashX, squashY);
    const legSwing = this.onGround && !this.sliding ? Math.sin(this.runPhase) * 10 : 0;

    if (this.sliding) {
      this.drawBodyLow(ctx, legSwing);
    } else {
      this.drawBodyUpright(ctx, legSwing);
    }
    ctx.restore();
  }

  drawTailFan(ctx, cx, cy, spread) {
    const colors = ['#c0392b', '#e67e22', '#d35400', '#a04000', '#e74c3c'];
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i - 2) * spread;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(a);
      ctx.fillStyle = colors[i];
      ctx.beginPath();
      ctx.ellipse(0, -34, 13, 34, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 220, 150, 0.85)';
      ctx.beginPath();
      ctx.ellipse(0, -52, 5, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  drawBodyUpright(ctx, legSwing) {
    // Legs, mid-stride.
    ctx.strokeStyle = '#e67e22';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-8, -14);
    ctx.lineTo(-8 + legSwing, 0);
    ctx.moveTo(8, -14);
    ctx.lineTo(8 - legSwing, 0);
    ctx.stroke();
    // Tail fan behind the body.
    this.drawTailFan(ctx, -26, -46, 0.34);
    // Plump body.
    ctx.fillStyle = '#7b4a21';
    ctx.beginPath();
    ctx.ellipse(0, -38, 34, 30, -0.12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8e5a2b';
    ctx.beginPath();
    ctx.ellipse(4, -42, 26, 22, -0.12, 0, Math.PI * 2);
    ctx.fill();
    // Wing.
    ctx.fillStyle = '#5d3413';
    ctx.beginPath();
    ctx.ellipse(-2, -36, 18, 12, -0.5, 0, Math.PI * 2);
    ctx.fill();
    // Neck and head.
    ctx.fillStyle = '#7b4a21';
    ctx.fillRect(20, -78, 12, 34);
    ctx.fillStyle = '#a8642f';
    ctx.beginPath();
    ctx.arc(27, -82, 14, 0, Math.PI * 2);
    ctx.fill();
    // Beak, wattle, eye.
    ctx.fillStyle = '#f39c12';
    ctx.beginPath();
    ctx.moveTo(38, -86);
    ctx.lineTo(52, -81);
    ctx.lineTo(38, -77);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#c0392b';
    ctx.beginPath();
    ctx.ellipse(34, -70, 5, 8, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(30, -86, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath();
    ctx.arc(31, -86, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }

  drawBodyLow(ctx, legSwing) {
    // Sliding low: tail up, body stretched forward, beak first.
    ctx.strokeStyle = '#e67e22';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-20, -6);
    ctx.lineTo(-30, 0);
    ctx.moveTo(10, -6);
    ctx.lineTo(20, 0);
    ctx.stroke();
    this.drawTailFan(ctx, -34, -18, 0.22);
    ctx.fillStyle = '#7b4a21';
    ctx.beginPath();
    ctx.ellipse(0, -20, 40, 19, -0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8e5a2b';
    ctx.beginPath();
    ctx.ellipse(6, -22, 30, 14, -0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5d3413';
    ctx.beginPath();
    ctx.ellipse(-4, -22, 20, 9, -0.3, 0, Math.PI * 2);
    ctx.fill();
    // Head stretched forward low.
    ctx.fillStyle = '#a8642f';
    ctx.beginPath();
    ctx.arc(40, -26, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f39c12';
    ctx.beginPath();
    ctx.moveTo(50, -29);
    ctx.lineTo(62, -25);
    ctx.lineTo(50, -21);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#c0392b';
    ctx.beginPath();
    ctx.ellipse(45, -16, 4, 6, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(43, -30, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath();
    ctx.arc(44, -30, 2, 0, Math.PI * 2);
    ctx.fill();
  }
}
